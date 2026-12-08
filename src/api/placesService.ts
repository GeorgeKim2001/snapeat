import { GOOGLE_PLACES_API_KEY } from '@env';

export interface SearchParams {
  latitude: number;
  longitude: number;
  category: string;
  radius?: number;
}

export interface RestaurantPhoto {
  name: string;
  widthPx?: number;
  heightPx?: number;
}

export interface GoogleRestaurant {
  id: string;
  displayName?: {
    text: string;
  };
  rating?: number;
  userRatingCount?: number;
  priceLevel?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  photos?: RestaurantPhoto[];
  formattedAddress?: string;
  websiteUri?: string;
  googleMapsUri?: string;
}

/**
 * Google Places API를 이용해
 * 현재 위치 주변의 식당을 검색합니다.
 */
export async function searchNearbyRestaurants(
  params: SearchParams
): Promise<GoogleRestaurant[]> {
  const {
    latitude,
    longitude,
    category,
    radius = 1500,
  } = params;

  if (!GOOGLE_PLACES_API_KEY) {
    throw new Error(
      'GOOGLE_PLACES_API_KEY is missing. Check your .env file.'
    );
  }

  const response = await fetch(
    'https://places.googleapis.com/v1/places:searchText',
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_PLACES_API_KEY,

        'X-Goog-FieldMask':
          'places.id,' +
          'places.displayName,' +
          'places.rating,' +
          'places.userRatingCount,' +
          'places.priceLevel,' +
          'places.location,' +
          'places.photos,' +
          'places.formattedAddress,' +
          'places.websiteUri,' +
          'places.googleMapsUri',
      },

      body: JSON.stringify({
        textQuery: `${category} restaurant`,

        maxResultCount: 20,

        locationBias: {
          circle: {
            center: {
              latitude,
              longitude,
            },
            radius,
          },
        },

        languageCode: 'en',
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Google Places API error ${response.status}: ${errorText}`
    );
  }

  const data = await response.json();

  return data.places ?? [];
}

/**
 * Google Places Photo Reference를
 * 실제 Image URI로 변환합니다.
 */
export function getPhotoUrl(
  photoName: string,
  maxWidth = 800
): string {
  if (!photoName || !GOOGLE_PLACES_API_KEY) {
    return '';
  }

  return (
    `https://places.googleapis.com/v1/${photoName}/media` +
    `?maxWidthPx=${maxWidth}` +
    `&key=${GOOGLE_PLACES_API_KEY}`
  );
}

/**
 * Google Place의 첫 번째 사진을 가져옵니다.
 *
 * 사진이 없는 식당이면 null을 반환합니다.
 */
export function getRestaurantPhotoUrl(
  place: GoogleRestaurant,
  maxWidth = 800
): string | null {
  const photoName = place.photos?.[0]?.name;

  if (!photoName) {
    return null;
  }

  const url = getPhotoUrl(photoName, maxWidth);

  return url || null;
}