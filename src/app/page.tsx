'use client';
import { useState, useEffect, useCallback } from 'react';
import StarField from './components/StarField';
import SearchBar from './components/SearchBar';
import HeroCard from './components/HeroCard';
import StatsGrid from './components/StatsGrid';
import HourlyStrip from './components/HourlyStrip';
import WeeklyForecast from './components/WeeklyForecast';
import LoadingSkeleton from './components/LoadingSkeleton';
import { fetchWeather, geocodeCity, WeatherData } from './lib/weather';
import { AlertCircle, CloudOff } from 'lucide-react';

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadWeather = useCallback(async (lat: number, lon: number, name: string, country: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeather(lat, lon, { name, country });
      setWeather(data);
      setLastUpdated(new Date());
    } catch (e) {
      setError('Failed to load weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = useCallback(async (city: string) => {
    setLoading(true);
    setError(null);
    try {
      const loc = await geocodeCity(city);
      await loadWeather(loc.lat, loc.lon, loc.name, loc.country);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg === 'City not found' ? `"${city}" not found. Try another city name.` : 'Search failed. Please try again.');
      setLoading(false);
    }
  }, [loadWeather]);

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          // Reverse geocode with Open-Meteo geocoding fallback
          const { latitude: lat, longitude: lon } = pos.coords;
          // Use nominatim for reverse geocode
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
          const geo = await res.json();
          const name = geo.address?.city || geo.address?.town || geo.address?.village || geo.address?.county || 'Your Location';
          const country = geo.address?.country || '';
          await loadWeather(lat, lon, name, country);
        } catch {
          setError('Could not determine your location details.');
          setLoading(false);
        }
      },
      () => {
        setError('Location access denied. Search for a city instead.');
        setLoading(false);
      },
      { timeout: 8000 }
    );
  }, [loadWeather]);

  // Load Karachi on mount as default
  useEffect(() => {
    handleSearch('Karachi');
  }, []);

  // Dynamic sky gradient based on weather
  const skyGradient = weather
    ? weather.current.isDay
      ? 'radial-gradient(ellipse at top, #1a3a6b 0%, #0a1628 60%, #030712 100%)'
      : 'radial-gradient(ellipse at top, #0a0a1a 0%, #030712 100%)'
    : 'radial-gradient(ellipse at top, #1a3a6b 0%, #0a1628 60%, #030712 100%)';

  return (
    <div
      className="min-h-screen relative"
      style={{ background: skyGradient }}
    >
      <StarField />

      {/* Main content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-6 md:py-10">

        {/* Header */}
        <header className="mb-8 text-center">
          <h1 className="font-display text-2xl font-700 gradient-text tracking-tight mb-1">
            Aether Weather
          </h1>
          <p className="text-white/30 text-xs font-mono tracking-widest uppercase">
            Powered by Open-Meteo
          </p>
        </header>

        {/* Search */}
        <div className="mb-8">
          <SearchBar
            onSearch={handleSearch}
            onLocate={handleLocate}
            loading={loading}
            locationName={
              lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
                : undefined
            }
          />
        </div>

        {/* Error state */}
        {error && (
          <div className="mb-6 glass rounded-2xl p-4 border border-red-400/20 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && !weather && <LoadingSkeleton />}

        {/* Loading overlay on top of existing data */}
        {loading && weather && (
          <div className="mb-4 glass rounded-2xl p-3 border border-sky-400/20 flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-sky-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
            <p className="text-sky-300 text-sm">Fetching latest data…</p>
          </div>
        )}

        {/* Weather content */}
        {weather && !loading && (
          <div className="space-y-4">
            {/* Hero + Stats — side by side on large screens */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <HeroCard data={weather} />
              <StatsGrid data={weather} />
            </div>

            {/* Hourly forecast */}
            <HourlyStrip data={weather} />

            {/* Weekly forecast */}
            <WeeklyForecast data={weather} />
          </div>
        )}

        {/* Empty state */}
        {!weather && !loading && !error && (
          <div className="text-center py-20">
            <CloudOff className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <p className="text-white/40 font-mono text-sm">Search for a city to get started</p>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-10 text-center">
          <p className="text-white/20 text-xs font-mono">
            Data from{' '}
            <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer"
               className="text-sky-400/50 hover:text-sky-400 transition-colors">
              Open-Meteo
            </a>
            {' '}· Geocoding by{' '}
            <a href="https://nominatim.org" target="_blank" rel="noopener noreferrer"
               className="text-sky-400/50 hover:text-sky-400 transition-colors">
              Nominatim
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
