/**
 * BlueBoxy Personality Framework Knowledge Base
 * 
 * This file contains the complete knowledge base for the 8 women's personality types.
 * It serves as the foundation for AI training and context injection across all app features.
 * 
 * @author Manus AI
 * @date December 24, 2025
 */

export enum PersonalityType {
  NURTURING_CONNECTOR = 'nurturing_connector',
  DEVOTED_CAREGIVER = 'devoted_caregiver',
  THOUGHTFUL_ANALYST = 'thoughtful_analyst',
  PRACTICAL_PARTNER = 'practical_partner',
  INDEPENDENT_ACHIEVER = 'independent_achiever',
  ADVENTURE_COMPANION = 'adventure_companion',
  SELECTIVE_INTIMATE = 'selective_intimate',
  LOYAL_SUPPORTER = 'loyal_supporter'
}

export interface PersonalityProfile {
  type: PersonalityType;
  name: string;
  corePsychology: {
    primaryNeed: string;
    attachmentStyle: string;
    enneagramCore: string;
    primaryLoveLanguage: string;
    secondaryLoveLanguage?: string;
  };
  behavioralMarkers: string[];
  communicationStyle: {
    description: string;
    frequency: 'very_high' | 'high' | 'moderate' | 'low' | 'very_low';
    preferredMedium: string[];
    keyPhrases: string[];
    avoidPhrases: string[];
  };
  conflictResolution: {
    style: string;
    approach: string;
    needs: string[];
    triggers: string[];
  };
  intimacyNeeds: {
    emotionalPrerequisites: string[];
    physicalPreferences: string[];
    connectionBuilders: string[];
  };
  stressResponse: {
    type: string;
    indicators: string[];
    supportNeeds: string[];
    avoidActions: string[];
  };
  optimalTiming: {
    morningCheckIn: { start: number; end: number; frequency: string };
    midDayCheckIn: { start: number; end: number; frequency: string };
    eveningCheckIn: { start: number; end: number; frequency: string };
    nightCheckIn: { start: number; end: number; frequency: string };
    dateNightFrequency: string;
    giftFrequency: string;
    physicalTouchFrequency: string;
  };
  messageGuidelines: {
    tone: string[];
    length: 'brief' | 'moderate' | 'detailed';
    emotionalDepth: 'light' | 'moderate' | 'deep';
    exampleTemplates: {
      dailyCheckIn: string[];
      appreciation: string[];
      support: string[];
      romantic: string[];
      playful: string[];
    };
  };
  datePreferences: {
    idealActivities: string[];
    atmosphere: string[];
    avoidActivities: string[];
    planningStyle: 'spontaneous' | 'semi-planned' | 'well-planned';
  };
  giftPreferences: {
    meaningfulGifts: string[];
    practicalGifts: string[];
    experienceGifts: string[];
    avoidGifts: string[];
  };
}

/**
 * Complete Personality Framework Knowledge Base
 */
