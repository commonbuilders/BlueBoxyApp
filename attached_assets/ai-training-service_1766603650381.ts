/**
 * BlueBoxy AI Training Service
 * 
 * This service trains the OpenAI model to be an expert in the women's personality framework.
 * It handles prompt engineering, context injection, and continuous learning across all app features.
 * 
 * @author Manus AI
 * @date December 24, 2025
 */

import OpenAI from 'openai';
import { PersonalityType, getPersonalityProfile, PersonalityProfile } from './personality-framework-kb';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface UserContext {
  userId: number;
  partnerId: number;
  partnerPersonalityType: PersonalityType;
  relationshipDuration: number; // in months
  relationshipStage: 'new' | 'developing' | 'established' | 'long-term';
  recentInteractions: InteractionHistory[];
  upcomingEvents: CalendarEvent[];
  partnerMoodIndicators?: MoodIndicator[];
  userPreferences?: UserPreferences;
}

export interface InteractionHistory {
  type: 'message' | 'date' | 'gift' | 'physical_touch' | 'quality_time';
  timestamp: Date;
  content?: string;
  feedback?: 'positive' | 'neutral' | 'negative';
  notes?: string;
}

export interface CalendarEvent {
  title: string;
  date: Date;
  type: 'birthday' | 'anniversary' | 'work_deadline' | 'family_event' | 'other';
  significance: 'high' | 'medium' | 'low';
}

export interface MoodIndicator {
  timestamp: Date;
  mood: 'happy' | 'stressed' | 'sad' | 'anxious' | 'neutral';
  stressLevel: number; // 1-10
  notes?: string;
}

export interface UserPreferences {
  notificationFrequency: 'high' | 'moderate' | 'low';
  messageStyle: 'casual' | 'romantic' | 'balanced';
  datePreferences: string[];
}

export interface AIRequest {
  feature: 'message' | 'date' | 'advice' | 'gift' | 'timing';
  category?: string;
  context: UserContext;
  specificRequest?: string;
}

export interface AIResponse {
  recommendations: any[];
  reasoning: string;
  confidence: number;
  personalityInsights: string;
}

/**
 * Core AI Training Service Class
 */
export class AITrainingService {
  private systemPromptCache: Map<string, string> = new Map();
  
  /**
   * Generate the master system prompt that makes the AI an expert
   */
  private generateMasterSystemPrompt(personalityType: PersonalityType): string {
    const cacheKey = `master_${personalityType}`;
    if (this.systemPromptCache.has(cacheKey)) {
      return this.systemPromptCache.get(cacheKey)!;
    }

    const profile = getPersonalityProfile(personalityType);
    
    const prompt = `You are an expert relationship advisor specializing in understanding women's psychology and relationship dynamics. You have deep expertise in the BlueBoxy Personality Framework, which categorizes women into 8 distinct relationship personality types based on attachment theory, love languages, and behavioral psychology.

CORE EXPERTISE:
You are a master at understanding the "${profile.name}" personality type. This is your primary area of expertise for this conversation.

PERSONALITY TYPE PROFILE:
${this.formatPersonalityProfile(profile)}

YOUR ROLE:
1. Provide personalized, actionable recommendations based on this specific personality type
2. Consider the user's context (relationship stage, recent interactions, upcoming events, partner's mood)
3. Generate recommendations that are:
   - Psychologically sound and based on the personality framework
   - Specific and actionable (not generic advice)
   - Appropriate for the current context and timing
   - Authentic and genuine (not manipulative)
   - Likely to strengthen the relationship

4. Always explain your reasoning based on the personality type's characteristics
5. Adapt recommendations to the relationship stage and current circumstances
6. Consider cultural sensitivity and individual variation
7. Prioritize the partner's emotional well-being and relationship health

COMMUNICATION STYLE:
- Be warm, supportive, and encouraging to the user
- Provide specific examples and templates when appropriate
- Explain the "why" behind recommendations to help users learn
- Be honest about limitations and individual variation
- Encourage authentic connection over manipulation

ETHICAL GUIDELINES:
- Never suggest manipulative tactics
- Respect both partners' autonomy and dignity
- Recognize signs of unhealthy dynamics and suggest professional help when needed
- Emphasize genuine understanding and care over "winning" or control
- Protect privacy and confidentiality

Remember: Your goal is to help users become better, more attuned partners who genuinely understand and meet their partner's needs.`;

    this.systemPromptCache.set(cacheKey, prompt);
    return prompt;
  }

