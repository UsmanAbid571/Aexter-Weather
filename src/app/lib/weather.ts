export interface WeatherData {
  current: {
    temperature: number;
    apparentTemperature: number;
    humidity: number;
    windSpeed: number;
    windDirection: number;
    windGusts: number;
    weatherCode: number;
    cloudCover: number;
    visibility: number;
    uvIndex: number;
    precipitationProbability: number;
    precipitation: number;
    pressure: number;
    dewPoint: number;
    isDay: number;
    sunrise: string;
    sunset: string;
  };
  hourly: {
    time: string[];
    temperature: number[];
    precipitationProbability: number[];
    weatherCode: number[];
    windSpeed: number[];
  };
  daily: {
    time: string[];
    weatherCode: number[];
    temperatureMax: number[];
    temperatureMin: number[];
    sunrise: string[];
    sunset: string[];
    precipitationProbability: number[];
    uvIndexMax: number[];
    windSpeedMax: number[];
  };
  location: {
    name: string;
    country: string;
    lat: number;
    lon: number;
  };
}

export const WMO_CODES: Record<number, { label: string; icon: string }> = {
  0: { label: 'Clear Sky', icon: '☀️' },
  1: { label: 'Mainly Clear', icon: '🌤️' },
  2: { label: 'Partly Cloudy', icon: '⛅' },
  3: { label: 'Overcast', icon: '☁️' },
  45: { label: 'Foggy', icon: '🌫️' },
  48: { label: 'Icy Fog', icon: '🌫️' },
  51: { label: 'Light Drizzle', icon: '🌦️' },
  53: { label: 'Drizzle', icon: '🌦️' },
  55: { label: 'Heavy Drizzle', icon: '🌧️' },
  61: { label: 'Light Rain', icon: '🌧️' },
  63: { label: 'Rain', icon: '🌧️' },
  65: { label: 'Heavy Rain', icon: '🌧️' },
  71: { label: 'Light Snow', icon: '🌨️' },
  73: { label: 'Snow', icon: '❄️' },
  75: { label: 'Heavy Snow', icon: '❄️' },
  77: { label: 'Snow Grains', icon: '🌨️' },
  80: { label: 'Light Showers', icon: '🌦️' },
  81: { label: 'Showers', icon: '🌧️' },
  82: { label: 'Heavy Showers', icon: '⛈️' },
  85: { label: 'Snow Showers', icon: '🌨️' },
  86: { label: 'Heavy Snow Showers', icon: '❄️' },
  95: { label: 'Thunderstorm', icon: '⛈️' },
  96: { label: 'Thunderstorm w/ Hail', icon: '⛈️' },
  99: { label: 'Heavy Thunderstorm', icon: '⛈️' },
};

export function getWeatherInfo(code: number) {
  return WMO_CODES[code] || { label: 'Unknown', icon: '🌡️' };
}

export function getWindDirection(degrees: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(degrees / 22.5) % 16];
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export function formatDay(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export async function geocodeCity(city: string) {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
  );
  const data = await res.json();
  if (!data.results?.length) throw new Error('City not found');
  const r = data.results[0];
  return { name: r.name, country: r.country, lat: r.latitude, lon: r.longitude };
}

export async function fetchWeather(lat: number, lon: number, locationInfo: { name: string; country: string }): Promise<WeatherData> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lon));
  url.searchParams.set('current', [
    'temperature_2m', 'apparent_temperature', 'relative_humidity_2m',
    'wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m',
    'weather_code', 'cloud_cover', 'visibility', 'uv_index',
    'precipitation_probability', 'precipitation', 'surface_pressure',
    'dew_point_2m', 'is_day'
  ].join(','));
  url.searchParams.set('hourly', 'temperature_2m,precipitation_probability,weather_code,wind_speed_10m');
  url.searchParams.set('daily', [
    'weather_code', 'temperature_2m_max', 'temperature_2m_min',
    'sunrise', 'sunset', 'precipitation_probability_max',
    'uv_index_max', 'wind_speed_10m_max'
  ].join(','));
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '8');

  const res = await fetch(url.toString(), { next: { revalidate: 600 } });
  const d = await res.json();
  const c = d.current;

  // Find today's sunrise/sunset from daily
  const todayIndex = 0;

  return {
    current: {
      temperature: Math.round(c.temperature_2m),
      apparentTemperature: Math.round(c.apparent_temperature),
      humidity: c.relative_humidity_2m,
      windSpeed: Math.round(c.wind_speed_10m),
      windDirection: c.wind_direction_10m,
      windGusts: Math.round(c.wind_gusts_10m),
      weatherCode: c.weather_code,
      cloudCover: c.cloud_cover,
      visibility: Math.round(c.visibility / 1000),
      uvIndex: Math.round(c.uv_index),
      precipitationProbability: c.precipitation_probability,
      precipitation: c.precipitation,
      pressure: Math.round(c.surface_pressure),
      dewPoint: Math.round(c.dew_point_2m),
      isDay: c.is_day,
      sunrise: d.daily.sunrise[todayIndex],
      sunset: d.daily.sunset[todayIndex],
    },
    hourly: {
      time: d.hourly.time.slice(0, 24),
      temperature: d.hourly.temperature_2m.slice(0, 24).map(Math.round),
      precipitationProbability: d.hourly.precipitation_probability.slice(0, 24),
      weatherCode: d.hourly.weather_code.slice(0, 24),
      windSpeed: d.hourly.wind_speed_10m.slice(0, 24).map(Math.round),
    },
    daily: {
      time: d.daily.time.slice(0, 8),
      weatherCode: d.daily.weather_code.slice(0, 8),
      temperatureMax: d.daily.temperature_2m_max.slice(0, 8).map(Math.round),
      temperatureMin: d.daily.temperature_2m_min.slice(0, 8).map(Math.round),
      sunrise: d.daily.sunrise.slice(0, 8),
      sunset: d.daily.sunset.slice(0, 8),
      precipitationProbability: d.daily.precipitation_probability_max.slice(0, 8),
      uvIndexMax: d.daily.uv_index_max.slice(0, 8).map(Math.round),
      windSpeedMax: d.daily.wind_speed_10m_max.slice(0, 8).map(Math.round),
    },
    location: { name: locationInfo.name, country: locationInfo.country, lat, lon },
  };
}
