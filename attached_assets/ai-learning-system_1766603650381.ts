/**
 * BlueBoxy AI Learning System
 * 
 * This system implements continuous learning from user feedback to improve
 * AI recommendations over time. It tracks performance, identifies patterns,
 * and refines the personality framework understanding.
 * 
 * @author Manus AI
 * @date December 24, 2025
 */

import { PersonalityType } from './personality-framework-kb';

export interface FeedbackData {
  id: string;
  userId: number;
  partnerId: number;
  personalityType: PersonalityType;
  feature: 'message' | 'date' | 'advice' | 'gift' | 'timing';
  recommendationContent: string;
  feedback: 'positive' | 'neutral' | 'negative';
  feedbackNotes?: string;
  context: {
    timeOfDay: string;
    relationshipStage: string;
    recentStressLevel?: number;
    dayOfWeek: string;
  };
  timestamp: Date;
  outcome?: {
    partnerResponse?: 'positive' | 'neutral' | 'negative';
    relationshipImpact?: 'strengthened' | 'neutral' | 'weakened';
    notes?: string;
  };
}

export interface LearningMetrics {
  personalityType: PersonalityType;
  feature: string;
  totalRecommendations: number;
  positiveCount: number;
  neutralCount: number;
  negativeCount: number;
  successRate: number;
  averageConfidence: number;
  commonSuccessPatterns: string[];
  commonFailurePatterns: string[];
  optimalTimings: Record<string, number>;
  preferredMessageStyles: string[];
}

export interface PersonalityInsight {
  personalityType: PersonalityType;
  insight: string;
  confidence: number;
  basedOnSamples: number;
  category: 'communication' | 'timing' | 'preferences' | 'stress_response' | 'conflict';
}

/**
 * AI Learning System Class
 */
export class AILearningSystem {
  private feedbackDatabase: Map<string, FeedbackData> = new Map();
  private metricsCache: Map<string, LearningMetrics> = new Map();
  private insightsCache: Map<PersonalityType, PersonalityInsight[]> = new Map();

  /**
   * Record feedback from user
   */
  async recordFeedback(feedback: FeedbackData): Promise<void> {
    // Store feedback
    this.feedbackDatabase.set(feedback.id, feedback);

    // Update metrics
    await this.updateMetrics(feedback.personalityType, feedback.feature);

    // Identify new patterns
    await this.identifyPatterns(feedback.personalityType);

    // Update insights
    await this.updateInsights(feedback.personalityType);

    console.log(`Feedback recorded: ${feedback.feedback} for ${feedback.feature} (${feedback.personalityType})`);
  }

  /**
   * Get learning metrics for a personality type and feature
   */
  async getMetrics(personalityType: PersonalityType, feature?: string): Promise<LearningMetrics[]> {
    const allFeedback = Array.from(this.feedbackDatabase.values()).filter(
      f => f.personalityType === personalityType && (!feature || f.feature === feature)
    );

    if (allFeedback.length === 0) {
      return [];
    }

    const features = feature ? [feature] : ['message', 'date', 'advice', 'gift', 'timing'];
    const metrics: LearningMetrics[] = [];

    for (const feat of features) {
      const featureFeedback = allFeedback.filter(f => f.feature === feat);
      if (featureFeedback.length === 0) continue;

      const positive = featureFeedback.filter(f => f.feedback === 'positive').length;
      const neutral = featureFeedback.filter(f => f.feedback === 'neutral').length;
      const negative = featureFeedback.filter(f => f.feedback === 'negative').length;

      metrics.push({
        personalityType,
        feature: feat,
        totalRecommendations: featureFeedback.length,
        positiveCount: positive,
        neutralCount: neutral,
        negativeCount: negative,
        successRate: positive / featureFeedback.length,
        averageConfidence: 0.75, // Would be calculated from actual confidence scores
        commonSuccessPatterns: await this.identifySuccessPatterns(personalityType, feat),
        commonFailurePatterns: await this.identifyFailurePatterns(personalityType, feat),
        optimalTimings: await this.analyzeOptimalTimings(personalityType, feat),
        preferredMessageStyles: await this.analyzeMessageStyles(personalityType, feat)
      });
    }

    return metrics;
  }