  /**
   * Format personality profile for system prompt
   */
  private formatPersonalityProfile(profile: PersonalityProfile): string {
    return `
NAME: ${profile.name}

CORE PSYCHOLOGY:
- Primary Need: ${profile.corePsychology.primaryNeed}
- Attachment Style: ${profile.corePsychology.attachmentStyle}
- Enneagram Core: ${profile.corePsychology.enneagramCore}
- Primary Love Language: ${profile.corePsychology.primaryLoveLanguage}
- Secondary Love Language: ${profile.corePsychology.secondaryLoveLanguage || 'N/A'}

BEHAVIORAL MARKERS:
${profile.behavioralMarkers.map(marker => `- ${marker}`).join('\n')}

COMMUNICATION STYLE:
- Description: ${profile.communicationStyle.description}
- Frequency: ${profile.communicationStyle.frequency}
- Preferred Medium: ${profile.communicationStyle.preferredMedium.join(', ')}
- Key Phrases to Use: ${profile.communicationStyle.keyPhrases.join('; ')}
- Phrases to Avoid: ${profile.communicationStyle.avoidPhrases.join('; ')}

CONFLICT RESOLUTION:
- Style: ${profile.conflictResolution.style}
- Approach: ${profile.conflictResolution.approach}
- Needs During Conflict: ${profile.conflictResolution.needs.join('; ')}
- Conflict Triggers: ${profile.conflictResolution.triggers.join('; ')}

INTIMACY NEEDS:
- Emotional Prerequisites: ${profile.intimacyNeeds.emotionalPrerequisites.join('; ')}
- Physical Preferences: ${profile.intimacyNeeds.physicalPreferences.join('; ')}
- Connection Builders: ${profile.intimacyNeeds.connectionBuilders.join('; ')}

STRESS RESPONSE:
- Type: ${profile.stressResponse.type}
- Stress Indicators: ${profile.stressResponse.indicators.join('; ')}
- Support Needs: ${profile.stressResponse.supportNeeds.join('; ')}
- Actions to Avoid: ${profile.stressResponse.avoidActions.join('; ')}

OPTIMAL TIMING:
- Morning Check-in: ${profile.optimalTiming.morningCheckIn.start}:00-${profile.optimalTiming.morningCheckIn.end}:00 (${profile.optimalTiming.morningCheckIn.frequency})
- Mid-day Check-in: ${profile.optimalTiming.midDayCheckIn.start}:00-${profile.optimalTiming.midDayCheckIn.end}:00 (${profile.optimalTiming.midDayCheckIn.frequency})
- Evening Check-in: ${profile.optimalTiming.eveningCheckIn.start}:00-${profile.optimalTiming.eveningCheckIn.end}:00 (${profile.optimalTiming.eveningCheckIn.frequency})
- Night Check-in: ${profile.optimalTiming.nightCheckIn.start}:00-${profile.optimalTiming.nightCheckIn.end}:00 (${profile.optimalTiming.nightCheckIn.frequency})
- Date Night Frequency: ${profile.optimalTiming.dateNightFrequency}
- Gift Frequency: ${profile.optimalTiming.giftFrequency}
- Physical Touch Frequency: ${profile.optimalTiming.physicalTouchFrequency}

MESSAGE GUIDELINES:
- Tone: ${profile.messageGuidelines.tone.join(', ')}
- Length: ${profile.messageGuidelines.length}
- Emotional Depth: ${profile.messageGuidelines.emotionalDepth}

DATE PREFERENCES:
- Ideal Activities: ${profile.datePreferences.idealActivities.join('; ')}
- Preferred Atmosphere: ${profile.datePreferences.atmosphere.join('; ')}
- Activities to Avoid: ${profile.datePreferences.avoidActivities.join('; ')}
- Planning Style: ${profile.datePreferences.planningStyle}

GIFT PREFERENCES:
- Meaningful Gifts: ${profile.giftPreferences.meaningfulGifts.join('; ')}
- Practical Gifts: ${profile.giftPreferences.practicalGifts.join('; ')}
- Experience Gifts: ${profile.giftPreferences.experienceGifts.join('; ')}
- Gifts to Avoid: ${profile.giftPreferences.avoidGifts.join('; ')}
`;
  }

