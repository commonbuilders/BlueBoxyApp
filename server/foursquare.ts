import axios from 'axios';

const FOURSQUARE_API_KEY = process.env.FOURSQUARE_API_KEY;
const FOURSQUARE_BASE_URL = 'https://places-api.foursquare.com';

export interface FoursquarePlace {
  fsq_place_id: string;
  fsq_id?: string; // Legacy compatibility
  name: string;
  location: {
    address?: string;
    formatted_address?: string;
    locality?: string;
    region?: string;
    postcode?: string;
    country?: string;
  };
  categories: Array<{
    id: number;
    name: string;
    short_name: string;
    plural_name: string;
    icon: {
      prefix: string;
      suffix: string;
    };
  }>;
  distance?: number;
  geocodes?: {
    main: {
      latitude: number;
      longitude: number;
    };
  };
  rating?: number;
  price?: number;
  hours?: {
    display?: string;
    is_local_holiday?: boolean;
    open_now?: boolean;
  };
  photos?: Array<{
    id: string;
    prefix: string;
    suffix: string;
    width: number;
    height: number;
  }>;
  tel?: string;
  website?: string;
  description?: string;
  tastes?: string[];
  features?: {
    payment?: { credit_cards?: boolean };
    food_and_drink?: { delivery?: boolean; takeout?: boolean };
    amenities?: { outdoor_seating?: boolean; wifi?: string };
  };
}

export interface FoursquareSearchParams {
  latitude: number;
  longitude: number;
  radius: number;
  categories?: string;
  query?: string;
  limit?: number;
  sort?: 'RELEVANCE' | 'RATING' | 'DISTANCE' | 'POPULARITY';
  min_price?: number;
  max_price?: number;
  open_now?: boolean;
}

const CATEGORY_MAPPINGS: Record<string, string> = {
  dining: '13065',
  restaurants: '13065',
  outdoor: '16000',
  parks: '16032',
  cultural: '10000',
  museums: '10027',
  active: '18000',
  fitness: '18021',
  coffee: '13032',
  tea: '13032',
  bars: '13003',
  nightlife: '10032',
  entertainment: '10000',
  shopping: '17000',
  spa: '11000',
  romantic: '13065,13003',
  drinks: '13003,13032',
};

class FoursquareService {
  private apiKey: string | undefined;

  constructor() {
    this.apiKey = FOURSQUARE_API_KEY;
    if (!this.apiKey) {
      console.warn('Foursquare API key not found. Location search will be limited.');
    }
  }

  async searchPlaces(params: FoursquareSearchParams): Promise<FoursquarePlace[]> {
    if (!this.apiKey) {
      console.error('Foursquare API key not available');
      return [];
    }

    try {
      const radiusMeters = Math.min(params.radius * 1609.34, 100000);
      
      const queryParams: Record<string, string> = {
        ll: `${params.latitude},${params.longitude}`,
        radius: Math.round(radiusMeters).toString(),
        limit: (params.limit || 10).toString(),
        sort: params.sort || 'RELEVANCE',
        fields: 'fsq_place_id,name,location,categories,distance,rating,price,hours,tel,website,description,tastes',
      };

      if (params.categories) {
        queryParams.fsq_category_ids = params.categories;
      }

      if (params.query) {
        queryParams.query = params.query;
      }

      if (params.open_now) {
        queryParams.open_now = 'true';
      }

      if (params.min_price !== undefined) {
        queryParams.min_price = params.min_price.toString();
      }

      if (params.max_price !== undefined) {
        queryParams.max_price = params.max_price.toString();
      }

      console.log('Foursquare API request:', {
        url: `${FOURSQUARE_BASE_URL}/places/search`,
        params: queryParams,
        hasApiKey: !!this.apiKey,
        keyPrefix: this.apiKey?.substring(0, 10)
      });

      const response = await axios.get(`${FOURSQUARE_BASE_URL}/places/search`, {
        headers: {
          'Authorization': this.apiKey,
          'Accept': 'application/json',
          'X-Places-Api-Version': '2025-06-17',
        },
        params: queryParams,
      });

      console.log('Foursquare API response:', {
        status: response.status,
        resultCount: response.data.results?.length || 0
      });

      // Map fsq_place_id to fsq_id for compatibility
      const results = response.data.results || [];
      return results.map((place: any) => ({
        ...place,
        fsq_id: place.fsq_place_id,
      }));
    } catch (error: any) {
      console.error('Foursquare search error:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      });
      return [];
    }
  }

  async getPlaceDetails(fsqId: string): Promise<FoursquarePlace | null> {
    if (!this.apiKey) {
      return null;
    }

    try {
      const response = await axios.get(`${FOURSQUARE_BASE_URL}/places/${fsqId}`, {
        headers: {
          'Authorization': this.apiKey,
          'Accept': 'application/json',
          'X-Places-Api-Version': '2025-06-17',
        },
        params: {
          fields: 'fsq_place_id,name,location,categories,rating,price,hours,photos,tel,website,description,tastes',
        },
      });

      const data = response.data;
      return {
        ...data,
        fsq_id: data.fsq_place_id,
      };
    } catch (error: any) {
      console.error('Foursquare place details error:', error.response?.data || error.message);
      return null;
    }
  }

  async getPlacePhotos(fsqId: string, limit: number = 4): Promise<string[]> {
    if (!this.apiKey) {
      return [];
    }

    try {
      const response = await axios.get(`${FOURSQUARE_BASE_URL}/places/${fsqId}/photos`, {
        headers: {
          'Authorization': this.apiKey,
          'Accept': 'application/json',
          'X-Places-Api-Version': '2025-06-17',
        },
        params: { limit },
      });

      return response.data.map((photo: any) => `${photo.prefix}original${photo.suffix}`);
    } catch (error: any) {
      console.error('Foursquare photos error:', error.response?.data || error.message);
      return [];
    }
  }

  getCategoryId(category: string): string | undefined {
    return CATEGORY_MAPPINGS[category.toLowerCase()];
  }

  async searchByCategory(
    category: string,
    latitude: number,
    longitude: number,
    radiusMiles: number = 25,
    limit: number = 10
  ): Promise<FoursquarePlace[]> {
    const categoryId = this.getCategoryId(category);
    
    return this.searchPlaces({
      latitude,
      longitude,
      radius: radiusMiles,
      categories: categoryId,
      limit,
      sort: 'RELEVANCE',
    });
  }

  formatPlaceForRecommendation(place: FoursquarePlace): {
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
  } {
    const distanceMiles = place.distance ? place.distance / 1609.34 : 0;
    
    const priceSymbols = ['$', '$$', '$$$', '$$$$'];
    const priceDisplay = place.price ? priceSymbols[place.price - 1] || '$' : '$-$$';

    return {
      id: place.fsq_place_id || place.fsq_id || '',
      name: place.name,
      address: place.location.formatted_address || 
               place.location.address || 
               `${place.location.locality || ''}, ${place.location.region || ''}`.trim(),
      distance: Math.round(distanceMiles * 10) / 10,
      rating: place.rating ? place.rating / 2 : 4.0,
      price: priceDisplay,
      categories: place.categories?.map(c => c.name) || [],
      phone: place.tel,
      website: place.website,
      isOpen: place.hours?.open_now,
    };
  }
}

export const foursquareService = new FoursquareService();
