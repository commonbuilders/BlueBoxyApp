/**
 * BlueBoxy AI Orchestrator
 * 
 * This is the main coordinator for all AI services. It handles:
 * - Routing requests to appropriate services
 * - Coordinating between personality framework, training, and learning systems
 * - Providing a unified API for the rest of the application
 */

import { PersonalityType, getPersonalityProfile, getAllPersonalityTypes, PersonalityProfile, normalizePersonalityType } from './personality-framework';
import { aiTrainingService, AIResponse, UserContext } from './training-service';
import { aiLearningSystem, FeedbackData, LearningInsights, UserLearningProfile } from './learning-system';
import { db } from '../db';
import { users, calendarEvents, aiRecommendations } from '@shared/schema';
import { eq, desc, gte } from 'drizzle-orm';

export interface OrchestrationRequest {
  userId: number;
  feature: 'message' | 'date' | 'advice' | 'gift' | 'timing' | 'personality';
  category?: string;
  specificRequest?: string;
  includeContext?: boolean;
}

export interface OrchestrationResponse {
  success: boolean;
  data: any;
  metadata: {
    personalityType: PersonalityType;
    confidence: number;
    learningApplied: boolean;
    contextUsed: string[];
  };
  error?: string;
}

export interface PersonalityAnalysis {
  personalityType: PersonalityType;
  profile: PersonalityProfile;
  insights: {
    primaryStrengths: string[];
    communicationTips: string[];
    warningsToAvoid: string[];
    optimalApproach: string;
  };
}

export class AIOrchestrator {
  
  async processRequest(request: OrchestrationRequest): Promise<OrchestrationResponse> {
    try {
      const user = await this.getUserData(request.userId);
      if (!user) {
        return this.errorResponse('User not found');
      }

      const personalityType = normalizePersonalityType(user.personalityType || 'nurturing_connector');
      
      const contextUsed: string[] = [];
      let learningApplied = false;

      let learningProfile: UserLearningProfile | null = null;
      if (request.includeContext !== false) {
        learningProfile = await aiLearningSystem.getUserLearningProfile(request.userId);
        if (learningProfile.totalInteractions > 0) {
          learningApplied = true;
          contextUsed.push('learning_history');
        }
      }

      const userContext = await this.buildUserContext(request.userId, user, personalityType);
      if (userContext.recentInteractions.length > 0) contextUsed.push('recent_interactions');
      if (userContext.upcomingEvents.length > 0) contextUsed.push('upcoming_events');
      if (userContext.partnerMoodIndicators && userContext.partnerMoodIndicators.length > 0) {
        contextUsed.push('mood_indicators');
      }

      let response: AIResponse;

      switch (request.feature) {
        case 'message':
          response = await aiTrainingService.generateMessage(
            request.category || 'daily_checkins',
            personalityType,
            user.partnerName || 'Partner',
            userContext
          );
          break;
          
        case 'date':
          response = await aiTrainingService.generateDateRecommendations(
            personalityType,
            user.partnerName || 'Partner',
            userContext
          );
          break;
          
        case 'advice':
          response = await aiTrainingService.generateAdvice(
            personalityType,
            user.partnerName || 'Partner',
            request.specificRequest,
            userContext
          );
          break;
          
        case 'gift':
          response = await aiTrainingService.getRecommendations({
            feature: 'gift',
            context: userContext,
          });
          break;
          
        case 'timing':
          response = await aiTrainingService.getRecommendations({
            feature: 'timing',
            context: userContext,
          });
          break;
          
        case 'personality':
          const analysis = await this.analyzePersonality(personalityType);
          return {
            success: true,
            data: analysis,
            metadata: {
              personalityType,
              confidence: 1.0,
              learningApplied: false,
              contextUsed: [],
            },
          };
          
        default:
          return this.errorResponse(`Unknown feature: ${request.feature}`);
      }

      if (response.recommendations.length > 0) {
        await this.saveRecommendations(request.userId, request.feature, request.category, personalityType, response);
      }

      let adjustedConfidence = response.confidence;
      if (learningApplied && learningProfile) {
        adjustedConfidence = Math.min(
          adjustedConfidence + (learningProfile.successRate - 0.5) * 0.2,
          0.98
        );
      }

      return {
        success: true,
        data: {
          recommendations: response.recommendations,
          reasoning: response.reasoning,
          personalityInsights: response.personalityInsights,
        },
        metadata: {
          personalityType,
          confidence: adjustedConfidence,
          learningApplied,
          contextUsed,
        },
      };

    } catch (error) {
      console.error('AI Orchestrator Error:', error);
      return this.errorResponse(error instanceof Error ? error.message : 'Unknown error');
    }
  }

