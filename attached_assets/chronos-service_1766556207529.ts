// server/chronos-service.ts
// BlueBoxy Chronos Service - Personality-Driven Push Notification System

import cron from 'node-cron';
import { db } from './db';

// Type definitions for personality-based notifications
interface NotificationRule {
  personalityType: string;
  dayOfWeek: number[]; // 0 = Sunday, 1 = Monday, etc.
  startHour: number;
  endHour: number;
  notificationType: string;
  content: string;
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly';
}

interface UserPreferences {
  notificationFrequency: 'low' | 'medium' | 'high';
  quietHoursStart: string;
  quietHoursEnd: string;
}

// Comprehensive notification rules for all 8 personality types
const NOTIFICATION_RULES: NotificationRule[] = [
  // Nurturing Connector - High frequency, emotionally expressive
  {
    personalityType: 'Nurturing Connector',
    dayOfWeek: [1, 2, 3, 4, 5], // Weekdays
    startHour: 7,
    endHour: 8,
    notificationType: 'thoughtful_message',
    content: 'Send her a loving good morning message',
    frequency: 'daily'
  },
  {
    personalityType: 'Nurturing Connector',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 11,
    endHour: 12,
    notificationType: 'check_in',
    content: 'Check in with her - "How\'s your day going?"',
    frequency: 'daily'
  },
  {
    personalityType: 'Nurturing Connector',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 15,
    endHour: 16,
    notificationType: 'small_gesture',
    content: 'Surprise her with her favorite coffee or a thoughtful text',
    frequency: 'daily'
  },
  {
    personalityType: 'Nurturing Connector',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 18,
    endHour: 19,
    notificationType: 'physical_touch',
    content: 'Give her a long hug and kiss when you see her',
    frequency: 'daily'
  },
  {
    personalityType: 'Nurturing Connector',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 21,
    endHour: 22,
    notificationType: 'quality_time',
    content: 'Put phones away and have a meaningful conversation',
    frequency: 'daily'
  },
  {
    personalityType: 'Nurturing Connector',
    dayOfWeek: [0, 6], // Weekends
    startHour: 8,
    endHour: 9,
    notificationType: 'act_of_service',
    content: 'Make her breakfast in bed or take care of a chore',
    frequency: 'weekly'
  },
  {
    personalityType: 'Nurturing Connector',
    dayOfWeek: [0, 6],
    startHour: 13,
    endHour: 14,
    notificationType: 'date_idea',
    content: 'Plan a cozy date for this week - coffee shop or romantic dinner',
    frequency: 'weekly'
  },
  {
    personalityType: 'Nurturing Connector',
    dayOfWeek: [0, 6],
    startHour: 19,
    endHour: 20,
    notificationType: 'romantic_message',
    content: 'Tell her why you fell in love with her',
    frequency: 'weekly'
  },

  // Devoted Caregiver - Acts of service and quality time focused
  {
    personalityType: 'Devoted Caregiver',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 7,
    endHour: 8,
    notificationType: 'act_of_service',
    content: 'Make her lunch for work or warm up her car',
    frequency: 'daily'
  },
  {
    personalityType: 'Devoted Caregiver',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 12,
    endHour: 13,
    notificationType: 'date_planning',
    content: 'Schedule a date night for this weekend',
    frequency: 'weekly'
  },
  {
    personalityType: 'Devoted Caregiver',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 17,
    endHour: 18,
    notificationType: 'thoughtful_gesture',
    content: 'Pick up dinner on your way home or tidy up before she arrives',
    frequency: 'daily'
  },
  {
    personalityType: 'Devoted Caregiver',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 20,
    endHour: 21,
    notificationType: 'quality_time',
    content: 'Plan a weekend getaway together or watch her favorite movie',
    frequency: 'weekly'
  },
  {
    personalityType: 'Devoted Caregiver',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 22,
    endHour: 23,
    notificationType: 'appreciation_message',
    content: 'Thank her for something specific she did today',
    frequency: 'daily'
  },
  {
    personalityType: 'Devoted Caregiver',
    dayOfWeek: [0, 6],
    startHour: 9,
    endHour: 10,
    notificationType: 'shared_activity',
    content: 'Suggest a home project or activity you can do together',
    frequency: 'weekly'
  },
  {
    personalityType: 'Devoted Caregiver',
    dayOfWeek: [0, 6],
    startHour: 15,
    endHour: 16,
    notificationType: 'small_gift',
    content: 'Buy her a plant, book, or something related to her interests',
    frequency: 'monthly'
  },
  {
    personalityType: 'Devoted Caregiver',
    dayOfWeek: [0, 6],
    startHour: 18,
    endHour: 19,
    notificationType: 'act_of_service',
    content: 'Cook her favorite meal for dinner',
    frequency: 'weekly'
  },

  // Thoughtful Analyst - Intellectual connection and meaningful gestures
  {
    personalityType: 'Thoughtful Analyst',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 8,
    endHour: 9,
    notificationType: 'thoughtful_message',
    content: 'Send a message acknowledging something she\'s working on',
    frequency: 'daily'
  },
  {
    personalityType: 'Thoughtful Analyst',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 13,
    endHour: 14,
    notificationType: 'content_share',
    content: 'Share an article, podcast, or idea related to her interests',
    frequency: 'weekly'
  },
  {
    personalityType: 'Thoughtful Analyst',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 18,
    endHour: 19,
    notificationType: 'quality_time',
    content: 'Have a deep conversation over dinner about her interests',
    frequency: 'daily'
  },
  {
    personalityType: 'Thoughtful Analyst',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 21,
    endHour: 22,
    notificationType: 'physical_touch',
    content: 'Cuddle on the couch before bed',
    frequency: 'daily'
  },
  {
    personalityType: 'Thoughtful Analyst',
    dayOfWeek: [0, 6],
    startHour: 10,
    endHour: 11,
    notificationType: 'date_idea',
    content: 'Visit a museum, bookstore, or cultural event together',
    frequency: 'weekly'
  },
  {
    personalityType: 'Thoughtful Analyst',
    dayOfWeek: [0, 6],
    startHour: 16,
    endHour: 17,
    notificationType: 'small_gift',
    content: 'Buy her a book by her favorite author or tickets to a lecture',
    frequency: 'monthly'
  },
  {
    personalityType: 'Thoughtful Analyst',
    dayOfWeek: [0, 6],
    startHour: 20,
    endHour: 21,
    notificationType: 'romantic_message',
    content: 'Share a philosophical thought about your relationship',
    frequency: 'weekly'
  },

  // Practical Partner - Efficiency and practical help
  {
    personalityType: 'Practical Partner',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 7,
    endHour: 8,
    notificationType: 'act_of_service',
    content: 'Make her coffee or pack her lunch',
    frequency: 'daily'
  },
  {
    personalityType: 'Practical Partner',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 12,
    endHour: 13,
    notificationType: 'date_planning',
    content: 'Check her calendar and propose a date night for Thursday',
    frequency: 'weekly'
  },
  {
    personalityType: 'Practical Partner',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 17,
    endHour: 18,
    notificationType: 'thoughtful_gesture',
    content: 'Pick up groceries or start dinner before she gets home',
    frequency: 'daily'
  },
  {
    personalityType: 'Practical Partner',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 20,
    endHour: 21,
    notificationType: 'quality_time',
    content: 'Review your budget or plan next month\'s calendar together',
    frequency: 'weekly'
  },
  {
    personalityType: 'Practical Partner',
    dayOfWeek: [0, 6],
    startHour: 9,
    endHour: 10,
    notificationType: 'shared_project',
    content: 'Organize the garage or plan a home improvement project',
    frequency: 'weekly'
  },
  {
    personalityType: 'Practical Partner',
    dayOfWeek: [0, 6],
    startHour: 14,
    endHour: 15,
    notificationType: 'small_gift',
    content: 'Buy her a new planner or that kitchen gadget she mentioned',
    frequency: 'monthly'
  },
  {
    personalityType: 'Practical Partner',
    dayOfWeek: [0, 6],
    startHour: 19,
    endHour: 20,
    notificationType: 'act_of_service',
    content: 'Take care of a chore she\'s been putting off',
    frequency: 'weekly'
  },

  // Independent Achiever - Respectful, less frequent, achievement-focused
  {
    personalityType: 'Independent Achiever',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 8,
    endHour: 9,
    notificationType: 'motivational_message',
    content: 'Send an empowering message: "You\'re going to crush it today!"',
    frequency: 'daily'
  },
  {
    personalityType: 'Independent Achiever',
    dayOfWeek: [1, 3, 5], // Only Mon, Wed, Fri
    startHour: 18,
    endHour: 19,
    notificationType: 'check_in',
    content: 'How did your day go? (Send only 2-3x per week)',
    frequency: 'weekly'
  },
  {
    personalityType: 'Independent Achiever',
    dayOfWeek: [2, 5], // Only Tue, Fri
    startHour: 21,
    endHour: 22,
    notificationType: 'physical_touch',
    content: 'Give her a massage after her long day (2x per week max)',
    frequency: 'weekly'
  },
  {
    personalityType: 'Independent Achiever',
    dayOfWeek: [6], // Only Saturday
    startHour: 10,
    endHour: 11,
    notificationType: 'date_idea',
    content: 'Book a reservation at that restaurant she mentioned',
    frequency: 'weekly'
  },
  {
    personalityType: 'Independent Achiever',
    dayOfWeek: [0], // Only Sunday
    startHour: 15,
    endHour: 16,
    notificationType: 'small_gift',
    content: 'Get her a book on leadership or new workout gear',
    frequency: 'monthly'
  },
  {
    personalityType: 'Independent Achiever',
    dayOfWeek: [0], // Only Sunday
    startHour: 20,
    endHour: 21,
    notificationType: 'appreciation_message',
    content: 'I\'m so proud of what you accomplished this week',
    frequency: 'weekly'
  },

  // Adventure Companion - Spontaneous, exciting, novelty-focused
  {
    personalityType: 'Adventure Companion',
    dayOfWeek: [1, 3, 5],
    startHour: 8,
    endHour: 9,
    notificationType: 'exciting_message',
    content: 'Let\'s make today an adventure! (2-3x per week)',
    frequency: 'weekly'
  },
  {
    personalityType: 'Adventure Companion',
    dayOfWeek: [2, 4],
    startHour: 12,
    endHour: 13,
    notificationType: 'spontaneous_idea',
    content: 'Surprise her with a picnic lunch at the park (2x per week)',
    frequency: 'weekly'
  },
  {
    personalityType: 'Adventure Companion',
    dayOfWeek: [1, 4],
    startHour: 19,
    endHour: 20,
    notificationType: 'quality_time',
    content: 'Try that new rock climbing gym or activity tonight (2x per week)',
    frequency: 'weekly'
  },
  {
    personalityType: 'Adventure Companion',
    dayOfWeek: [0, 6],
    startHour: 10,
    endHour: 11,
    notificationType: 'adventure_idea',
    content: 'Book a hiking trip or find a new trail to explore today',
    frequency: 'weekly'
  },
  {
    personalityType: 'Adventure Companion',
    dayOfWeek: [6],
    startHour: 14,
    endHour: 15,
    notificationType: 'small_gift',
    content: 'Get her a new camping gadget or concert tickets',
    frequency: 'monthly'
  },
  {
    personalityType: 'Adventure Companion',
    dayOfWeek: [0, 6],
    startHour: 18,
    endHour: 19,
    notificationType: 'act_of_service',
    content: 'Pack the car for tomorrow\'s trip or research restaurants',
    frequency: 'weekly'
  },

  // Selective Intimate - Rare but deeply meaningful, most infrequent
  {
    personalityType: 'Selective Intimate',
    dayOfWeek: [2, 5], // Only Tue, Fri
    startHour: 9,
    endHour: 10,
    notificationType: 'thoughtful_message',
    content: 'Send a rare but meaningful message about a recent conversation (1-2x per week max)',
    frequency: 'weekly'
  },
  {
    personalityType: 'Selective Intimate',
    dayOfWeek: [3], // Only Wednesday
    startHour: 19,
    endHour: 20,
    notificationType: 'quality_time',
    content: 'Have a quiet dinner at home and talk (Once per week)',
    frequency: 'weekly'
  },
  {
    personalityType: 'Selective Intimate',
    dayOfWeek: [5], // Only Friday
    startHour: 22,
    endHour: 23,
    notificationType: 'physical_touch',
    content: 'Give her a long hug before bed (Once per week)',
    frequency: 'weekly'
  },
  {
    personalityType: 'Selective Intimate',
    dayOfWeek: [6], // Only Saturday
    startHour: 11,
    endHour: 12,
    notificationType: 'date_idea',
    content: 'Book a quiet corner table at her favorite restaurant',
    frequency: 'biweekly'
  },
  {
    personalityType: 'Selective Intimate',
    dayOfWeek: [0], // Only Sunday
    startHour: 16,
    endHour: 17,
    notificationType: 'small_gift',
    content: 'Buy her that rare book she mentioned months ago',
    frequency: 'monthly'
  },
  {
    personalityType: 'Selective Intimate',
    dayOfWeek: [0], // Only Sunday
    startHour: 20,
    endHour: 21,
    notificationType: 'deep_appreciation',
    content: 'I feel so lucky to know you on such a deep level',
    frequency: 'biweekly'
  },

  // Loyal Supporter - Consistent, predictable, security-focused
  {
    personalityType: 'Loyal Supporter',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 7,
    endHour: 8,
    notificationType: 'morning_message',
    content: 'Good morning. Have a great day. (Daily, brief)',
    frequency: 'daily'
  },
  {
    personalityType: 'Loyal Supporter',
    dayOfWeek: [1, 3, 5],
    startHour: 12,
    endHour: 13,
    notificationType: 'check_in',
    content: 'Thinking of you. Hope your day is going well. (3x per week)',
    frequency: 'weekly'
  },
  {
    personalityType: 'Loyal Supporter',
    dayOfWeek: [1, 2, 3, 4, 5],
    startHour: 18,
    endHour: 19,
    notificationType: 'act_of_service',
    content: 'Start dinner or tidy up the house before she gets home (Daily)',
    frequency: 'daily'
  },
  {
    personalityType: 'Loyal Supporter',
    dayOfWeek: [2, 5],
    startHour: 21,
    endHour: 22,
    notificationType: 'quality_time',
    content: 'Watch your favorite show together (2x per week)',
    frequency: 'weekly'
  },
  {
    personalityType: 'Loyal Supporter',
    dayOfWeek: [0, 6],
    startHour: 9,
    endHour: 10,
    notificationType: 'shared_routine',
    content: 'Go for your usual Saturday morning walk together',
    frequency: 'weekly'
  },
  {
    personalityType: 'Loyal Supporter',
    dayOfWeek: [6],
    startHour: 14,
    endHour: 15,
    notificationType: 'small_gift',
    content: 'Replace that kitchen item that broke or buy her favorite snacks',
    frequency: 'monthly'
  },
  {
    personalityType: 'Loyal Supporter',
    dayOfWeek: [0, 6],
    startHour: 19,
    endHour: 20,
    notificationType: 'appreciation_message',
    content: 'Thank you for being such a steady presence in my life',
    frequency: 'weekly'
  },
];