  /**
   * Update metrics for a personality type and feature
   */
  private async updateMetrics(personalityType: PersonalityType, feature: string): Promise<void> {
    const cacheKey = `${personalityType}_${feature}`;
    const metrics = await this.getMetrics(personalityType, feature);
    
    if (metrics.length > 0) {
      this.metricsCache.set(cacheKey, metrics[0]);
    }
  }

  /**
   * Identify success patterns
   */
  private async identifySuccessPatterns(personalityType: PersonalityType, feature: string): Promise<string[]> {
    const successfulFeedback = Array.from(this.feedbackDatabase.values()).filter(
      f => f.personalityType === personalityType && 
           f.feature === feature && 
           f.feedback === 'positive'
    );

    const patterns: Map<string, number> = new Map();

    // Analyze timing patterns
    successfulFeedback.forEach(f => {
      const timePattern = `${f.context.timeOfDay}_${f.context.dayOfWeek}`;
      patterns.set(timePattern, (patterns.get(timePattern) || 0) + 1);
    });

    // Analyze content patterns (simplified - would use NLP in production)
    successfulFeedback.forEach(f => {
      if (f.recommendationContent.includes('thinking about you')) {
        patterns.set('includes_thinking_about_you', (patterns.get('includes_thinking_about_you') || 0) + 1);
      }
      if (f.recommendationContent.includes('appreciate')) {
        patterns.set('includes_appreciation', (patterns.get('includes_appreciation') || 0) + 1);
      }
      if (f.recommendationContent.length > 100) {
        patterns.set('longer_messages', (patterns.get('longer_messages') || 0) + 1);
      }
    });

    // Return top patterns
    return Array.from(patterns.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([pattern, count]) => `${pattern} (${count} successes)`);
  }

  /**
   * Identify failure patterns
   */
  private async identifyFailurePatterns(personalityType: PersonalityType, feature: string): Promise<string[]> {
    const failedFeedback = Array.from(this.feedbackDatabase.values()).filter(
      f => f.personalityType === personalityType && 
           f.feature === feature && 
           f.feedback === 'negative'
    );

    const patterns: Map<string, number> = new Map();

    failedFeedback.forEach(f => {
      const timePattern = `${f.context.timeOfDay}_${f.context.dayOfWeek}`;
      patterns.set(timePattern, (patterns.get(timePattern) || 0) + 1);

      if (f.context.recentStressLevel && f.context.recentStressLevel > 7) {
        patterns.set('high_stress_context', (patterns.get('high_stress_context') || 0) + 1);
      }

      if (f.feedbackNotes) {
        if (f.feedbackNotes.includes('too much') || f.feedbackNotes.includes('overwhelming')) {
          patterns.set('overwhelming_approach', (patterns.get('overwhelming_approach') || 0) + 1);
        }
        if (f.feedbackNotes.includes('generic') || f.feedbackNotes.includes('impersonal')) {
          patterns.set('too_generic', (patterns.get('too_generic') || 0) + 1);
        }
      }
    });

    return Array.from(patterns.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([pattern, count]) => `${pattern} (${count} failures)`);
  }

  /**
   * Analyze optimal timings
   */
  private async analyzeOptimalTimings(personalityType: PersonalityType, feature: string): Promise<Record<string, number>> {
    const successfulFeedback = Array.from(this.feedbackDatabase.values()).filter(
      f => f.personalityType === personalityType && 
           f.feature === feature && 
           f.feedback === 'positive'
    );

    const timings: Record<string, number> = {
      morning: 0,
      afternoon: 0,
      evening: 0,
      night: 0
    };

    successfulFeedback.forEach(f => {
      timings[f.context.timeOfDay] = (timings[f.context.timeOfDay] || 0) + 1;
    });

    // Normalize to percentages
    const total = Object.values(timings).reduce((sum, count) => sum + count, 0);
    if (total > 0) {
      Object.keys(timings).forEach(key => {
        timings[key] = (timings[key] / total) * 100;
      });
    }

    return timings;
  }

