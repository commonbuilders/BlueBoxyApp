/**
 * BlueBoxy AI Learning System
 * 
 * This service tracks user feedback and interactions to improve AI recommendations over time.
 * It analyzes patterns and adjusts confidence scores based on what works for each user.
 */

import { db } from '../db';
import { 
  aiRecommendations, 
  aiFeedback, 
  interactionHistory, 
  moodIndicators,
  type InsertAiRecommendation,
  type InsertAiFeedback,
  type InsertInteractionHistory,
  type InsertMoodIndicator,
  type AiRecommendation,
  type AiFeedback,
  type InteractionHistory as InteractionHistoryType,
  type MoodIndicator
} from '@shared/schema';
import { eq, desc, and, gte, sql } from 'drizzle-orm';
import { PersonalityType } from './personality-framework';

export interface FeedbackData {
  userId: number;
  recommendationId?: number;
  personalityType: PersonalityType;
  feature: 'message' | 'date' | 'advice' | 'gift' | 'timing';
  feedback: 'loved' | 'liked' | 'neutral' | 'disliked';
  notes?: string;
  context?: Record<string, any>;
  outcome?: Record<string, any>;
}

export interface LearningInsights {
  successfulPatterns: string[];
  failedPatterns: string[];
  preferredCategories: string[];
  optimalTimings: string[];
  confidenceAdjustment: number;
  recommendations: string[];
}

export interface UserLearningProfile {
  userId: number;
  totalInteractions: number;
  successRate: number;
  preferredFeatures: string[];
  recentMood: string | null;
  interactionPatterns: Record<string, number>;
  lastActivity: Date | null;
}

export class AILearningSystem {
  
  async saveRecommendation(data: InsertAiRecommendation): Promise<number> {
    try {
      const result = await db.insert(aiRecommendations).values(data).returning({ id: aiRecommendations.id });
      return result[0].id;
    } catch (error) {
      console.error('Error saving recommendation:', error);
      throw error;
    }
  }

  async recordFeedback(data: FeedbackData): Promise<void> {
    try {
      const feedbackRecord: InsertAiFeedback = {
        userId: data.userId,
        recommendationId: data.recommendationId || null,
        personalityType: data.personalityType,
        feature: data.feature,
        feedback: data.feedback,
        feedbackNotes: data.notes,
        context: data.context || {},
        outcome: data.outcome || {},
      };

      await db.insert(aiFeedback).values(feedbackRecord);

      if (data.recommendationId) {
        await db.update(aiRecommendations)
          .set({ used: true })
          .where(eq(aiRecommendations.id, data.recommendationId));
      }

      await this.recordInteraction({
        userId: data.userId,
        interactionType: `${data.feature}_feedback`,
        content: data.notes || `User ${data.feedback} the ${data.feature} recommendation`,
        feedback: data.feedback,
        metadata: { recommendationId: data.recommendationId, feature: data.feature },
      });

    } catch (error) {
      console.error('Error recording feedback:', error);
      throw error;
    }
  }

  async recordInteraction(data: InsertInteractionHistory): Promise<void> {
    try {
      await db.insert(interactionHistory).values(data);
    } catch (error) {
      console.error('Error recording interaction:', error);
      throw error;
    }
  }

  async recordMoodIndicator(data: InsertMoodIndicator): Promise<void> {
    try {
      await db.insert(moodIndicators).values(data);
    } catch (error) {
      console.error('Error recording mood indicator:', error);
      throw error;
    }
  }

  async getRecentFeedback(userId: number, limit: number = 20): Promise<AiFeedback[]> {
    try {
      const feedback = await db.select()
        .from(aiFeedback)
        .where(eq(aiFeedback.userId, userId))
        .orderBy(desc(aiFeedback.createdAt))
        .limit(limit);
      return feedback;
    } catch (error) {
      console.error('Error getting recent feedback:', error);
      return [];
    }
  }

  async getInteractionHistory(userId: number, limit: number = 50): Promise<InteractionHistoryType[]> {
    try {
      const history = await db.select()
        .from(interactionHistory)
        .where(eq(interactionHistory.userId, userId))
        .orderBy(desc(interactionHistory.createdAt))
        .limit(limit);
      return history;
    } catch (error) {
      console.error('Error getting interaction history:', error);
      return [];
    }
  }