// Helper function to check if current time matches a notification rule
const shouldSendNotification = (
  rule: NotificationRule,
  currentTime: Date,
  lastSent: Date | null,
  preferences: UserPreferences
): boolean => {
  const currentDay = currentTime.getDay();
  const currentHour = currentTime.getHours();

  // Check if current day matches rule
  if (!rule.dayOfWeek.includes(currentDay)) {
    return false;
  }

  // Check if current hour is within rule's time window
  if (currentHour < rule.startHour || currentHour >= rule.endHour) {
    return false;
  }

  // Check quiet hours
  if (isInQuietHours(currentTime, preferences)) {
    return false;
  }

  // Check frequency - has enough time passed since last notification of this type?
  if (lastSent) {
    const hoursSinceLastSent = (currentTime.getTime() - lastSent.getTime()) / (1000 * 60 * 60);
    
    switch (rule.frequency) {
      case 'daily':
        if (hoursSinceLastSent < 23) return false; // Wait at least 23 hours
        break;
      case 'weekly':
        if (hoursSinceLastSent < 168) return false; // 7 days
        break;
      case 'biweekly':
        if (hoursSinceLastSent < 336) return false; // 14 days
        break;
      case 'monthly':
        if (hoursSinceLastSent < 720) return false; // 30 days
        break;
    }
  }

  return true;
};

