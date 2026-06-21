'use client';
import { WeatherData, getWeatherInfo, formatTime } from '../lib/weather';
import { Thermometer, Eye, Droplets, Gauge } from 'lucide-react';

interface HeroCardProps {
  data: WeatherData;
}

function SunArc({ sunrise, sunset }: { sunrise: string; sunset: string }) {
  const now = new Date();
  const riseTime = new Date(sunrise).getTime();
  const setTime = new Date(sunset).getTime();
  const total = setTime - riseTime;
  const elapsed = now.getTime() - riseTime;
  const progress = Math.max(0, Math.min(1, elapsed / total));

  // SVG arc path
  const cx = 150, cy = 110, r = 90;
  const startAngle = Math.PI;
  const endAngle = 0;

  const toXY = (angle: number) => ({
    x: cx + r * Math.cos(angle),
    y: cy - r * Math.sin(angle),
  });

  const start = toXY(startAngle);
  const end = toXY(endAngle);
  const sunAngle = startAngle + (endAngle - startAngle + Math.PI) * progress - Math.PI;
  // sun travels from left (sunrise) to right (sunset), angle from PI to 0
  const sunA = Math.PI - progress * Math.PI;
  const sun = toXY(sunA);

  return (
    <div className="relative w-full">
      <svg viewBox="0 0 300 130" className="w-full" aria-label="Sun arc">
        {/* Track */}
        <path
          d={`M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`}
          fill="none"
          stroke="rgba(251,191,36,0.15)"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        {/* Progress */}
        <path
          d={`M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${sun.x} ${sun.y}`}
          fill="none"
          stroke="rgba(251,191,36,0.7)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Sun dot */}
        {progress > 0 && progress < 1 && (
          <>
            <circle cx={sun.x} cy={sun.y} r="10" fill="rgba(251,191,36,0.15)" />
            <circle cx={sun.x} cy={sun.y} r="6" fill="#fbbf24" />
          </>
        )}
        {/* Horizon */}
        <line x1="55" y1={cy} x2="245" y2={cy} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
        {/* Labels */}
        <text x={start.x - 4} y={cy + 18} fill="rgba(251,191,36,0.7)" fontSize="9" fontFamily="JetBrains Mono" textAnchor="middle">
          {formatTime(sunrise)}
        </text>
        <text x={end.x + 4} y={cy + 18} fill="rgba(251,191,36,0.7)" fontSize="9" fontFamily="JetBrains Mono" textAnchor="middle">
          {formatTime(sunset)}
        </text>
      </svg>
    </div>
  );
}

export default function HeroCard({ data }: HeroCardProps) {
  const { current, location } = data;
  const info = getWeatherInfo(current.weatherCode);

  const quickStats = [
    { icon: <Thermometer className="w-3.5 h-3.5" />, label: 'Feels like', value: `${current.apparentTemperature}°` },
    { icon: <Droplets className="w-3.5 h-3.5" />, label: 'Dew point', value: `${current.dewPoint}°` },
    { icon: <Eye className="w-3.5 h-3.5" />, label: 'Visibility', value: `${current.visibility} km` },
    { icon: <Gauge className="w-3.5 h-3.5" />, label: 'Pressure', value: `${current.pressure} hPa` },
  ];

  return (
    <div className="glass rounded-3xl p-6 md:p-8 border border-white/10 relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          background: current.isDay
            ? 'radial-gradient(ellipse at top right, rgba(251,191,36,0.3) 0%, transparent 60%)'
            : 'radial-gradient(ellipse at top right, rgba(167,139,250,0.3) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10">
        {/* Location */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-700 text-white tracking-tight">
              {location.name}
            </h1>
            <p className="text-white/50 text-sm font-mono mt-0.5 tracking-widest uppercase">
              {location.country} · {location.lat.toFixed(2)}°, {location.lon.toFixed(2)}°
            </p>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full border font-mono tracking-wider ${
            current.isDay
              ? 'bg-amber-400/10 border-amber-400/30 text-amber-300'
              : 'bg-purple-400/10 border-purple-400/30 text-purple-300'
          }`}>
            {current.isDay ? '☀ DAY' : '☽ NIGHT'}
          </span>
        </div>

        {/* Main temp + condition */}
        <div className="flex items-end gap-6 mb-6">
          <div>
            <div className="flex items-start">
              <span className="font-display text-8xl md:text-9xl font-800 text-white leading-none temp-display">
                {current.temperature}
              </span>
              <span className="font-display text-4xl text-white/50 mt-4">°C</span>
            </div>
            <p className="text-white/70 text-lg font-medium mt-1">{info.label}</p>
          </div>
          <div className="text-7xl md:text-8xl pb-2 animate-float select-none">{info.icon}</div>
        </div>

        {/* Quick stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {quickStats.map(s => (
            <div key={s.label} className="bg-white/5 rounded-2xl p-3 border border-white/8">
              <div className="flex items-center gap-1.5 text-white/40 mb-1">
                {s.icon}
                <span className="text-xs uppercase tracking-wider">{s.label}</span>
              </div>
              <span className="text-white font-mono text-lg font-500">{s.value}</span>
            </div>
          ))}
        </div>

        {/* Sun arc */}
        <div className="bg-white/5 rounded-2xl border border-white/8 p-4">
          <p className="text-white/40 text-xs uppercase tracking-widest font-mono mb-1 text-center">
            Sun · Today
          </p>
          <SunArc sunrise={current.sunrise} sunset={current.sunset} />
        </div>
      </div>
    </div>
  );
}
