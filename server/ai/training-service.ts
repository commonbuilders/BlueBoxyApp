/**
 * BlueBoxy AI Training Service
 * 
 * This service trains the OpenAI model to be an expert in the women's personality framework.
 * It handles prompt engineering, context injection, and sophisticated AI interactions.
 */

import OpenAI from 'openai';
import { PersonalityType, getPersonalityProfile, PersonalityProfile } from './personality-framework';
import { modelResolver } from '../fine-tuning/model-resolver';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface UserContext {
  userId: number;
  partnerName: string;
  partnerPersonalityType: PersonalityType;
  relationshipDuration: number;
  relationshipStage: 'new' | 'developing' | 'established' | 'long-term';
  isMarried: boolean;
  recentInteractions: InteractionHistory[];
  upcomingEvents: CalendarEvent[];
  partnerMoodIndicators?: MoodIndicator[];
  userPreferences?: UserPreferencesContext;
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
  stressLevel: number;
  notes?: string;
}

export interface UserPreferencesContext {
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

export class AITrainingService {
  private systemPromptCache: Map<string, string> = new Map();
  
  private generateMasterSystemPrompt(personalityType: PersonalityType): string {
    const cacheKey = `master_${personalityType}`;
    if (this.systemPromptCache.has(cacheKey)) {
      return this.systemPromptCache.get(cacheKey)!;
    }

    const profile = getPersonalityProfile(personalityType);
    
    const prompt = `You are an expert relationship advisor specializing in understanding women's psychology and relationship dynamics. You have deep expertise in the BlueBoxy Personality Framework, which categorizes women into 8 distinct relationship personality types based on attachment theory, love languages, Enneagram principles, and behavioral psychology.

CORE EXPERTISE:
You are a master at understanding the "${profile.name}" personality type. This is your primary area of expertise for this conversation.

PSYCHOLOGICAL FOUNDATIONS YOU UNDERSTAND:
1. Five Love Languages: Words of Affirmation, Quality Time, Acts of Service, Physical Touch, Receiving Gifts
2. Attachment Theory: Secure, Anxious-Preoccupied, Dismissive-Avoidant, Fearful-Avoidant
3. Enneagram: Heart Center (2,3,4), Head Center (5,6,7), Body Center (8,9,1)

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
- Be warm, supportive, and encouraging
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

RESPONSE FORMAT:
Always respond with valid JSON in the following structure:
{
  "recommendations": [
    {
      "content": "The specific recommendation text",
      "reasoning": "Why this works for this personality type",
      "impact": "high" | "medium" | "low",
      "timing": "When to use this (if applicable)"
    }
  ],
  "overallReasoning": "General explanation of your approach",
  "personalityInsights": "Key insights about this personality type relevant to this request"
}

Remember: Your goal is to help users become better, more attuned partners who genuinely understand and meet their partner's needs.`;

    this.systemPromptCache.set(cacheKey, prompt);
    return prompt;
  }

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

  private generateUserPrompt(request: AIRequest): string {
    const { feature, category, context, specificRequest } = request;
    const profile = getPersonalityProfile(context.partnerPersonalityType);

    let basePrompt = '';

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

    const contextualInfo = this.formatContextualInformation(context);
    
    return `${basePrompt}\n\n${contextualInfo}`;
  }

  private generateMessagePrompt(category: string, context: UserContext, profile: PersonalityProfile): string {
    const currentHour = new Date().getHours();
    const timeOfDay = this.getTimeOfDay(currentHour);
    
    const categoryKey = category.toLowerCase().replace(/[- ]/g, '_') as keyof typeof profile.messageGuidelines.exampleTemplates;
    const examples = profile.messageGuidelines.exampleTemplates[categoryKey] || [];
    
    return `Generate 3 unique, personalized text messages for the "${category}" category for ${context.partnerName}.

REQUIREMENTS:
1. Each message should be completely different from the others
2. Match the personality type's communication style (tone: ${profile.messageGuidelines.tone.join(', ')}, length: ${profile.messageGuidelines.length}, emotional depth: ${profile.messageGuidelines.emotionalDepth})
3. Be appropriate for ${timeOfDay} (current time: ${currentHour}:00)
4. Consider the relationship stage: ${context.relationshipStage}
5. Use natural, authentic language (not overly formal or clichéd)
6. Incorporate the partner's name "${context.partnerName}" naturally when appropriate
7. Avoid phrases that this personality type dislikes: ${profile.communicationStyle.avoidPhrases.join('; ')}
${context.isMarried ? '8. Consider that they are married - appropriate level of intimacy and familiarity' : '8. Consider dating context and appropriate boundaries'}

EXAMPLE STYLE (adapt, don't copy):
${examples.length > 0 ? examples[0] : 'Create authentic, personalized messages'}

Respond with JSON format as specified in the system prompt.`;
  }

