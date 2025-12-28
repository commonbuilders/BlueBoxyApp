import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { foursquareService, FoursquarePlace } from './foursquare';

// Initialize AI clients - prefer Gemini, fallback to OpenAI
const genAI = process.env.GOOGLE_GEMINI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY) 
  : null;
const geminiModel = genAI?.getGenerativeModel({ model: 'gemini-2.0-flash' });

const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// Determine which AI provider to use
const useGemini = !!geminiModel;
const useOpenAI = !!openai;

// Foursquare category mappings for activity types
const FOURSQUARE_CATEGORIES: Record<string, string> = {
  recommended: '13065,13003,10000',
  near_me: '13065,13003,16000',
  dining: '13065',
  outdoor: '16000,16032',
  cultural: '10000,10027',
  active: '18000,18021',
  drinks: '13003,13032',
  coffee: '13032',
  tea: '13032',
  alcohol: '13003',
  non_alcohol: '13032',
  boba: '13032',
};

// Activity recommendation interface
export interface ActivityRecommendation {
  id: string;
  name: string;
  description: string;
  category: string;
  rating: number;
  distance: number;
  price: string;
  address: string;
  phone?: string;
  website?: string;
  specialties?: string[];
  atmosphere?: string;
  estimatedCost: string;
  recommendedTime: string;
  personalityMatch: string;
}

// Location interface
export interface Location {
  latitude: number;
  longitude: number;
}

// Activity categories with specialized handling
export const ACTIVITY_CATEGORIES = {
  recommended: { id: 'recommended', label: 'Recommended', icon: '⭐', color: 'blue' },
  near_me: { id: 'near_me', label: 'Near Me', icon: '📍', color: 'green' },
  dining: { id: 'dining', label: 'Dining', icon: '🍽️', color: 'orange' },
  outdoor: { id: 'outdoor', label: 'Outdoor', icon: '🌳', color: 'emerald' },
  cultural: { id: 'cultural', label: 'Cultural', icon: '🎭', color: 'purple' },
  active: { id: 'active', label: 'Active', icon: '⚡', color: 'red' },
  drinks: { id: 'drinks', label: 'Drinks', icon: '🍹', color: 'amber' }
};

// Drink preferences with ordering
export const DRINK_PREFERENCES = {
  coffee: { id: 'coffee', label: 'Coffee', icon: '☕' },
  tea: { id: 'tea', label: 'Tea', icon: '🍵' },
  alcohol: { id: 'alcohol', label: 'Alcohol', icon: '🍷' },
  non_alcohol: { id: 'non_alcohol', label: 'Non-Alcohol', icon: '🥤' },
  boba: { id: 'boba', label: 'Boba', icon: '🧋' },
  other: { id: 'other', label: 'Other', icon: '🥛' }
};

// Recommendation algorithm with generation limits
class RecommendationAlgorithm {
  private generationCounts: Map<string, number> = new Map();
  private excludedRecommendations: Set<string> = new Set();
  
  canGenerateMore(sessionKey: string): boolean {
    const count = this.generationCounts.get(sessionKey) || 0;
    return count < 2; // Maximum 2 additional generations
  }
  
  incrementGeneration(sessionKey: string): void {
    const current = this.generationCounts.get(sessionKey) || 0;
    this.generationCounts.set(sessionKey, current + 1);
  }
  
  getGenerationsRemaining(sessionKey: string): number {
    const current = this.generationCounts.get(sessionKey) || 0;
    return Math.max(0, 2 - current);
  }
  
  addExcluded(recommendation: string): void {
    this.excludedRecommendations.add(recommendation);
  }
  
  resetSession(sessionKey: string): void {
    this.generationCounts.delete(sessionKey);
    this.excludedRecommendations.clear();
  }
}

// Processed search parameters from AI interpretation
interface ProcessedSearchParams {
  radius: number;
  radiusUnit: 'km' | 'miles';
  category: string;
  foursquareCategories: string;
  searchQuery?: string;
  filters: {
    avoidChains: boolean;
    outdoorSeating: boolean;
    trendyArea: boolean;
    recentOpening: boolean;
    quietAtmosphere: boolean;
    familyFriendly: boolean;
    romanticVibe: boolean;
    liveMusic: boolean;
    petFriendly: boolean;
  };
  priceRange?: { min: number; max: number };
  sortBy: 'RELEVANCE' | 'RATING' | 'DISTANCE' | 'POPULARITY';
  uniquenessLevel: 'hidden_gems' | 'local_favorites' | 'popular' | 'any';
}

