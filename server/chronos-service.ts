import cron from 'node-cron';
import { db } from './db';
import { notifications, users, partners, userPreferences } from '@shared/schema';
import { eq, and, desc, isNotNull } from 'drizzle-orm';
import { normalizePersonalityType, PersonalityType } from './ai/personality-framework';

const TYPE_TO_DISPLAY_NAME: Record<PersonalityType, string> = {
  [PersonalityType.NURTURING_CONNECTOR]: "Nurturing Connector",
  [PersonalityType.DEVOTED_CAREGIVER]: "Devoted Caregiver",
  [PersonalityType.THOUGHTFUL_ANALYST]: "Thoughtful Analyst",
  [PersonalityType.PRACTICAL_PARTNER]: "Practical Partner",
  [PersonalityType.INDEPENDENT_ACHIEVER]: "Independent Achiever",
  [PersonalityType.ADVENTURE_COMPANION]: "Adventure Companion",
  [PersonalityType.SELECTIVE_INTIMATE]: "Selective Intimate",
  [PersonalityType.LOYAL_SUPPORTER]: "Loyal Supporter",
};

function normalizeToDisplayName(personalityType: string | null): string {
  const normalized = normalizePersonalityType(personalityType || "nurturing_connector");
  return TYPE_TO_DISPLAY_NAME[normalized] || "Nurturing Connector";
}

interface NotificationRule {
  personalityType: string;
  dayOfWeek: number[];
  startHour: number;
  endHour: number;
  notificationType: string;
  content: string;
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly';
}

interface UserPreferencesData {
  notificationFrequency: 'low' | 'medium' | 'high';
  quietHoursStart: string;
  quietHoursEnd: string;
}