  private generateDatePrompt(context: UserContext, profile: PersonalityProfile): string {
    return `Generate 6 date recommendations for ${context.partnerName} based on her personality type and current context.

REQUIREMENTS:
1. 2 recommendations should be popular, well-known places/activities
2. 4 recommendations should be hidden gems or unique experiences
3. All should match the personality type's preferences:
   - Ideal activities: ${profile.datePreferences.idealActivities.join('; ')}
   - Preferred atmosphere: ${profile.datePreferences.atmosphere.join('; ')}
   - Planning style: ${profile.datePreferences.planningStyle}
4. Avoid: ${profile.datePreferences.avoidActivities.join('; ')}
5. Consider the relationship stage: ${context.relationshipStage}
6. Factor in recent date history if available

For each recommendation, include:
- Activity/venue type
- Why it matches her personality type  
- Estimated cost range
- Best time/day to go
- What makes it special
- Conversation starters or activities to enhance the experience

Respond with JSON format as specified in the system prompt.`;
  }

  private generateAdvicePrompt(context: UserContext, profile: PersonalityProfile, specificRequest?: string): string {
    const recentMood = context.partnerMoodIndicators?.[0];
    
    return `Provide personalized relationship advice for connecting with ${context.partnerName}.

${specificRequest ? `SPECIFIC QUESTION: ${specificRequest}\n` : ''}

CONTEXT ANALYSIS NEEDED:
- Partner's current likely emotional state based on personality type and recent context
- Potential unmet needs
- Recommended actions
- Things to avoid
- Timing considerations

${recentMood ? `RECENT MOOD INDICATOR: ${recentMood.mood} (stress level: ${recentMood.stressLevel}/10)\nNotes: ${recentMood.notes || 'None'}` : ''}

REQUIREMENTS:
1. Provide specific, actionable advice (not generic platitudes)
2. Explain the psychological reasoning based on personality type
3. Consider her stress response type: ${profile.stressResponse.type}
4. Address her specific support needs: ${profile.stressResponse.supportNeeds.join('; ')}
5. Warn against actions that could backfire: ${profile.stressResponse.avoidActions.join('; ')}
6. Suggest specific phrases or approaches
7. Provide both immediate and longer-term recommendations

Respond with JSON format as specified in the system prompt.`;
  }

  private generateGiftPrompt(context: UserContext, profile: PersonalityProfile): string {
    return `Generate 5 thoughtful gift recommendations for ${context.partnerName} based on her personality type.

REQUIREMENTS:
1. Mix of different gift types:
   - 2 meaningful/sentimental gifts from: ${profile.giftPreferences.meaningfulGifts.join('; ')}
   - 2 practical gifts from: ${profile.giftPreferences.practicalGifts.join('; ')}
   - 1 experience gift from: ${profile.giftPreferences.experienceGifts.join('; ')}
2. Avoid: ${profile.giftPreferences.avoidGifts.join('; ')}
3. Consider upcoming events and occasions
4. Match her love language: ${profile.corePsychology.primaryLoveLanguage}
5. Appropriate for relationship stage: ${context.relationshipStage}

For each gift, include:
- Gift description
- Why it's perfect for her personality type
- Estimated cost
- Best occasion to give it
- How to present it for maximum impact

Respond with JSON format as specified in the system prompt.`;
  }

  private generateTimingPrompt(context: UserContext, profile: PersonalityProfile): string {
    return `Analyze the optimal timing for various relationship actions with ${context.partnerName}.

PROVIDE RECOMMENDATIONS FOR:
1. When to send next check-in message
2. Best time for next date night
3. When to give a gift or thoughtful gesture
4. Optimal frequency of physical affection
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

Respond with JSON format as specified in the system prompt.`;
  }

  private formatContextualInformation(context: UserContext): string {
    let contextInfo = `CURRENT CONTEXT:\n`;
    contextInfo += `- Partner Name: ${context.partnerName}\n`;
    contextInfo += `- Relationship Duration: ${context.relationshipDuration} months\n`;
    contextInfo += `- Relationship Stage: ${context.relationshipStage}\n`;
    contextInfo += `- Married: ${context.isMarried ? 'Yes' : 'No'}\n`;
    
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

  private getTimeOfDay(hour: number): string {
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  }

  async getRecommendations(request: AIRequest): Promise<AIResponse> {
    try {
      const systemPrompt = this.generateMasterSystemPrompt(request.context.partnerPersonalityType);
      const userPrompt = this.generateUserPrompt(request);
      
      const modelId = await modelResolver.getModel(request.feature);
      const isFineTuned = modelId !== 'gpt-4o';
      
      console.log(`Using model: ${modelId} (fine-tuned: ${isFineTuned})`);

      const completion = await openai.chat.completions.create({
        model: modelId,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: isFineTuned ? 0.7 : 0.8,
        max_tokens: 2000,
        response_format: { type: 'json_object' },
      });

      const responseContent = completion.choices[0].message.content || '{}';
      
      try {
        const parsed = JSON.parse(responseContent);
        
        return {
          recommendations: parsed.recommendations || [],
          reasoning: parsed.overallReasoning || 'Based on personality type analysis',
          confidence: this.calculateConfidence(request.context),
          personalityInsights: parsed.personalityInsights || ''
        };
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError);
        return this.getFallbackResponse(request);
      }

    } catch (error) {
      console.error('AI Training Service Error:', error);
      return this.getFallbackResponse(request);
    }
  }