// Known chain names to filter out when uniqueness is preferred
const CHAIN_NAMES = [
  'starbucks', 'mcdonalds', 'burger king', 'wendys', 'subway', 'dunkin',
  'taco bell', 'chipotle', 'panera', 'panda express', 'chick-fil-a',
  'pizza hut', 'dominos', 'papa johns', 'kfc', 'popeyes', 'five guys',
  'shake shack', 'in-n-out', 'whataburger', 'sonic', 'arbys', 'dennys',
  'ihop', 'applebees', 'chilis', 'olive garden', 'red lobster', 'outback',
  'texas roadhouse', 'buffalo wild wings', 'hooters', 'wingstop',
  'costa coffee', 'pret a manger', 'tim hortons', 'krispy kreme'
];

export class GrokAIService {
  private algorithm = new RecommendationAlgorithm();
  private useOpenAI: boolean;
  
  constructor() {
    this.useOpenAI = !!process.env.OPENAI_API_KEY;
    
    if (!this.useOpenAI) {
      console.warn('OpenAI API key not found. Fallback recommendations will be used.');
    }
  }

  // AI-powered parameter processing
  private async processSearchParameters(
    category: string,
    radius: number,
    preferences: any,
    personalityType?: string
  ): Promise<ProcessedSearchParams> {
    const baseParams: ProcessedSearchParams = {
      radius: radius,
      radiusUnit: 'miles',
      category: category,
      foursquareCategories: FOURSQUARE_CATEGORIES[category] || FOURSQUARE_CATEGORIES.recommended,
      filters: {
        avoidChains: false,
        outdoorSeating: false,
        trendyArea: false,
        recentOpening: false,
        quietAtmosphere: false,
        familyFriendly: false,
        romanticVibe: false,
        liveMusic: false,
        petFriendly: false,
      },
      sortBy: 'RELEVANCE',
      uniquenessLevel: 'any',
    };

    // Extract preferences to determine filters
    if (preferences) {
      // Atmosphere preferences
      const atmosphere = preferences['dining-atmosphere']?.value || preferences['atmosphere']?.value;
      if (atmosphere) {
        const atmosphereList = Array.isArray(atmosphere) ? atmosphere : [atmosphere];
        baseParams.filters.quietAtmosphere = atmosphereList.some((a: string) => 
          a.toLowerCase().includes('quiet') || a.toLowerCase().includes('intimate'));
        baseParams.filters.romanticVibe = atmosphereList.some((a: string) => 
          a.toLowerCase().includes('romantic') || a.toLowerCase().includes('cozy'));
        baseParams.filters.trendyArea = atmosphereList.some((a: string) => 
          a.toLowerCase().includes('trendy') || a.toLowerCase().includes('hip') || a.toLowerCase().includes('modern'));
        baseParams.filters.liveMusic = atmosphereList.some((a: string) => 
          a.toLowerCase().includes('live music') || a.toLowerCase().includes('entertainment'));
      }

      // Outdoor preference
      const outdoorPref = preferences['outdoor-seating']?.value || preferences['seating']?.value;
      if (outdoorPref && (outdoorPref === 'outdoor' || outdoorPref === 'patio' || outdoorPref === true)) {
        baseParams.filters.outdoorSeating = true;
      }

      // Budget/price preferences
      const budget = preferences['dining-budget']?.value || preferences['budget']?.value;
      if (budget) {
        if (budget.includes('$0-20') || budget.includes('budget') || budget.includes('cheap')) {
          baseParams.priceRange = { min: 1, max: 2 };
        } else if (budget.includes('$20-50') || budget.includes('moderate')) {
          baseParams.priceRange = { min: 2, max: 3 };
        } else if (budget.includes('$50+') || budget.includes('upscale') || budget.includes('fine')) {
          baseParams.priceRange = { min: 3, max: 4 };
        }
      }

      // Uniqueness/novelty preferences
      const novelty = preferences['novelty']?.value || preferences['uniqueness']?.value;
      if (novelty) {
        if (novelty.includes('hidden') || novelty.includes('unique') || novelty.includes('discover')) {
          baseParams.uniquenessLevel = 'hidden_gems';
          baseParams.filters.avoidChains = true;
        } else if (novelty.includes('local') || novelty.includes('favorite')) {
          baseParams.uniquenessLevel = 'local_favorites';
          baseParams.filters.avoidChains = true;
        } else if (novelty.includes('popular') || novelty.includes('trending')) {
          baseParams.uniquenessLevel = 'popular';
          baseParams.sortBy = 'POPULARITY';
        }
      }

      // Family preferences
      const crowd = preferences['crowd']?.value || preferences['vibe']?.value;
      if (crowd) {
        baseParams.filters.familyFriendly = crowd.includes('family') || crowd.includes('kid');
      }
    }

    // Personality-based adjustments
    if (personalityType) {
      const pt = personalityType.toLowerCase();
      if (pt.includes('adventure') || pt.includes('explorer')) {
        baseParams.uniquenessLevel = 'hidden_gems';
        baseParams.filters.avoidChains = true;
      } else if (pt.includes('nurturing') || pt.includes('caregiver')) {
        baseParams.filters.familyFriendly = true;
        baseParams.filters.quietAtmosphere = true;
      } else if (pt.includes('romantic') || pt.includes('intimate') || pt.includes('selective')) {
        baseParams.filters.romanticVibe = true;
        baseParams.filters.quietAtmosphere = true;
      }
    }

    // Use AI for advanced parameter interpretation if available
    if (this.useOpenAI && preferences) {
      try {
        const aiParams = await this.aiInterpretParameters(category, preferences, personalityType);
        return { ...baseParams, ...aiParams };
      } catch (error) {
        console.log('AI parameter interpretation fallback to basic processing');
      }
    }

    return baseParams;
  }