const NOTIFICATION_RULES: NotificationRule[] = [
  { personalityType: 'Nurturing Connector', dayOfWeek: [1, 2, 3, 4, 5], startHour: 7, endHour: 8, notificationType: 'thoughtful_message', content: 'Send her a loving good morning message', frequency: 'daily' },
  { personalityType: 'Nurturing Connector', dayOfWeek: [1, 2, 3, 4, 5], startHour: 11, endHour: 12, notificationType: 'check_in', content: 'Check in with her - "How\'s your day going?"', frequency: 'daily' },
  { personalityType: 'Nurturing Connector', dayOfWeek: [1, 2, 3, 4, 5], startHour: 15, endHour: 16, notificationType: 'small_gesture', content: 'Surprise her with her favorite coffee or a thoughtful text', frequency: 'daily' },
  { personalityType: 'Nurturing Connector', dayOfWeek: [1, 2, 3, 4, 5], startHour: 18, endHour: 19, notificationType: 'physical_touch', content: 'Give her a long hug and kiss when you see her', frequency: 'daily' },
  { personalityType: 'Nurturing Connector', dayOfWeek: [1, 2, 3, 4, 5], startHour: 21, endHour: 22, notificationType: 'quality_time', content: 'Put phones away and have a meaningful conversation', frequency: 'daily' },
  { personalityType: 'Nurturing Connector', dayOfWeek: [0, 6], startHour: 8, endHour: 9, notificationType: 'act_of_service', content: 'Make her breakfast in bed or take care of a chore', frequency: 'weekly' },
  { personalityType: 'Nurturing Connector', dayOfWeek: [0, 6], startHour: 13, endHour: 14, notificationType: 'date_idea', content: 'Plan a cozy date for this week - coffee shop or romantic dinner', frequency: 'weekly' },
  { personalityType: 'Nurturing Connector', dayOfWeek: [0, 6], startHour: 19, endHour: 20, notificationType: 'romantic_message', content: 'Tell her why you fell in love with her', frequency: 'weekly' },

  { personalityType: 'Devoted Caregiver', dayOfWeek: [1, 2, 3, 4, 5], startHour: 7, endHour: 8, notificationType: 'act_of_service', content: 'Make her lunch for work or warm up her car', frequency: 'daily' },
  { personalityType: 'Devoted Caregiver', dayOfWeek: [1, 2, 3, 4, 5], startHour: 12, endHour: 13, notificationType: 'date_planning', content: 'Schedule a date night for this weekend', frequency: 'weekly' },
  { personalityType: 'Devoted Caregiver', dayOfWeek: [1, 2, 3, 4, 5], startHour: 17, endHour: 18, notificationType: 'thoughtful_gesture', content: 'Pick up dinner on your way home or tidy up before she arrives', frequency: 'daily' },
  { personalityType: 'Devoted Caregiver', dayOfWeek: [1, 2, 3, 4, 5], startHour: 20, endHour: 21, notificationType: 'quality_time', content: 'Plan a weekend getaway together or watch her favorite movie', frequency: 'weekly' },
  { personalityType: 'Devoted Caregiver', dayOfWeek: [1, 2, 3, 4, 5], startHour: 22, endHour: 23, notificationType: 'appreciation_message', content: 'Thank her for something specific she did today', frequency: 'daily' },
  { personalityType: 'Devoted Caregiver', dayOfWeek: [0, 6], startHour: 9, endHour: 10, notificationType: 'shared_activity', content: 'Suggest a home project or activity you can do together', frequency: 'weekly' },
  { personalityType: 'Devoted Caregiver', dayOfWeek: [0, 6], startHour: 15, endHour: 16, notificationType: 'small_gift', content: 'Buy her a plant, book, or something related to her interests', frequency: 'monthly' },
  { personalityType: 'Devoted Caregiver', dayOfWeek: [0, 6], startHour: 18, endHour: 19, notificationType: 'act_of_service', content: 'Cook her favorite meal for dinner', frequency: 'weekly' },

  { personalityType: 'Thoughtful Analyst', dayOfWeek: [1, 2, 3, 4, 5], startHour: 8, endHour: 9, notificationType: 'thoughtful_message', content: 'Send a message acknowledging something she\'s working on', frequency: 'daily' },
  { personalityType: 'Thoughtful Analyst', dayOfWeek: [1, 2, 3, 4, 5], startHour: 13, endHour: 14, notificationType: 'content_share', content: 'Share an article, podcast, or idea related to her interests', frequency: 'weekly' },
  { personalityType: 'Thoughtful Analyst', dayOfWeek: [1, 2, 3, 4, 5], startHour: 18, endHour: 19, notificationType: 'quality_time', content: 'Have a deep conversation over dinner about her interests', frequency: 'daily' },
  { personalityType: 'Thoughtful Analyst', dayOfWeek: [1, 2, 3, 4, 5], startHour: 21, endHour: 22, notificationType: 'physical_touch', content: 'Cuddle on the couch before bed', frequency: 'daily' },
  { personalityType: 'Thoughtful Analyst', dayOfWeek: [0, 6], startHour: 10, endHour: 11, notificationType: 'date_idea', content: 'Visit a museum, bookstore, or cultural event together', frequency: 'weekly' },
  { personalityType: 'Thoughtful Analyst', dayOfWeek: [0, 6], startHour: 16, endHour: 17, notificationType: 'small_gift', content: 'Buy her a book by her favorite author or tickets to a lecture', frequency: 'monthly' },
  { personalityType: 'Thoughtful Analyst', dayOfWeek: [0, 6], startHour: 20, endHour: 21, notificationType: 'romantic_message', content: 'Share a philosophical thought about your relationship', frequency: 'weekly' },

  { personalityType: 'Practical Partner', dayOfWeek: [1, 2, 3, 4, 5], startHour: 7, endHour: 8, notificationType: 'act_of_service', content: 'Make her coffee or pack her lunch', frequency: 'daily' },
  { personalityType: 'Practical Partner', dayOfWeek: [1, 2, 3, 4, 5], startHour: 12, endHour: 13, notificationType: 'date_planning', content: 'Check her calendar and propose a date night for Thursday', frequency: 'weekly' },
  { personalityType: 'Practical Partner', dayOfWeek: [1, 2, 3, 4, 5], startHour: 17, endHour: 18, notificationType: 'thoughtful_gesture', content: 'Pick up groceries or start dinner before she gets home', frequency: 'daily' },
  { personalityType: 'Practical Partner', dayOfWeek: [1, 2, 3, 4, 5], startHour: 20, endHour: 21, notificationType: 'quality_time', content: 'Review your budget or plan next month\'s calendar together', frequency: 'weekly' },
  { personalityType: 'Practical Partner', dayOfWeek: [0, 6], startHour: 9, endHour: 10, notificationType: 'shared_project', content: 'Organize the garage or plan a home improvement project', frequency: 'weekly' },
  { personalityType: 'Practical Partner', dayOfWeek: [0, 6], startHour: 14, endHour: 15, notificationType: 'small_gift', content: 'Buy her a new planner or that kitchen gadget she mentioned', frequency: 'monthly' },
  { personalityType: 'Practical Partner', dayOfWeek: [0, 6], startHour: 19, endHour: 20, notificationType: 'act_of_service', content: 'Take care of a chore she\'s been putting off', frequency: 'weekly' },

  { personalityType: 'Independent Achiever', dayOfWeek: [1, 2, 3, 4, 5], startHour: 8, endHour: 9, notificationType: 'motivational_message', content: 'Send an empowering message: "You\'re going to crush it today!"', frequency: 'daily' },
  { personalityType: 'Independent Achiever', dayOfWeek: [1, 3, 5], startHour: 18, endHour: 19, notificationType: 'check_in', content: 'How did your day go? (Send only 2-3x per week)', frequency: 'weekly' },
  { personalityType: 'Independent Achiever', dayOfWeek: [2, 5], startHour: 21, endHour: 22, notificationType: 'physical_touch', content: 'Give her a massage after her long day (2x per week max)', frequency: 'weekly' },
  { personalityType: 'Independent Achiever', dayOfWeek: [6], startHour: 10, endHour: 11, notificationType: 'date_idea', content: 'Book a reservation at that restaurant she mentioned', frequency: 'weekly' },
  { personalityType: 'Independent Achiever', dayOfWeek: [0], startHour: 15, endHour: 16, notificationType: 'small_gift', content: 'Get her a book on leadership or new workout gear', frequency: 'monthly' },
  { personalityType: 'Independent Achiever', dayOfWeek: [0], startHour: 20, endHour: 21, notificationType: 'appreciation_message', content: 'I\'m so proud of what you accomplished this week', frequency: 'weekly' },

  { personalityType: 'Adventure Companion', dayOfWeek: [1, 3, 5], startHour: 8, endHour: 9, notificationType: 'exciting_message', content: 'Let\'s make today an adventure! (2-3x per week)', frequency: 'weekly' },
  { personalityType: 'Adventure Companion', dayOfWeek: [2, 4], startHour: 12, endHour: 13, notificationType: 'spontaneous_idea', content: 'Surprise her with a picnic lunch at the park (2x per week)', frequency: 'weekly' },
  { personalityType: 'Adventure Companion', dayOfWeek: [1, 4], startHour: 19, endHour: 20, notificationType: 'quality_time', content: 'Try that new rock climbing gym or activity tonight (2x per week)', frequency: 'weekly' },
  { personalityType: 'Adventure Companion', dayOfWeek: [0, 6], startHour: 10, endHour: 11, notificationType: 'adventure_idea', content: 'Book a hiking trip or find a new trail to explore today', frequency: 'weekly' },
  { personalityType: 'Adventure Companion', dayOfWeek: [6], startHour: 14, endHour: 15, notificationType: 'small_gift', content: 'Get her a new camping gadget or concert tickets', frequency: 'monthly' },
  { personalityType: 'Adventure Companion', dayOfWeek: [0, 6], startHour: 18, endHour: 19, notificationType: 'act_of_service', content: 'Pack the car for tomorrow\'s trip or research restaurants', frequency: 'weekly' },

  { personalityType: 'Selective Intimate', dayOfWeek: [2, 5], startHour: 9, endHour: 10, notificationType: 'thoughtful_message', content: 'Send a rare but meaningful message about a recent conversation (1-2x per week max)', frequency: 'weekly' },
  { personalityType: 'Selective Intimate', dayOfWeek: [3], startHour: 19, endHour: 20, notificationType: 'quality_time', content: 'Have a quiet dinner at home and talk (Once per week)', frequency: 'weekly' },
  { personalityType: 'Selective Intimate', dayOfWeek: [5], startHour: 22, endHour: 23, notificationType: 'physical_touch', content: 'Give her a long hug before bed (Once per week)', frequency: 'weekly' },
  { personalityType: 'Selective Intimate', dayOfWeek: [6], startHour: 11, endHour: 12, notificationType: 'date_idea', content: 'Book a quiet corner table at her favorite restaurant', frequency: 'biweekly' },
  { personalityType: 'Selective Intimate', dayOfWeek: [0], startHour: 16, endHour: 17, notificationType: 'small_gift', content: 'Buy her that rare book she mentioned months ago', frequency: 'monthly' },
  { personalityType: 'Selective Intimate', dayOfWeek: [0], startHour: 20, endHour: 21, notificationType: 'deep_appreciation', content: 'I feel so lucky to know you on such a deep level', frequency: 'biweekly' },

  { personalityType: 'Loyal Supporter', dayOfWeek: [1, 2, 3, 4, 5], startHour: 7, endHour: 8, notificationType: 'morning_message', content: 'Good morning. Have a great day. (Daily, brief)', frequency: 'daily' },
  { personalityType: 'Loyal Supporter', dayOfWeek: [1, 3, 5], startHour: 12, endHour: 13, notificationType: 'check_in', content: 'Thinking of you. Hope your day is going well. (3x per week)', frequency: 'weekly' },
  { personalityType: 'Loyal Supporter', dayOfWeek: [1, 2, 3, 4, 5], startHour: 18, endHour: 19, notificationType: 'act_of_service', content: 'Start dinner or tidy up the house before she gets home (Daily)', frequency: 'daily' },
  { personalityType: 'Loyal Supporter', dayOfWeek: [2, 5], startHour: 21, endHour: 22, notificationType: 'quality_time', content: 'Watch your favorite show together (2x per week)', frequency: 'weekly' },
  { personalityType: 'Loyal Supporter', dayOfWeek: [0, 6], startHour: 9, endHour: 10, notificationType: 'shared_routine', content: 'Go for your usual Saturday morning walk together', frequency: 'weekly' },
  { personalityType: 'Loyal Supporter', dayOfWeek: [6], startHour: 14, endHour: 15, notificationType: 'small_gift', content: 'Replace that kitchen item that broke or buy her favorite snacks', frequency: 'monthly' },
  { personalityType: 'Loyal Supporter', dayOfWeek: [0, 6], startHour: 19, endHour: 20, notificationType: 'appreciation_message', content: 'Thank you for being such a steady presence in my life', frequency: 'weekly' },
];