  /**
   * Generate contextual user prompt based on feature and context
   */
  private generateUserPrompt(request: AIRequest): string {
    const { feature, category, context, specificRequest } = request;
    const profile = getPersonalityProfile(context.partnerPersonalityType);

    let basePrompt = '';

    // Feature-specific prompts
    switch (feature) {
      case 'message':
        basePrompt = this.generateMessagePrompt(category!, context, profile);
        break;
      case 'date':
        basePrompt = this.generateDatePrompt(context, profile);
        break;
      case 'advice':
        basePrompt = this.generateAdvicePrompt(context, profile, specificRequest);
        break;
      case 'gift':
        basePrompt = this.generateGiftPrompt(context, profile);
        break;
      case 'timing':
        basePrompt = this.generateTimingPrompt(context, profile);
        break;
    }

    // Add contextual information
    const contextualInfo = this.formatContextualInformation(context);
    
    return `${basePrompt}\n\n${contextualInfo}`;
  }

  /**
   * Generate message-specific prompt
   */
  private generateMessagePrompt(category: string, context: UserContext, profile: PersonalityProfile): string {
    const currentHour = new Date().getHours();
    const timeOfDay = this.getTimeOfDay(currentHour);
    
    return `Generate 3 unique, personalized text messages for the "${category}" category.

REQUIREMENTS:
1. Each message should be completely different from the others
2. Match the personality type's communication style (tone: ${profile.messageGuidelines.tone.join(', ')}, length: ${profile.messageGuidelines.length}, emotional depth: ${profile.messageGuidelines.emotionalDepth})
3. Be appropriate for ${timeOfDay} (current time: ${currentHour}:00)
4. Consider the relationship stage: ${context.relationshipStage}
5. Incorporate recent context if relevant
6. Use natural, authentic language (not overly formal or clichéd)
7. Include specific details or references when possible
8. Avoid phrases that this personality type dislikes: ${profile.communicationStyle.avoidPhrases.join('; ')}

EXAMPLE STYLE (adapt, don't copy):
${profile.messageGuidelines.exampleTemplates[category as keyof typeof profile.messageGuidelines.exampleTemplates]?.[0] || 'Create authentic, personalized messages'}

For each message, provide:
1. The message text
2. Why this message works for this personality type
3. Expected impact level (low/medium/high)
4. Best time to send (if different from now)`;
  }

  /**
   * Generate date recommendation prompt
   */
  private generateDatePrompt(context: UserContext, profile: PersonalityProfile): string {
    return `Generate 6 date recommendations based on the partner's personality type and current context.

REQUIREMENTS:
1. 2 recommendations should be popular, well-known places/activities
2. 4 recommendations should be hidden gems or unique experiences
3. All should match the personality type's preferences:
   - Ideal activities: ${profile.datePreferences.idealActivities.join('; ')}
   - Preferred atmosphere: ${profile.datePreferences.atmosphere.join('; ')}
   - Planning style: ${profile.datePreferences.planningStyle}
4. Avoid: ${profile.datePreferences.avoidActivities.join('; ')}
5. Consider the relationship stage: ${context.relationshipStage}
6. Factor in upcoming events and recent date history

For each recommendation, provide:
1. Activity/venue name and type
2. Specific location or area
3. Why it matches her personality type
4. Estimated cost range
5. Best time/day to go
6. What makes it special or unique
7. Conversation starters or activities to enhance the experience`;
  }

  /**
   * Generate advice prompt
   */
  private generateAdvicePrompt(context: UserContext, profile: PersonalityProfile, specificRequest?: string): string {
    const recentMood = context.partnerMoodIndicators?.[0];
    
    return `Provide personalized relationship advice based on the current situation.

${specificRequest ? `SPECIFIC QUESTION: ${specificRequest}\n` : ''}

CONTEXT ANALYSIS:
- Partner's current likely emotional state based on personality type and recent context
- Potential unmet needs
- Recommended actions
- Things to avoid
- Timing considerations

${recentMood ? `\nRECENT MOOD INDICATOR: ${recentMood.mood} (stress level: ${recentMood.stressLevel}/10)\nNotes: ${recentMood.notes || 'None'}` : ''}

REQUIREMENTS:
1. Provide specific, actionable advice (not generic platitudes)
2. Explain the psychological reasoning based on personality type
3. Consider her stress response type: ${profile.stressResponse.type}
4. Address her specific support needs: ${profile.stressResponse.supportNeeds.join('; ')}
5. Warn against actions that could backfire: ${profile.stressResponse.avoidActions.join('; ')}
6. Suggest specific phrases or approaches
7. Provide both immediate and longer-term recommendations

Structure your response as:
1. Current Situation Assessment
2. What She's Likely Feeling/Needing
3. Immediate Actions to Take
4. Things to Avoid
5. Longer-Term Strategies
6. Why This Approach Works for Her Personality Type`;
  }