// Helper function to check if current time is in quiet hours
const isInQuietHours = (currentTime: Date, preferences: UserPreferences): boolean => {
  const currentHour = currentTime.getHours();
  const quietStart = parseInt(preferences.quietHoursStart.split(':')[0]);
  const quietEnd = parseInt(preferences.quietHoursEnd.split(':')[0]);

  if (quietStart < quietEnd) {
    return currentHour >= quietStart && currentHour < quietEnd;
  } else {
    // Quiet hours span midnight
    return currentHour >= quietStart || currentHour < quietEnd;
  }
};

// Main notification scheduler function
export const runNotificationScheduler = () => {
  console.log('Starting Chronos Notification Service...');

  // Run every hour
  cron.schedule('0 * * * *', async () => {
    console.log(`Running notification check at ${new Date().toISOString()}`);
    
    try {
      // Get all active users
      const users = await db.query(`
        SELECT u.id, u.push_token, p.id as partner_id, p.personality_type,
               up.notification_frequency, up.quiet_hours_start, up.quiet_hours_end
        FROM users u
        JOIN partners p ON u.id = p.user_id
        LEFT JOIN user_preferences up ON u.id = up.user_id
        WHERE u.push_token IS NOT NULL
      `);

      const currentTime = new Date();

      for (const user of users.rows) {
        const preferences: UserPreferences = {
          notificationFrequency: user.notification_frequency || 'medium',
          quietHoursStart: user.quiet_hours_start || '22:00',
          quietHoursEnd: user.quiet_hours_end || '07:00'
        };

        // Get applicable rules for this personality type
        const applicableRules = NOTIFICATION_RULES.filter(
          rule => rule.personalityType === user.personality_type
        );

        for (const rule of applicableRules) {
          // Get last sent time for this notification type
          const lastSentResult = await db.query(`
            SELECT sent_at FROM notifications
            WHERE user_id = $1 AND partner_id = $2 AND notification_type = $3
            ORDER BY sent_at DESC LIMIT 1
          `, [user.id, user.partner_id, rule.notificationType]);

          const lastSent = lastSentResult.rows[0]?.sent_at || null;

          if (shouldSendNotification(rule, currentTime, lastSent, preferences)) {
            // Send the notification
            await sendPushNotification(user.push_token, rule.content, rule.notificationType);

            // Log to database
            await db.query(`
              INSERT INTO notifications (user_id, partner_id, notification_type, content, sent_at, status)
              VALUES ($1, $2, $3, $4, $5, 'sent')
            `, [user.id, user.partner_id, rule.notificationType, rule.content, currentTime]);

            console.log(`Sent ${rule.notificationType} notification to user ${user.id}`);
          }
        }
      }
    } catch (error) {
      console.error('Error in notification scheduler:', error);
    }
  });
};

// Push notification service integration (placeholder - implement with Firebase/APNS)
const sendPushNotification = async (
  pushToken: string,
  content: string,
  notificationType: string
): Promise<void> => {
  // TODO: Implement actual push notification sending
  // This would integrate with Firebase Cloud Messaging or Apple Push Notification Service
  console.log(`Sending push notification: ${content} to token: ${pushToken}`);
  
  // Example Firebase implementation:
  // await admin.messaging().send({
  //   token: pushToken,
  //   notification: {
  //     title: 'BlueBoxy Reminder',
  //     body: content
  //   },
  //   data: {
  //     type: notificationType
  //   }
  // });
};