  /**
   * Analyze message styles
   */
  private async analyzeMessageStyles(personalityType: PersonalityType, feature: string): Promise<string[]> {
    if (feature !== 'message') return [];

    const successfulMessages = Array.from(this.feedbackDatabase.values()).filter(
      f => f.personalityType === personalityType && 
           f.feature === 'message' && 
           f.feedback === 'positive'
    );

    const styles: Map<string, number> = new Map();

    successfulMessages.forEach(f => {
      // Analyze message characteristics
      const content = f.recommendationContent.toLowerCase();
      
      if (content.includes('love') || content.includes('adore') || content.includes('cherish')) {
        styles.set('romantic', (styles.get('romantic') || 0) + 1);
      }
      if (content.includes('thinking about you') || content.includes('miss you')) {
        styles.set('thoughtful', (styles.get('thoughtful') || 0) + 1);
      }
      if (content.includes('appreciate') || content.includes('grateful') || content.includes('thank')) {
        styles.set('appreciative', (styles.get('appreciative') || 0) + 1);
      }
      if (content.includes('😊') || content.includes('😄') || content.includes('playful')) {
        styles.set('playful', (styles.get('playful') || 0) + 1);
      }
      if (content.includes('here for you') || content.includes('support')) {
        styles.set('supportive', (styles.get('supportive') || 0) + 1);
      }
    });

    return Array.from(styles.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([style]) => style);
  }

  /**
   * Identify new patterns from recent feedback
   */
  private async identifyPatterns(personalityType: PersonalityType): Promise<void> {
    // Get recent feedback (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentFeedback = Array.from(this.feedbackDatabase.values()).filter(
      f => f.personalityType === personalityType && f.timestamp > thirtyDaysAgo
    );

    if (recentFeedback.length < 10) {
      return; // Not enough data for pattern identification
    }

    // Analyze patterns
    const patterns = {
      timingPatterns: this.analyzeTimingPatterns(recentFeedback),
      contentPatterns: this.analyzeContentPatterns(recentFeedback),
      contextPatterns: this.analyzeContextPatterns(recentFeedback)
    };