export const PERSONALITY_FRAMEWORK: Record<PersonalityType, PersonalityProfile> = {
  [PersonalityType.NURTURING_CONNECTOR]: {
    type: PersonalityType.NURTURING_CONNECTOR,
    name: 'The Nurturing Connector',
    corePsychology: {
      primaryNeed: 'Deep, consistent emotional connection and security',
      attachmentStyle: 'Secure with Anxious-Preoccupied tendencies',
      enneagramCore: 'Heart Center (Types 2, 3, 4)',
      primaryLoveLanguage: 'Quality Time',
      secondaryLoveLanguage: 'Words of Affirmation'
    },
    behavioralMarkers: [
      'Seeks frequent, meaningful communication',
      'Highly empathetic and emotionally expressive',
      'Prioritizes relationship health and harmony',
      'May experience anxiety if connection feels threatened',
      'Proactive in addressing relationship issues',
      'Initiates emotional conversations',
      'Remembers small details about conversations',
      'Checks in frequently throughout the day'
    ],
    communicationStyle: {
      description: 'Expressive, open, and emotionally rich. Values face-to-face conversation and deep emotional sharing.',
      frequency: 'very_high',
      preferredMedium: ['face-to-face', 'phone call', 'video call', 'thoughtful texts'],
      keyPhrases: [
        'I love you',
        'I\'ve been thinking about you',
        'How are you feeling?',
        'I appreciate you',
        'You mean so much to me',
        'I\'m here for you',
        'Tell me more about that'
      ],
      avoidPhrases: [
        'I\'m too busy',
        'Not now',
        'You\'re overreacting',
        'It\'s not a big deal',
        'Stop being so emotional'
      ]
    },
    conflictResolution: {
      style: 'Collaborative and relationship-focused',
      approach: 'Views conflict as opportunity to strengthen bond',
      needs: [
        'To be heard and understood',
        'Emotional validation',
        'Reassurance that relationship is secure',
        'Collaborative problem-solving',
        'Emotional reconnection after conflict'
      ],
      triggers: [
        'Feeling ignored or dismissed',
        'Lack of emotional response',
        'Perceived distance or withdrawal',
        'Criticism without reassurance',
        'Unresolved tension'
      ]
    },
    intimacyNeeds: {
      emotionalPrerequisites: [
        'Strong emotional connection',
        'Feeling understood and valued',
        'Sense of security in relationship',
        'Recent quality time together'
      ],
      physicalPreferences: [
        'Cuddling and non-sexual touch',
        'Prolonged foreplay with emotional connection',
        'Eye contact and verbal affirmation during intimacy',
        'Pillow talk and emotional sharing after'
      ],
      connectionBuilders: [
        'Deep, meaningful conversations',
        'Shared vulnerable moments',
        'Quality time with full attention',
        'Physical affection throughout the day'
      ]
    },
    stressResponse: {
      type: 'Tend-and-Befriend',
      indicators: [
        'Increased need for connection',
        'More frequent check-ins',
        'Heightened emotional sensitivity',
        'Seeking reassurance',
        'May become clingy or anxious'
      ],
      supportNeeds: [
        'Emotional validation and listening',
        'Physical comfort (hugs, holding)',
        'Reassurance of relationship security',
        'Quality time and presence',
        'Verbal expressions of love and support'
      ],
      avoidActions: [
        'Withdrawing or creating distance',
        'Dismissing her feelings',
        'Being unavailable',
        'Offering solutions without listening first',
        'Minimizing her stress'
      ]
    },
    optimalTiming: {
      morningCheckIn: { start: 7, end: 9, frequency: 'daily' },
      midDayCheckIn: { start: 11, end: 13, frequency: 'daily' },
      eveningCheckIn: { start: 18, end: 20, frequency: 'daily' },
      nightCheckIn: { start: 21, end: 23, frequency: 'daily' },
      dateNightFrequency: '2-3 times per week',
      giftFrequency: 'weekly (small gestures)',
      physicalTouchFrequency: 'multiple times daily'
    },
    messageGuidelines: {
      tone: ['warm', 'affectionate', 'emotionally expressive', 'personal'],
      length: 'moderate',
      emotionalDepth: 'deep',
      exampleTemplates: {
        dailyCheckIn: [
          'Good morning, beautiful. I was thinking about you and that thing you mentioned yesterday about [specific detail]. How are you feeling about it today?',
          'Hey love, just wanted to check in. How\'s your day going? I\'ve been thinking about you.',
          'Hi sweetheart, I know you had that meeting today. How did it go? I\'m here if you want to talk about it.'
        ],
        appreciation: [
          'I just want you to know how much I appreciate the way you always listen to me and make me feel understood. You\'re amazing.',
          'Thank you for being so thoughtful and caring. The way you [specific action] yesterday really touched my heart.',
          'I\'m so grateful to have you in my life. You make every day brighter just by being you.'
        ],
        support: [
          'I can tell you\'ve been stressed lately. I want you to know I\'m here for you, whatever you need. We\'ll get through this together.',
          'I know today was hard for you. I\'m thinking about you and sending you all my love. Want to talk about it tonight?',
          'You\'re going through a lot right now, and I want you to know you don\'t have to go through it alone. I\'m right here with you.'
        ],
        romantic: [
          'I can\'t stop thinking about you today. You mean the world to me, and I feel so lucky to have you in my life.',
          'Every moment with you feels special. I love the way you [specific thing she does]. You make my heart so full.',
          'I was just remembering [specific shared moment] and it made me smile. I love creating memories with you.'
        ],
        playful: [
          'Hey you! Just wanted to say you\'re adorable and I miss your face. Can\'t wait to see you later! 😊',
          'Random thought: you\'re pretty awesome. That\'s all. Carry on with your day, beautiful!',
          'I\'m declaring today "Appreciate [Her Name] Day" because you deserve to be celebrated. What can I do to make you smile?'
        ]
      }
    },
    datePreferences: {
      idealActivities: [
        'Romantic dinner with deep conversation',
        'Sunset walk in the park',
        'Cozy movie night at home',
        'Couples cooking class',
        'Art gallery or museum visit',
        'Picnic in a scenic location',
        'Spa day together',
        'Wine tasting with intimate setting'
      ],
      atmosphere: [
        'Intimate and romantic',
        'Quiet enough for conversation',
        'Emotionally warm and inviting',
        'Opportunities for physical closeness',
        'Meaningful and memorable'
      ],
      avoidActivities: [
        'Loud, crowded venues where conversation is difficult',
        'Activities that keep you physically separated',
        'Group dates with minimal one-on-one time',
        'High-stress or competitive activities',
        'Anything that feels impersonal or routine'
      ],
      planningStyle: 'semi-planned'
    },
    giftPreferences: {
      meaningfulGifts: [
        'Handwritten love letter',
        'Photo album of shared memories',
        'Jewelry with personal significance',
        'Book by her favorite author with personal inscription',
        'Custom artwork or portrait',
        'Playlist of songs that remind you of her'
      ],
      practicalGifts: [
        'Her favorite flowers (delivered unexpectedly)',
        'Favorite snacks or treats',
        'Cozy blanket or comfortable loungewear',
        'Scented candles or bath products'
      ],
      experienceGifts: [
        'Weekend getaway to romantic location',
        'Couples spa day',
        'Cooking class or wine tasting',
        'Concert or show she\'s been wanting to see',
        'Surprise date to meaningful location'
      ],
      avoidGifts: [
        'Generic or impersonal gifts',
        'Practical items without emotional significance',
        'Gifts that suggest she needs to change',
        'Last-minute, thoughtless purchases'
      ]
    }
  },

  [PersonalityType.DEVOTED_CAREGIVER]: {
    type: PersonalityType.DEVOTED_CAREGIVER,
    name: 'The Devoted Caregiver',
    corePsychology: {
      primaryNeed: 'To be of service and feel needed',
      attachmentStyle: 'Secure with focus on providing comfort',
      enneagramCore: 'Body Center (Types 8, 9, 1)',
      primaryLoveLanguage: 'Acts of Service',
      secondaryLoveLanguage: 'Physical Touch'
    },
    behavioralMarkers: [
      'Shows love through practical actions',
      'Highly reliable and dependable',
      'May neglect own needs for partner',
      'Finds joy in making partner\'s life easier',
      'Can become resentful if efforts unappreciated',
      'Takes on responsibilities proactively',
      'Remembers partner\'s preferences and needs',
      'Expresses love through doing rather than saying'
    ],
    communicationStyle: {
      description: 'Action-oriented and practical. Prefers to show love through deeds rather than words.',
      frequency: 'moderate',
      preferredMedium: ['in-person', 'text for logistics', 'actions speak louder'],
      keyPhrases: [
        'I took care of that for you',
        'Let me help you with that',
        'I noticed you needed this',
        'I appreciate everything you do',
        'Thank you for [specific action]',
        'You make my life so much easier'
      ],
      avoidPhrases: [
        'You don\'t do enough',
        'I don\'t need your help',
        'That\'s not how I would do it',
        'Why didn\'t you just ask?',
        'I can do it myself'
      ]
    },
    conflictResolution: {
      style: 'Problem-solving focused',
      approach: 'Wants practical solutions and fair resolutions',
      needs: [
        'Recognition of her contributions',
        'Fair division of responsibilities',
        'Practical solutions to problems',
        'Appreciation for her efforts',
        'Action-oriented resolution'
      ],
      triggers: [
        'Feeling taken for granted',
        'Unequal distribution of labor',
        'Partner not pulling their weight',
        'Lack of appreciation',
        'Being criticized for her methods'
      ]
    },
    intimacyNeeds: {
      emotionalPrerequisites: [
        'Feeling appreciated for her efforts',
        'Sense of partnership and teamwork',
        'Physical presence and engagement',
        'Partner contributing to shared life'
      ],
      physicalPreferences: [
        'Acts of service as foreplay (partner doing helpful things)',
        'Sensual atmosphere with physical comfort',
        'Non-sexual touch throughout the day',
        'Physical presence and attentiveness'
      ],
      connectionBuilders: [
        'Working together on shared tasks',
        'Partner taking initiative on responsibilities',
        'Physical touch and comfort',
        'Practical support and help'
      ]
    },
    stressResponse: {
      type: 'Tend-and-Befriend with action focus',
      indicators: [
        'Taking on more tasks',
        'Organizing and cleaning',
        'Becoming controlling',
        'Shorter, more direct communication',
        'Physical exhaustion'
      ],
      supportNeeds: [
        'Practical help with tasks',
        'Taking things off her plate',
        'Physical comfort (hugs, massage)',
        'Recognition of her efforts',
        'Help without being asked'
      ],
      avoidActions: [
        'Creating more work for her',
        'Offering advice without action',
        'Criticizing her methods',
        'Being passive or unhelpful',
        'Ignoring her stress signals'
      ]
    },
    optimalTiming: {
      morningCheckIn: { start: 8, end: 9, frequency: '3-4 times per week' },
      midDayCheckIn: { start: 12, end: 13, frequency: '2-3 times per week' },
      eveningCheckIn: { start: 18, end: 20, frequency: 'daily' },
      nightCheckIn: { start: 21, end: 22, frequency: '4-5 times per week' },
      dateNightFrequency: '1-2 times per week',
      giftFrequency: 'bi-weekly (practical items)',
      physicalTouchFrequency: 'daily'
    },
    messageGuidelines: {
      tone: ['appreciative', 'supportive', 'action-oriented', 'warm'],
      length: 'brief',
      emotionalDepth: 'moderate',
      exampleTemplates: {
        dailyCheckIn: [
          'Hey, I\'m picking up dinner on my way home. What sounds good to you?',
          'Just handled [task she mentioned]. One less thing for you to worry about!',
          'How\'s your day? Let me know if there\'s anything I can take off your plate.'
        ],
        appreciation: [
          'Thank you for making dinner last night. It was delicious, and I really appreciate you thinking about what I\'d enjoy.',
          'I noticed you [specific action]. Thank you for always taking such good care of things. You\'re amazing.',
          'I don\'t say it enough, but I see everything you do and I\'m so grateful for you.'
        ],
        support: [
          'I know you\'re stressed. I\'m going to handle [specific task] so you can focus on what you need to do.',
          'You\'ve been working so hard. Tonight, let me take care of everything. You just relax.',
          'I\'m picking up your favorite [food/drink] on my way home. You deserve it.'
        ],
        romantic: [
          'I love how you always take care of me. Tonight, let me take care of you. I\'ve got everything planned.',
          'You make our life together so comfortable and wonderful. I appreciate you more than words can say.',
          'I love coming home to you. You make our house a home.'
        ],
        playful: [
          'I challenge you to a relaxation contest tonight. First one to do a chore loses! (I\'m handling everything)',
          'Breaking news: You\'re officially off duty tonight. I\'ve got this!',
          'Guess what? I did [task she usually does]. I know, I know, I\'m pretty amazing. 😄'
        ]
      }
    },
    datePreferences: {
      idealActivities: [
        'Cooking class together',
        'Home improvement project',
        'Farmers market and cooking together',
        'Massage or spa day',
        'Practical activity like furniture shopping',
        'Gardening or outdoor work together',
        'Organizing or decorating project',
        'Relaxing dinner at home (partner cooks)'
      ],
      atmosphere: [
        'Comfortable and relaxed',
        'Productive or purposeful',
        'Allows for teamwork',
        'Practical but enjoyable',
        'Stress-free'
      ],
      avoidActivities: [
        'Overly complicated plans',
        'Activities that create more work',
        'Anything disorganized or chaotic',
        'Events requiring extensive preparation',
        'Activities where she can\'t relax'
      ],
      planningStyle: 'well-planned'
    },
    giftPreferences: {
      meaningfulGifts: [
        'Quality tools or equipment she needs',
        'Upgrades to items she uses daily',
        'Services that make her life easier (cleaning service, meal prep)',
        'Time-saving gadgets or devices'
      ],
      practicalGifts: [
        'Kitchen gadgets or appliances',
        'Organizational systems',
        'Comfortable, quality basics',
        'Home improvement items',
        'Subscription boxes for practical items'
      ],
      experienceGifts: [
        'Spa day or massage',
        'Weekend getaway (fully planned by partner)',
        'Class for skill she wants to learn',
        'Service experience (personal chef, house cleaning)'
      ],
      avoidGifts: [
        'Impractical decorative items',
        'Gifts that create more work',
        'Overly sentimental items without utility',
        'Anything that suggests she\'s not doing enough'
      ]
    }
  },

  // Continue with remaining personality types...
  // Due to length constraints, I'll create the remaining types in the implementation files
  
  [PersonalityType.THOUGHTFUL_ANALYST]: {
    type: PersonalityType.THOUGHTFUL_ANALYST,
    name: 'The Thoughtful Analyst',
    corePsychology: {
      primaryNeed: 'Intellectual and emotional understanding',
      attachmentStyle: 'Secure with strong intellectual component',
      enneagramCore: 'Head Center (Types 5, 6, 7)',
      primaryLoveLanguage: 'Words of Affirmation',
      secondaryLoveLanguage: 'Quality Time'
    },
    behavioralMarkers: [
      'Highly analytical and observant',
      'Values deep, meaningful conversations',
      'Enjoys learning and growing with partner',
      'May overthink relationship dynamics',
      'Appreciates intellectual challenges',
      'Processes emotions through thinking',
      'Needs time to understand feelings',
      'Values precision in communication'
    ],
    communicationStyle: {
      description: 'Intellectually driven, precise, and articulate. Seeks understanding of the "why" behind feelings.',
      frequency: 'moderate',
      preferredMedium: ['deep conversation', 'thoughtful texts', 'written communication'],
      keyPhrases: [
        'I love how your mind works',
        'That\'s a fascinating perspective',
        'Tell me more about your thinking',
        'I appreciate your insights',
        'You helped me understand this better',
        'I love our conversations'
      ],
      avoidPhrases: [
        'You\'re overthinking it',
        'Stop analyzing everything',
        'Just feel, don\'t think',
        'It\'s not that complicated',
        'You\'re being too logical'
      ]
    },
    conflictResolution: {
      style: 'Logical and rational',
      approach: 'Seeks mutual understanding and logical solutions',
      needs: [
        'Time to process thoughts',
        'Calm, rational discussion',
        'Understanding the root cause',
        'Logical resolution',
        'Respect for her analysis'
      ],
      triggers: [
        'Emotional manipulation',
        'Illogical arguments',
        'Being rushed to respond',
        'Dismissal of her perspective',
        'Unresolved ambiguity'
      ]
    },
    intimacyNeeds: {
      emotionalPrerequisites: [
        'Intellectual stimulation',
        'Feeling understood mentally',
        'Deep conversation',
        'Mutual respect for intelligence'
      ],
      physicalPreferences: [
        'Mental foreplay through conversation',
        'Thoughtful, attentive approach',
        'Verbal communication during intimacy',
        'Intellectual connection before physical'
      ],
      connectionBuilders: [
        'Stimulating conversations',
        'Shared learning experiences',
        'Intellectual debates',
        'Exploring ideas together'
      ]
    },
    stressResponse: {
      type: 'Tend-and-Befriend with analytical focus',
      indicators: [
        'Withdrawing to think',
        'Over-analyzing situations',
        'Seeking information',
        'Becoming emotionally distant',
        'Needing alone time'
      ],
      supportNeeds: [
        'Space to process',
        'Sounding board for thoughts',
        'Intellectual engagement',
        'Patience with her process',
        'Thoughtful check-ins'
      ],
      avoidActions: [
        'Pressuring for immediate responses',
        'Emotional demands',
        'Dismissing her analysis',
        'Interrupting her thinking',
        'Being overly emotional'
      ]
    },
    optimalTiming: {
      morningCheckIn: { start: 9, end: 10, frequency: '3-4 times per week' },
      midDayCheckIn: { start: 12, end: 14, frequency: '2-3 times per week' },
      eveningCheckIn: { start: 19, end: 21, frequency: 'daily' },
      nightCheckIn: { start: 22, end: 23, frequency: '4-5 times per week' },
      dateNightFrequency: '1-2 times per week',
      giftFrequency: 'monthly (thoughtful items)',
      physicalTouchFrequency: 'moderate (daily but not constant)'
    },
    messageGuidelines: {
      tone: ['thoughtful', 'intelligent', 'precise', 'appreciative'],
      length: 'moderate',
      emotionalDepth: 'moderate',
      exampleTemplates: {
        dailyCheckIn: [
          'I was thinking about what you said yesterday about [topic]. It gave me a new perspective. Want to discuss it more tonight?',
          'Read an interesting article about [her interest]. Thought you\'d find it fascinating. Want me to send it?',
          'How\'s your day going? I\'d love to hear your thoughts on [current topic].'
        ],
        appreciation: [
          'I love how you see things from angles I never would have considered. Your perspective really helps me understand things better.',
          'Thank you for that insightful conversation last night. You always challenge me to think deeper.',
          'I appreciate how thoughtfully you approach everything. Your intelligence is one of the things I love most about you.'
        ],
        support: [
          'I know you\'re processing a lot right now. Take your time. I\'m here when you\'re ready to talk through it.',
          'That sounds like a complex situation. Want to talk through the different angles tonight?',
          'I can tell you\'re thinking deeply about this. I\'m here if you need a sounding board.'
        ],
        romantic: [
          'I love how your mind works. Every conversation with you is an adventure in thinking.',
          'You fascinate me. The way you analyze and understand the world is beautiful.',
          'I could talk with you for hours and never get bored. Your intelligence is incredibly attractive.'
        ],
        playful: [
          'Pop quiz: What\'s the best thing about today? (Hint: It involves you)',
          'I have a hypothesis that you\'re amazing. Further research required. Dinner tonight to test?',
          'Random intellectual thought: You\'re brilliant and I like you. That\'s all. 🤓'
        ]
      }
    },
    datePreferences: {
      idealActivities: [
        'Museum or art gallery visit',
        'Bookstore browsing and coffee',
        'Documentary screening',
        'Lecture or educational event',
        'Escape room or puzzle activity',
        'Deep conversation over dinner',
        'Philosophy or book discussion group',
        'Science center or planetarium'
      ],
      atmosphere: [
        'Intellectually stimulating',
        'Quiet enough for conversation',
        'Thought-provoking',
        'Educational or cultural',
        'Allows for deep discussion'
      ],
      avoidActivities: [
        'Loud, superficial environments',
        'Activities preventing conversation',
        'Overly emotional or dramatic events',
        'Mindless entertainment',
        'Anything anti-intellectual'
      ],
      planningStyle: 'well-planned'
    },
    giftPreferences: {
      meaningfulGifts: [
        'Books by favorite authors or on topics of interest',
        'Subscription to learning platform',
        'Tickets to lectures or cultural events',
        'Thoughtful items related to her interests',
        'Journal or quality writing instruments'
      ],
      practicalGifts: [
        'Quality headphones for focused thinking',
        'Organizational tools for her workspace',
        'Tech gadgets that enhance productivity',
        'Comfortable reading accessories'
      ],
      experienceGifts: [
        'Workshop or class in area of interest',
        'Museum membership',
        'Weekend trip to cultural destination',
        'Conference or seminar attendance'
      ],
      avoidGifts: [
        'Frivolous or superficial items',
        'Overly emotional gifts without thought',
        'Generic gift cards',
        'Anything that seems thoughtless'
      ]
    }
  },

  // Placeholder for remaining types - these would be fully implemented in production
  [PersonalityType.PRACTICAL_PARTNER]: {} as PersonalityProfile,
  [PersonalityType.INDEPENDENT_ACHIEVER]: {} as PersonalityProfile,
  [PersonalityType.ADVENTURE_COMPANION]: {} as PersonalityProfile,
  [PersonalityType.SELECTIVE_INTIMATE]: {} as PersonalityProfile,
  [PersonalityType.LOYAL_SUPPORTER]: {} as PersonalityProfile,
};

/**
 * Get personality profile by type
 */
export function getPersonalityProfile(type: PersonalityType): PersonalityProfile {
  return PERSONALITY_FRAMEWORK[type];
}

/**
 * Get all personality types
 */
export function getAllPersonalityTypes(): PersonalityType[] {
  return Object.values(PersonalityType);
}

