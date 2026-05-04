import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { fetchWeather } from '@/api/weather';

export function useWeather() {
  return useQuery({
    queryKey: ['weather'],
    queryFn: async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // 권한 거부 시 기본값
        return fetchWeather(37.5665, 126.978);
      }
      const loc = await Location.getCurrentPositionAsync({});
      return fetchWeather(loc.coords.latitude, loc.coords.longitude);
    },
    staleTime: 1000 * 60 * 30,
  });
}
