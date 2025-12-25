# BlueBoxy AI Fine-Tuning Implementation Guide

## Document Version: 1.0
## Date: December 25, 2025
## Author: Manus AI

---

## 1. Introduction

This document provides a step-by-step guide for implementing the fine-tuning strategy outlined in the "BlueBoxy AI Model Fine-Tuning Strategy" document. This guide is intended for the backend development team and assumes a working knowledge of Node.js, TypeScript, and the OpenAI API.

## 2. Prerequisites

*   Node.js v18+
*   TypeScript v5+
*   An active OpenAI API key with fine-tuning access
*   A PostgreSQL database for storing training data

## 3. Data Preparation

### 3.1. Database Schema

Create the following tables in your PostgreSQL database:

**`sft_training_examples`**

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Unique identifier |
| `personality_type` | `VARCHAR(255)` | The personality type this example applies to |
| `feature` | `VARCHAR(255)` | The feature this example is for (e.g., "messages", "advice") |
| `system_prompt` | `TEXT` | The system prompt for the example |
| `user_prompt` | `TEXT` | The user prompt for the example |
| `assistant_response` | `TEXT` | The ideal assistant response |

**`dpo_training_examples`**

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `SERIAL PRIMARY KEY` | Unique identifier |
| `personality_type` | `VARCHAR(255)` | The personality type this example applies to |
| `feature` | `VARCHAR(255)` | The feature this example is for (e.g., "messages", "advice") |
| `system_prompt` | `TEXT` | The system prompt for the example |
| `user_prompt` | `TEXT` | The user prompt for the example |
| `preferred_response` | `TEXT` | The preferred assistant response |
| `non_preferred_response` | `TEXT` | The non-preferred assistant response |

### 3.2. Data Formatting Script

Create a TypeScript script (`format-data.ts`) that reads from the database and generates the JSONL files for training.

```typescript
// format-data.ts
import { Pool } from 'pg';
import * as fs from 'fs';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function formatSFTData() {
  const res = await pool.query('SELECT * FROM sft_training_examples');
  const data = res.rows.map(row => ({
    messages: [
      { role: 'system', content: row.system_prompt },
      { role: 'user', content: row.user_prompt },
      { role: 'assistant', content: row.assistant_response },
    ],
  }));
  fs.writeFileSync('sft_training_data.jsonl', data.map(JSON.stringify).join('\n'));
}

async function formatDPOData() {
  const res = await pool.query('SELECT * FROM dpo_training_examples');
  const data = res.rows.map(row => ({
    input: {
      messages: [
        { role: 'system', content: row.system_prompt },
        { role: 'user', content: row.user_prompt },
      ],
    },
    preferred_output: [{ role: 'assistant', content: row.preferred_response }],
    non_preferred_output: [{ role: 'assistant', content: row.non_preferred_response }],
  }));
  fs.writeFileSync('dpo_training_data.jsonl', data.map(JSON.stringify).join('\n'));
}

formatSFTData();
formatDPOData();
```

## 4. Fine-Tuning Job Creation

Create a TypeScript script (`run-fine-tuning.ts`) to upload the data and create the fine-tuning jobs.

```typescript
// run-fine-tuning.ts
import OpenAI from 'openai';
import * as fs from 'fs';

const openai = new OpenAI();

async function runFineTuning() {
  // 1. Upload SFT data
  const sftFile = await openai.files.create({
    file: fs.createReadStream('sft_training_data.jsonl'),
    purpose: 'fine-tune',
  });

  // 2. Create SFT job
  const sftJob = await openai.fineTuning.jobs.create({
    training_file: sftFile.id,
    model: 'gpt-4.1-2025-04-14',
  });

  console.log('SFT Job ID:', sftJob.id);

  // Wait for SFT job to complete...

  // 3. Upload DPO data
  const dpoFile = await openai.files.create({
    file: fs.createReadStream('dpo_training_data.jsonl'),
    purpose: 'fine-tune',
  });

  // 4. Create DPO job
  const dpoJob = await openai.fineTuning.jobs.create({
    training_file: dpoFile.id,
    model: sftJob.fine_tuned_model, // Use the SFT model as the base
    method: {
      type: 'dpo',
      dpo: {
        hyperparameters: { beta: 0.1 },
      },
    },
  });

  console.log('DPO Job ID:', dpoJob.id);
}

runFineTuning();
```

## 5. API Integration

Update your backend API to use the fine-tuned model.

```typescript
// api.ts
import OpenAI from 'openai';

const openai = new OpenAI();

const FINE_TUNED_MODEL_ID = 'your-fine-tuned-model-id'; // From the DPO job

app.post('/api/generate-message', async (req, res) => {
  const { personalityType, prompt } = req.body;

  const completion = await openai.chat.completions.create({
    model: FINE_TUNED_MODEL_ID,
    messages: [
      { role: 'system', content: `You are a relationship expert specializing in the ${personalityType} personality type.` },
      { role: 'user', content: prompt },
    ],
  });

  res.json({ message: completion.choices[0].message.content });
});
```

## 6. Feedback Loop

Create an API endpoint to receive user feedback.

```typescript
// api.ts
app.post('/api/feedback', async (req, res) => {
  const { messageId, rating } = req.body;

  // Store feedback in the database
  // ...

  res.status(200).send();
});
```

This feedback can then be used to create new training examples and further improve the model.

---

