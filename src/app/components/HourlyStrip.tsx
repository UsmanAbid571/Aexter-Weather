'use client';
import { WeatherData, getWeatherInfo } from '../lib/weather';

interface HourlyStripProps {
  data: WeatherData;
}

export default function HourlyStrip({ data }: HourlyStripProps) {
  const { hourly } = data;
  const now = new Date();
  const currentHour = now.getHours();

  // Show next 24 hours starting from current hour
  const displaySlots = Array.from({ length: 24 }, (_, i) => {
    const idx = (currentHour + i) % 24;
    return {
      time: i === 0 ? 'Now' : `${idx}:00`,
      temp: hourly.temperature[idx],
      code: hourly.weatherCode[idx],
      rain: hourly.precipitationProbability[idx],
      wind: hourly.windSpeed[idx],
      isCurrent: i === 0,
    };
  });

  const minTemp = Math.min(...displaySlots.map(s => s.temp));
  const maxTemp = Math.max(...displaySlots.map(s => s.temp));
  const range = maxTemp - minTemp || 1;

  return (
    <div className="glass rounded-3xl p-5 border border-white/10">
      <h2 className="text-white/40 text-xs uppercase tracking-widest font-mono mb-4">
        Hourly Forecast · 24h
      </h2>
      <div className="overflow-x-auto pb-2 -mx-1 px-1">
        <div className="flex gap-2 min-w-max">
          {displaySlots.map((slot, i) => {
            const info = getWeatherInfo(slot.code);
            const heightPct = ((slot.temp - minTemp) / range) * 40 + 20; // 20-60px range
            return (
              <div
                key={i}
                className={`flex flex-col items-center gap-1.5 min-w-[52px] py-3 px-2 rounded-2xl transition-colors
                  ${slot.isCurrent ? 'bg-sky-500/20 border border-sky-400/40' : 'hover:bg-white/5'}`}
              >
                <span className={`text-xs font-mono ${slot.isCurrent ? 'text-sky-300 font-600' : 'text-white/40'}`}>
                  {slot.time}
                </span>
                <span className="text-lg select-none">{info.icon}</span>
                {/* Temp bar */}
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-white text-xs font-mono font-500">{slot.temp}°</span>
                  <div className="w-1 rounded-full bg-sky-400/30" style={{ height: `${heightPct}px` }}>
                    <div
                      className="w-full rounded-full bg-sky-400"
                      style={{ height: `${(slot.temp - minTemp) / range * 100}%`, minHeight: '4px' }}
                    />
                  </div>
                </div>
                {slot.rain > 0 && (
                  <span className="text-teal-400 text-xs font-mono">{slot.rain}%</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