  // AI interprets user preferences into specific search parameters
  private async aiInterpretParameters(
    category: string,
    preferences: any,
    personalityType?: string
  ): Promise<Partial<ProcessedSearchParams>> {
    const prompt = `Analyze these user preferences and determine optimal search parameters for finding ${category} venues:

User Preferences: ${JSON.stringify(preferences)}
Personality Type: ${personalityType || 'Not specified'}

Interpret and return JSON with:
{
  "searchQuery": "optional specific search term to add (e.g., 'rooftop bar', 'farm to table')",
  "filters": {
    "avoidChains": true/false - should we exclude mainstream chain restaurants?,
    "outdoorSeating": true/false - does user prefer outdoor/patio seating?,
    "trendyArea": true/false - looking for hip/trendy neighborhoods?,
    "quietAtmosphere": true/false - prefers quiet, intimate settings?,
    "romanticVibe": true/false - looking for romantic date spots?,
    "liveMusic": true/false - wants live entertainment?
  },
  "sortBy": "RELEVANCE" or "RATING" or "DISTANCE" or "POPULARITY",
  "uniquenessLevel": "hidden_gems" (unique, undiscovered) or "local_favorites" or "popular" or "any"
}`;

    const systemPrompt = "You are a venue search parameter optimizer. Analyze user preferences and return optimal search filters. Be concise and return only valid JSON.";
    
    let content = '{}';
    
    // Try Gemini first
    if (geminiModel) {
      try {
        const fullPrompt = `${systemPrompt}\n\n${prompt}`;
        const result = await geminiModel.generateContent(fullPrompt);
        const response = await result.response;
        content = response.text() || '{}';
      } catch (geminiError: any) {
        console.log('Gemini parameter error, trying OpenAI');
        content = '';
      }
    }
    
    // Fallback to OpenAI
    if (!content && openai) {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });
      content = response.choices[0].message.content || '{}';
    }
    
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(content);
  }

  // Filter places based on processed parameters
  private filterPlacesByParams(
    places: FoursquarePlace[],
    params: ProcessedSearchParams
  ): FoursquarePlace[] {
    let filtered = [...places];

    // Filter out chains if requested
    if (params.filters.avoidChains || params.uniquenessLevel === 'hidden_gems') {
      filtered = filtered.filter(place => {
        const nameLower = place.name.toLowerCase();
        return !CHAIN_NAMES.some(chain => nameLower.includes(chain));
      });
    }

    // Price range filter
    if (params.priceRange && params.priceRange.min && params.priceRange.max) {
      filtered = filtered.filter(place => {
        if (!place.price) return true;
        return place.price >= params.priceRange!.min && place.price <= params.priceRange!.max;
      });
    }

    // If we filtered too aggressively, return at least some results
    if (filtered.length < 2 && places.length > 0) {
      return places.slice(0, 8);
    }

    return filtered;
  }
  
  // Generate location-based activity recommendations using Foursquare + AI
  async generateActivityRecommendations(
    userId: number,
    location: Location,
    radius: number,
    category: string,
    preferences: any,
    personalityType?: string
  ): Promise<{
    recommendations: ActivityRecommendation[];
    canGenerateMore: boolean;
    generationsRemaining: number;
  }> {
    const sessionKey = `${userId}_${category}`;
    
    try {
      // Step 1: AI processes user preferences into search parameters
      const searchParams = await this.processSearchParameters(category, radius, preferences, personalityType);
      
      console.log('Processed Search Parameters:', JSON.stringify(searchParams, null, 2));

      // Step 2: Search Foursquare with processed parameters
      const places = await foursquareService.searchPlaces({
        latitude: location.latitude,
        longitude: location.longitude,
        radius: searchParams.radius,
        categories: searchParams.foursquareCategories,
        query: searchParams.searchQuery,
        limit: 12,
        sort: searchParams.sortBy,
        min_price: searchParams.priceRange?.min,
        max_price: searchParams.priceRange?.max,
      });

      if (places.length === 0) {
        console.log('No Foursquare results, using AI-only recommendations');
        return this.generateAIOnlyRecommendations(userId, location, radius, category, preferences, personalityType);
      }

      // Step 3: Filter places based on AI-interpreted parameters
      const filteredPlaces = this.filterPlacesByParams(places, searchParams);
      
      console.log(`Foursquare returned ${places.length} places, filtered to ${filteredPlaces.length}`);

      // Step 4: Format filtered places for AI enhancement
      const formattedPlaces = filteredPlaces.map(place => foursquareService.formatPlaceForRecommendation(place));

      // Step 5: Enhance with AI for personality matching and descriptions
      const recommendations = await this.enhancePlacesWithAI(
        formattedPlaces,
        category,
        preferences,
        personalityType,
        searchParams
      );
      
      // Update algorithm state
      this.algorithm.incrementGeneration(sessionKey);
      
      return {
        recommendations: recommendations.slice(0, 4),
        canGenerateMore: this.algorithm.canGenerateMore(sessionKey),
        generationsRemaining: this.algorithm.getGenerationsRemaining(sessionKey)
      };
      
    } catch (error) {
      console.error('Activity recommendations error:', error);
      return this.getFallbackRecommendations(category, location);
    }
  }

  // Fallback to AI-only when Foursquare returns no results
  private async generateAIOnlyRecommendations(
    userId: number,
    location: Location,
    radius: number,
    category: string,
    preferences: any,
    personalityType?: string
  ): Promise<{
    recommendations: ActivityRecommendation[];
    canGenerateMore: boolean;
    generationsRemaining: number;
  }> {
    const sessionKey = `${userId}_${category}`;
    
    if (!this.useOpenAI) {
      return this.getFallbackRecommendations(category, location);
    }

    const prompt = this.buildActivityPrompt(category, location, radius, preferences, personalityType);
    
    console.log('Generating AI-only recommendations for:', { category, personalityType });
    
    const response = await this.callGeminiAPI(prompt);
    
    console.log('AI response length:', response.length);
    
    const recommendations = this.parseActivityResponse(response, category, location);
    
    console.log('Parsed recommendations count:', recommendations.length);
    
    this.algorithm.incrementGeneration(sessionKey);
    
    // Ensure we return at least 4 recommendations, sorted and sliced
    const sorted = this.sortByLocalAndRadius(recommendations, location, radius);
    
    console.log('Returning recommendations count:', Math.min(sorted.length, 4));
    
    return {
      recommendations: sorted.slice(0, 4),
      canGenerateMore: this.algorithm.canGenerateMore(sessionKey),
      generationsRemaining: this.algorithm.getGenerationsRemaining(sessionKey)
    };
  }

  // Enhance Foursquare places with AI-generated descriptions and personality matching
  private async enhancePlacesWithAI(
    places: Array<{
      id: string;
      name: string;
      address: string;
      distance: number;
      rating: number;
      price: string;
      categories: string[];
      phone?: string;
      website?: string;
      isOpen?: boolean;
    }>,
    category: string,
    preferences: any,
    personalityType?: string,
    searchParams?: ProcessedSearchParams
  ): Promise<ActivityRecommendation[]> {
    if (!this.useOpenAI || places.length === 0) {
      return places.map(place => ({
        id: place.id,
        name: place.name,
        description: `A great ${category} spot with excellent reviews.`,
        category,
        rating: place.rating,
        distance: place.distance,
        price: place.price,
        address: place.address,
        phone: place.phone,
        website: place.website,
        specialties: place.categories,
        atmosphere: 'Welcoming and enjoyable',
        estimatedCost: place.price,
        recommendedTime: 'Evening',
        personalityMatch: 'Perfect for a memorable experience'
      }));
    }

    const placesJson = JSON.stringify(places.map(p => ({
      name: p.name,
      categories: p.categories,
      rating: p.rating,
      price: p.price,
      distance: p.distance
    })));

    const preferenceContext = this.extractCategoryPreferences(category, preferences);
    
    // Build filter context for AI
    const filterContext = searchParams ? `
Search Filters Applied:
- Uniqueness: ${searchParams.uniquenessLevel} (${searchParams.filters.avoidChains ? 'avoiding mainstream chains' : 'all venues'})
- Atmosphere: ${searchParams.filters.romanticVibe ? 'romantic vibe preferred' : ''}${searchParams.filters.quietAtmosphere ? ', quiet setting' : ''}${searchParams.filters.trendyArea ? ', trendy area' : ''}
- Features: ${searchParams.filters.outdoorSeating ? 'outdoor seating important' : ''}${searchParams.filters.liveMusic ? ', live music' : ''}
- Sorting by: ${searchParams.sortBy}` : '';

    const prompt = `Given these real venues: ${placesJson}

User preferences: ${preferenceContext}
Personality type: ${personalityType || 'Not specified'}
${filterContext}

For each venue, provide:
1. A compelling 1-2 sentence description highlighting why it's great for a date and matches the user's preferences
2. The atmosphere/vibe (consider user's atmosphere preferences)
3. Best time to visit
4. Why it matches this personality type and their stated preferences

Return JSON: {"enhanced": [{"name": "exact venue name", "description": "...", "atmosphere": "...", "recommendedTime": "...", "personalityMatch": "..."}]}`;

    try {
      const systemPrompt = "You are a dating expert who provides personalized venue recommendations. Enhance real venue data with compelling descriptions. Return only valid JSON.";
      
      let content = '{"enhanced": []}';
      
      // Try Gemini first
      if (geminiModel) {
        try {
          const fullPrompt = `${systemPrompt}\n\n${prompt}`;
          const result = await geminiModel.generateContent(fullPrompt);
          const geminiResponse = await result.response;
          content = geminiResponse.text() || '{"enhanced": []}';
        } catch (geminiError: any) {
          console.log('Gemini enhance error, trying OpenAI');
          content = '';
        }
      }
      
      // Fallback to OpenAI
      if (!content && openai) {
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt }
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
        });
        content = response.choices[0].message.content || '{"enhanced": []}';
      }
      
      content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(content);
      const enhanced = parsed.enhanced || [];

      return places.map((place, index) => {
        const aiData = enhanced.find((e: any) => e.name === place.name) || enhanced[index] || {};
        return {
          id: place.id,
          name: place.name,
          description: aiData.description || `A wonderful ${category} destination.`,
          category,
          rating: place.rating,
          distance: place.distance,
          price: place.price,
          address: place.address,
          phone: place.phone,
          website: place.website,
          specialties: place.categories,
          atmosphere: aiData.atmosphere || 'Inviting atmosphere',
          estimatedCost: place.price,
          recommendedTime: aiData.recommendedTime || 'Evening',
          personalityMatch: aiData.personalityMatch || 'Great for any personality type'
        };
      });
    } catch (error) {
      console.error('AI enhancement error:', error);
      return places.map(place => ({
        id: place.id,
        name: place.name,
        description: `A highly-rated ${category} spot.`,
        category,
        rating: place.rating,
        distance: place.distance,
        price: place.price,
        address: place.address,
        phone: place.phone,
        website: place.website,
        specialties: place.categories,
        atmosphere: 'Great ambiance',
        estimatedCost: place.price,
        recommendedTime: 'Evening',
        personalityMatch: 'Perfect for a date'
      }));
    }
  }
  
  // Generate drink-specific recommendations using Foursquare + AI
  async generateDrinkRecommendations(
    userId: number,
    location: Location,
    radius: number,
    drinkPreferences: string[],
    personalityType?: string
  ): Promise<{
    recommendations: { [key: string]: ActivityRecommendation[] };
    canGenerateMore: boolean;
    generationsRemaining: number;
  }> {
    const sessionKey = `${userId}_drinks`;
    const results: { [key: string]: ActivityRecommendation[] } = {};
    
    try {
      // Generate recommendations for each drink preference using Foursquare
      for (const preference of drinkPreferences) {
        const foursquareCategory = FOURSQUARE_CATEGORIES[preference] || '13032';
        
        const places = await foursquareService.searchPlaces({
          latitude: location.latitude,
          longitude: location.longitude,
          radius: radius,
          categories: foursquareCategory,
          limit: 6,
          sort: 'RELEVANCE',
        });

        if (places.length > 0) {
          const formattedPlaces = places.map(place => foursquareService.formatPlaceForRecommendation(place));
          const enhanced = await this.enhancePlacesWithAI(formattedPlaces, preference, {}, personalityType);
          results[preference] = enhanced.slice(0, 4);
        } else {
          // Fallback to AI-only if no Foursquare results
          if (this.useOpenAI) {
            const prompt = this.buildDrinkPrompt(preference, location, radius, personalityType);
            const response = await this.callGeminiAPI(prompt);
            const recommendations = this.parseActivityResponse(response, 'drinks', location);
            results[preference] = recommendations.slice(0, 4);
          }
        }
      }
      
      // Update algorithm state
      this.algorithm.incrementGeneration(sessionKey);
      
      return {
        recommendations: results,
        canGenerateMore: this.algorithm.canGenerateMore(sessionKey),
        generationsRemaining: this.algorithm.getGenerationsRemaining(sessionKey)
      };
      
    } catch (error) {
      console.error('Drink recommendations error:', error);
      return this.getFallbackDrinkRecommendations(drinkPreferences, location);
    }
  }
  
  // Extract relevant preferences for a category
  private extractCategoryPreferences(category: string, preferences: any): string {
    if (!preferences) return '';
    
    const prefDetails: string[] = [];
    
    // Handle preferences stored as object with questionId keys
    const prefs = preferences || {};
    
    switch (category) {
      case 'dining':
        if (prefs['dining-cuisine']?.value) {
          const cuisines = Array.isArray(prefs['dining-cuisine'].value) 
            ? prefs['dining-cuisine'].value.join(', ')
            : prefs['dining-cuisine'].value;
          prefDetails.push(`Preferred cuisines: ${cuisines}`);
        }
        if (prefs['dining-atmosphere']?.value) {
          const atmospheres = Array.isArray(prefs['dining-atmosphere'].value)
            ? prefs['dining-atmosphere'].value.join(', ')
            : prefs['dining-atmosphere'].value;
          prefDetails.push(`Preferred atmospheres: ${atmospheres}`);
        }
        if (prefs['dining-budget']?.value) {
          prefDetails.push(`Budget: ${prefs['dining-budget'].value} per person`);
        }
        break;
        
      case 'outdoor':
        if (prefs['outdoor-type']?.value) {
          const activities = Array.isArray(prefs['outdoor-type'].value)
            ? prefs['outdoor-type'].value.join(', ')
            : prefs['outdoor-type'].value;
          prefDetails.push(`Preferred outdoor activities: ${activities}`);
        }
        if (prefs['outdoor-activity-level']?.value) {
          const level = prefs['outdoor-activity-level'].value;
          const levelLabels = ['Very relaxed', 'Somewhat relaxed', 'Moderate', 'Fairly active', 'Very active'];
          prefDetails.push(`Activity level: ${levelLabels[level - 1] || 'Moderate'}`);
        }
        if (prefs['outdoor-weather']?.value !== undefined) {
          prefDetails.push(prefs['outdoor-weather'].value ? 'Enjoys outdoor activities in any weather' : 'Prefers good weather for outdoor activities');
        }
        break;
        
      case 'cultural':
        if (prefs['cultural-type']?.value) {
          const types = Array.isArray(prefs['cultural-type'].value)
            ? prefs['cultural-type'].value.join(', ')
            : prefs['cultural-type'].value;
          prefDetails.push(`Cultural interests: ${types}`);
        }
        if (prefs['cultural-learning']?.value) {
          const level = prefs['cultural-learning'].value;
          const levelLabels = ['Not interested', 'Slightly interested', 'Moderately interested', 'Very interested', 'Extremely interested'];
          prefDetails.push(`Learning interest: ${levelLabels[level - 1] || 'Moderate'}`);
        }
        if (prefs['entertainment-type']?.value) {
          const entertainment = Array.isArray(prefs['entertainment-type'].value)
            ? prefs['entertainment-type'].value.join(', ')
            : prefs['entertainment-type'].value;
          prefDetails.push(`Entertainment preferences: ${entertainment}`);
        }
        break;
        
      case 'active':
        if (prefs['active-type']?.value) {
          const activities = Array.isArray(prefs['active-type'].value)
            ? prefs['active-type'].value.join(', ')
            : prefs['active-type'].value;
          prefDetails.push(`Preferred active activities: ${activities}`);
        }
        if (prefs['active-intensity']?.value) {
          const level = prefs['active-intensity'].value;
          const levelLabels = ['Very light', 'Light', 'Moderate', 'Intense', 'Very intense'];
          prefDetails.push(`Intensity preference: ${levelLabels[level - 1] || 'Moderate'}`);
        }
        break;
        
      case 'recommended':
      case 'near_me':
        // For general recommendations, include a mix of preferences
        if (prefs['general-time']?.value) {
          prefDetails.push(`Preferred time: ${prefs['general-time'].value}`);
        }
        if (prefs['general-duration']?.value) {
          prefDetails.push(`Date duration: ${prefs['general-duration'].value}`);
        }
        if (prefs['general-novelty']?.value) {
          const level = prefs['general-novelty'].value;
          const levelLabels = ['Not important', 'Slightly important', 'Moderately important', 'Very important', 'Extremely important'];
          prefDetails.push(`New experiences importance: ${levelLabels[level - 1] || 'Moderate'}`);
        }
        if (prefs['dining-budget']?.value) {
          prefDetails.push(`Typical budget: ${prefs['dining-budget'].value} per person`);
        }
        if (prefs['entertainment-crowd']?.value) {
          const crowd = Array.isArray(prefs['entertainment-crowd'].value)
            ? prefs['entertainment-crowd'].value.join(', ')
            : prefs['entertainment-crowd'].value;
          prefDetails.push(`Crowd preference: ${crowd}`);
        }
        break;
    }
    
    return prefDetails.length > 0 ? `\n\nUser Preferences:\n${prefDetails.join('\n')}` : '';
  }
  
  // Build activity-specific prompts
  private buildActivityPrompt(
    category: string,
    location: Location,
    radius: number,
    preferences: any,
    personalityType?: string
  ): string {
    const basePrompt = `Generate 4 real, specific ${category} recommendations for a couple's date within ${radius} miles of coordinates ${location.latitude}, ${location.longitude}.`;
    
    const categoryPrompts = {
      recommended: `Focus on highly-rated, personality-matched activities based on ${personalityType || 'their'} personality type. Mix different types of activities for variety.`,
      near_me: `Prioritize proximity and quality. Include the closest high-quality options that match their preferences.`,
      dining: `Include restaurants, cafes, and unique food experiences that match their cuisine and atmosphere preferences.`,
      outdoor: `Focus on parks, hiking trails, and outdoor activities suitable for couples that match their activity level.`,
      cultural: `Include museums, galleries, theaters, and enriching cultural experiences that align with their interests.`,
      active: `Focus on fitness activities, sports, and active pursuits suitable for couples at their preferred intensity level.`,
      drinks: `Include bars, cafes, and beverage-focused venues with great atmospheres.`
    };
    
    // Extract user preferences for this category
    const preferencesContext = this.extractCategoryPreferences(category, preferences);
    
    return `${basePrompt} ${categoryPrompts[category as keyof typeof categoryPrompts] || categoryPrompts.recommended}
    ${preferencesContext}
    
    IMPORTANT: Use the user preferences above to personalize recommendations. Match their budget, activity levels, and specific interests.
    
    Return a JSON object with a "recommendations" array containing EXACTLY 4 recommendations. Each recommendation must have this structure:
    {
      "recommendations": [
        {
          "id": "1",
          "name": "Establishment Name",
          "description": "Brief engaging description explaining why this matches their preferences",
          "category": "${category}",
          "rating": 4.5,
          "distance": 2.3,
          "price": "$20-40 per person",
          "address": "Full street address",
          "phone": "phone number",
          "website": "website if available",
          "specialties": ["specialty1", "specialty2"],
          "atmosphere": "atmosphere description matching their preferences",
          "estimatedCost": "cost estimate within their budget",
          "recommendedTime": "best time to visit based on their preferred time",
          "personalityMatch": "why this matches ${personalityType || 'their'} personality and stated preferences"
        }
      ]
    }
    
    You MUST return exactly 4 different real establishments within the specified radius. All must be real places with accurate addresses.`;
  }
  
  // Build drink-specific prompts
  private buildDrinkPrompt(
    drinkType: string,
    location: Location,
    radius: number,
    personalityType?: string
  ): string {
    const drinkPrompts = {
      coffee: 'coffee shops, specialty coffee roasters, cozy cafes with artisan coffee',
      tea: 'tea houses, bubble tea shops, specialty tea cafes with traditional and modern tea experiences',
      alcohol: 'bars, restaurants with excellent drink menus, cocktail lounges, mix of dining and drinking establishments',
      non_alcohol: 'juice bars, smoothie shops, cafes with creative non-alcoholic beverages',
      boba: 'bubble tea shops, boba cafes, Asian tea houses with authentic boba experiences',
      other: 'unique beverage spots, specialty drink establishments, innovative beverage experiences'
    };
    
    return `Generate 4 real, specific ${drinkType} venue recommendations for a couple's date within ${radius} miles of coordinates ${location.latitude}, ${location.longitude}.
    
    Focus on: ${drinkPrompts[drinkType as keyof typeof drinkPrompts]}
    
    Return a JSON object with a "recommendations" array containing EXACTLY 4 venues. Each must include: id, name, description, category, rating, distance, price, address, phone, website, specialties, atmosphere, estimatedCost, recommendedTime, personalityMatch.
    
    Format: {"recommendations": [...4 venues...]}. All venues must be real places.`;
  }
  
  // Call AI API for activity recommendations (tries Gemini first, then OpenAI)
  private async callGeminiAPI(prompt: string): Promise<string> {
    const systemPrompt = "You are a location-based activity recommendation expert. You provide real, specific restaurant, venue, and activity recommendations based on actual places. Always respond with valid JSON containing real establishments with accurate addresses and details.";
    
    let content = '{"recommendations": []}';
    
    // Try Gemini first
    if (geminiModel) {
      try {
        const fullPrompt = `${systemPrompt}\n\n${prompt}`;
        const result = await geminiModel.generateContent(fullPrompt);
        const response = await result.response;
        content = response.text() || '{"recommendations": []}';
        console.log('Using Gemini AI provider');
      } catch (geminiError: any) {
        console.log('Gemini error, falling back to OpenAI:', geminiError.message?.substring(0, 100));
        content = '';
      }
    }
    
    // Fallback to OpenAI if Gemini fails or unavailable
    if (!content && openai) {
      try {
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt }
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
        });
        content = response.choices[0].message.content || '{"recommendations": []}';
        console.log('Using OpenAI provider');
      } catch (openaiError: any) {
        console.error('OpenAI error:', openaiError.message);
        return '[]';
      }
    }
    
    if (!content) {
      console.error('No AI provider available');
      return '[]';
    }
    
    // Clean up markdown code blocks if present
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    console.log('Raw AI response:', content.substring(0, 500));
    
    // Parse and extract recommendations array
    try {
      const parsed = JSON.parse(content);
      
      // Handle various JSON structures Gemini might return
      let recommendations: any[] = [];
      
      if (Array.isArray(parsed)) {
        recommendations = parsed;
      } else if (parsed.recommendations && Array.isArray(parsed.recommendations)) {
        recommendations = parsed.recommendations;
      } else if (parsed.venues && Array.isArray(parsed.venues)) {
        recommendations = parsed.venues;
      } else if (parsed.places && Array.isArray(parsed.places)) {
        recommendations = parsed.places;
      } else if (parsed.results && Array.isArray(parsed.results)) {
        recommendations = parsed.results;
      } else {
        // Try to find any array property
        for (const key of Object.keys(parsed)) {
          if (Array.isArray(parsed[key])) {
            recommendations = parsed[key];
            break;
          }
        }
      }
      
      console.log('Extracted recommendations count:', recommendations.length);
      return JSON.stringify(recommendations);
    } catch (error) {
      console.error('Failed to parse Gemini response:', error);
      return '[]';
    }
  }
  
  // Parse AI response into recommendations
  private parseActivityResponse(
    response: string,
    category: string,
    location: Location
  ): ActivityRecommendation[] {
    try {
      const parsed = JSON.parse(response);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      return this.getFallbackRecommendations(category, location).recommendations;
    }
  }
  
  // Sort recommendations by local priority and radius
  private sortByLocalAndRadius(
    recommendations: ActivityRecommendation[],
    location: Location,
    radius: number
  ): ActivityRecommendation[] {
    // Separate local (within 3 miles) and further recommendations
    const local = recommendations.filter(r => r.distance <= 3);
    const withinRadius = recommendations.filter(r => r.distance > 3 && r.distance <= radius);
    
    // Sort by rating and distance
    local.sort((a, b) => b.rating - a.rating);
    withinRadius.sort((a, b) => b.rating - a.rating || a.distance - b.distance);
    
    // Return all 4 recommendations: prioritize local first, then by radius
    return [...local, ...withinRadius].slice(0, 4);
  }
  
  // Fallback recommendations when AI is unavailable
  private getFallbackRecommendations(category: string, location: Location): {
    recommendations: ActivityRecommendation[];
    canGenerateMore: boolean;
    generationsRemaining: number;
  } {
    const fallbackData: ActivityRecommendation[] = [
      {
        id: `fallback_${category}_1`,
        name: `Local ${category} Spot`,
        description: `Great ${category} location for couples`,
        category,
        rating: 4.2,
        distance: 1.5,
        price: '$15-30 per person',
        address: 'Local area near you',
        specialties: ['Great atmosphere', 'Couple-friendly'],
        atmosphere: 'Romantic and welcoming',
        estimatedCost: '$25 per person',
        recommendedTime: 'Evening',
        personalityMatch: 'Perfect for any personality type'
      },
      {
        id: `fallback_${category}_2`,
        name: `${category} Experience`,
        description: `Popular ${category} destination`,
        category,
        rating: 4.0,
        distance: 3.2,
        price: '$20-40 per person',
        address: 'Nearby location',
        specialties: ['Quality service', 'Great reviews'],
        atmosphere: 'Cozy and intimate',
        estimatedCost: '$35 per person',
        recommendedTime: 'Afternoon',
        personalityMatch: 'Appeals to thoughtful couples'
      },
      {
        id: `fallback_${category}_3`,
        name: `Premium ${category} Venue`,
        description: `High-quality ${category} experience`,
        category,
        rating: 4.4,
        distance: 5.0,
        price: '$30-50 per person',
        address: 'Quality location nearby',
        specialties: ['Premium experience', 'Special occasions'],
        atmosphere: 'Elegant and memorable',
        estimatedCost: '$45 per person',
        recommendedTime: 'Weekend evening',
        personalityMatch: 'Perfect for celebrating together'
      }
    ];
    
    return {
      recommendations: fallbackData,
      canGenerateMore: false,
      generationsRemaining: 0
    };
  }
  
  // Fallback drink recommendations
  private getFallbackDrinkRecommendations(
    drinkPreferences: string[],
    location: Location
  ): {
    recommendations: { [key: string]: ActivityRecommendation[] };
    canGenerateMore: boolean;
    generationsRemaining: number;
  } {
    const results: { [key: string]: ActivityRecommendation[] } = {};
    
    drinkPreferences.forEach(preference => {
      results[preference] = [
        {
          id: `fallback_${preference}_1`,
          name: `Local ${preference} Spot`,
          description: `Great ${preference} location`,
          category: 'drinks',
          rating: 4.1,
          distance: 2.0,
          price: '$8-15 per drink',
          address: 'Local area',
          specialties: [preference, 'cozy atmosphere'],
          atmosphere: 'Relaxed and friendly',
          estimatedCost: '$12 per person',
          recommendedTime: 'Afternoon',
          personalityMatch: 'Perfect for any couple'
        }
      ];
    });
    
    return {
      recommendations: results,
      canGenerateMore: false,
      generationsRemaining: 0
    };
  }
  
  // Reset generation algorithm for new session
  resetAlgorithm(userId: number, category: string): void {
    this.algorithm.resetSession(`${userId}_${category}`);
  }
}

// Export singleton instance
export const grokAIService = new GrokAIService();