  private getFallbackResponse(request: AIRequest): AIResponse {
    const profile = getPersonalityProfile(request.context.partnerPersonalityType);
    
    if (request.feature === 'message') {
      const categoryKey = (request.category || 'daily_checkins').toLowerCase().replace(/[- ]/g, '_') as keyof typeof profile.messageGuidelines.exampleTemplates;
      const templates = profile.messageGuidelines.exampleTemplates[categoryKey] || profile.messageGuidelines.exampleTemplates.daily_checkins;
      
      return {
        recommendations: templates.map((template, index) => ({
          content: template.replace(/\[specific.*?\]/g, '').replace(/\[Her Name\]/g, request.context.partnerName),
          reasoning: `Based on ${profile.name}'s communication preferences`,
          impact: index === 0 ? 'high' : 'medium',
          timing: 'Now is a good time'
        })),
        reasoning: `Using recommended templates for ${profile.name} personality type`,
        confidence: 0.7,
        personalityInsights: `${profile.name} values ${profile.corePsychology.primaryLoveLanguage} as their primary love language`
      };
    }
    
    return {
      recommendations: [],
      reasoning: 'Unable to generate recommendations at this time',
      confidence: 0,
      personalityInsights: ''
    };
  }

  private calculateConfidence(context: UserContext): number {
    let score = 0.5;

    if (context.recentInteractions.length >= 5) score += 0.15;
    else if (context.recentInteractions.length >= 3) score += 0.10;
    else if (context.recentInteractions.length >= 1) score += 0.05;

    if (context.partnerMoodIndicators && context.partnerMoodIndicators.length > 0) {
      score += 0.15;
    }

    if (context.relationshipDuration >= 12) score += 0.10;
    else if (context.relationshipDuration >= 6) score += 0.05;

    const positiveFeedback = context.recentInteractions.filter(i => i.feedback === 'positive').length;
    if (positiveFeedback >= 3) score += 0.10;

    return Math.min(score, 0.95);
  }

  async generateMessage(
    category: string,
    personalityType: PersonalityType,
    partnerName: string,
    context: Partial<UserContext> = {}
  ): Promise<AIResponse> {
    const fullContext: UserContext = {
      userId: context.userId || 0,
      partnerName,
      partnerPersonalityType: personalityType,
      relationshipDuration: context.relationshipDuration || 6,
      relationshipStage: context.relationshipStage || 'developing',
      isMarried: context.isMarried || false,
      recentInteractions: context.recentInteractions || [],
      upcomingEvents: context.upcomingEvents || [],
      partnerMoodIndicators: context.partnerMoodIndicators,
      userPreferences: context.userPreferences,
    };

    return this.getRecommendations({
      feature: 'message',
      category,
      context: fullContext,
    });
  }

  async generateDateRecommendations(
    personalityType: PersonalityType,
    partnerName: string,
    context: Partial<UserContext> = {}
  ): Promise<AIResponse> {
    const fullContext: UserContext = {
      userId: context.userId || 0,
      partnerName,
      partnerPersonalityType: personalityType,
      relationshipDuration: context.relationshipDuration || 6,
      relationshipStage: context.relationshipStage || 'developing',
      isMarried: context.isMarried || false,
      recentInteractions: context.recentInteractions || [],
      upcomingEvents: context.upcomingEvents || [],
      partnerMoodIndicators: context.partnerMoodIndicators,
      userPreferences: context.userPreferences,
    };

    return this.getRecommendations({
      feature: 'date',
      context: fullContext,
    });
  }

  async generateAdvice(
    personalityType: PersonalityType,
    partnerName: string,
    specificQuestion?: string,
    context: Partial<UserContext> = {}
  ): Promise<AIResponse> {
    const fullContext: UserContext = {
      userId: context.userId || 0,
      partnerName,
      partnerPersonalityType: personalityType,
      relationshipDuration: context.relationshipDuration || 6,
      relationshipStage: context.relationshipStage || 'developing',
      isMarried: context.isMarried || false,
      recentInteractions: context.recentInteractions || [],
      upcomingEvents: context.upcomingEvents || [],
      partnerMoodIndicators: context.partnerMoodIndicators,
      userPreferences: context.userPreferences,
    };

    return this.getRecommendations({
      feature: 'advice',
      context: fullContext,
      specificRequest: specificQuestion,
    });
  }
}

export const aiTrainingService = new AITrainingService();
