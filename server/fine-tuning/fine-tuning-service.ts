import OpenAI from "openai";
import { db } from "../db";
import { sftTrainingExamples, dpoTrainingExamples, fineTuningRuns } from "@shared/schema";
import { eq } from "drizzle-orm";
import * as fs from "fs";
import * as path from "path";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface SftDataPoint {
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
}

export interface DpoDataPoint {
  input: {
    messages: Array<{ role: "system" | "user"; content: string }>;
  };
  preferred_output: Array<{ role: "assistant"; content: string }>;
  non_preferred_output: Array<{ role: "assistant"; content: string }>;
}

export class FineTuningService {
  private dataDir = "/tmp/fine-tuning-data";

  constructor() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  async formatSftData(filters?: { personalityType?: string; feature?: string; reviewStatus?: string }): Promise<string> {
    let query = db.select().from(sftTrainingExamples);
    
    const examples = await query;
    
    const filteredExamples = examples.filter(ex => {
      if (filters?.personalityType && ex.personalityType !== filters.personalityType) return false;
      if (filters?.feature && ex.feature !== filters.feature) return false;
      if (filters?.reviewStatus && ex.reviewStatus !== filters.reviewStatus) return false;
      return true;
    });

    if (filteredExamples.length === 0) {
      throw new Error("No approved SFT training examples found. Please seed or approve training examples before creating a fine-tuning job.");
    }

    const data: SftDataPoint[] = filteredExamples.map(row => ({
      messages: [
        { role: "system" as const, content: row.systemPrompt },
        { role: "user" as const, content: row.userPrompt },
        { role: "assistant" as const, content: row.assistantResponse },
      ],
    }));

    const jsonlContent = data.map(d => JSON.stringify(d)).join("\n");
    const filePath = path.join(this.dataDir, `sft_training_data_${Date.now()}.jsonl`);
    fs.writeFileSync(filePath, jsonlContent);
    
    console.log(`Created SFT training file with ${data.length} examples: ${filePath}`);
    return filePath;
  }

  async formatDpoData(filters?: { personalityType?: string; feature?: string; reviewStatus?: string }): Promise<string> {
    let query = db.select().from(dpoTrainingExamples);
    
    const examples = await query;
    
    const filteredExamples = examples.filter(ex => {
      if (filters?.personalityType && ex.personalityType !== filters.personalityType) return false;
      if (filters?.feature && ex.feature !== filters.feature) return false;
      if (filters?.reviewStatus && ex.reviewStatus !== filters.reviewStatus) return false;
      return true;
    });

    if (filteredExamples.length === 0) {
      throw new Error("No approved DPO training examples found. Please seed or approve training examples before creating a fine-tuning job.");
    }

    const data: DpoDataPoint[] = filteredExamples.map(row => ({
      input: {
        messages: [
          { role: "system" as const, content: row.systemPrompt },
          { role: "user" as const, content: row.userPrompt },
        ],
      },
      preferred_output: [{ role: "assistant" as const, content: row.preferredResponse }],
      non_preferred_output: [{ role: "assistant" as const, content: row.nonPreferredResponse }],
    }));

    const jsonlContent = data.map(d => JSON.stringify(d)).join("\n");
    const filePath = path.join(this.dataDir, `dpo_training_data_${Date.now()}.jsonl`);
    fs.writeFileSync(filePath, jsonlContent);
    
    console.log(`Created DPO training file with ${data.length} examples: ${filePath}`);
    return filePath;
  }

  async createSftJob(baseModel: string = "gpt-4o-2024-08-06"): Promise<{ jobId: string; fileId: string }> {
    const dataFilePath = await this.formatSftData({ reviewStatus: "approved" });
    
    const file = await openai.files.create({
      file: fs.createReadStream(dataFilePath),
      purpose: "fine-tune",
    });

    const job = await openai.fineTuning.jobs.create({
      training_file: file.id,
      model: baseModel,
    });

    await db.insert(fineTuningRuns).values({
      jobId: job.id,
      phase: "sft",
      baseModel: baseModel,
      status: job.status,
      startedAt: new Date(),
    });

    return { jobId: job.id, fileId: file.id };
  }

  async createDpoJob(sftModelId: string): Promise<{ jobId: string; fileId: string }> {
    const dataFilePath = await this.formatDpoData({ reviewStatus: "approved" });
    
    const file = await openai.files.create({
      file: fs.createReadStream(dataFilePath),
      purpose: "fine-tune",
    });

    const job = await openai.fineTuning.jobs.create({
      training_file: file.id,
      model: sftModelId,
      method: {
        type: "dpo",
        dpo: {
          hyperparameters: { beta: 0.1 },
        },
      },
    });

    await db.insert(fineTuningRuns).values({
      jobId: job.id,
      phase: "dpo",
      baseModel: sftModelId,
      status: job.status,
      hyperparameters: { beta: 0.1 },
      startedAt: new Date(),
    });

    return { jobId: job.id, fileId: file.id };
  }

