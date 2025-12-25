import { db } from "../db";
import { sftTrainingExamples, dpoTrainingExamples } from "@shared/schema";
import { PERSONALITY_FRAMEWORK, PersonalityProfile, PersonalityType } from "../ai/personality-framework";

export async function seedTrainingData() {
  console.log("Seeding fine-tuning training data...");

  const sftExamples: Array<{
    personalityType: string;
    feature: string;
    systemPrompt: string;
    userPrompt: string;
    assistantResponse: string;
    source: string;
    reviewStatus: string;
  }> = [];
  
  const dpoExamples: Array<{
    personalityType: string;
    feature: string;
    systemPrompt: string;
    userPrompt: string;
    preferredResponse: string;
    nonPreferredResponse: string;
    preferenceReason: string;
    source: string;
    reviewStatus: string;
  }> = [];

  for (const [type, profile] of Object.entries(PERSONALITY_FRAMEWORK) as [PersonalityType, PersonalityProfile][]) {
    const systemPromptBase = `You are a relationship expert specializing in the ${type} personality type. Their primary love language is ${profile.corePsychology.primaryLoveLanguage}.`;

    sftExamples.push({
      personalityType: type,
      feature: "messages",
      systemPrompt: systemPromptBase,
      userPrompt: `Generate a good morning message for a ${type}.`,
      assistantResponse: profile.messageGuidelines.exampleTemplates.daily_checkins[0] || `Good morning! I hope you have a wonderful day ahead. I'm thinking of you and appreciate everything you bring to my life.`,
      source: "seed",
      reviewStatus: "approved",
    });

    sftExamples.push({
      personalityType: type,
      feature: "messages",
      systemPrompt: systemPromptBase,
      userPrompt: `Generate a romantic evening message for a ${type} who had a stressful day at work.`,
      assistantResponse: profile.messageGuidelines.exampleTemplates.romantic[0] || `I know today was tough. I've been thinking about you and can't wait to see you. Let me take care of everything tonight - you deserve to relax.`,
      source: "seed",
      reviewStatus: "approved",
    });

    sftExamples.push({
      personalityType: type,
      feature: "messages",
      systemPrompt: systemPromptBase,
      userPrompt: `Generate an appreciation message for a ${type}.`,
      assistantResponse: profile.messageGuidelines.exampleTemplates.appreciation[0] || `I just wanted you to know how much I appreciate you. You make my life better in so many ways.`,
      source: "seed",
      reviewStatus: "approved",
    });

    sftExamples.push({
      personalityType: type,
      feature: "advice",
      systemPrompt: `You are a relationship expert specializing in the ${type} personality type. Their attachment style is ${profile.corePsychology.attachmentStyle}.`,
      userPrompt: `My ${type} partner seems distant lately. What should I do?`,
      assistantResponse: `For a ${type} with ${profile.corePsychology.attachmentStyle} attachment style, feeling distant often means they need ${profile.corePsychology.primaryLoveLanguage === "Quality Time" ? "undivided attention and meaningful connection" : profile.corePsychology.primaryLoveLanguage === "Words of Affirmation" ? "verbal reassurance and appreciation" : profile.corePsychology.primaryLoveLanguage === "Acts of Service" ? "practical support and helpful actions" : profile.corePsychology.primaryLoveLanguage === "Physical Touch" ? "physical connection and comfort" : "thoughtful gestures and symbols of love"}. ${profile.conflictResolution.needs[0] || "Give them space to process, then approach calmly."}`,
      source: "seed",
      reviewStatus: "approved",
    });

    sftExamples.push({
      personalityType: type,
      feature: "advice",
      systemPrompt: `You are a relationship expert specializing in the ${type} personality type.`,
      userPrompt: `How often should I text my ${type} partner?`,
      assistantResponse: `For a ${type}, the ideal communication frequency depends on their ${profile.corePsychology.attachmentStyle} attachment style. ${profile.communicationStyle.frequency === "very_high" || profile.communicationStyle.frequency === "high" ? "They appreciate frequent, quality communication - aim for meaningful check-ins 2-3 times daily." : profile.communicationStyle.frequency === "moderate" ? "They prefer balanced communication - regular check-ins with space for independence." : "Less is often more - quality over quantity. 1-2 meaningful messages daily with space for independence."} Best times: morning (${profile.optimalTiming.morningCheckIn.start}:00-${profile.optimalTiming.morningCheckIn.end}:00), evening (${profile.optimalTiming.eveningCheckIn.start}:00-${profile.optimalTiming.eveningCheckIn.end}:00).`,
      source: "seed",
      reviewStatus: "approved",
    });

    sftExamples.push({
      personalityType: type,
      feature: "dates",
      systemPrompt: `You are a relationship expert specializing in the ${type} personality type.`,
      userPrompt: `Suggest a date idea for a ${type}.`,
      assistantResponse: `Perfect date ideas for a ${type}:\n\n${profile.datePreferences.idealActivities.slice(0, 3).map((activity: string, i: number) => `${i + 1}. ${activity}`).join("\n")}\n\nAtmosphere they love: ${profile.datePreferences.atmosphere.slice(0, 3).join(", ")}.\n\nKey tip: ${type}s value ${profile.corePsychology.primaryLoveLanguage}, so incorporate elements of that throughout the date.`,
      source: "seed",
      reviewStatus: "approved",
    });

    sftExamples.push({
      personalityType: type,
      feature: "gifts",
      systemPrompt: `You are a relationship expert specializing in the ${type} personality type.`,
      userPrompt: `What's a good gift for a ${type}?`,
      assistantResponse: `Great gift ideas for a ${type}:\n\n${profile.giftPreferences.meaningfulGifts.slice(0, 4).map((gift: string, i: number) => `${i + 1}. ${gift}`).join("\n")}\n\nExperience gifts they'd love: ${profile.giftPreferences.experienceGifts.slice(0, 2).join(", ")}.\n\nRemember: For a ${type}, the thought and personalization matter most. Connect the gift to something meaningful in your relationship.`,
      source: "seed",
      reviewStatus: "approved",
    });

    const preferredMessage = profile.messageGuidelines.exampleTemplates.daily_checkins[0] || "Good morning! Thinking of you and hoping you have an amazing day.";
    dpoExamples.push({
      personalityType: type,
      feature: "messages",
      systemPrompt: `Generate a check-in message for a ${type}.`,
      userPrompt: `She's in the middle of a big project at work.`,
      preferredResponse: preferredMessage,
      nonPreferredResponse: "Hey, what's up? How's work? Miss you! Text me back when you can. What are you doing later?",
      preferenceReason: `The preferred response respects the ${type}'s ${profile.corePsychology.attachmentStyle} attachment style and ${profile.corePsychology.primaryLoveLanguage} love language, while the non-preferred response is too demanding and doesn't acknowledge her current situation.`,
      source: "seed",
      reviewStatus: "approved",
    });

    dpoExamples.push({
      personalityType: type,
      feature: "advice",
      systemPrompt: `Provide advice for communicating with a ${type}.`,
      userPrompt: `She seems stressed lately. What should I do?`,
      preferredResponse: `When a ${type} is stressed, they typically ${profile.stressResponse.indicators.length > 0 ? `show signs like ${profile.stressResponse.indicators[0]}` : "need support"}. The best approach is: ${profile.stressResponse.supportNeeds[0] || "Be patient and offer gentle support."} Things to avoid: ${profile.stressResponse.avoidActions[0] || "Don't pressure them for immediate responses."}`,
      nonPreferredResponse: "Just give her space and wait for her to come to you. Don't bring up the stress or try to fix anything. She'll figure it out on her own.",
      preferenceReason: `The preferred response is tailored to the ${type}'s specific stress patterns and needs, while the non-preferred response is generic and doesn't account for their personality.`,
      source: "seed",
      reviewStatus: "approved",
    });
  }

  try {
    if (sftExamples.length > 0) {
      await db.insert(sftTrainingExamples).values(sftExamples);
      console.log(`Inserted ${sftExamples.length} SFT training examples`);
    }

    if (dpoExamples.length > 0) {
      await db.insert(dpoTrainingExamples).values(dpoExamples);
      console.log(`Inserted ${dpoExamples.length} DPO training examples`);
    }

    console.log("Training data seeding complete!");
    return { sftCount: sftExamples.length, dpoCount: dpoExamples.length };
  } catch (error) {
    console.error("Error seeding training data:", error);
    throw error;
  }
}
