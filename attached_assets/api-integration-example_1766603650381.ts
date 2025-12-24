/**
 * BlueBoxy AI API Integration Example
 * 
 * This file demonstrates how to integrate the AI training system
 * with your React frontend and backend API.
 * 
 * @author Manus AI
 * @date December 24, 2025
 */

import { aiTrainingService, AIRequest, AIResponse } from './ai-training-service';
import { aiLearningSystem, FeedbackData } from './ai-learning-system';
import { PersonalityType } from './personality-framework-kb';

/**
 * Example Express.js API Routes
 */

// POST /api/ai/generate-messages
export async function generateMessages(req: any, res: any) {
  try {
    const { userId, category, context } = req.body;

    // Fetch user and partner data from database
    const partner = await fetchPartnerData(userId);
    const recentInteractions = await fetchRecentInteractions(userId);
    const upcomingEvents = await fetchUpcomingEvents(userId);

    // Build AI request
    const aiRequest: AIRequest = {
      feature: 'message',
      category: category, // 'daily_checkins', 'appreciation', 'support', 'romantic', 'playful'
      context: {
        userId,
        partnerId: partner.id,
        partnerPersonalityType: partner.personalityType as PersonalityType,
        relationshipDuration: calculateRelationshipDuration(partner.relationshipStartDate),
        relationshipStage: determineRelationshipStage(partner.relationshipStartDate),
        recentInteractions,
        upcomingEvents,
        partnerMoodIndicators: await fetchMoodIndicators(partner.id)
      }
    };

    // Get AI recommendations
    const response: AIResponse = await aiTrainingService.getRecommendations(aiRequest);

    // Return to frontend
    res.json({
      success: true,
      messages: response.recommendations,
      reasoning: response.reasoning,
      confidence: response.confidence,
      personalityInsights: response.personalityInsights
    });

  } catch (error) {
    console.error('Generate messages error:', error);
    res.status(500).json({ success: false, error: 'Failed to generate messages' });
  }
}

// POST /api/ai/generate-dates
export async function generateDateRecommendations(req: any, res: any) {
  try {
    const { userId, location, radius } = req.body;

    const partner = await fetchPartnerData(userId);
    const recentInteractions = await fetchRecentInteractions(userId);

    const aiRequest: AIRequest = {
      feature: 'date',
      context: {
        userId,
        partnerId: partner.id,
        partnerPersonalityType: partner.personalityType as PersonalityType,
        relationshipDuration: calculateRelationshipDuration(partner.relationshipStartDate),
        relationshipStage: determineRelationshipStage(partner.relationshipStartDate),
        recentInteractions,
        upcomingEvents: await fetchUpcomingEvents(userId)
      },
      specificRequest: `Generate date recommendations within ${radius} miles of ${location.latitude}, ${location.longitude}`
    };

    const response: AIResponse = await aiTrainingService.getRecommendations(aiRequest);

    res.json({
      success: true,
      dates: response.recommendations,
      reasoning: response.reasoning,
      confidence: response.confidence
    });

  } catch (error) {
    console.error('Generate dates error:', error);
    res.status(500).json({ success: false, error: 'Failed to generate date recommendations' });
  }
}

// POST /api/ai/get-advice
export async function getAdvice(req: any, res: any) {
  try {
    const { userId, specificQuestion } = req.body;

    const partner = await fetchPartnerData(userId);
    const recentInteractions = await fetchRecentInteractions(userId);

    const aiRequest: AIRequest = {
      feature: 'advice',
      context: {
        userId,
        partnerId: partner.id,
        partnerPersonalityType: partner.personalityType as PersonalityType,
        relationshipDuration: calculateRelationshipDuration(partner.relationshipStartDate),
        relationshipStage: determineRelationshipStage(partner.relationshipStartDate),
        recentInteractions,
        upcomingEvents: await fetchUpcomingEvents(userId),
        partnerMoodIndicators: await fetchMoodIndicators(partner.id)
      },
      specificRequest: specificQuestion
    };

    const response: AIResponse = await aiTrainingService.getRecommendations(aiRequest);

    res.json({
      success: true,
      advice: response.recommendations,
      reasoning: response.reasoning,
      personalityInsights: response.personalityInsights,
      confidence: response.confidence
    });

  } catch (error) {
    console.error('Get advice error:', error);
    res.status(500).json({ success: false, error: 'Failed to get advice' });
  }
}

// POST /api/ai/feedback
export async function submitFeedback(req: any, res: any) {
  try {
    const { recommendationId, feedback, notes, userId } = req.body;

    const partner = await fetchPartnerData(userId);
    const recommendation = await fetchRecommendation(recommendationId);

    const feedbackData: FeedbackData = {
      id: recommendationId,
      userId,
      partnerId: partner.id,
      personalityType: partner.personalityType as PersonalityType,
      feature: recommendation.feature,
      recommendationContent: recommendation.content,
      feedback: feedback, // 'positive', 'neutral', 'negative'
      feedbackNotes: notes,
      context: {
        timeOfDay: getTimeOfDay(new Date()),
        relationshipStage: determineRelationshipStage(partner.relationshipStartDate),
        recentStressLevel: partner.recentStressLevel,
        dayOfWeek: new Date().toLocaleDateString('en-US', { weekday: 'long' })
      },
      timestamp: new Date()
    };

    await aiLearningSystem.recordFeedback(feedbackData);

    res.json({ success: true, message: 'Feedback recorded successfully' });

  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ success: false, error: 'Failed to submit feedback' });
  }
}