  async getRecentMoodIndicators(userId: number, days: number = 7): Promise<MoodIndicator[]> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      
      const moods = await db.select()
        .from(moodIndicators)
        .where(and(
          eq(moodIndicators.userId, userId),
          gte(moodIndicators.createdAt, cutoffDate)
        ))
        .orderBy(desc(moodIndicators.createdAt));
      return moods;
    } catch (error) {
      console.error('Error getting mood indicators:', error);
      return [];
    }
  }

  async getUnusedRecommendations(userId: number, feature: string, limit: number = 5): Promise<AiRecommendation[]> {
    try {
      const recommendations = await db.select()
        .from(aiRecommendations)
        .where(and(
          eq(aiRecommendations.userId, userId),
          eq(aiRecommendations.feature, feature),
          eq(aiRecommendations.used, false)
        ))
        .orderBy(desc(aiRecommendations.createdAt))
        .limit(limit);
      return recommendations;
    } catch (error) {
      console.error('Error getting unused recommendations:', error);
      return [];
    }
  }

  async analyzeLearning(userId: number, personalityType: PersonalityType): Promise<LearningInsights> {
    const feedback = await this.getRecentFeedback(userId, 50);
    const interactions = await this.getInteractionHistory(userId, 100);
    
    const successfulPatterns: string[] = [];
    const failedPatterns: string[] = [];
    const categoryScores: Record<string, number> = {};
    const timingScores: Record<string, number> = {};
    
    let positiveCount = 0;
    let totalWithFeedback = 0;

    for (const fb of feedback) {
      totalWithFeedback++;
      const score = this.feedbackToScore(fb.feedback);
      
      if (score >= 0.7) {
        positiveCount++;
        successfulPatterns.push(`${fb.feature}: ${fb.feedback}`);
        categoryScores[fb.feature] = (categoryScores[fb.feature] || 0) + 1;
      } else if (score <= 0.3) {
        failedPatterns.push(`${fb.feature}: ${fb.feedback}`);
      }
    }

    for (const interaction of interactions) {
      const hour = interaction.createdAt ? new Date(interaction.createdAt).getHours() : 12;
      const timeSlot = this.getTimeSlot(hour);
      
      if (interaction.feedback === 'loved' || interaction.feedback === 'liked') {
        timingScores[timeSlot] = (timingScores[timeSlot] || 0) + 1;
      }
    }

    const successRate = totalWithFeedback > 0 ? positiveCount / totalWithFeedback : 0.5;
    const confidenceAdjustment = this.calculateConfidenceAdjustment(successRate, totalWithFeedback);

    const preferredCategories = Object.entries(categoryScores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([cat]) => cat);

    const optimalTimings = Object.entries(timingScores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2)
      .map(([time]) => time);

    const recommendations = this.generateLearningRecommendations(
      successRate,
      preferredCategories,
      failedPatterns,
      personalityType
    );

    return {
      successfulPatterns: successfulPatterns.slice(0, 5),
      failedPatterns: failedPatterns.slice(0, 5),
      preferredCategories,
      optimalTimings,
      confidenceAdjustment,
      recommendations,
    };
  }

  async getUserLearningProfile(userId: number): Promise<UserLearningProfile> {
    const feedback = await this.getRecentFeedback(userId, 100);
    const interactions = await this.getInteractionHistory(userId, 200);
    const moods = await this.getRecentMoodIndicators(userId, 30);

    const positiveCount = feedback.filter(fb => 
      fb.feedback === 'loved' || fb.feedback === 'liked'
    ).length;
    
    const successRate = feedback.length > 0 ? positiveCount / feedback.length : 0;

    const featureCounts: Record<string, number> = {};
    for (const fb of feedback) {
      if (fb.feedback === 'loved' || fb.feedback === 'liked') {
        featureCounts[fb.feature] = (featureCounts[fb.feature] || 0) + 1;
      }
    }
    
    const preferredFeatures = Object.entries(featureCounts)
      .sort(([, a], [, b]) => b - a)
      .map(([feature]) => feature);

    const interactionPatterns: Record<string, number> = {};
    for (const int of interactions) {
      interactionPatterns[int.interactionType] = (interactionPatterns[int.interactionType] || 0) + 1;
    }

    const recentMood = moods.length > 0 ? moods[0].mood : null;
    const lastActivity = interactions.length > 0 ? interactions[0].createdAt : null;

    return {
      userId,
      totalInteractions: interactions.length,
      successRate,
      preferredFeatures,
      recentMood,
      interactionPatterns,
      lastActivity,
    };
  }

  async generateContextHash(userId: number, feature: string): Promise<string> {
    const interactions = await this.getInteractionHistory(userId, 10);
    const mood = await this.getRecentMoodIndicators(userId, 3);
    
    const contextData = {
      userId,
      feature,
      interactionCount: interactions.length,
      recentMood: mood.length > 0 ? mood[0].mood : 'neutral',
      timestamp: Math.floor(Date.now() / (1000 * 60 * 60)),
    };
    
    return Buffer.from(JSON.stringify(contextData)).toString('base64').slice(0, 32);
  }

  private feedbackToScore(feedback: string): number {
    switch (feedback) {
      case 'loved': return 1.0;
      case 'liked': return 0.75;
      case 'neutral': return 0.5;
      case 'disliked': return 0.25;
      default: return 0.5;
    }
  }

  private getTimeSlot(hour: number): string {
    if (hour >= 5 && hour < 9) return 'early_morning';
    if (hour >= 9 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 14) return 'midday';
    if (hour >= 14 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 20) return 'evening';
    if (hour >= 20 && hour < 23) return 'night';
    return 'late_night';
  }

  private calculateConfidenceAdjustment(successRate: number, totalInteractions: number): number {
    if (totalInteractions < 5) return 0;
    
    const deviation = successRate - 0.5;
    const weight = Math.min(totalInteractions / 50, 1);
    
    return deviation * weight * 0.2;
  }

  private generateLearningRecommendations(
    successRate: number,
    preferredCategories: string[],
    failedPatterns: string[],
    personalityType: PersonalityType
  ): string[] {
    const recommendations: string[] = [];

    if (successRate < 0.4) {
      recommendations.push('Consider adjusting message tone or timing');
      recommendations.push(`Focus more on ${personalityType} core needs`);
    } else if (successRate > 0.7) {
      recommendations.push('Current approach is working well - maintain consistency');
    }

    if (preferredCategories.length > 0) {
      recommendations.push(`Continue emphasizing ${preferredCategories[0]} recommendations`);
    }

    const failedFeatures = Array.from(new Set(failedPatterns.map(p => p.split(':')[0])));
    for (let i = 0; i < failedFeatures.length; i++) {
      recommendations.push(`Consider revising approach for ${failedFeatures[i]} recommendations`);
    }

    return recommendations.slice(0, 5);
  }
}

export const aiLearningSystem = new AILearningSystem();
