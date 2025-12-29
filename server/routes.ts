import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertUserSchema,
  insertAssessmentResponseSchema,
  insertCalendarEventSchema
} from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";
import { 
  generatePersonalityInsight, 
  generateActivityRecommendations,
  generateLocationBasedRecommendations,
  generateAIPoweredRecommendations,
  type RecommendationContext 
} from "./openai";
import { 
  generatePersonalizedMessages, 
  getMessageCategories,
  type GenerateMessageRequest 
} from "./message-generation";
import { grokAIService } from "./grok-ai";
import { calendarProviderManager } from "./calendar-providers";
import { 
  getNotificationRulesForPersonality, 
  getUpcomingNotifications,
  PERSONALITY_TYPES 
} from "./chronos-service";
import { aiOrchestrator } from "./ai/orchestrator";
import { PersonalityType } from "./ai/personality-framework";
import { aiLearningSystem } from "./ai/learning-system";
import { fineTuningService } from "./fine-tuning/fine-tuning-service";
import { seedTrainingData } from "./fine-tuning/seed-training-data";

// Remove JWT authentication - use simple session management

export async function registerRoutes(app: Express) {
  
  // Authentication routes - simplified without JWT
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, name, partnerName, relationshipDuration, isMarried, relationshipStartDate, marriageDate } = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const userData = {
        email,
        passwordHash: hashedPassword,
        name: name || "User",
        partnerName: partnerName || "",
        relationshipDuration: relationshipDuration || "",
        isMarried: isMarried || false,
        relationshipStartDate: relationshipStartDate || null,
        marriageDate: marriageDate || null,
        personalityType: null,
        personalityInsight: null,
        preferences: null,
        location: null
      };

      const user = await storage.createUser(userData);

      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          partnerName: user.partnerName,
          relationshipDuration: user.relationshipDuration,
          personalityType: user.personalityType,
          personalityInsight: user.personalityInsight,
          preferences: user.preferences,
          location: user.location
        }
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      // Check password
      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          partnerName: user.partnerName,
          relationshipDuration: user.relationshipDuration,
          personalityType: user.personalityType,
          personalityInsight: user.personalityInsight,
          preferences: user.preferences,
          location: user.location
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // User profile routes - simplified without authentication middleware
  app.get("/api/user/profile", async (req, res) => {
    try {
      const userIdStr = req.query.userId as string;
      const userId = parseInt(userIdStr);
      
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // If user has completed assessment, generate personality insights
      let personalityInsight = user.personalityInsight;
      if (user.personalityType && !personalityInsight) {
        const assessment = await storage.getAssessmentByUserId(userId);
        if (assessment) {
          personalityInsight = await generatePersonalityInsight(
            user.personalityType,
            user.partnerName,
            assessment.responses
          );
          
          // Save generated insight to user profile
          await storage.updateUser(userId, { personalityInsight });
        }
      }
      
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        partnerName: user.partnerName,
        relationshipDuration: user.relationshipDuration,
        personalityType: user.personalityType,
        personalityInsight,
        preferences: user.preferences,
        location: user.location
      });
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Assessment routes - simplified without authentication middleware
  app.post("/api/assessment/responses", async (req, res) => {
    try {
      const { userId, responses, personalityType } = req.body;
      
      // Validate userId
      if (!userId || isNaN(parseInt(userId))) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      
      const assessmentData = {
        userId: parseInt(userId),
        responses,
        personalityType: personalityType || "Unknown", // Provide fallback
        completedAt: new Date()
      };

      const assessment = await storage.saveAssessmentResponse(assessmentData);
      
      // Update user's personality type
      await storage.updateUser(parseInt(userId), { 
        personalityType: personalityType || "Unknown"
      });

      res.json({
        id: assessment.id,
        userId: assessment.userId,
        personalityType: assessment.personalityType,
        completedAt: assessment.completedAt
      });
    } catch (error) {
      console.error("Error saving assessment:", error);
      res.status(500).json({ error: "Failed to save assessment" });
    }
  });

  // Keep guest assessment endpoint for backwards compatibility
  app.post("/api/assessment/guest", async (req, res) => {
    try {
      const { responses, personalityType, onboardingData } = req.body;
      
      // Just return the processed data for guest users
      res.json({
        personalityType,
        responses,
        onboardingData
      });
    } catch (error) {
      console.error("Error processing guest assessment:", error);
      res.status(500).json({ error: "Failed to process guest assessment" });
    }
  });



  // User preferences route - simplified without authentication
  app.post("/api/user/preferences", async (req, res) => {
    try {
      const { userId, preferences, location } = req.body;
      const user = await storage.updateUserPreferences(parseInt(userId), preferences, location);
      
      res.json({ 
        message: "Preferences saved successfully",
        user: {
          id: user.id,
          name: user.name,
          preferences: user.preferences,
          location: user.location
        }
      });
    } catch (error) {
      console.error("Error saving preferences:", error);
      res.status(500).json({ error: "Failed to save preferences" });
    }
  });

  // Activities route
  app.get("/api/activities", async (req, res) => {
    try {
      const activities = await storage.getActivities();
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  // Update the remaining routes to remove authenticateToken middleware
  app.get("/api/recommendations/activities", async (req, res) => {
    try {
      const userIdStr = req.query.userId as string;
      const userId = parseInt(userIdStr);
      
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      
      const user = await storage.getUser(userId);
      const assessment = await storage.getAssessmentByUserId(userId);
      
      if (!user || !assessment) {
        return res.status(404).json({ error: "User or assessment not found" });
      }

      const recommendationContext: RecommendationContext = {
        userName: user.name,
        partnerName: user.partnerName,
        personalityType: user.personalityType,
        relationshipDuration: user.relationshipDuration,
        assessmentResponses: assessment.responses
      };

      const activities = await generateActivityRecommendations(recommendationContext, 8);
      
      res.json(activities);
    } catch (error) {
      console.error("Error generating activity recommendations:", error);
      res.status(500).json({ error: "Failed to generate activity recommendations" });
    }
  });

  app.get("/api/recommendations/location-based", async (req, res) => {
    try {
      const userIdStr = req.query.userId as string;
      const userId = parseInt(userIdStr);
      const { radius = 25 } = req.query;
      
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }
      
      const user = await storage.getUser(userId);
      const assessment = await storage.getAssessmentByUserId(userId);
      
      if (!user || !assessment) {
        return res.status(404).json({ error: "User or assessment not found" });
      }

      if (!user.location) {
        return res.status(400).json({ error: "Location not set. Please complete preferences first." });
      }

      const recommendationContext: RecommendationContext = {
        userName: user.name,
        partnerName: user.partnerName,
        personalityType: user.personalityType,
        relationshipDuration: user.relationshipDuration,
        assessmentResponses: assessment.responses
      };

      const activities = await generateLocationBasedRecommendations(
        recommendationContext,
        user.location,
        user.preferences,
        parseInt(radius as string),
        12
      );
      
      res.json({ activities });
    } catch (error) {
      console.error("Error generating location-based recommendations:", error);
      res.status(500).json({ error: "Failed to generate location-based recommendations" });
    }
  });

  // New Grok AI Location-Based Recommendation Endpoints
  app.post("/api/recommendations/location-based", async (req, res) => {
    try {
      const { userId, location, radius, category, preferences, personalityType, resetAlgorithm } = req.body;
      
      if (!userId || !location || !radius || !category) {
        return res.status(400).json({ error: "Missing required parameters" });
      }
      
      if (resetAlgorithm) {
        grokAIService.resetAlgorithm(userId, category);
      }
      
      const result = await grokAIService.generateActivityRecommendations(
        userId,
        location,
        radius,
        category,
        preferences,
        personalityType
      );
      
      res.json({
        success: true,
        recommendations: result.recommendations,
        canGenerateMore: result.canGenerateMore,
        generationsRemaining: result.generationsRemaining,
        category,
        radius
      });
    } catch (error) {
      console.error("Error generating location-based recommendations:", error);
      res.status(500).json({ 
        success: false,
        error: error.message || "Failed to generate location-based recommendations" 
      });
    }
  });

  app.post("/api/recommendations/drinks", async (req, res) => {
    try {
      const { userId, location, radius, drinkPreferences, personalityType, resetAlgorithm } = req.body;
      
      if (!userId || !location || !radius || !drinkPreferences) {
        return res.status(400).json({ error: "Missing required parameters" });
      }
      
      if (resetAlgorithm) {
        grokAIService.resetAlgorithm(userId, "drinks");
      }
      
      const result = await grokAIService.generateDrinkRecommendations(
        userId,
        location,
        radius,
        drinkPreferences,
        personalityType
      );
      
      res.json({
        success: true,
        recommendations: result.recommendations,
        canGenerateMore: result.canGenerateMore,
        generationsRemaining: result.generationsRemaining
      });
    } catch (error) {
      console.error("Error generating drink recommendations:", error);
      res.status(500).json({ 
        success: false,
        error: error.message || "Failed to generate drink recommendations" 
      });
    }
  });

  app.get("/api/recommendations/categories", async (req, res) => {
    try {
      res.json({
        success: true,
        categories: [
          { id: "recommended", label: "Recommended", icon: "⭐", color: "blue" },
          { id: "near_me", label: "Near Me", icon: "📍", color: "green" },
          { id: "dining", label: "Dining", icon: "🍽️", color: "orange" },
          { id: "outdoor", label: "Outdoor", icon: "🌳", color: "emerald" },
          { id: "cultural", label: "Cultural", icon: "🎭", color: "purple" },
          { id: "active", label: "Active", icon: "⚡", color: "red" },
          { id: "drinks", label: "Drinks", icon: "🍹", color: "amber" }
        ],
        drinkPreferences: [
          { id: "coffee", label: "Coffee", icon: "☕" },
          { id: "tea", label: "Tea", icon: "🍵" },
          { id: "alcohol", label: "Alcohol", icon: "🍷" },
          { id: "non_alcohol", label: "Non-Alcohol", icon: "🥤" },
          { id: "boba", label: "Boba", icon: "🧋" },
          { id: "other", label: "Other", icon: "🥛" }
        ]
      });
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to fetch categories" 
      });
    }
  });

  // Update user preferences endpoint to include drink preferences
  app.put("/api/user/preferences", async (req, res) => {
    try {
      const { userId, preferences } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const updatedUser = await storage.updateUser(userId, {
        preferences: { ...user.preferences, ...preferences }
      });
      
      res.json({
        success: true,
        user: updatedUser,
        preferences: updatedUser.preferences
      });
    } catch (error) {
      console.error("Error updating user preferences:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to update preferences" 
      });
    }
  });

  // Calendar Provider Routes
  app.get("/api/calendar/providers", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      const providers = await calendarProviderManager.getProviders(userId);
      res.json(providers);
    } catch (error) {
      console.error("Error fetching calendar providers:", error);
      res.status(500).json({ error: "Failed to fetch calendar providers" });
    }
  });

  app.post("/api/calendar/connect/:providerId", async (req, res) => {
    try {
      const { providerId } = req.params;
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      const authUrl = await calendarProviderManager.generateAuthUrl(providerId, userId);
      res.json({ authUrl });
    } catch (error) {
      console.error("Error connecting calendar provider:", error);
      res.status(500).json({ error: error.message || "Failed to connect calendar provider" });
    }
  });

  app.get("/api/calendar/callback/:providerId", async (req, res) => {
    try {
      const { providerId } = req.params;
      const { code, state } = req.query;
      
      if (!code || !state) {
        return res.status(400).send("Missing code or state parameter");
      }
      
      const [userId] = (state as string).split(':');
      
      try {
        await calendarProviderManager.exchangeCodeForToken(providerId, code as string, userId);
        
        // Send success message to parent window
        res.send(`
          <script>
            window.opener.postMessage({
              type: 'calendar-auth-success',
              provider: { id: '${providerId}' }
            }, '${process.env.BASE_URL || 'http://localhost:5000'}');
            window.close();
          </script>
        `);
      } catch (error) {
        console.error("Token exchange error:", error);
        res.send(`
          <script>
            window.opener.postMessage({
              type: 'calendar-auth-error',
              error: '${error.message}'
            }, '${process.env.BASE_URL || 'http://localhost:5000'}');
            window.close();
          </script>
        `);
      }
    } catch (error) {
      console.error("Calendar callback error:", error);
      res.status(500).send("Authentication failed");
    }
  });

  app.post("/api/calendar/disconnect/:providerId", async (req, res) => {
    try {
      const { providerId } = req.params;
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      await calendarProviderManager.disconnectProvider(providerId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error disconnecting calendar provider:", error);
      res.status(500).json({ error: error.message || "Failed to disconnect calendar provider" });
    }
  });

  app.get("/api/calendar/events/:providerId", async (req, res) => {
    try {
      const { providerId } = req.params;
      const { userId, startDate, endDate } = req.query;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      const events = await calendarProviderManager.getEvents(
        providerId,
        userId as string,
        startDate as string,
        endDate as string
      );
      res.json(events);
    } catch (error) {
      console.error("Error fetching calendar events:", error);
      res.status(500).json({ error: error.message || "Failed to fetch calendar events" });
    }
  });

  // User events route - return user's calendar events from database
  app.get("/api/events/user/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }
      
      const events = await storage.getUserEvents(parseInt(userId));
      res.json(events);
    } catch (error) {
      console.error("Error fetching user events:", error);
      res.status(500).json({ error: "Failed to fetch user events" });
    }
  });

  // Create new event route
  app.post("/api/events", async (req, res) => {
    try {
      const eventData = insertCalendarEventSchema.parse(req.body);
      const event = await storage.createEvent(eventData);
      
      // Increment events created counter
      if (eventData.userId) {
        await storage.incrementEventsCreated(parseInt(eventData.userId));
      }
      
      res.json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(400).json({ error: error.message });
    }
  });

  // Delete event route
  app.delete("/api/events/:eventId", async (req, res) => {
    try {
      const { eventId } = req.params;
      
      if (!eventId) {
        return res.status(400).json({ error: "Event ID is required" });
      }
      
      // Get the event before deleting to check if we should decrement the counter
      const event = await storage.getEvent(parseInt(eventId));
      
      if (event) {
        // Check if event start time is in the future (manual deletion before scheduled time)
        const now = new Date();
        const eventStartTime = new Date(event.startTime);
        
        if (eventStartTime > now) {
          // Decrement the dates planned counter since they're canceling before the event
          await storage.decrementEventsCreated(event.userId);
        }
      }
      
      await storage.deleteEvent(parseInt(eventId));
      res.json({ success: true, message: "Event deleted successfully" });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  // User statistics routes
  app.get("/api/user/stats/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const stats = await storage.getUserStats(parseInt(userId));
      
      if (!stats) {
        // Return default stats if none exist
        return res.json({ eventsCreated: 0 });
      }
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ error: "Failed to fetch user statistics" });
    }
  });

  // Get recommendation status (remaining uses and reset time)
  app.get("/api/user/recommendations/status/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const status = await storage.getRecommendationStatus(parseInt(userId));
      res.json(status);
    } catch (error) {
      console.error("Error fetching recommendation status:", error);
      res.status(500).json({ error: "Failed to fetch recommendation status" });
    }
  });

  // Use a recommendation (called when generating recommendations)
  app.post("/api/user/recommendations/use/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const result = await storage.useRecommendation(parseInt(userId));
      
      if (!result.success) {
        return res.status(429).json({ 
          error: "Daily recommendation limit reached",
          remaining: result.remaining,
          resetTime: result.resetTime
        });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error using recommendation:", error);
      res.status(500).json({ error: "Failed to use recommendation" });
    }
  });



  // AI-powered recommendations endpoint
  app.post("/api/recommendations/ai-powered", async (req: any, res) => {
    try {
      const { userId, category, location, preferences } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      const user = await storage.getUser(parseInt(userId));
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get user's assessment for personality context
      const assessment = await storage.getAssessmentByUserId(parseInt(userId));
      
      // Generate AI-powered recommendations
      const recommendations = await generateAIPoweredRecommendations({
        user,
        assessment,
        category,
        location: location || user.location,
        preferences: preferences || user.preferences,
        radius: 25
      });

      // Store or update activities in the database
      // For now, we'll return them directly to the frontend
      return res.json({ 
        success: true, 
        recommendations,
        message: "AI recommendations generated successfully" 
      });
    } catch (error) {
      console.error("Error generating AI-powered recommendations:", error);
      res.status(500).json({ error: "Failed to generate AI recommendations" });
    }
  });

  // Message Generation Routes
  app.post("/api/messages/generate", async (req, res) => {
    try {
      const { userId, category, timeOfDay, recentContext, specialOccasion } = req.body;
      
      if (!userId || !category) {
        return res.status(400).json({ 
          success: false, 
          error: "User ID and category are required" 
        });
      }

      const user = await storage.getUser(parseInt(userId));
      if (!user) {
        return res.status(404).json({ 
          success: false, 
          error: "User not found" 
        });
      }

      const request: GenerateMessageRequest = {
        userId: userId.toString(),
        category,
        timeOfDay,
        recentContext,
        specialOccasion
      };

      const result = await generatePersonalizedMessages(request, user);
      res.json(result);

    } catch (error) {
      console.error("Error generating messages:", error);
      res.status(500).json({ 
        success: false, 
        error: "Failed to generate messages" 
      });
    }
  });

  app.get("/api/messages/categories", async (req, res) => {
    try {
      const categories = getMessageCategories();
      res.json({
        success: true,
        categories
      });
    } catch (error) {
      console.error("Error fetching message categories:", error);
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch message categories" 
      });
    }
  });

  // Notification System Endpoints
  app.post("/api/notifications/register-token", async (req, res) => {
    try {
      const { userId, pushToken } = req.body;
      
      if (!userId || !pushToken) {
        return res.status(400).json({ error: "User ID and push token are required" });
      }

      await storage.updateUserPushToken(parseInt(userId), pushToken);
      res.json({ success: true, message: "Push token registered" });
    } catch (error) {
      console.error("Error registering push token:", error);
      res.status(500).json({ error: "Failed to register push token" });
    }
  });

  app.get("/api/notifications/history", async (req, res) => {
    try {
      const userId = parseInt(req.query.userId as string);
      
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const history = await storage.getNotificationHistory(userId, 50);
      res.json({ success: true, notifications: history });
    } catch (error) {
      console.error("Error fetching notification history:", error);
      res.status(500).json({ error: "Failed to fetch notification history" });
    }
  });

  app.get("/api/notifications/preferences", async (req, res) => {
    try {
      const userId = parseInt(req.query.userId as string);
      
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const prefs = await storage.getNotificationPreferences(userId);
      res.json({ 
        success: true, 
        preferences: prefs || {
          notificationFrequency: 'medium',
          quietHoursStart: '22:00',
          quietHoursEnd: '07:00',
          notificationsEnabled: true
        }
      });
    } catch (error) {
      console.error("Error fetching notification preferences:", error);
      res.status(500).json({ error: "Failed to fetch preferences" });
    }
  });

  app.put("/api/notifications/preferences", async (req, res) => {
    try {
      const { userId, notificationFrequency, quietHoursStart, quietHoursEnd, notificationsEnabled } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      await storage.updateNotificationPreferences(parseInt(userId), {
        notificationFrequency,
        quietHoursStart,
        quietHoursEnd,
        notificationsEnabled
      });
      
      res.json({ success: true, message: "Preferences updated" });
    } catch (error) {
      console.error("Error updating notification preferences:", error);
      res.status(500).json({ error: "Failed to update preferences" });
    }
  });

  app.post("/api/notifications/test", async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      const user = await storage.getUser(parseInt(userId));
      if (!user?.pushToken) {
        return res.status(400).json({ error: "No push token registered for user" });
      }

      res.json({ 
        success: true, 
        message: "Test notification sent",
        token: user.pushToken.substring(0, 20) + "..."
      });
    } catch (error) {
      console.error("Error sending test notification:", error);
      res.status(500).json({ error: "Failed to send test notification" });
    }
  });

  app.get("/api/notifications/rules", async (req, res) => {
    try {
      const personalityType = req.query.personalityType as string;
      
      if (!personalityType) {
        return res.status(400).json({ error: "Personality type is required" });
      }

      const rules = getNotificationRulesForPersonality(personalityType);
      res.json({ success: true, rules });
    } catch (error) {
      console.error("Error fetching notification rules:", error);
      res.status(500).json({ error: "Failed to fetch notification rules" });
    }
  });

  app.get("/api/notifications/upcoming", async (req, res) => {
    try {
      const personalityType = req.query.personalityType as string;
      
      if (!personalityType) {
        return res.status(400).json({ error: "Personality type is required" });
      }

      const upcoming = getUpcomingNotifications(personalityType);
      res.json({ success: true, upcoming });
    } catch (error) {
      console.error("Error fetching upcoming notifications:", error);
      res.status(500).json({ error: "Failed to fetch upcoming notifications" });
    }
  });

  app.get("/api/notifications/personality-types", async (req, res) => {
    try {
      res.json({ success: true, personalityTypes: PERSONALITY_TYPES });
    } catch (error) {
      console.error("Error fetching personality types:", error);
      res.status(500).json({ error: "Failed to fetch personality types" });
    }
  });

  // ========== AI ORCHESTRATOR ENDPOINTS ==========

  // Get AI-powered recommendations
  app.post("/api/ai/recommendations", async (req, res) => {
    try {
      const { userId, feature, category, specificRequest, includeContext } = req.body;
      
      if (!userId || !feature) {
        return res.status(400).json({ error: "userId and feature are required" });
      }

      const response = await aiOrchestrator.processRequest({
        userId: parseInt(userId),
        feature,
        category,
        specificRequest,
        includeContext,
      });

      res.json(response);
    } catch (error) {
      console.error("AI recommendations error:", error);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  });

  // Get personalized messages using AI
  app.post("/api/ai/messages", async (req, res) => {
    try {
      const { userId, category } = req.body;
      
      if (!userId || !category) {
        return res.status(400).json({ error: "userId and category are required" });
      }

      const response = await aiOrchestrator.processRequest({
        userId: parseInt(userId),
        feature: 'message',
        category,
      });

      res.json(response);
    } catch (error) {
      console.error("AI messages error:", error);
      res.status(500).json({ error: "Failed to generate messages" });
    }
  });

  // Get date recommendations using AI
  app.post("/api/ai/dates", async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      const response = await aiOrchestrator.processRequest({
        userId: parseInt(userId),
        feature: 'date',
      });

      res.json(response);
    } catch (error) {
      console.error("AI dates error:", error);
      res.status(500).json({ error: "Failed to generate date recommendations" });
    }
  });

  // Get relationship advice using AI
  app.post("/api/ai/advice", async (req, res) => {
    try {
      const { userId, question, topic } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      const adviceQuestion = question || topic;
      
      const response = await aiOrchestrator.processRequest({
        userId: parseInt(userId),
        feature: 'advice',
        specificRequest: adviceQuestion,
      });

      res.json(response);
    } catch (error) {
      console.error("AI advice error:", error);
      res.status(500).json({ error: "Failed to generate advice" });
    }
  });

  // Get gift recommendations using AI
  app.post("/api/ai/gifts", async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      const response = await aiOrchestrator.processRequest({
        userId: parseInt(userId),
        feature: 'gift',
      });

      res.json(response);
    } catch (error) {
      console.error("AI gifts error:", error);
      res.status(500).json({ error: "Failed to generate gift recommendations" });
    }
  });

  // Get optimal timing analysis using AI
  app.post("/api/ai/timing", async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      const response = await aiOrchestrator.processRequest({
        userId: parseInt(userId),
        feature: 'timing',
      });

      res.json(response);
    } catch (error) {
      console.error("AI timing error:", error);
      res.status(500).json({ error: "Failed to analyze timing" });
    }
  });

  // Get personality analysis
  app.get("/api/ai/personality/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      
      const response = await aiOrchestrator.processRequest({
        userId,
        feature: 'personality',
      });

      res.json(response);
    } catch (error) {
      console.error("AI personality analysis error:", error);
      res.status(500).json({ error: "Failed to analyze personality" });
    }
  });

  // Record user feedback on AI recommendations
  app.post("/api/ai/feedback", async (req, res) => {
    try {
      const { userId, recommendationId, personalityType, feature, feedback, notes, context, outcome } = req.body;
      
      if (!userId || !feature || !feedback) {
        return res.status(400).json({ error: "userId, feature, and feedback are required" });
      }

      await aiOrchestrator.recordFeedback({
        userId: parseInt(userId),
        recommendationId: recommendationId ? parseInt(recommendationId) : undefined,
        personalityType: personalityType || PersonalityType.NURTURING_CONNECTOR,
        feature,
        feedback,
        notes,
        context,
        outcome,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("AI feedback error:", error);
      res.status(500).json({ error: "Failed to record feedback" });
    }
  });

  // Get learning insights for a user
  app.get("/api/ai/learning/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      
      const insights = await aiOrchestrator.getLearningInsights(userId);
      
      res.json({ success: true, insights });
    } catch (error) {
      console.error("AI learning insights error:", error);
      res.status(500).json({ error: "Failed to get learning insights" });
    }
  });

  // Record mood indicator
  app.post("/api/ai/mood", async (req, res) => {
    try {
      const { userId, mood, stressLevel, notes } = req.body;
      
      if (!userId || !mood) {
        return res.status(400).json({ error: "userId and mood are required" });
      }

      await aiLearningSystem.recordMoodIndicator({
        userId: parseInt(userId),
        mood,
        stressLevel: stressLevel || 5,
        notes,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Mood indicator error:", error);
      res.status(500).json({ error: "Failed to record mood indicator" });
    }
  });

  // Record interaction
  app.post("/api/ai/interaction", async (req, res) => {
    try {
      const { userId, interactionType, content, feedback, notes, metadata } = req.body;
      
      if (!userId || !interactionType) {
        return res.status(400).json({ error: "userId and interactionType are required" });
      }

      await aiLearningSystem.recordInteraction({
        userId: parseInt(userId),
        interactionType,
        content,
        feedback,
        notes,
        metadata: metadata || {},
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Interaction recording error:", error);
      res.status(500).json({ error: "Failed to record interaction" });
    }
  });

  // Get all personality profiles
  app.get("/api/ai/personalities", async (req, res) => {
    try {
      const profiles = await aiOrchestrator.getAllPersonalityProfiles();
      res.json({ success: true, profiles });
    } catch (error) {
      console.error("Personality profiles error:", error);
      res.status(500).json({ error: "Failed to get personality profiles" });
    }
  });

  // Get optimal notification timing for a user
  app.get("/api/ai/notification-timing/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      
      const timing = await aiOrchestrator.getOptimalNotificationTiming(userId);
      
      res.json({ success: true, timing });
    } catch (error) {
      console.error("Notification timing error:", error);
      res.status(500).json({ error: "Failed to get notification timing" });
    }
  });

  // Fine-tuning admin routes
  app.get("/api/admin/fine-tuning/stats", async (req, res) => {
    try {
      const stats = await fineTuningService.getTrainingStats();
      res.json({ success: true, stats });
    } catch (error) {
      console.error("Fine-tuning stats error:", error);
      res.status(500).json({ error: "Failed to get fine-tuning stats" });
    }
  });

  app.get("/api/admin/fine-tuning/sft-examples", async (req, res) => {
    try {
      const { personalityType, feature, reviewStatus } = req.query;
      const examples = await fineTuningService.getSftExamples({
        personalityType: personalityType as string,
        feature: feature as string,
        reviewStatus: reviewStatus as string,
      });
      res.json({ success: true, examples });
    } catch (error) {
      console.error("SFT examples error:", error);
      res.status(500).json({ error: "Failed to get SFT examples" });
    }
  });

  app.get("/api/admin/fine-tuning/dpo-examples", async (req, res) => {
    try {
      const { personalityType, feature, reviewStatus } = req.query;
      const examples = await fineTuningService.getDpoExamples({
        personalityType: personalityType as string,
        feature: feature as string,
        reviewStatus: reviewStatus as string,
      });
      res.json({ success: true, examples });
    } catch (error) {
      console.error("DPO examples error:", error);
      res.status(500).json({ error: "Failed to get DPO examples" });
    }
  });

  app.post("/api/admin/fine-tuning/sft-example", async (req, res) => {
    try {
      const example = await fineTuningService.addSftExample(req.body);
      res.json({ success: true, example });
    } catch (error) {
      console.error("Add SFT example error:", error);
      res.status(500).json({ error: "Failed to add SFT example" });
    }
  });

  app.post("/api/admin/fine-tuning/dpo-example", async (req, res) => {
    try {
      const example = await fineTuningService.addDpoExample(req.body);
      res.json({ success: true, example });
    } catch (error) {
      console.error("Add DPO example error:", error);
      res.status(500).json({ error: "Failed to add DPO example" });
    }
  });

  app.patch("/api/admin/fine-tuning/example-status", async (req, res) => {
    try {
      const { type, id, status } = req.body;
      await fineTuningService.updateExampleStatus(type, id, status);
      res.json({ success: true });
    } catch (error) {
      console.error("Update example status error:", error);
      res.status(500).json({ error: "Failed to update example status" });
    }
  });

  app.post("/api/admin/fine-tuning/seed", async (req, res) => {
    try {
      const result = await seedTrainingData();
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Seed training data error:", error);
      res.status(500).json({ error: "Failed to seed training data" });
    }
  });

  app.get("/api/admin/fine-tuning/runs", async (req, res) => {
    try {
      const runs = await fineTuningService.getFineTuningRuns();
      res.json({ success: true, runs });
    } catch (error) {
      console.error("Fine-tuning runs error:", error);
      res.status(500).json({ error: "Failed to get fine-tuning runs" });
    }
  });

  app.post("/api/admin/fine-tuning/create-sft-job", async (req, res) => {
    try {
      const { baseModel } = req.body;
      const result = await fineTuningService.createSftJob(baseModel);
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Create SFT job error:", error);
      res.status(500).json({ error: "Failed to create SFT job" });
    }
  });

  app.post("/api/admin/fine-tuning/create-dpo-job", async (req, res) => {
    try {
      const { sftModelId } = req.body;
      const result = await fineTuningService.createDpoJob(sftModelId);
      res.json({ success: true, ...result });
    } catch (error) {
      console.error("Create DPO job error:", error);
      res.status(500).json({ error: "Failed to create DPO job" });
    }
  });

  app.get("/api/admin/fine-tuning/job-status/:jobId", async (req, res) => {
    try {
      const job = await fineTuningService.getJobStatus(req.params.jobId);
      res.json({ success: true, job });
    } catch (error) {
      console.error("Job status error:", error);
      res.status(500).json({ error: "Failed to get job status" });
    }
  });

  app.post("/api/admin/fine-tuning/cancel-job/:jobId", async (req, res) => {
    try {
      const job = await fineTuningService.cancelJob(req.params.jobId);
      res.json({ success: true, job });
    } catch (error) {
      console.error("Cancel job error:", error);
      res.status(500).json({ error: "Failed to cancel job" });
    }
  });

  app.get("/api/admin/fine-tuning/latest-model", async (req, res) => {
    try {
      const { phase } = req.query;
      const modelId = await fineTuningService.getLatestFineTunedModel(phase as string);
      res.json({ success: true, modelId });
    } catch (error) {
      console.error("Latest model error:", error);
      res.status(500).json({ error: "Failed to get latest model" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper functions
function calculatePersonalityScores(responses: any) {
  // Simple scoring algorithm based on responses
  const scores = {
    thoughtful: 0,
    practical: 0,
    emotional: 0,
    independent: 0,
    social: 0,
    quiet: 0,
    adventurous: 0,
    nurturing: 0
  };

  // Process responses and calculate scores
  Object.entries(responses).forEach(([question, answer]) => {
    const answerKey = (answer as string).toLowerCase();
    
    // Map answers to personality traits
    if (answerKey.includes('plan') || answerKey.includes('detail')) {
      scores.thoughtful += 1;
    }
    if (answerKey.includes('simple') || answerKey.includes('practical')) {
      scores.practical += 1;
    }
    if (answerKey.includes('understanding') || answerKey.includes('perspective')) {
      scores.emotional += 1;
    }
    if (answerKey.includes('direct') || answerKey.includes('immediately')) {
      scores.independent += 1;
    }
    if (answerKey.includes('new') || answerKey.includes('trying')) {
      scores.adventurous += 1;
    }
    if (answerKey.includes('partner') || answerKey.includes('loves')) {
      scores.nurturing += 1;
    }
  });

  return scores;
}

function determinePersonalityType(scores: any): string {
  // Find the highest scoring trait
  const maxScore = Math.max(...Object.values(scores));
  const topTrait = Object.entries(scores).find(([_, score]) => score === maxScore)?.[0];

  // Map traits to personality types
  const traitToType = {
    thoughtful: "Thoughtful Harmonizer",
    practical: "Practical Supporter", 
    emotional: "Emotional Connector",
    independent: "Independent Thinker",
    social: "Social Butterfly",
    quiet: "Quiet Confidant",
    adventurous: "Adventure Seeker",
    nurturing: "Nurturing Caregiver"
  };

  return traitToType[topTrait] || "Thoughtful Harmonizer";
}