  async recordFeedback(data: FeedbackData): Promise<void> {
    await aiLearningSystem.recordFeedback(data);
  }

  async getLearningInsights(userId: number): Promise<LearningInsights | null> {
    try {
      const user = await this.getUserData(userId);
      if (!user) return null;
      
      const personalityType = normalizePersonalityType(user.personalityType || 'nurturing_connector');
      return await aiLearningSystem.analyzeLearning(userId, personalityType);
    } catch (error) {
      console.error('Error getting learning insights:', error);
      return null;
    }
  }

  async analyzePersonality(personalityType: PersonalityType): Promise<PersonalityAnalysis> {
    const profile = getPersonalityProfile(personalityType);
    
    return {
      personalityType,
      profile,
      insights: {
        primaryStrengths: [
          `Primary love language: ${profile.corePsychology.primaryLoveLanguage}`,
          `Communication style: ${profile.communicationStyle.description}`,
          `Best connecting through: ${profile.intimacyNeeds.connectionBuilders.slice(0, 2).join(' and ')}`,
        ],
        communicationTips: [
          `Use phrases like: "${profile.communicationStyle.keyPhrases[0]}"`,
          `Preferred message length: ${profile.messageGuidelines.length}`,
          `Tone should be: ${profile.messageGuidelines.tone.join(', ')}`,
        ],
        warningsToAvoid: [
          ...profile.communicationStyle.avoidPhrases.slice(0, 2),
          ...profile.stressResponse.avoidActions.slice(0, 2),
        ],
        optimalApproach: this.generateOptimalApproach(profile),
      },
    };
  }

  async getAllPersonalityProfiles(): Promise<{ type: PersonalityType; name: string; summary: string }[]> {
    return getAllPersonalityTypes().map(type => {
      const profile = getPersonalityProfile(type);
      return {
        type,
        name: profile.name,
        summary: `${profile.corePsychology.primaryNeed} • ${profile.corePsychology.primaryLoveLanguage}`,
      };
    });
  }

  async getOptimalNotificationTiming(userId: number): Promise<{
    nextCheckIn: string;
    frequency: string;
    quietHours: { start: string; end: string };
  }> {
    const user = await this.getUserData(userId);
    if (!user) {
      return {
        nextCheckIn: '09:00',
        frequency: 'moderate',
        quietHours: { start: '22:00', end: '07:00' },
      };
    }

    const personalityType = normalizePersonalityType(user.personalityType || 'nurturing_connector');
    const profile = getPersonalityProfile(personalityType);
    
    const currentHour = new Date().getHours();
    let nextCheckIn: string;
    
    if (currentHour < profile.optimalTiming.morningCheckIn.end) {
      nextCheckIn = `${profile.optimalTiming.morningCheckIn.start}:00`;
    } else if (currentHour < profile.optimalTiming.midDayCheckIn.end) {
      nextCheckIn = `${profile.optimalTiming.midDayCheckIn.start}:00`;
    } else if (currentHour < profile.optimalTiming.eveningCheckIn.end) {
      nextCheckIn = `${profile.optimalTiming.eveningCheckIn.start}:00`;
    } else {
      nextCheckIn = `${profile.optimalTiming.morningCheckIn.start}:00`;
    }

    return {
      nextCheckIn,
      frequency: profile.communicationStyle.frequency,
      quietHours: { start: '22:00', end: '07:00' },
    };
  }

  private async getUserData(userId: number): Promise<any | null> {
    try {
      const userResults = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      return userResults[0] || null;
    } catch (error) {
      console.error('Error fetching user:', error);
      return null;
    }
  }

  private async buildUserContext(
    userId: number,
    user: any,
    personalityType: PersonalityType
  ): Promise<UserContext> {
    const interactions = await aiLearningSystem.getInteractionHistory(userId, 20);
    const moods = await aiLearningSystem.getRecentMoodIndicators(userId, 7);
    
    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    let upcomingEvents: { title: string; date: Date; type: any; significance: any }[] = [];
    try {
      const events = await db.select()
        .from(calendarEvents)
        .where(eq(calendarEvents.userId, userId))
        .limit(10);
      
      upcomingEvents = events
        .filter(e => e.startTime && new Date(e.startTime) >= now && new Date(e.startTime) <= thirtyDaysFromNow)
        .map(e => ({
          title: e.title,
          date: new Date(e.startTime!),
          type: e.eventType || 'other',
          significance: 'medium' as const,
        }));
    } catch (error) {
      console.error('Error fetching calendar events:', error);
    }

    const relationshipMonths = this.calculateRelationshipMonths(user);
    const relationshipStage = this.determineRelationshipStage(relationshipMonths, user.isMarried);

    return {
      userId,
      partnerName: user.partnerName || 'Partner',
      partnerPersonalityType: personalityType,
      relationshipDuration: relationshipMonths,
      relationshipStage,
      isMarried: user.isMarried || false,
      recentInteractions: interactions.map(i => ({
        type: this.mapInteractionType(i.interactionType),
        timestamp: i.createdAt ? new Date(i.createdAt) : new Date(),
        content: i.content || undefined,
        feedback: this.mapFeedback(i.feedback),
        notes: i.notes || undefined,
      })),
      upcomingEvents,
      partnerMoodIndicators: moods.map(m => ({
        timestamp: m.createdAt ? new Date(m.createdAt) : new Date(),
        mood: m.mood as any,
        stressLevel: m.stressLevel || 5,
        notes: m.notes || undefined,
      })),
    };
  }