const isInQuietHours = (currentTime: Date, preferences: UserPreferencesData): boolean => {
  const currentHour = currentTime.getHours();
  const quietStart = parseInt(preferences.quietHoursStart.split(':')[0]);
  const quietEnd = parseInt(preferences.quietHoursEnd.split(':')[0]);

  if (quietStart < quietEnd) {
    return currentHour >= quietStart && currentHour < quietEnd;
  } else {
    return currentHour >= quietStart || currentHour < quietEnd;
  }
};

const shouldSendNotification = (
  rule: NotificationRule,
  currentTime: Date,
  lastSent: Date | null,
  preferences: UserPreferencesData
): boolean => {
  const currentDay = currentTime.getDay();
  const currentHour = currentTime.getHours();

  if (!rule.dayOfWeek.includes(currentDay)) {
    return false;
  }

  if (currentHour < rule.startHour || currentHour >= rule.endHour) {
    return false;
  }

  if (isInQuietHours(currentTime, preferences)) {
    return false;
  }

  if (lastSent) {
    const hoursSinceLastSent = (currentTime.getTime() - lastSent.getTime()) / (1000 * 60 * 60);
    
    switch (rule.frequency) {
      case 'daily':
        if (hoursSinceLastSent < 23) return false;
        break;
      case 'weekly':
        if (hoursSinceLastSent < 168) return false;
        break;
      case 'biweekly':
        if (hoursSinceLastSent < 336) return false;
        break;
      case 'monthly':
        if (hoursSinceLastSent < 720) return false;
        break;
    }
  }

  return true;
};

