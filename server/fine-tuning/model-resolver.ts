import { db } from "../db";
import { fineTuningRuns } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export class ModelResolver {
  private cachedModel: string | null = null;
  private cacheExpiry: number = 0;
  private cacheDurationMs = 5 * 60 * 1000;

  async getModel(feature?: string): Promise<string> {
    const now = Date.now();
    
    if (this.cachedModel && now < this.cacheExpiry) {
      return this.cachedModel;
    }

    try {
      const runs = await db.select()
        .from(fineTuningRuns)
        .where(eq(fineTuningRuns.status, "succeeded"))
        .orderBy(desc(fineTuningRuns.completedAt));

      const dpoRun = runs.find(r => r.phase === "dpo" && r.fineTunedModelId);
      if (dpoRun?.fineTunedModelId) {
        this.cachedModel = dpoRun.fineTunedModelId;
        this.cacheExpiry = now + this.cacheDurationMs;
        return this.cachedModel;
      }

      const sftRun = runs.find(r => r.phase === "sft" && r.fineTunedModelId);
      if (sftRun?.fineTunedModelId) {
        this.cachedModel = sftRun.fineTunedModelId;
        this.cacheExpiry = now + this.cacheDurationMs;
        return this.cachedModel;
      }
    } catch (error) {
      console.error("Error resolving fine-tuned model:", error);
    }

    return "gpt-4o";
  }

  async isFineTunedModelAvailable(): Promise<boolean> {
    const model = await this.getModel();
    return model !== "gpt-4o";
  }

  clearCache() {
    this.cachedModel = null;
    this.cacheExpiry = 0;
  }
}

export const modelResolver = new ModelResolver();