  private calculateRelationshipMonths(user: any): number {
    let startDate: Date | null = null;
    
    if (user.marriageDate) {
      startDate = new Date(user.marriageDate);
    } else if (user.relationshipStartDate) {
      startDate = new Date(user.relationshipStartDate);
    }
    
    if (!startDate) return 6;
    
    const now = new Date();
    const months = (now.getFullYear() - startDate.getFullYear()) * 12 + 
                   (now.getMonth() - startDate.getMonth());
    return Math.max(months, 1);
  }

  private determineRelationshipStage(months: number, isMarried: boolean): 'new' | 'developing' | 'established' | 'long-term' {
    if (isMarried) {
      if (months < 12) return 'developing';
      if (months < 36) return 'established';
      return 'long-term';
    }
    
    if (months < 3) return 'new';
    if (months < 12) return 'developing';
    if (months < 24) return 'established';
    return 'long-term';
  }

  private mapInteractionType(type: string): 'message' | 'date' | 'gift' | 'physical_touch' | 'quality_time' {
    if (type.includes('message')) return 'message';
    if (type.includes('date') || type.includes('activity')) return 'date';
    if (type.includes('gift')) return 'gift';
    if (type.includes('physical') || type.includes('touch')) return 'physical_touch';
    return 'quality_time';
  }

  private mapFeedback(feedback: string | null): 'positive' | 'neutral' | 'negative' | undefined {
    if (!feedback) return undefined;
    if (feedback === 'loved' || feedback === 'liked') return 'positive';
    if (feedback === 'disliked') return 'negative';
    return 'neutral';
  }

  private async saveRecommendations(
    userId: number,
    feature: string,
    category: string | undefined,
    personalityType: PersonalityType,
    response: AIResponse
  ): Promise<void> {
    try {
      const contextHash = await aiLearningSystem.generateContextHash(userId, feature);
      
      await aiLearningSystem.saveRecommendation({
        userId,
        feature,
        category: category || null,
        personalityType,
        content: response.recommendations,
        reasoning: response.reasoning,
        confidence: response.confidence,
        contextHash,
        personalityInsights: response.personalityInsights,
        used: false,
      });
    } catch (error) {
      console.error('Error saving recommendations:', error);
    }
  }

  private generateOptimalApproach(profile: PersonalityProfile): string {
    const loveLanguage = profile.corePsychology.primaryLoveLanguage;
    const attachment = profile.corePsychology.attachmentStyle;
    const need = profile.corePsychology.primaryNeed;
    
    let approach = `Focus on ${need.toLowerCase()} through `;
    
    switch (loveLanguage) {
      case 'Words of Affirmation':
        approach += 'sincere verbal appreciation and acknowledgment';
        break;
      case 'Quality Time':
        approach += 'dedicated, undistracted time together';
        break;
      case 'Acts of Service':
        approach += 'helpful actions that lighten her load';
        break;
      case 'Physical Touch':
        approach += 'appropriate physical affection and closeness';
        break;
      case 'Receiving Gifts':
        approach += 'thoughtful, meaningful gifts and gestures';
        break;
    }
    
    approach += `. Given her ${attachment.toLowerCase()} attachment style, `;
    
    if (attachment.includes('Secure')) {
      approach += 'maintain consistent, open communication.';
    } else if (attachment.includes('Anxious')) {
      approach += 'provide frequent reassurance and reliability.';
    } else if (attachment.includes('Avoidant')) {
      approach += 'respect her need for independence while staying connected.';
    } else {
      approach += 'build trust through patience and consistency.';
    }
    
    return approach;
  }

  private errorResponse(message: string): OrchestrationResponse {
    return {
      success: false,
      data: null,
      metadata: {
        personalityType: PersonalityType.NURTURING_CONNECTOR,
        confidence: 0,
        learningApplied: false,
        contextUsed: [],
      },
      error: message,
    };
  }
}

export const aiOrchestrator = new AIOrchestrator();