const getNotificationTitle = (notificationType: string): string => {
  const titles: Record<string, string> = {
    thoughtful_message: 'Time for a Sweet Message',
    check_in: 'Check In With Her',
    small_gesture: 'Small Gesture Time',
    physical_touch: 'Physical Connection',
    quality_time: 'Quality Time Together',
    act_of_service: 'Acts of Love',
    date_idea: 'Date Night Planning',
    romantic_message: 'Romantic Moment',
    date_planning: 'Plan Something Special',
    thoughtful_gesture: 'Thoughtful Gesture',
    appreciation_message: 'Show Appreciation',
    shared_activity: 'Activity Together',
    small_gift: 'Gift Idea',
    content_share: 'Share Something',
    motivational_message: 'Motivate Her',
    exciting_message: 'Adventure Awaits',
    spontaneous_idea: 'Spontaneous Fun',
    adventure_idea: 'Weekend Adventure',
    deep_appreciation: 'Deep Connection',
    morning_message: 'Good Morning',
    shared_routine: 'Routine Together',
    shared_project: 'Project Together',
  };
  return titles[notificationType] || 'Relationship Reminder';
};

export const runNotificationScheduler = () => {
  console.log('Starting Chronos Notification Service...');

  cron.schedule('0 * * * *', async () => {
    console.log(`Running notification check at ${new Date().toISOString()}`);
    
    try {
      const usersWithPartners = await db
        .select({
          userId: users.id,
          pushToken: users.pushToken,
          partnerId: partners.id,
          partnerPersonalityType: partners.personalityType,
          notificationFrequency: userPreferences.notificationFrequency,
          quietHoursStart: userPreferences.quietHoursStart,
          quietHoursEnd: userPreferences.quietHoursEnd,
          notificationsEnabled: userPreferences.notificationsEnabled,
        })
        .from(users)
        .innerJoin(partners, eq(partners.userId, users.id))
        .leftJoin(userPreferences, eq(userPreferences.userId, users.id))
        .where(isNotNull(users.pushToken));

      const currentTime = new Date();

      for (const user of usersWithPartners) {
        if (user.notificationsEnabled === false) continue;

        const preferences: UserPreferencesData = {
          notificationFrequency: (user.notificationFrequency as 'low' | 'medium' | 'high') || 'medium',
          quietHoursStart: user.quietHoursStart || '22:00',
          quietHoursEnd: user.quietHoursEnd || '07:00'
        };

        const normalizedDisplayName = normalizeToDisplayName(user.partnerPersonalityType);
        const applicableRules = NOTIFICATION_RULES.filter(
          rule => rule.personalityType === normalizedDisplayName
        );

        for (const rule of applicableRules) {
          const [lastNotification] = await db
            .select({ sentAt: notifications.sentAt })
            .from(notifications)
            .where(
              and(
                eq(notifications.userId, user.userId),
                eq(notifications.type, rule.notificationType)
              )
            )
            .orderBy(desc(notifications.sentAt))
            .limit(1);

          const lastSent = lastNotification?.sentAt || null;

          if (shouldSendNotification(rule, currentTime, lastSent, preferences)) {
            await sendPushNotification(user.pushToken!, rule.content, rule.notificationType);

            await db.insert(notifications).values({
              userId: user.userId,
              partnerId: user.partnerId,
              type: rule.notificationType,
              title: getNotificationTitle(rule.notificationType),
              message: rule.content,
              sentAt: currentTime,
              status: 'sent',
            });

            console.log(`Sent ${rule.notificationType} notification to user ${user.userId}`);
          }
        }
      }
    } catch (error) {
      console.error('Error in notification scheduler:', error);
    }
  });
};

