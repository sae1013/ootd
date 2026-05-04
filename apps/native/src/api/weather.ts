import { WeatherInfo } from '@/types/weather';

/**
 * MVP에서는 외부 날씨 API (OpenWeatherMap 등)를 직접 호출.
 * 키가 노출되는 게 싫으면 백엔드에 /weather 엔드포인트 추가 후 프록시.
 */
export async function fetchWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherInfo> {
  // TODO: OpenWeatherMap, Kakao 날씨 API 등 연동
  // 현재는 mock
  return {
    temperature: 7,
    condition: '맑음',
  };
}