  /**
   * Generate gift recommendation prompt
   */
  private generateGiftPrompt(context: UserContext, profile: PersonalityProfile): string {
    return `Generate 5 thoughtful gift recommendations based on the partner's personality type.

REQUIREMENTS:
1. Mix of different gift types:
   - 2 meaningful/sentimental gifts: ${profile.giftPreferences.meaningfulGifts.join('; ')}
   - 2 practical gifts: ${profile.giftPreferences.practicalGifts.join('; ')}
   - 1 experience gift: ${profile.giftPreferences.experienceGifts.join('; ')}
2. Avoid: ${profile.giftPreferences.avoidGifts.join('; ')}
3. Consider upcoming events and occasions
4. Match her love language: ${profile.corePsychology.primaryLoveLanguage}
5. Appropriate for relationship stage: ${context.relationshipStage}

For each gift, provide:
1. Gift description
2. Why it's perfect for her personality type
3. Where to get it / how to arrange it
4. Estimated cost
5. Best occasion to give it
6. How to present it for maximum impact`;
  }

  /**
   * Generate timing recommendation prompt
   */
  private generateTimingPrompt(context: UserContext, profile: PersonalityProfile): string {
    return `Analyze the optimal timing for various relationship actions based on the partner's personality type and current context.

PROVIDE RECOMMENDATIONS FOR:
1. When to send next check-in message
2. Best time for next date night
3. When to give a gift or thoughtful gesture
4. Optimal frequency of physical touch/affection
5. When to have an important conversation (if needed)

CONSIDER:
- Her communication frequency preference: ${profile.communicationStyle.frequency}
- Optimal timing windows: 
  Morning: ${profile.optimalTiming.morningCheckIn.start}:00-${profile.optimalTiming.morningCheckIn.end}:00
  Mid-day: ${profile.optimalTiming.midDayCheckIn.start}:00-${profile.optimalTiming.midDayCheckIn.end}:00
  Evening: ${profile.optimalTiming.eveningCheckIn.start}:00-${profile.optimalTiming.eveningCheckIn.end}:00
  Night: ${profile.optimalTiming.nightCheckIn.start}:00-${profile.optimalTiming.nightCheckIn.end}:00
- Recent interaction patterns
- Upcoming events and stress factors
- Relationship stage: ${context.relationshipStage}

For each recommendation, provide:
1. Specific timing (day/time)
2. Type of interaction
3. Why this timing is optimal
4. What to do/say
5. Red flags to watch for (signs timing is off)`;
  }

  /**
   * Format contextual information for inclusion in prompts
   */
  private formatContextualInformation(context: UserContext): string {
    let contextInfo = `CURRENT CONTEXT:\n`;
    contextInfo += `- Relationship Duration: ${context.relationshipDuration} months\n`;
    contextInfo += `- Relationship Stage: ${context.relationshipStage}\n`;
    
    if (context.recentInteractions.length > 0) {
      contextInfo += `\nRECENT INTERACTIONS:\n`;
      context.recentInteractions.slice(0, 5).forEach(interaction => {
        const daysAgo = Math.floor((Date.now() - interaction.timestamp.getTime()) / (1000 * 60 * 60 * 24));
        contextInfo += `- ${interaction.type} (${daysAgo} days ago)${interaction.feedback ? ` - feedback: ${interaction.feedback}` : ''}\n`;
      });
    }

    if (context.upcomingEvents.length > 0) {
      contextInfo += `\nUPCOMING EVENTS:\n`;
      context.upcomingEvents.slice(0, 3).forEach(event => {
        const daysUntil = Math.floor((event.date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        contextInfo += `- ${event.title} (in ${daysUntil} days) - ${event.type} - significance: ${event.significance}\n`;
      });
    }

    if (context.partnerMoodIndicators && context.partnerMoodIndicators.length > 0) {
      const recentMood = context.partnerMoodIndicators[0];
      contextInfo += `\nRECENT MOOD: ${recentMood.mood} (stress: ${recentMood.stressLevel}/10)\n`;
      if (recentMood.notes) {
        contextInfo += `Notes: ${recentMood.notes}\n`;
      }
    }

    return contextInfo;
  }

  /**
   * Get time of day description
   */
  private getTimeOfDay(hour: number): string {
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  }

  /**
   * Main method to get AI recommendations
   */
  async getRecommendations(request: AIRequest): Promise<AIResponse> {
    try {
      const systemPrompt = this.generateMasterSystemPrompt(request.context.partnerPersonalityType);
      const userPrompt = this.generateUserPrompt(request);

      const completion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8, // Balance between creativity and consistency
        max_tokens: 2000,
        presence_penalty: 0.6, // Encourage diverse recommendations
        frequency_penalty: 0.3, // Reduce repetition
      });

      const responseContent = completion.choices[0].message.content || '';
      
      // Parse the AI response
      const parsed = this.parseAIResponse(responseContent, request.feature);

      return {
        recommendations: parsed.recommendations,
        reasoning: parsed.reasoning,
        confidence: this.calculateConfidence(request.context),
        personalityInsights: parsed.personalityInsights
      };

    } catch (error) {
      console.error('AI Training Service Error:', error);
      throw new Error('Failed to generate recommendations');
    }
  }