// GET /api/ai/metrics/:personalityType
export async function getMetrics(req: any, res: any) {
  try {
    const { personalityType } = req.params;
    const { feature } = req.query;

    const metrics = await aiLearningSystem.getMetrics(
      personalityType as PersonalityType,
      feature
    );

    res.json({ success: true, metrics });

  } catch (error) {
    console.error('Get metrics error:', error);
    res.status(500).json({ success: false, error: 'Failed to get metrics' });
  }
}

// GET /api/ai/insights/:personalityType
export async function getInsights(req: any, res: any) {
  try {
    const { personalityType } = req.params;

    const insights = await aiLearningSystem.getInsights(personalityType as PersonalityType);

    res.json({ success: true, insights });

  } catch (error) {
    console.error('Get insights error:', error);
    res.status(500).json({ success: false, error: 'Failed to get insights' });
  }
}

/**
 * React Frontend Integration Examples
 */

// Example: Generate Messages Component
export const useGenerateMessages = () => {
  const [messages, setMessages] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const generateMessages = async (category: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/generate-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: getCurrentUserId(),
          category,
          context: {}
        })
      });

      const data = await response.json();

      if (data.success) {
        setMessages(data.messages);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Failed to generate messages');
    } finally {
      setLoading(false);
    }
  };

  return { messages, loading, error, generateMessages };
};

// Example: Submit Feedback Component
export const useSubmitFeedback = () => {
  const submitFeedback = async (
    recommendationId: string,
    feedback: 'positive' | 'neutral' | 'negative',
    notes?: string
  ) => {
    try {
      const response = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recommendationId,
          feedback,
          notes,
          userId: getCurrentUserId()
        })
      });

      const data = await response.json();
      return data.success;
    } catch (err) {
      console.error('Failed to submit feedback:', err);
      return false;
    }
  };

  return { submitFeedback };
};

// Example: Messages Page Component
export const MessagesPage = () => {
  const { messages, loading, generateMessages } = useGenerateMessages();
  const { submitFeedback } = useSubmitFeedback();
  const [selectedCategory, setSelectedCategory] = React.useState('daily_checkins');

  const categories = [
    { id: 'daily_checkins', label: 'Daily Check-ins' },
    { id: 'appreciation', label: 'Appreciation' },
    { id: 'support', label: 'Support' },
    { id: 'romantic', label: 'Romantic' },
    { id: 'playful', label: 'Playful' }
  ];

  const handleGenerateMessages = () => {
    generateMessages(selectedCategory);
  };

  const handleCopyMessage = (message: string, messageId: string) => {
    navigator.clipboard.writeText(message);
    // Automatically record positive feedback when user copies
    submitFeedback(messageId, 'positive', 'User copied message');
  };

  return (
    <div className="messages-page">
      <h1>Thoughtful Messages</h1>
      
      <div className="category-tabs">
        {categories.map(cat => (
          <button
            key={cat.id}
            className={selectedCategory === cat.id ? 'active' : ''}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <button 
        onClick={handleGenerateMessages}
        disabled={loading}
        className="generate-button"
      >
        {loading ? 'Generating...' : 'Generate Messages'}
      </button>

      <div className="messages-list">
        {messages.map((msg, index) => (
          <div key={index} className="message-card">
            <p className="message-content">{msg.content}</p>
            <div className="message-meta">
              <span className="personality-match">{msg.personalityMatch}</span>
              <span className="impact-level">Impact: {msg.estimatedImpact}</span>
            </div>
            <button 
              onClick={() => handleCopyMessage(msg.content, msg.id)}
              className="copy-button"
            >
              Copy to Clipboard
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Helper Functions
 */

async function fetchPartnerData(userId: number): Promise<any> {
  // Fetch from database
  return {
    id: 1,
    personalityType: PersonalityType.NURTURING_CONNECTOR,
    relationshipStartDate: new Date('2024-01-01'),
    recentStressLevel: 5
  };
}

async function fetchRecentInteractions(userId: number): Promise<any[]> {
  // Fetch from database
  return [];
}

async function fetchUpcomingEvents(userId: number): Promise<any[]> {
  // Fetch from database
  return [];
}

async function fetchMoodIndicators(partnerId: number): Promise<any[]> {
  // Fetch from database
  return [];
}

async function fetchRecommendation(recommendationId: string): Promise<any> {
  // Fetch from database
  return {
    feature: 'message',
    content: 'Sample message'
  };
}

function calculateRelationshipDuration(startDate: Date): number {
  const months = (Date.now() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
  return Math.floor(months);
}

function determineRelationshipStage(startDate: Date): string {
  const months = calculateRelationshipDuration(startDate);
  if (months < 3) return 'new';
  if (months < 12) return 'developing';
  if (months < 36) return 'established';
  return 'long-term';
}

function getTimeOfDay(date: Date): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

function getCurrentUserId(): number {
  // Get from auth context
  return 1;
}

// Placeholder for React import
const React = { useState: (...args: any[]) => args };

