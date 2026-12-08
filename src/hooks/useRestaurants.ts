import * as Location from 'expo-location';
import { useState } from 'react';
import {
    GoogleRestaurant,
    searchNearbyRestaurants,
} from '../api/placesService';

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export function useRestaurants() {
  const [restaurants, setRestaurants] = useState<GoogleRestaurant[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState<UserLocation | null>(null);

  const fetchRestaurants = async (query: string = 'restaurant') => {
    try {
      setLoading(true);
      setError(null);

      // -----------------------------------------
      // 1. 현재 위치 권한 요청
      // -----------------------------------------
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      // Amsterdam Centrum을 기본 위치로 사용
      let currentLat = 52.3676;
      let currentLng = 4.9041;

      // -----------------------------------------
      // 2. GPS 위치 가져오기
      // -----------------------------------------
      if (status === 'granted') {
        try {
          const userPosition =
            await Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.Balanced,
            });

          currentLat = userPosition.coords.latitude;
          currentLng = userPosition.coords.longitude;
        } catch (locationError) {
          console.log(
            'Could not get current location. Using Amsterdam default.'
          );
        }
      }

      const userCoords: UserLocation = {
        latitude: currentLat,
        longitude: currentLng,
      };

      setLocation(userCoords);

      // -----------------------------------------
      // 3. Google Places API에서 실제 식당 검색
      // -----------------------------------------
      const results = await searchNearbyRestaurants({
        latitude: currentLat,
        longitude: currentLng,
        category: query,
        radius: 1500,
      });

      // -----------------------------------------
      // 4. 기본적인 데이터 정리
      // -----------------------------------------
      const validRestaurants = results.filter(
        (restaurant) =>
          restaurant &&
          restaurant.id &&
          restaurant.displayName?.text
      );

      setRestaurants(validRestaurants);
    } catch (err: unknown) {
      console.error('Restaurant fetch error:', err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load restaurants.');
      }

      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    restaurants,
    loading,
    error,
    location,
    fetchRestaurants,
  };
}