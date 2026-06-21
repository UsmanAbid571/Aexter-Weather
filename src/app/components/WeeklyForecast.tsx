'use client';
import { WeatherData, getWeatherInfo, formatDay, formatTime } from '../lib/weather';
import { Sunrise, Sunset, Droplets, Wind } from 'lucide-react';

interface WeeklyForecastProps {
  data: WeatherData;
}

export default function WeeklyForecast({ data }: WeeklyForecastProps) {
  const { daily } = data;

  const allTemps = [...daily.temperatureMax, ...daily.temperatureMin];
  const absMin = Math.min(...allTemps);
  const absMax = Math.max(...allTemps);
  const absRange = absMax - absMin || 1;

  return (
    <div className="glass rounded-3xl p-5 border border-white/10">
      <h2 className="text-white/40 text-xs uppercase tracking-widest font-mono mb-4">
        8-Day Forecast
      </h2>
      <div className="space-y-2">
        {daily.time.map((date, i) => {
          const info = getWeatherInfo(daily.weatherCode[i]);
          const tMax = daily.temperatureMax[i];
          const tMin = daily.temperatureMin[i];
          const range = absRange;

          // Bar positions as percentage of full range
          const barLeft = ((tMin - absMin) / range) * 100;
          const barWidth = ((tMax - tMin) / range) * 100;
          const isToday = i === 0;

          return (
            <div
              key={date}
              className={`rounded-2xl p-3 transition-all ${isToday ? 'bg-sky-500/10 border border-sky-400/20' : 'hover:bg-white/5'}`}
            >
              {/* Mobile: stacked, Desktop: row */}
              <div className="flex items-center gap-3">
                {/* Day label */}
                <div className="w-24 flex-shrink-0">
                  <p className={`text-sm font-medium ${isToday ? 'text-sky-300' : 'text-white'}`}>
                    {formatDay(date)}
                  </p>
                  <p className="text-white/30 text-xs font-mono">{date.slice(5)}</p>
                </div>

                {/* Icon + condition */}
                <div className="flex items-center gap-2 w-32 flex-shrink-0">
                  <span className="text-xl">{info.icon}</span>
                  <span className="text-white/50 text-xs hidden md:block">{info.label}</span>
                </div>

                {/* Temp bar */}
                <div className="flex-1 hidden sm:flex items-center gap-2">
                  <span className="text-white/50 text-xs font-mono w-8 text-right">{tMin}°</span>
                  <div className="relative flex-1 h-1.5 bg-white/10 rounded-full">
                    <div
                      className="absolute h-full rounded-full"
                      style={{
                        left: `${barLeft}%`,
                        width: `${barWidth}%`,
                        background: 'linear-gradient(90deg, #38bdf8, #a78bfa)',
                      }}
                    />
                  </div>
                  <span className="text-white text-xs font-mono w-8">{tMax}°</span>
                </div>

                {/* Mobile temps */}
                <div className="flex items-center gap-1 sm:hidden ml-auto">
                  <span className="text-white/50 text-sm">{tMin}°</span>
                  <span className="text-white/20 text-sm">/</span>
                  <span className="text-white text-sm font-medium">{tMax}°</span>
                </div>

                {/* Rain */}
                <div className="flex items-center gap-1 w-12 flex-shrink-0">
                  <Droplets className="w-3 h-3 text-teal-400 flex-shrink-0" />
                  <span className="text-teal-300 text-xs font-mono">{daily.precipitationProbability[i]}%</span>
                </div>
              </div>

              {/* Expanded details on today */}
              {isToday && (
                <div className="mt-3 pt-3 border-t border-white/8 grid grid-cols-2 md:grid-cols-4 gap-2">
                  <div className="flex items-center gap-1.5 text-amber-300/80">
                    <Sunrise className="w-3.5 h-3.5" />
                    <span className="text-xs font-mono">{formatTime(daily.sunrise[i])}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-orange-400/80">
                    <Sunset className="w-3.5 h-3.5" />
                    <span className="text-xs font-mono">{formatTime(daily.sunset[i])}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-white/50">
                    <Wind className="w-3.5 h-3.5" />
                    <span className="text-xs font-mono">Max {daily.windSpeedMax[i]} km/h</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-yellow-300/80">
                    <span className="text-xs font-mono">☀ UV {daily.uvIndexMax[i]}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