    console.log(`Identified patterns for ${personalityType}:`, patterns);
  }

  /**
   * Analyze timing patterns
   */
  private analyzeTimingPatterns(feedback: FeedbackData[]): any {
    const timingSuccess: Record<string, { success: number; total: number }> = {};

    feedback.forEach(f => {
      const key = `${f.context.timeOfDay}_${f.context.dayOfWeek}`;
      if (!timingSuccess[key]) {
        timingSuccess[key] = { success: 0, total: 0 };
      }
      timingSuccess[key].total++;
      if (f.feedback === 'positive') {
        timingSuccess[key].success++;
      }
    });

    // Calculate success rates
    const successRates: Record<string, number> = {};
    Object.entries(timingSuccess).forEach(([key, data]) => {
      successRates[key] = data.success / data.total;
    });

    return successRates;
  }

  /**
   * Analyze content patterns
   */
  private analyzeContentPatterns(feedback: FeedbackData[]): any {
    const contentElements: Record<string, { success: number; total: number }> = {};

    feedback.forEach(f => {
      const content = f.recommendationContent.toLowerCase();
      const elements = this.extractContentElements(content);

      elements.forEach(element => {
        if (!contentElements[element]) {
          contentElements[element] = { success: 0, total: 0 };
        }
        contentElements[element].total++;
        if (f.feedback === 'positive') {
          contentElements[element].success++;
        }
      });
    });

    // Calculate success rates for content elements
    const elementSuccessRates: Record<string, number> = {};
    Object.entries(contentElements).forEach(([element, data]) => {
      if (data.total >= 3) { // Only include elements with sufficient data
        elementSuccessRates[element] = data.success / data.total;
      }
    });

    return elementSuccessRates;
  }

  /**
   * Extract content elements for analysis
   */
  private extractContentElements(content: string): string[] {
    const elements: string[] = [];

    // Check for various content elements
    if (content.includes('love')) elements.push('expresses_love');
    if (content.includes('thinking about you')) elements.push('thinking_of_partner');
    if (content.includes('appreciate') || content.includes('grateful')) elements.push('shows_appreciation');
    if (content.includes('?')) elements.push('asks_question');
    if (content.includes('how are you') || content.includes('how\'s')) elements.push('checks_in');
    if (content.match(/[😊😄😍❤️]/)) elements.push('uses_emoji');
    if (content.length > 150) elements.push('longer_message');
    if (content.length < 50) elements.push('brief_message');

    return elements;
  }

  /**
   * Analyze context patterns
   */
  private analyzeContextPatterns(feedback: FeedbackData[]): any {
    const contextFactors: Record<string, { success: number; total: number }> = {};

    feedback.forEach(f => {
      // Relationship stage
      const stageKey = `stage_${f.context.relationshipStage}`;
      if (!contextFactors[stageKey]) {
        contextFactors[stageKey] = { success: 0, total: 0 };
      }
      contextFactors[stageKey].total++;
      if (f.feedback === 'positive') {
        contextFactors[stageKey].success++;
      }

      // Stress level
      if (f.context.recentStressLevel) {
        const stressKey = f.context.recentStressLevel > 7 ? 'high_stress' : 
                         f.context.recentStressLevel > 4 ? 'moderate_stress' : 'low_stress';
        if (!contextFactors[stressKey]) {
          contextFactors[stressKey] = { success: 0, total: 0 };
        }
        contextFactors[stressKey].total++;
        if (f.feedback === 'positive') {
          contextFactors[stressKey].success++;
        }
      }
    });

    return contextFactors;
  }

  /**
   * Update insights based on learning
   */
  private async updateInsights(personalityType: PersonalityType): Promise<void> {
    const metrics = await this.getMetrics(personalityType);
    const insights: PersonalityInsight[] = [];

    metrics.forEach(metric => {
      // Generate insights based on success patterns
      if (metric.successRate > 0.8 && metric.totalRecommendations >= 10) {
        insights.push({
          personalityType,
          insight: `${metric.feature} recommendations are highly effective (${(metric.successRate * 100).toFixed(0)}% success rate)`,
          confidence: metric.successRate,
          basedOnSamples: metric.totalRecommendations,
          category: 'preferences'
        });
      }

      // Timing insights
      const bestTiming = Object.entries(metric.optimalTimings)
        .sort((a, b) => b[1] - a[1])[0];
      if (bestTiming && bestTiming[1] > 40) {
        insights.push({
          personalityType,
          insight: `Best time for ${metric.feature}: ${bestTiming[0]} (${bestTiming[1].toFixed(0)}% success rate)`,
          confidence: bestTiming[1] / 100,
          basedOnSamples: metric.totalRecommendations,
          category: 'timing'
        });
      }

      // Message style insights
      if (metric.preferredMessageStyles.length > 0) {
        insights.push({
          personalityType,
          insight: `Preferred message styles: ${metric.preferredMessageStyles.join(', ')}`,
          confidence: 0.75,
          basedOnSamples: metric.totalRecommendations,
          category: 'communication'
        });
      }
    });

    this.insightsCache.set(personalityType, insights);
  }

  /**
   * Get insights for a personality type
   */
  async getInsights(personalityType: PersonalityType): Promise<PersonalityInsight[]> {
    if (!this.insightsCache.has(personalityType)) {
      await this.updateInsights(personalityType);
    }
    return this.insightsCache.get(personalityType) || [];
  }

  /**
   * Get recommendations for improving AI performance
   */
  async getImprovementRecommendations(personalityType: PersonalityType): Promise<string[]> {
    const metrics = await this.getMetrics(personalityType);
    const recommendations: string[] = [];

    metrics.forEach(metric => {
      if (metric.successRate < 0.6) {
        recommendations.push(`Improve ${metric.feature} recommendations - current success rate is only ${(metric.successRate * 100).toFixed(0)}%`);
        
        if (metric.commonFailurePatterns.length > 0) {
          recommendations.push(`Avoid these patterns in ${metric.feature}: ${metric.commonFailurePatterns.join('; ')}`);
        }
      }

      if (metric.totalRecommendations < 20) {
        recommendations.push(`Collect more data for ${metric.feature} recommendations (currently only ${metric.totalRecommendations} samples)`);
      }
    });

    return recommendations;
  }

  /**
   * Export learning data for analysis
   */
  async exportLearningData(personalityType?: PersonalityType): Promise<any> {
    const feedback = personalityType 
      ? Array.from(this.feedbackDatabase.values()).filter(f => f.personalityType === personalityType)
      : Array.from(this.feedbackDatabase.values());

    const metrics = personalityType
      ? await this.getMetrics(personalityType)
      : await Promise.all(
          Object.values(PersonalityType).map(type => this.getMetrics(type))
        ).then(results => results.flat());

    return {
      feedbackCount: feedback.length,
      feedback: feedback,
      metrics: metrics,
      insights: personalityType 
        ? await this.getInsights(personalityType)
        : await Promise.all(
            Object.values(PersonalityType).map(type => this.getInsights(type))
          ).then(results => results.flat())
    };
  }
}

// Export singleton instance
export const aiLearningSystem = new AILearningSystem();