  async getJobStatus(jobId: string): Promise<OpenAI.FineTuning.Jobs.FineTuningJob> {
    const job = await openai.fineTuning.jobs.retrieve(jobId);
    
    await db.update(fineTuningRuns)
      .set({
        status: job.status,
        fineTunedModelId: job.fine_tuned_model || undefined,
        completedAt: job.finished_at ? new Date(job.finished_at * 1000) : undefined,
        errorMessage: job.error?.message,
      })
      .where(eq(fineTuningRuns.jobId, jobId));

    return job;
  }

  async listJobs(): Promise<OpenAI.FineTuning.Jobs.FineTuningJob[]> {
    const response = await openai.fineTuning.jobs.list({ limit: 20 });
    return response.data;
  }

  async cancelJob(jobId: string): Promise<OpenAI.FineTuning.Jobs.FineTuningJob> {
    const job = await openai.fineTuning.jobs.cancel(jobId);
    
    await db.update(fineTuningRuns)
      .set({ status: "cancelled" })
      .where(eq(fineTuningRuns.jobId, jobId));

    return job;
  }

  async getLatestFineTunedModel(phase?: string): Promise<string | null> {
    const runs = await db.select()
      .from(fineTuningRuns)
      .where(eq(fineTuningRuns.status, "succeeded"))
      .orderBy(fineTuningRuns.completedAt);
    
    const filteredRuns = phase ? runs.filter(r => r.phase === phase) : runs;
    const latestRun = filteredRuns[filteredRuns.length - 1];
    
    return latestRun?.fineTunedModelId || null;
  }

  async addSftExample(example: {
    personalityType: string;
    feature: string;
    systemPrompt: string;
    userPrompt: string;
    assistantResponse: string;
    source?: string;
  }) {
    return db.insert(sftTrainingExamples).values({
      ...example,
      source: example.source || "manual",
      reviewStatus: "pending",
    }).returning();
  }

  async addDpoExample(example: {
    personalityType: string;
    feature: string;
    systemPrompt: string;
    userPrompt: string;
    preferredResponse: string;
    nonPreferredResponse: string;
    preferenceReason?: string;
    source?: string;
  }) {
    return db.insert(dpoTrainingExamples).values({
      ...example,
      source: example.source || "manual",
      reviewStatus: "pending",
    }).returning();
  }

  async updateExampleStatus(type: "sft" | "dpo", id: number, status: string) {
    const table = type === "sft" ? sftTrainingExamples : dpoTrainingExamples;
    return db.update(table)
      .set({ reviewStatus: status })
      .where(eq(table.id, id));
  }

  async getSftExamples(filters?: { personalityType?: string; feature?: string; reviewStatus?: string }) {
    const examples = await db.select().from(sftTrainingExamples);
    return examples.filter(ex => {
      if (filters?.personalityType && ex.personalityType !== filters.personalityType) return false;
      if (filters?.feature && ex.feature !== filters.feature) return false;
      if (filters?.reviewStatus && ex.reviewStatus !== filters.reviewStatus) return false;
      return true;
    });
  }

  async getDpoExamples(filters?: { personalityType?: string; feature?: string; reviewStatus?: string }) {
    const examples = await db.select().from(dpoTrainingExamples);
    return examples.filter(ex => {
      if (filters?.personalityType && ex.personalityType !== filters.personalityType) return false;
      if (filters?.feature && ex.feature !== filters.feature) return false;
      if (filters?.reviewStatus && ex.reviewStatus !== filters.reviewStatus) return false;
      return true;
    });
  }

  async getFineTuningRuns() {
    return db.select().from(fineTuningRuns).orderBy(fineTuningRuns.createdAt);
  }

  async getTrainingStats() {
    const sftExamples = await db.select().from(sftTrainingExamples);
    const dpoExamples = await db.select().from(dpoTrainingExamples);
    const runs = await db.select().from(fineTuningRuns);

    const personalityTypes = Array.from(new Set([...sftExamples.map(e => e.personalityType), ...dpoExamples.map(e => e.personalityType)]));
    
    const stats = {
      totalSftExamples: sftExamples.length,
      approvedSftExamples: sftExamples.filter(e => e.reviewStatus === "approved").length,
      totalDpoExamples: dpoExamples.length,
      approvedDpoExamples: dpoExamples.filter(e => e.reviewStatus === "approved").length,
      totalRuns: runs.length,
      successfulRuns: runs.filter(r => r.status === "succeeded").length,
      latestModel: runs.filter(r => r.status === "succeeded" && r.fineTunedModelId).pop()?.fineTunedModelId || null,
      examplesByPersonality: personalityTypes.map(pt => ({
        personalityType: pt,
        sftCount: sftExamples.filter(e => e.personalityType === pt).length,
        dpoCount: dpoExamples.filter(e => e.personalityType === pt).length,
      })),
    };

    return stats;
  }
}

export const fineTuningService = new FineTuningService();
