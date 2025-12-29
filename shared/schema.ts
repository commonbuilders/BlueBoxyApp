import { pgTable, text, serial, integer, boolean, jsonb, timestamp, real, uuid, varchar, date, decimal } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  partnerName: text("partner_name"),
  relationshipDuration: text("relationship_duration"),
  isMarried: boolean("is_married"),
  relationshipStartDate: text("relationship_start_date"),
  marriageDate: text("marriage_date"),
  personalityType: text("personality_type"),
  personalityInsight: jsonb("personality_insight"),
  preferences: jsonb("preferences"),
  location: jsonb("location"),
  pushToken: text("push_token"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const partners = pgTable("partners", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  nickname: varchar("nickname", { length: 50 }),
  dateOfBirth: date("date_of_birth"),
  relationshipStatus: varchar("relationship_status", { length: 20 }).notNull(),
  relationshipStartDate: date("relationship_start_date"),
  anniversaryDate: date("anniversary_date"),
  personalityType: varchar("personality_type", { length: 50 }),
  loveLangPrimary: varchar("love_language_primary", { length: 50 }),
  loveLangSecondary: varchar("love_language_secondary", { length: 50 }),
  interests: jsonb("interests").default([]),
  preferences: jsonb("preferences").default({}),
  importantDates: jsonb("important_dates").default([]),
  notes: text("notes"),
  profileImageUrl: text("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const assessmentResponses = pgTable("assessment_responses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  responses: jsonb("responses").notNull(),
  personalityType: text("personality_type"),
  completedAt: timestamp("completed_at").defaultNow(),
});



export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  partnerId: integer("partner_id").references(() => partners.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message").notNull(),
  data: jsonb("data").default({}),
  scheduledFor: timestamp("scheduled_for"),
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  readAt: timestamp("read_at"),
  priority: varchar("priority", { length: 20 }).default("medium"),
  channel: varchar("channel", { length: 20 }).default("push"),
  status: varchar("status", { length: 20 }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const calendarEvents = pgTable("calendar_events", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  location: text("location"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  allDay: boolean("all_day").default(false),
  eventType: varchar("event_type", { length: 50 }).notNull(),
  status: varchar("status", { length: 20 }).default("scheduled"),
  externalEventId: varchar("external_event_id", { length: 100 }),
  calendarProvider: varchar("calendar_provider", { length: 20 }),
  reminders: jsonb("reminders").default([]),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  location: text("location"),
  rating: real("rating"),
  distance: text("distance"),
  personalityMatch: text("personality_match"),
  imageUrl: text("image_url"),
});

export const userStats = pgTable("user_stats", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  eventsCreated: integer("events_created").default(0),
  recommendationsUsed: integer("recommendations_used").default(0),
  recommendationResetTime: timestamp("recommendation_reset_time"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userPreferences = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  notificationFrequency: varchar("notification_frequency", { length: 20 }).default("medium"),
  quietHoursStart: text("quiet_hours_start").default("22:00"),
  quietHoursEnd: text("quiet_hours_end").default("07:00"),
  notificationsEnabled: boolean("notifications_enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const aiRecommendations = pgTable("ai_recommendations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  feature: varchar("feature", { length: 50 }).notNull(),
  category: varchar("category", { length: 50 }),
  personalityType: varchar("personality_type", { length: 50 }).notNull(),
  content: jsonb("content").notNull(),
  reasoning: text("reasoning"),
  confidence: real("confidence").default(0.75),
  contextHash: text("context_hash"),
  personalityInsights: text("personality_insights"),
  used: boolean("used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aiFeedback = pgTable("ai_feedback", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  recommendationId: integer("recommendation_id").references(() => aiRecommendations.id, { onDelete: "cascade" }),
  personalityType: varchar("personality_type", { length: 50 }).notNull(),
  feature: varchar("feature", { length: 50 }).notNull(),
  feedback: varchar("feedback", { length: 20 }).notNull(),
  feedbackNotes: text("feedback_notes"),
  context: jsonb("context").default({}),
  outcome: jsonb("outcome").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const interactionHistory = pgTable("interaction_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  interactionType: varchar("interaction_type", { length: 50 }).notNull(),
  content: text("content"),
  feedback: varchar("feedback", { length: 20 }),
  notes: text("notes"),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const moodIndicators = pgTable("mood_indicators", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mood: varchar("mood", { length: 20 }).notNull(),
  stressLevel: integer("stress_level").default(5),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertPartnerSchema = createInsertSchema(partners).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAssessmentResponseSchema = createInsertSchema(assessmentResponses).omit({
  id: true,
  completedAt: true,
});



export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCalendarEventSchema = createInsertSchema(calendarEvents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  startTime: z.string().or(z.date()).transform((val) => new Date(val)),
  endTime: z.string().or(z.date()).transform((val) => new Date(val)),
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
});

export const insertUserStatsSchema = createInsertSchema(userStats).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAiRecommendationSchema = createInsertSchema(aiRecommendations).omit({
  id: true,
  createdAt: true,
});

export const insertAiFeedbackSchema = createInsertSchema(aiFeedback).omit({
  id: true,
  createdAt: true,
});

export const insertInteractionHistorySchema = createInsertSchema(interactionHistory).omit({
  id: true,
  createdAt: true,
});

export const insertMoodIndicatorSchema = createInsertSchema(moodIndicators).omit({
  id: true,
  createdAt: true,
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  partners: many(partners),
  assessmentResponses: many(assessmentResponses),
  notifications: many(notifications),
  calendarEvents: many(calendarEvents),
  stats: one(userStats),
  preferences: one(userPreferences),
  aiRecommendations: many(aiRecommendations),
  aiFeedback: many(aiFeedback),
  interactionHistory: many(interactionHistory),
  moodIndicators: many(moodIndicators),
}));

export const aiRecommendationsRelations = relations(aiRecommendations, ({ one, many }) => ({
  user: one(users, {
    fields: [aiRecommendations.userId],
    references: [users.id],
  }),
  feedback: many(aiFeedback),
}));

export const aiFeedbackRelations = relations(aiFeedback, ({ one }) => ({
  user: one(users, {
    fields: [aiFeedback.userId],
    references: [users.id],
  }),
  recommendation: one(aiRecommendations, {
    fields: [aiFeedback.recommendationId],
    references: [aiRecommendations.id],
  }),
}));

export const interactionHistoryRelations = relations(interactionHistory, ({ one }) => ({
  user: one(users, {
    fields: [interactionHistory.userId],
    references: [users.id],
  }),
}));

export const moodIndicatorsRelations = relations(moodIndicators, ({ one }) => ({
  user: one(users, {
    fields: [moodIndicators.userId],
    references: [users.id],
  }),
}));

export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, {
    fields: [userPreferences.userId],
    references: [users.id],
  }),
}));

// Fine-tuning tables for AI model training
export const sftTrainingExamples = pgTable("sft_training_examples", {
  id: serial("id").primaryKey(),
  personalityType: varchar("personality_type", { length: 100 }).notNull(),
  feature: varchar("feature", { length: 50 }).notNull(),
  systemPrompt: text("system_prompt").notNull(),
  userPrompt: text("user_prompt").notNull(),
  assistantResponse: text("assistant_response").notNull(),
  source: varchar("source", { length: 50 }).default("manual"),
  reviewStatus: varchar("review_status", { length: 20 }).default("pending"),
  qualityScore: real("quality_score"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const dpoTrainingExamples = pgTable("dpo_training_examples", {
  id: serial("id").primaryKey(),
  personalityType: varchar("personality_type", { length: 100 }).notNull(),
  feature: varchar("feature", { length: 50 }).notNull(),
  systemPrompt: text("system_prompt").notNull(),
  userPrompt: text("user_prompt").notNull(),
  preferredResponse: text("preferred_response").notNull(),
  nonPreferredResponse: text("non_preferred_response").notNull(),
  preferenceReason: text("preference_reason"),
  source: varchar("source", { length: 50 }).default("manual"),
  reviewStatus: varchar("review_status", { length: 20 }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const fineTuningRuns = pgTable("fine_tuning_runs", {
  id: serial("id").primaryKey(),
  jobId: varchar("job_id", { length: 100 }).notNull(),
  phase: varchar("phase", { length: 20 }).notNull(),
  baseModel: varchar("base_model", { length: 100 }).notNull(),
  fineTunedModelId: varchar("fine_tuned_model_id", { length: 100 }),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  trainingExamplesCount: integer("training_examples_count"),
  hyperparameters: jsonb("hyperparameters").default({}),
  metrics: jsonb("metrics").default({}),
  errorMessage: text("error_message"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSftTrainingExampleSchema = createInsertSchema(sftTrainingExamples).omit({ id: true, createdAt: true, updatedAt: true });
export const insertDpoTrainingExampleSchema = createInsertSchema(dpoTrainingExamples).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFineTuningRunSchema = createInsertSchema(fineTuningRuns).omit({ id: true, createdAt: true });

export const userStatsRelations = relations(userStats, ({ one }) => ({
  user: one(users, {
    fields: [userStats.userId],
    references: [users.id],
  }),
}));

export const partnersRelations = relations(partners, ({ one, many }) => ({
  user: one(users, {
    fields: [partners.userId],
    references: [users.id],
  }),
  assessmentResponses: many(assessmentResponses),
  calendarEvents: many(calendarEvents),
}));

export const assessmentResponsesRelations = relations(assessmentResponses, ({ one }) => ({
  user: one(users, {
    fields: [assessmentResponses.userId],
    references: [users.id],
  }),
  partner: one(partners, {
    fields: [assessmentResponses.userId],
    references: [partners.userId],
  }),
}));



export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const calendarEventsRelations = relations(calendarEvents, ({ one }) => ({
  user: one(users, {
    fields: [calendarEvents.userId],
    references: [users.id],
  }),
}));

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Partner = typeof partners.$inferSelect;
export type InsertPartner = z.infer<typeof insertPartnerSchema>;
export type AssessmentResponse = typeof assessmentResponses.$inferSelect;
export type InsertAssessmentResponse = z.infer<typeof insertAssessmentResponseSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type CalendarEvent = typeof calendarEvents.$inferSelect;
export type InsertCalendarEvent = z.infer<typeof insertCalendarEventSchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type AiRecommendation = typeof aiRecommendations.$inferSelect;
export type InsertAiRecommendation = z.infer<typeof insertAiRecommendationSchema>;
export type AiFeedback = typeof aiFeedback.$inferSelect;
export type InsertAiFeedback = z.infer<typeof insertAiFeedbackSchema>;
export type InteractionHistory = typeof interactionHistory.$inferSelect;
export type InsertInteractionHistory = z.infer<typeof insertInteractionHistorySchema>;
export type MoodIndicator = typeof moodIndicators.$inferSelect;
export type InsertMoodIndicator = z.infer<typeof insertMoodIndicatorSchema>;
export type SftTrainingExample = typeof sftTrainingExamples.$inferSelect;
export type InsertSftTrainingExample = z.infer<typeof insertSftTrainingExampleSchema>;
export type DpoTrainingExample = typeof dpoTrainingExamples.$inferSelect;
export type InsertDpoTrainingExample = z.infer<typeof insertDpoTrainingExampleSchema>;
export type FineTuningRun = typeof fineTuningRuns.$inferSelect;
export type InsertFineTuningRun = z.infer<typeof insertFineTuningRunSchema>;