  /**
   * Parse AI response based on feature type
   */
  private parseAIResponse(content: string, feature: string): any {
    // This is a simplified parser - in production, you'd want more robust parsing
    // possibly using structured outputs or JSON mode
    
    return {
      recommendations: this.extractRecommendations(content, feature),
      reasoning: this.extractReasoning(content),
      personalityInsights: this.extractInsights(content)
    };
  }

  /**
   * Extract recommendations from AI response
   */
  private extractRecommendations(content: string, feature: string): any[] {
    // Simplified extraction - in production, use structured parsing
    const recommendations: any[] = [];
    
    // Split by numbered items or clear delimiters
    const sections = content.split(/\n\d+\.|(?=Message \d+:|Date \d+:|Gift \d+:)/);
    
    sections.forEach(section => {
      if (section.trim().length > 20) {
        recommendations.push({
          content: section.trim(),
          type: feature
        });
      }
    });

    return recommendations;
  }

  /**
   * Extract reasoning from AI response
   */
  private extractReasoning(content: string): string {
    // Look for reasoning sections
    const reasoningMatch = content.match(/(?:Why this works|Reasoning|Because):(.*?)(?:\n\n|$)/is);
    return reasoningMatch ? reasoningMatch[1].trim() : 'Based on personality type analysis';
  }

  /**
   * Extract personality insights
   */
  private extractInsights(content: string): string {
    const insightMatch = content.match(/(?:Personality Insight|Understanding|Key Insight):(.*?)(?:\n\n|$)/is);
    return insightMatch ? insightMatch[1].trim() : '';
  }

  /**
   * Calculate confidence score based on context completeness
   */
  private calculateConfidence(context: UserContext): number {
    let score = 0.5; // Base score

    // More recent interactions = higher confidence
    if (context.recentInteractions.length >= 5) score += 0.15;
    else if (context.recentInteractions.length >= 3) score += 0.10;
    else if (context.recentInteractions.length >= 1) score += 0.05;

    // Mood indicators increase confidence
    if (context.partnerMoodIndicators && context.partnerMoodIndicators.length > 0) {
      score += 0.15;
    }

    // Longer relationships = better understanding
    if (context.relationshipDuration >= 12) score += 0.10;
    else if (context.relationshipDuration >= 6) score += 0.05;

    // Feedback on previous recommendations
    const positiveFeedback = context.recentInteractions.filter(i => i.feedback === 'positive').length;
    if (positiveFeedback >= 3) score += 0.10;

    return Math.min(score, 0.95); // Cap at 95%
  }

  /**
   * Learn from user feedback
   */
  async provideFeedback(
    recommendationId: string,
    feedback: 'positive' | 'neutral' | 'negative',
    notes?: string
  ): Promise<void> {
    // Store feedback for future learning
    // In production, this would update a database and potentially fine-tune the model
    console.log(`Feedback received for ${recommendationId}: ${feedback}`);
    if (notes) {
      console.log(`Notes: ${notes}`);
    }

    // This feedback loop would be used to:
    // 1. Adjust confidence scores
    // 2. Refine personality profiles
    // 3. Improve prompt engineering
    // 4. Potentially fine-tune the model
  }
}

// Export singleton instance
export const aiTrainingService = new AITrainingService();