const sendPushNotification = async (
  pushToken: string,
  content: string,
  notificationType: string
): Promise<void> => {
  console.log(`Sending push notification: ${content} to token: ${pushToken.substring(0, 20)}...`);
};

export const getNotificationRulesForPersonality = (personalityType: string): NotificationRule[] => {
  const normalizedDisplayName = normalizeToDisplayName(personalityType);
  return NOTIFICATION_RULES.filter(rule => rule.personalityType === normalizedDisplayName);
};

export const getUpcomingNotifications = (personalityType: string, currentTime: Date = new Date()): NotificationRule[] => {
  const currentDay = currentTime.getDay();
  const currentHour = currentTime.getHours();
  const normalizedDisplayName = normalizeToDisplayName(personalityType);
  
  return NOTIFICATION_RULES.filter(rule => {
    if (rule.personalityType !== normalizedDisplayName) return false;
    if (!rule.dayOfWeek.includes(currentDay)) return false;
    return rule.startHour >= currentHour;
  });
};

export const PERSONALITY_TYPES = [
  'Nurturing Connector',
  'Devoted Caregiver', 
  'Thoughtful Analyst',
  'Practical Partner',
  'Independent Achiever',
  'Adventure Companion',
  'Selective Intimate',
  'Loyal Supporter'
];
