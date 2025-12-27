/**
 * BlueBoxy Personality Framework Knowledge Base
 * 
 * Complete knowledge base for the 8 women's personality types based on 
 * attachment theory, love languages, Enneagram, and behavioral psychology.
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
      daily_checkins: string[];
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
        "I've been thinking about you",
        'How are you feeling?',
        'I appreciate you',
        'You mean so much to me',
        "I'm here for you",
        'Tell me more about that'
      ],
      avoidPhrases: [
        "I'm too busy",
        'Not now',
        "You're overreacting",
        "It's not a big deal",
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
        daily_checkins: [
          'Good morning, beautiful. I was thinking about you. How are you feeling about today?',
          "Hey love, just wanted to check in. How's your day going? I've been thinking about you.",
          "Hi sweetheart, I know you had that meeting today. How did it go? I'm here if you want to talk."
        ],
        appreciation: [
          'I just want you to know how much I appreciate the way you always listen to me. You\'re amazing.',
          'Thank you for being so thoughtful and caring. The way you support me really touches my heart.',
          "I'm so grateful to have you in my life. You make every day brighter just by being you."
        ],
        support: [
          "I can tell you've been stressed lately. I want you to know I'm here for you, whatever you need.",
          "I know today was hard for you. I'm thinking about you and sending you all my love.",
          "You're going through a lot right now, and I want you to know you don't have to go through it alone."
        ],
        romantic: [
          "I can't stop thinking about you today. You mean the world to me, and I feel so lucky to have you.",
          'Every moment with you feels special. I love the way you make my heart so full.',
          'I was just remembering our time together and it made me smile. I love creating memories with you.'
        ],
        playful: [
          "Hey you! Just wanted to say you're adorable and I miss your face. Can't wait to see you later!",
          "Random thought: you're pretty awesome. That's all. Carry on with your day, beautiful!",
          "I'm declaring today 'Appreciate You Day' because you deserve to be celebrated."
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
        "Concert or show she's been wanting to see",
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
      "Finds joy in making partner's life easier",
      'Can become resentful if efforts unappreciated',
      'Takes on responsibilities proactively',
      "Remembers partner's preferences and needs",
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
        "You don't do enough",
        "I don't need your help",
        "That's not how I would do it",
        "Why didn't you just ask?",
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
        daily_checkins: [
          "Hey, I'm picking up dinner on my way home. What sounds good to you?",
          'Just handled that task you mentioned. One less thing for you to worry about!',
          "How's your day? Let me know if there's anything I can take off your plate."
        ],
        appreciation: [
          'Thank you for making dinner last night. It was delicious, and I really appreciate you.',
          "I noticed you organized the kitchen. Thank you for always taking such good care of things.",
          "I don't say it enough, but I see everything you do and I'm so grateful for you."
        ],
        support: [
          "I know you're stressed. I'm going to handle dinner tonight so you can focus on what you need.",
          "You've been working so hard. Tonight, let me take care of everything. You just relax.",
          "I'm picking up your favorite coffee on my way home. You deserve it."
        ],
        romantic: [
          "I love how you always take care of me. Tonight, let me take care of you. I've got everything planned.",
          'You make our life together so comfortable and wonderful. I appreciate you more than words can say.',
          'I love coming home to you. You make our house a home.'
        ],
        playful: [
          "I challenge you to a relaxation contest tonight. First one to do a chore loses! (I'm handling everything)",
          "Breaking news: You're officially off duty tonight. I've got this!",
          "Guess what? I did the laundry. I know, I know, I'm pretty amazing."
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
        "Activities where she can't relax"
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
        "Anything that suggests she's not doing enough"
      ]
    }
  },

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
        "That's a fascinating perspective",
        'Tell me more about your thinking',
        'I appreciate your insights',
        'You helped me understand this better',
        'I love our conversations'
      ],
      avoidPhrases: [
        "You're overthinking it",
        'Stop analyzing everything',
        "Just feel, don't think",
        "It's not that complicated",
        "You're being too logical"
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
        daily_checkins: [
          'I was reading something that made me think of our conversation. How are you feeling today?',
          "Just finished an interesting article. Can't wait to discuss it with you later.",
          "How's your thinking on that project going? I'd love to hear your latest insights."
        ],
        appreciation: [
          'I really admire the way you think through problems. Your perspective always enlightens me.',
          'Thank you for always engaging so thoughtfully with my ideas. You make me think deeper.',
          'I appreciate how you take time to understand things fully. It inspires me.'
        ],
        support: [
          'I know you need time to process. Take all the space you need - I\'m here when you\'re ready.',
          'I can see you\'re working through something complex. Would it help to talk it through?',
          "If you want a sounding board, I'm here. If you need space, that's okay too."
        ],
        romantic: [
          'I love how your mind works. Our conversations are one of my favorite things about us.',
          "You challenge me intellectually in ways I've never experienced. I treasure that about you.",
          "Thinking about our deep talks makes me appreciate how unique our connection is."
        ],
        playful: [
          'Quick brain teaser for you - let me know what you think!',
          "I have a theory I want to run by you. It's slightly ridiculous but hear me out...",
          'Found an interesting puzzle. Bet I solve it before you!'
        ]
      }
    },
    datePreferences: {
      idealActivities: [
        'Museum or art gallery visit with discussion',
        'Lecture or educational event',
        'Documentary followed by discussion',
        'Escape room or puzzle activity',
        'Book club or literary event',
        'Coffee shop for deep conversation',
        'Stargazing with astronomy discussion',
        'Historical site visit'
      ],
      atmosphere: [
        'Intellectually stimulating',
        'Quiet enough for deep conversation',
        'Interesting or thought-provoking',
        'Allows for exploration and learning',
        'Comfortable for extended discussions'
      ],
      avoidActivities: [
        'Superficial or shallow entertainment',
        'Loud environments preventing conversation',
        'Overly physical without mental engagement',
        'Routine or predictable activities',
        'Group activities with small talk'
      ],
      planningStyle: 'semi-planned'
    },
    giftPreferences: {
      meaningfulGifts: [
        'Rare or first edition books',
        'Subscription to educational platform',
        'Quality journal for thoughts',
        'Custom-made items reflecting her interests',
        'Art that provokes thought'
      ],
      practicalGifts: [
        'High-quality writing instruments',
        'Organizational tools for research',
        'Comfortable reading accessories',
        'Technology that enhances learning'
      ],
      experienceGifts: [
        'Tickets to lectures or conferences',
        'Workshop in area of interest',
        'Travel to historically significant places',
        'Private museum tour'
      ],
      avoidGifts: [
        'Generic or thoughtless items',
        'Overly sentimental without substance',
        'Gifts that seem random',
        'Items she would find intellectually uninteresting'
      ]
    }
  },

  [PersonalityType.PRACTICAL_PARTNER]: {
    type: PersonalityType.PRACTICAL_PARTNER,
    name: 'The Practical Partner',
    corePsychology: {
      primaryNeed: 'Order, efficiency, and tangible progress',
      attachmentStyle: 'Secure with focus on practical partnership',
      enneagramCore: 'Body Center (Types 8, 9, 1)',
      primaryLoveLanguage: 'Acts of Service',
      secondaryLoveLanguage: 'Quality Time'
    },
    behavioralMarkers: [
      'Highly organized and efficient',
      'Values reliable and responsible partner',
      'Focuses on building stable future',
      'May struggle with spontaneity',
      'Appreciates partner who contributes to household',
      'Plans ahead and manages logistics',
      'Values consistency and dependability',
      'Shows love through practical support'
    ],
    communicationStyle: {
      description: 'Direct and efficient. Prefers to get to the point and focus on practical matters.',
      frequency: 'moderate',
      preferredMedium: ['in-person', 'text for logistics', 'email for planning'],
      keyPhrases: [
        "Let's make a plan",
        'I appreciate your reliability',
        'We make a great team',
        "Here's what I'm thinking",
        'Thank you for handling that',
        'I trust you with this'
      ],
      avoidPhrases: [
        "I forgot",
        "I'll do it later",
        "Whatever you want",
        "It doesn't matter",
        "I'm not sure"
      ]
    },
    conflictResolution: {
      style: 'Solution-oriented',
      approach: 'Wants practical solution and to move on',
      needs: [
        'Clear understanding of the issue',
        'Practical solutions proposed',
        'Fair compromise',
        'Closure and moving forward',
        'Action items agreed upon'
      ],
      triggers: [
        'Chaos or disorganization',
        'Indecisiveness',
        'Broken promises or unreliability',
        'Wasting time on emotions without solutions',
        'Lack of follow-through'
      ]
    },
    intimacyNeeds: {
      emotionalPrerequisites: [
        'Sense of order and stability',
        'Feeling like true partners',
        'Shared goals being progressed',
        'Practical support from partner'
      ],
      physicalPreferences: [
        'Scheduled quality time',
        'Physical affection as reward for teamwork',
        'Comfortable, familiar settings',
        'Routine that includes intimacy'
      ],
      connectionBuilders: [
        'Working toward shared goals',
        'Planning future together',
        'Completing projects as team',
        'Reliable daily routines'
      ]
    },
    stressResponse: {
      type: 'Tend-and-Befriend with organization focus',
      indicators: [
        'Becomes more controlling',
        'Creates lists and plans',
        'Focuses on tasks compulsively',
        'May become rigid',
        'Withdraws to organize'
      ],
      supportNeeds: [
        'Practical help with tasks',
        'Following through on commitments',
        'Creating order together',
        'Reliable presence',
        'Help with planning'
      ],
      avoidActions: [
        'Adding to chaos',
        'Breaking routines',
        'Being unreliable',
        'Creating more problems',
        'Dismissing her need for order'
      ]
    },
    optimalTiming: {
      morningCheckIn: { start: 7, end: 8, frequency: 'daily' },
      midDayCheckIn: { start: 12, end: 13, frequency: '3-4 times per week' },
      eveningCheckIn: { start: 18, end: 19, frequency: 'daily' },
      nightCheckIn: { start: 21, end: 22, frequency: '4-5 times per week' },
      dateNightFrequency: 'weekly (scheduled)',
      giftFrequency: 'monthly (planned, practical)',
      physicalTouchFrequency: 'daily (routine affection)'
    },
    messageGuidelines: {
      tone: ['direct', 'efficient', 'supportive', 'reliable'],
      length: 'brief',
      emotionalDepth: 'light',
      exampleTemplates: {
        daily_checkins: [
          "Morning! I've got dinner handled tonight. See you at 7.",
          "Just checking our plans for tonight. Everything still good?",
          "Quick update: I finished that task we discussed. Talk later!"
        ],
        appreciation: [
          'I appreciate how organized you keep everything. Our life runs so smoothly because of you.',
          'Thank you for always being so reliable. I can always count on you.',
          'I love that we make such a great team. You make partnering so easy.'
        ],
        support: [
          "I see you're stressed. I've cleared my schedule to help. What do you need?",
          "Let me handle dinner and errands tonight. You focus on what you need to.",
          "I made a list of ways I can help this week. Let's divide and conquer."
        ],
        romantic: [
          "I've planned our date night. Everything is handled - just be ready at 6.",
          "I love building our life together. You're the perfect partner for me.",
          'Looking forward to our scheduled time together. I cleared the whole evening.'
        ],
        playful: [
          "Challenge: Who can check off more items on the to-do list today?",
          "I planned a surprise for our date night. Hint: it involves your favorite restaurant.",
          "Plot twist: I did all the chores. Your evening is free!"
        ]
      }
    },
    datePreferences: {
      idealActivities: [
        'Well-planned dinner reservation',
        'Home improvement project together',
        'Financial planning session (yes, really)',
        'Organized day trip with itinerary',
        'Cooking elaborate meal together',
        'Attending planned event or show',
        'Shopping for home with purpose',
        'Structured activity or class'
      ],
      atmosphere: [
        'Well-organized and efficient',
        'Purposeful',
        'Comfortable and familiar',
        'Results-oriented',
        'Clean and orderly'
      ],
      avoidActivities: [
        'Last-minute plans',
        'Disorganized events',
        'Activities with no clear purpose',
        'Chaotic environments',
        'Wasting time'
      ],
      planningStyle: 'well-planned'
    },
    giftPreferences: {
      meaningfulGifts: [
        'Quality tools for hobbies',
        'Upgrades to home essentials',
        'Investment in shared future',
        'Practical luxury items'
      ],
      practicalGifts: [
        'Organizational systems',
        'Quality household items',
        'Time-saving devices',
        'Efficient appliances'
      ],
      experienceGifts: [
        'Well-planned trip with full itinerary',
        'Class to learn practical skill',
        'Tickets purchased well in advance',
        'Organized experience with purpose'
      ],
      avoidGifts: [
        'Impractical decorative items',
        'Last-minute purchases',
        'Disorganized gift baskets',
        'Gifts without clear purpose'
      ]
    }
  },

  [PersonalityType.INDEPENDENT_ACHIEVER]: {
    type: PersonalityType.INDEPENDENT_ACHIEVER,
    name: 'The Independent Achiever',
    corePsychology: {
      primaryNeed: 'Personal goals, autonomy, and achievement',
      attachmentStyle: 'Dismissive-Avoidant with focus on self-reliance',
      enneagramCore: 'Head Center (Types 5, 6, 7)',
      primaryLoveLanguage: 'Words of Affirmation',
      secondaryLoveLanguage: 'Quality Time'
    },
    behavioralMarkers: [
      'Highly independent and self-sufficient',
      'Values personal space and freedom',
      'Driven to achieve personal and professional goals',
      'May struggle with emotional vulnerability',
      'Appreciates partner who supports ambitions',
      'Needs alone time to recharge',
      'Takes pride in accomplishments',
      'Values competence and growth'
    ],
    communicationStyle: {
      description: 'Goal-oriented and achievement-focused. Values recognition of accomplishments.',
      frequency: 'low',
      preferredMedium: ['text when needed', 'scheduled calls', 'meaningful in-person time'],
      keyPhrases: [
        "I'm so proud of your accomplishment",
        'I respect your independence',
        'I support your goals',
        'You inspire me',
        'I love how driven you are',
        "I'll give you space"
      ],
      avoidPhrases: [
        "You're always working",
        "You don't make time for me",
        'Why do you need so much space?',
        "That's not that impressive",
        "You're being selfish"
      ]
    },
    conflictResolution: {
      style: 'Avoidant with need for space',
      approach: 'Needs time to process independently before discussing',
      needs: [
        'Space to process',
        'Respect for her independence',
        'Logical discussion when ready',
        'No emotional pressure',
        'Time to come to her own conclusions'
      ],
      triggers: [
        'Feeling controlled or smothered',
        'Demands for immediate emotional response',
        'Criticism of her priorities',
        'Questioning her competence',
        'Excessive neediness'
      ]
    },
    intimacyNeeds: {
      emotionalPrerequisites: [
        'Feeling respected for achievements',
        'Having personal space honored',
        'Intellectual connection',
        'Mutual independence maintained'
      ],
      physicalPreferences: [
        'Quality over quantity',
        'Scheduled intimate time',
        'Partner who initiates with respect',
        'Space before and after'
      ],
      connectionBuilders: [
        'Supporting each other\'s goals',
        'Intellectual discussions',
        'Celebrating achievements together',
        'Respecting boundaries'
      ]
    },
    stressResponse: {
      type: 'Withdrawing to achieve',
      indicators: [
        'Working longer hours',
        'Withdrawing from relationship',
        'Focusing intensely on goals',
        'Becoming emotionally distant',
        'Needing significant alone time'
      ],
      supportNeeds: [
        'Space without questioning',
        'Practical support for goals',
        'Recognition of efforts',
        'Patience with withdrawal',
        'Checking in without demanding'
      ],
      avoidActions: [
        'Demanding attention',
        'Making her feel guilty',
        'Invading her space',
        'Dismissing her stress',
        'Adding emotional demands'
      ]
    },
    optimalTiming: {
      morningCheckIn: { start: 8, end: 9, frequency: '2-3 times per week' },
      midDayCheckIn: { start: 12, end: 13, frequency: '1-2 times per week' },
      eveningCheckIn: { start: 20, end: 21, frequency: '3-4 times per week' },
      nightCheckIn: { start: 22, end: 23, frequency: '2-3 times per week' },
      dateNightFrequency: 'weekly (scheduled, respected)',
      giftFrequency: 'monthly (recognition-based)',
      physicalTouchFrequency: 'moderate (on her terms)'
    },
    messageGuidelines: {
      tone: ['supportive', 'respectful', 'achievement-focused', 'space-giving'],
      length: 'brief',
      emotionalDepth: 'light',
      exampleTemplates: {
        daily_checkins: [
          "Hope your project is going well. Here if you need anything.",
          "Thinking of you. No need to respond - just wanted you to know.",
          "How's the big project? Let me know when you're free to catch up."
        ],
        appreciation: [
          "I'm so proud of what you're accomplishing. You inspire me.",
          'I admire your drive and dedication. You make it look effortless.',
          'Watching you achieve your goals is incredible. You\'re amazing.'
        ],
        support: [
          "I know you're focused on a big goal. I'm here if you need anything, no pressure.",
          "Take all the time you need. I'll be here when you're ready.",
          "Just wanted you to know I believe in you. You've got this."
        ],
        romantic: [
          "I love how we support each other's independence. You're my favorite person.",
          "Can't wait for our time together this weekend. Missing you.",
          "You're the perfect partner for me - we grow together while staying ourselves."
        ],
        playful: [
          "Quick break! Sending you good vibes for your project.",
          "Countdown to our date night: 2 days. I'm excited.",
          "Random appreciation: you're kind of amazing. Okay, back to work!"
        ]
      }
    },
    datePreferences: {
      idealActivities: [
        'Networking event together',
        'Celebrating an achievement',
        'Intellectual conversation over nice dinner',
        'Activity that aligns with her interests',
        'Something new and challenging',
        'Cultural event or exhibition',
        'Weekend getaway (planned around her schedule)',
        'Quality time with minimal demands'
      ],
      atmosphere: [
        'Respecting her schedule',
        'High quality experience',
        'Achievement or growth oriented',
        'Intellectually stimulating',
        'Allows for meaningful conversation'
      ],
      avoidActivities: [
        'Demanding too much of her time',
        'Clingy or needy activities',
        'Group events with small talk',
        'Unplanned spontaneous outings',
        'Activities that feel like obligations'
      ],
      planningStyle: 'semi-planned'
    },
    giftPreferences: {
      meaningfulGifts: [
        'Recognition of achievement (trophy, plaque)',
        'Professional development resources',
        'Quality items for her interests',
        'Something that supports her goals'
      ],
      practicalGifts: [
        'High-quality work essentials',
        'Technology that increases efficiency',
        'Professional wardrobe items',
        'Time-saving services'
      ],
      experienceGifts: [
        'Conference or seminar tickets',
        'Luxury experience she wouldn\'t get herself',
        'Trip planned around her schedule',
        'Achievement celebration dinner'
      ],
      avoidGifts: [
        'Sentimental items without purpose',
        'Gifts that demand her time',
        'Anything that implies she needs help',
        'Cheap or thoughtless items'
      ]
    }
  },

  [PersonalityType.ADVENTURE_COMPANION]: {
    type: PersonalityType.ADVENTURE_COMPANION,
    name: 'The Adventure Companion',
    corePsychology: {
      primaryNeed: 'Novelty, excitement, and shared experiences',
      attachmentStyle: 'Secure with need for stimulation',
      enneagramCore: 'Head Center (Types 5, 6, 7)',
      primaryLoveLanguage: 'Quality Time',
      secondaryLoveLanguage: 'Physical Touch'
    },
    behavioralMarkers: [
      'Seeks new experiences and adventures',
      'Enthusiastic and energetic',
      'Values spontaneity and fun',
      'May struggle with routine',
      'Loves trying new things together',
      'Lives in the moment',
      'Needs variety to stay engaged',
      'Expresses love through shared experiences'
    ],
    communicationStyle: {
      description: 'Enthusiastic and fun. Loves sharing excitement and planning adventures.',
      frequency: 'high',
      preferredMedium: ['spontaneous texts', 'voice messages', 'in-person excitement'],
      keyPhrases: [
        "Let's try something new!",
        'I found this amazing place',
        'You make everything more fun',
        'Adventure time!',
        'Life with you is never boring',
        "I'm so excited about this"
      ],
      avoidPhrases: [
        "That sounds boring",
        'We always do the same things',
        "I don't want to try that",
        "Let's just stay in",
        "You're too much"
      ]
    },
    conflictResolution: {
      style: 'Active and engaging',
      approach: 'Wants to resolve quickly and move on to fun',
      needs: [
        'Quick resolution',
        'No holding grudges',
        'Light-hearted approach when possible',
        'Adventure to reconnect',
        'Physical activity to process'
      ],
      triggers: [
        'Boring routine',
        'Partner being a killjoy',
        'Feeling trapped or stagnant',
        'Excessive seriousness',
        'Missing out on experiences'
      ]
    },
    intimacyNeeds: {
      emotionalPrerequisites: [
        'Feeling excited and alive',
        'Shared adventures and fun',
        'Playful connection',
        'Physical energy and activity'
      ],
      physicalPreferences: [
        'Spontaneous and playful',
        'New experiences and locations',
        'Physical and energetic',
        'Fun and light-hearted'
      ],
      connectionBuilders: [
        'Trying new things together',
        'Physical adventures',
        'Spontaneous activities',
        'Laughing and playing together'
      ]
    },
    stressResponse: {
      type: 'Seeking distraction through activity',
      indicators: [
        'Restlessness',
        'Seeking more adventure',
        'Difficulty sitting still',
        'Planning escapes',
        'Becoming scattered'
      ],
      supportNeeds: [
        'Fun distraction',
        'Physical activity together',
        'Planning something to look forward to',
        'Excitement and novelty',
        'Light-hearted support'
      ],
      avoidActions: [
        'Being overly serious',
        'Adding to her boredom',
        'Forcing her to sit still',
        'Heavy emotional processing',
        'Creating more routine'
      ]
    },
    optimalTiming: {
      morningCheckIn: { start: 8, end: 10, frequency: 'daily' },
      midDayCheckIn: { start: 12, end: 14, frequency: 'daily' },
      eveningCheckIn: { start: 17, end: 19, frequency: 'daily' },
      nightCheckIn: { start: 20, end: 22, frequency: 'daily' },
      dateNightFrequency: '2-3 times per week (varied activities)',
      giftFrequency: 'spontaneous (experience-based)',
      physicalTouchFrequency: 'high (playful and frequent)'
    },
    messageGuidelines: {
      tone: ['excited', 'playful', 'spontaneous', 'adventurous'],
      length: 'brief',
      emotionalDepth: 'light',
      exampleTemplates: {
        daily_checkins: [
          "Good morning, adventure partner! What should we explore today?",
          "Just found this amazing new spot. Want to check it out tonight?",
          "How's your day? I'm already planning our next adventure!"
        ],
        appreciation: [
          'Life with you is the best adventure. You make everything more fun!',
          'I love how you say yes to trying new things with me. You\'re the best!',
          "No one makes me laugh like you do. You're my favorite person."
        ],
        support: [
          "Feeling stressed? Let's go for a hike/run/walk and shake it off!",
          "I planned a surprise adventure for this weekend. Get excited!",
          "Hey, let's do something fun tonight. I'll plan everything!"
        ],
        romantic: [
          "Can't wait for our next adventure together. You make my life exciting!",
          "Remember that crazy thing we did? I love making memories with you.",
          "You're my favorite adventure partner for life. Love you!"
        ],
        playful: [
          "Challenge: I bet I can find a better hidden gem than you this week!",
          "Pack a bag. We're doing something spontaneous this weekend!",
          "Life's too short for boring. Let's go do something fun RIGHT NOW."
        ]
      }
    },
    datePreferences: {
      idealActivities: [
        'Trying new restaurant or cuisine',
        'Outdoor adventure (hiking, kayaking)',
        'Road trip to unexplored place',
        'Concert or live event',
        'Theme park or amusement',
        'New activity class together',
        'Exploring new neighborhood',
        'Spontaneous day trip'
      ],
      atmosphere: [
        'Exciting and novel',
        'Active and energetic',
        'Fun and playful',
        'Unpredictable',
        'Memorable and unique'
      ],
      avoidActivities: [
        'Routine date nights',
        'Boring or predictable',
        'Sitting still for too long',
        'Overly serious or formal',
        'Same old places'
      ],
      planningStyle: 'spontaneous'
    },
    giftPreferences: {
      meaningfulGifts: [
        'Adventure gear for new activity',
        'Tickets to event or experience',
        'Travel accessories',
        'Camera or equipment for capturing adventures'
      ],
      practicalGifts: [
        'Quality outdoor gear',
        'Portable adventure essentials',
        'Comfortable activity wear',
        'Fun gadgets'
      ],
      experienceGifts: [
        'Surprise trip (anywhere new)',
        'Adventure class or lesson',
        'Concert or festival tickets',
        'Unique experience (skydiving, hot air balloon)',
        'Escape room or immersive experience'
      ],
      avoidGifts: [
        'Boring household items',
        'Anything that implies routine',
        'Impersonal gift cards',
        'Things that collect dust'
      ]
    }
  },

  [PersonalityType.SELECTIVE_INTIMATE]: {
    type: PersonalityType.SELECTIVE_INTIMATE,
    name: 'The Selective Intimate',
    corePsychology: {
      primaryNeed: 'Emotional safety and authentic deep connection',
      attachmentStyle: 'Secure with careful selection process',
      enneagramCore: 'Heart Center (Types 2, 3, 4)',
      primaryLoveLanguage: 'Quality Time',
      secondaryLoveLanguage: 'Words of Affirmation'
    },
    behavioralMarkers: [
      'Takes time to open up',
      'Values deep one-on-one connection',
      'Highly selective about intimacy',
      'Guards heart carefully',
      'Once committed, deeply loyal',
      'Needs emotional safety before vulnerability',
      'Values authenticity above all',
      'Prefers quality over quantity in relationships'
    ],
    communicationStyle: {
      description: 'Reserved initially, deeply open once trust is established. Values authentic, meaningful exchanges.',
      frequency: 'low',
      preferredMedium: ['one-on-one conversation', 'thoughtful texts', 'handwritten notes'],
      keyPhrases: [
        'I feel safe with you',
        'You really understand me',
        'I appreciate your patience',
        "I trust you with this",
        'Thank you for being real',
        'I feel seen by you'
      ],
      avoidPhrases: [
        'Just open up already',
        'Why are you so guarded?',
        "You're too sensitive",
        "It's not that deep",
        'Stop overthinking'
      ]
    },
    conflictResolution: {
      style: 'Careful and measured',
      approach: 'Needs safety and patience to address issues',
      needs: [
        'Patience and understanding',
        'Safe space to express',
        'No judgment or criticism',
        'Time to process',
        'Reassurance of relationship security'
      ],
      triggers: [
        'Feeling rushed or pressured',
        'Betrayal of trust',
        'Public conflict or embarrassment',
        'Dismissal of feelings',
        'Inauthentic behavior'
      ]
    },
    intimacyNeeds: {
      emotionalPrerequisites: [
        'Deep emotional safety',
        'Trust fully established',
        'Vulnerability reciprocated',
        'Time to build comfort'
      ],
      physicalPreferences: [
        'Slow and meaningful',
        'Emotional connection required',
        'Private and safe environment',
        'Built on trust and patience'
      ],
      connectionBuilders: [
        'Deep one-on-one conversations',
        'Shared vulnerable moments',
        'Patient presence',
        'Authentic emotional exchange'
      ]
    },
    stressResponse: {
      type: 'Withdrawing to protect',
      indicators: [
        'Becoming more guarded',
        'Withdrawing from interaction',
        'Testing partner\'s patience',
        'Heightened sensitivity',
        'Need for reassurance'
      ],
      supportNeeds: [
        'Patient, steady presence',
        'Reassurance of commitment',
        'Space without abandonment',
        'Gentle check-ins',
        'Consistent behavior'
      ],
      avoidActions: [
        'Pushing for more openness',
        'Impatience with her pace',
        'Inconsistent behavior',
        'Betraying confidences',
        'Minimizing her feelings'
      ]
    },
    optimalTiming: {
      morningCheckIn: { start: 9, end: 10, frequency: '2-3 times per week' },
      midDayCheckIn: { start: 13, end: 14, frequency: '1-2 times per week' },
      eveningCheckIn: { start: 19, end: 21, frequency: 'daily' },
      nightCheckIn: { start: 21, end: 23, frequency: '4-5 times per week' },
      dateNightFrequency: 'weekly (intimate, one-on-one)',
      giftFrequency: 'monthly (deeply meaningful)',
      physicalTouchFrequency: 'moderate (as trust allows)'
    },
    messageGuidelines: {
      tone: ['gentle', 'patient', 'authentic', 'reassuring'],
      length: 'moderate',
      emotionalDepth: 'deep',
      exampleTemplates: {
        daily_checkins: [
          "Thinking of you. No pressure to respond - just wanted you to know you're on my mind.",
          "Hope you're having a good day. I'm here whenever you want to talk.",
          "Just wanted to send some warmth your way. Take your time."
        ],
        appreciation: [
          'Thank you for trusting me with your thoughts. I never take that for granted.',
          'I appreciate how authentic you are. You make me want to be more real too.',
          "I'm grateful for the depth of our connection. It means everything to me."
        ],
        support: [
          "I can see you're going through something. I'm here, no pressure. Take your time.",
          "Whatever you're feeling is valid. I'm not going anywhere.",
          "You don't have to explain. I'm just here with you, as long as you need."
        ],
        romantic: [
          'The way you let me into your world is the greatest gift. I treasure our connection.',
          'Every moment you trust me with makes me love you more. You\'re so brave.',
          "I'm so grateful you chose to let me in. I'll always protect that."
        ],
        playful: [
          "Random thought: you're kind of wonderful. Just in case you forgot.",
          "Sending you a virtual hug. No response needed - just wanted you to feel it.",
          "Confession: I was just thinking about our last deep talk and smiling."
        ]
      }
    },
    datePreferences: {
      idealActivities: [
        'Quiet dinner for two',
        'Private cooking at home',
        'Long walk with deep conversation',
        'Stargazing in secluded spot',
        'Private movie night',
        'Quiet coffee shop conversation',
        'Nature walk with just the two of you',
        'Sunset watching together'
      ],
      atmosphere: [
        'Intimate and private',
        'Safe and comfortable',
        'Quiet for deep conversation',
        'No external pressures',
        'Authentic and genuine'
      ],
      avoidActivities: [
        'Group activities',
        'Loud or crowded places',
        'High-pressure social situations',
        'Activities requiring performance',
        'Places with too many strangers'
      ],
      planningStyle: 'semi-planned'
    },
    giftPreferences: {
      meaningfulGifts: [
        'Handwritten letters expressing feelings',
        'Photo album of shared memories',
        'Jewelry with personal significance',
        'Custom art reflecting your connection',
        'First edition of her favorite book'
      ],
      practicalGifts: [
        'Cozy comfort items',
        'High-quality journal',
        'Items for her private sanctuary',
        'Meaningful everyday items'
      ],
      experienceGifts: [
        'Private couples retreat',
        'Quiet weekend getaway',
        'Private dining experience',
        'One-on-one class or activity'
      ],
      avoidGifts: [
        'Public or showy gifts',
        'Generic items',
        'Anything requiring public attention',
        'Gifts that feel rushed or thoughtless'
      ]
    }
  },

  [PersonalityType.LOYAL_SUPPORTER]: {
    type: PersonalityType.LOYAL_SUPPORTER,
    name: 'The Loyal Supporter',
    corePsychology: {
      primaryNeed: 'Unwavering commitment and partnership',
      attachmentStyle: 'Secure with focus on loyalty',
      enneagramCore: 'Body Center (Types 8, 9, 1)',
      primaryLoveLanguage: 'Acts of Service',
      secondaryLoveLanguage: 'Quality Time'
    },
    behavioralMarkers: [
      'Fiercely loyal and committed',
      'Stands by partner through everything',
      'Values long-term partnership',
      'Demonstrates love through support',
      'Expects same loyalty in return',
      'Protective of relationship',
      'Consistent and dependable',
      'Values shared history and growth'
    ],
    communicationStyle: {
      description: 'Steady and supportive. Values consistency and demonstrates commitment through actions.',
      frequency: 'moderate',
      preferredMedium: ['in-person', 'consistent texting', 'being there in person'],
      keyPhrases: [
        "I'm always on your side",
        'We\'re in this together',
        'I\'ve got your back',
        "I'll never leave",
        'Through thick and thin',
        'You can count on me'
      ],
      avoidPhrases: [
        'Maybe we should see other people',
        "I'm not sure about us",
        'I need space from you',
        "You're too dependent",
        'I might leave'
      ]
    },
    conflictResolution: {
      style: 'Committed and persistent',
      approach: 'Dedicated to working through any issue together',
      needs: [
        'Reassurance of commitment',
        'Partner showing up to work through it',
        'No threats of leaving',
        'Collaborative problem-solving',
        'Mutual commitment to resolution'
      ],
      triggers: [
        'Threats to relationship stability',
        'Partner seeming uncommitted',
        'Disloyalty or betrayal',
        'Not being there when needed',
        'Giving up too easily'
      ]
    },
    intimacyNeeds: {
      emotionalPrerequisites: [
        'Feeling secure in commitment',
        'Partner demonstrating loyalty',
        'Shared history of support',
        'Mutual dedication'
      ],
      physicalPreferences: [
        'Consistent physical affection',
        'Intimacy as expression of bond',
        'Regular physical connection',
        'Comfort and familiarity'
      ],
      connectionBuilders: [
        'Supporting through challenges',
        'Being there consistently',
        'Building shared life together',
        'Demonstrating commitment'
      ]
    },
    stressResponse: {
      type: 'Tend-and-Befriend with protective focus',
      indicators: [
        'Becoming more protective',
        'Checking on partner more',
        'Wanting to be together',
        'Seeking reassurance',
        'Drawing closer'
      ],
      supportNeeds: [
        'Reassurance of commitment',
        'Being there physically',
        'Showing up consistently',
        'Verbal commitment',
        'Practical support'
      ],
      avoidActions: [
        'Creating distance',
        'Being unreliable',
        'Questioning commitment',
        'Not showing up',
        'Dismissing her loyalty'
      ]
    },
    optimalTiming: {
      morningCheckIn: { start: 7, end: 9, frequency: 'daily' },
      midDayCheckIn: { start: 12, end: 13, frequency: 'daily' },
      eveningCheckIn: { start: 18, end: 20, frequency: 'daily' },
      nightCheckIn: { start: 21, end: 22, frequency: 'daily' },
      dateNightFrequency: 'weekly (consistent)',
      giftFrequency: 'bi-weekly (thoughtful)',
      physicalTouchFrequency: 'high (consistent daily)'
    },
    messageGuidelines: {
      tone: ['committed', 'supportive', 'consistent', 'reassuring'],
      length: 'moderate',
      emotionalDepth: 'moderate',
      exampleTemplates: {
        daily_checkins: [
          "Good morning, partner. Ready to tackle today together!",
          "Hey you. Just checking in like I always do. How's your day?",
          "Thinking of my favorite person. Can't wait to see you tonight."
        ],
        appreciation: [
          "I'm so grateful to have you by my side. You're my rock.",
          'Thank you for always being there. I never take that for granted.',
          "I love how we support each other. We're the best team."
        ],
        support: [
          "Whatever you're facing, we'll face it together. I'm right here.",
          "I've got your back, always. Tell me what you need.",
          "Remember: you're not alone in this. I'm with you all the way."
        ],
        romantic: [
          "Every day with you confirms I made the best choice. You're my person.",
          "I'm so proud of everything we've built together. Love you forever.",
          "Through everything, you're still my favorite. Always will be."
        ],
        playful: [
          "Just your daily reminder that you're stuck with me. Sorry, no refunds!",
          "Team Us forever. High five from your biggest fan!",
          "Today's mission: Make my partner smile. Challenge accepted!"
        ]
      }
    },
    datePreferences: {
      idealActivities: [
        'Regular date night tradition',
        'Cooking together at home',
        'Couples activities (bowling, mini golf)',
        'Visiting meaningful places',
        'Working on home projects together',
        'Celebrating milestones',
        'Double dates with close friends',
        'Planning future together'
      ],
      atmosphere: [
        'Comfortable and familiar',
        'Demonstrates partnership',
        'Allows for quality time',
        'Reinforces bond',
        'Creates shared memories'
      ],
      avoidActivities: [
        'Solo activities that exclude partner',
        'Events that feel disloyal',
        'Activities with ex-partners',
        'Things that create distance',
        'Situations questioning commitment'
      ],
      planningStyle: 'well-planned'
    },
    giftPreferences: {
      meaningfulGifts: [
        'Items symbolizing commitment',
        'Photo albums of your journey',
        'Matching couple items',
        'Upgrades to shared home',
        'Personalized jewelry'
      ],
      practicalGifts: [
        'Items for shared life',
        'Quality home essentials',
        'Comfortable couple items',
        'Things you will use together'
      ],
      experienceGifts: [
        'Couples retreat',
        'Anniversary celebration',
        'Trip to meaningful location',
        'Renewing traditions'
      ],
      avoidGifts: [
        'Gifts suggesting independence',
        'Items for solo activities',
        'Anything implying separation',
        'Impersonal or rushed gifts'
      ]
    }
  }
};

export function getPersonalityProfile(type: PersonalityType): PersonalityProfile {
  return PERSONALITY_FRAMEWORK[type];
}

export function getAllPersonalityTypes(): PersonalityType[] {
  return Object.values(PersonalityType);
}

export function getPersonalityTypeByName(name: string): PersonalityType | null {
  const normalized = name.toLowerCase().replace(/[^a-z]/g, '_');
  for (const type of Object.values(PersonalityType)) {
    if (type === normalized || type.includes(normalized)) {
      return type;
    }
  }
  return null;
}

const DISPLAY_NAME_TO_TYPE: Record<string, PersonalityType> = {
  'The Nurturing Connector': PersonalityType.NURTURING_CONNECTOR,
  'Nurturing Connector': PersonalityType.NURTURING_CONNECTOR,
  'The Devoted Caregiver': PersonalityType.DEVOTED_CAREGIVER,
  'Devoted Caregiver': PersonalityType.DEVOTED_CAREGIVER,
  'The Thoughtful Analyst': PersonalityType.THOUGHTFUL_ANALYST,
  'Thoughtful Analyst': PersonalityType.THOUGHTFUL_ANALYST,
  'Thoughtful Harmonizer': PersonalityType.THOUGHTFUL_ANALYST,
  'The Practical Partner': PersonalityType.PRACTICAL_PARTNER,
  'Practical Partner': PersonalityType.PRACTICAL_PARTNER,
  'The Independent Achiever': PersonalityType.INDEPENDENT_ACHIEVER,
  'Independent Achiever': PersonalityType.INDEPENDENT_ACHIEVER,
  'The Adventure Companion': PersonalityType.ADVENTURE_COMPANION,
  'Adventure Companion': PersonalityType.ADVENTURE_COMPANION,
  'The Selective Intimate': PersonalityType.SELECTIVE_INTIMATE,
  'Selective Intimate': PersonalityType.SELECTIVE_INTIMATE,
  'The Loyal Supporter': PersonalityType.LOYAL_SUPPORTER,
  'Loyal Supporter': PersonalityType.LOYAL_SUPPORTER,
};

export function normalizePersonalityType(input: string): PersonalityType {
  if (Object.values(PersonalityType).includes(input as PersonalityType)) {
    return input as PersonalityType;
  }
  
  if (DISPLAY_NAME_TO_TYPE[input]) {
    return DISPLAY_NAME_TO_TYPE[input];
  }
  
  const typeByName = getPersonalityTypeByName(input);
  if (typeByName) {
    return typeByName;
  }
  
  return PersonalityType.NURTURING_CONNECTOR;
}

export function mapAssessmentToPersonalityType(assessmentResponses: Record<string, any>): PersonalityType {
  const scores: Record<PersonalityType, number> = {
    [PersonalityType.NURTURING_CONNECTOR]: 0,
    [PersonalityType.DEVOTED_CAREGIVER]: 0,
    [PersonalityType.THOUGHTFUL_ANALYST]: 0,
    [PersonalityType.PRACTICAL_PARTNER]: 0,
    [PersonalityType.INDEPENDENT_ACHIEVER]: 0,
    [PersonalityType.ADVENTURE_COMPANION]: 0,
    [PersonalityType.SELECTIVE_INTIMATE]: 0,
    [PersonalityType.LOYAL_SUPPORTER]: 0,
  };

  Object.entries(assessmentResponses).forEach(([question, answer]) => {
    const q = question.toLowerCase();
    const a = String(answer).toLowerCase();

    if (q.includes('communication') || q.includes('connect')) {
      if (a.includes('frequent') || a.includes('daily')) {
        scores[PersonalityType.NURTURING_CONNECTOR] += 2;
        scores[PersonalityType.LOYAL_SUPPORTER] += 1;
      }
      if (a.includes('quality') || a.includes('deep')) {
        scores[PersonalityType.SELECTIVE_INTIMATE] += 2;
        scores[PersonalityType.THOUGHTFUL_ANALYST] += 1;
      }
    }

    if (q.includes('love language') || q.includes('appreciated')) {
      if (a.includes('time') || a.includes('together')) {
        scores[PersonalityType.NURTURING_CONNECTOR] += 2;
        scores[PersonalityType.ADVENTURE_COMPANION] += 1;
      }
      if (a.includes('service') || a.includes('help')) {
        scores[PersonalityType.DEVOTED_CAREGIVER] += 2;
        scores[PersonalityType.PRACTICAL_PARTNER] += 1;
      }
      if (a.includes('words') || a.includes('compliment')) {
        scores[PersonalityType.THOUGHTFUL_ANALYST] += 2;
        scores[PersonalityType.INDEPENDENT_ACHIEVER] += 1;
      }
    }

    if (q.includes('stress') || q.includes('upset')) {
      if (a.includes('talk') || a.includes('connect')) {
        scores[PersonalityType.NURTURING_CONNECTOR] += 2;
      }
      if (a.includes('space') || a.includes('alone')) {
        scores[PersonalityType.INDEPENDENT_ACHIEVER] += 2;
        scores[PersonalityType.SELECTIVE_INTIMATE] += 1;
      }
      if (a.includes('action') || a.includes('fix')) {
        scores[PersonalityType.PRACTICAL_PARTNER] += 2;
        scores[PersonalityType.DEVOTED_CAREGIVER] += 1;
      }
    }

    if (q.includes('date') || q.includes('activity')) {
      if (a.includes('adventure') || a.includes('new')) {
        scores[PersonalityType.ADVENTURE_COMPANION] += 2;
      }
      if (a.includes('quiet') || a.includes('intimate')) {
        scores[PersonalityType.SELECTIVE_INTIMATE] += 2;
      }
      if (a.includes('plan') || a.includes('organize')) {
        scores[PersonalityType.PRACTICAL_PARTNER] += 2;
      }
    }

    if (q.includes('commitment') || q.includes('loyalty')) {
      scores[PersonalityType.LOYAL_SUPPORTER] += 2;
    }
  });

  let maxScore = 0;
  let matchedType = PersonalityType.NURTURING_CONNECTOR;

  Object.entries(scores).forEach(([type, score]) => {
    if (score > maxScore) {
      maxScore = score;
      matchedType = type as PersonalityType;
    }
  });

  return matchedType;
}
