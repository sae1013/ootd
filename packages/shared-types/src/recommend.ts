import { WeatherInfo } from './weather';

export interface RecommendInput {
  weather: Pick<WeatherInfo, 'temperature' | 'condition'>;
  occasion?: string;
  style?: string;
  count?: number;
}
