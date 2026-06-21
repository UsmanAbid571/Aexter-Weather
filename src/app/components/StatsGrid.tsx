'use client';
import { WeatherData, getWindDirection } from '../lib/weather';
import { Wind, Droplets, CloudRain, Sun, Thermometer, Cloud } from 'lucide-react';

interface StatsGridProps {
  data: WeatherData;
}

function WindCompass({ degrees }: { degrees: number }) {
  return (
    <div className="relative w-24 h-24 mx-auto">
      {/* Outer ring */}
      <div className="absolute inset-0 rounded-full border-2 border-white/10 flex items-center justify-center">
        {/* Cardinal labels */}
        {[
          { label: 'N', x: '50%', y: '8%' },
          { label: 'E', x: '92%', y: '50%' },
          { label: 'S', x: '50%', y: '92%' },
          { label: 'W', x: '8%', y: '50%' },
        ].map(({ label, x, y }) => (
          <span
            key={label}
            className="absolute text-white/30 text-xs font-mono font-500 -translate-x-1/2 -translate-y-1/2"
            style={{ left: x, top: y }}
          >
            {label}
          </span>
        ))}
        {/* Arrow */}
        <div
          className="absolute inset-0 flex items-center justify-center transition-transform duration-1000"
          style={{ transform: `rotate(${degrees}deg)` }}
        >
          <div className="relative h-full flex flex-col items-center justify-center">
            <div className="w-0 h-0" style={{
              borderLeft: '4px solid transparent',
              borderRight: '4px solid transparent',
              borderBottom: '20px solid #38bdf8',
              marginBottom: '-2px',
            }} />
            <div className="w-0 h-0" style={{
              borderLeft: '4px solid transparent',
              borderRight: '4px solid transparent',
              borderTop: '16px solid rgba(56,189,248,0.3)',
            }} />
          </div>
        </div>
        {/* Center dot */}
        <div className="absolute w-2 h-2 bg-aurora-blue rounded-full" />
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  accent = 'blue',
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  accent?: 'blue' | 'teal' | 'amber' | 'purple';
}) {
  const accentMap = {
    blue: 'text-sky-400 bg-sky-400/10 border-sky-400/20',
    teal: 'text-teal-400 bg-teal-400/10 border-teal-400/20',
    amber: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    purple: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  };
  return (
    <div className="glass rounded-2xl p-4 border border-white/10 flex flex-col gap-3">
      <div className={`self-start p-2 rounded-xl border ${accentMap[accent]}`}>
        {icon}
      </div>
      <div>
        <p className="text-white/40 text-xs uppercase tracking-widest font-mono">{label}</p>
        <p className="text-white text-2xl font-display font-600 mt-0.5">{value}</p>
        {sub && <p className="text-white/40 text-xs mt-1">{sub}</p>}
      </div>
    </div>
  );
}

export default function StatsGrid({ data }: StatsGridProps) {
  const { current } = data;

  function getUVLabel(uv: number) {
    if (uv <= 2) return 'Low';
    if (uv <= 5) return 'Moderate';
    if (uv <= 7) return 'High';
    if (uv <= 10) return 'Very High';
    return 'Extreme';
  }

  function getHumidityLabel(h: number) {
    if (h < 30) return 'Dry';
    if (h < 60) return 'Comfortable';
    if (h < 80) return 'Humid';
    return 'Very Humid';
  }

  return (
    <div className="space-y-4">
      {/* Wind Card — featured */}
      <div className="glass rounded-3xl p-5 border border-white/10">
        <div className="flex items-center gap-2 mb-4">
          <Wind className="w-4 h-4 text-sky-400" />
          <span className="text-white/40 text-xs uppercase tracking-widest font-mono">Wind</span>
        </div>
        <div className="flex items-center gap-6">
          <WindCompass degrees={current.windDirection} />
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-white/40 text-xs font-mono">Speed</p>
              <p className="text-white text-3xl font-display font-700">
                {current.windSpeed} <span className="text-lg text-white/50">km/h</span>
              </p>
            </div>
            <div className="flex gap-4">
              <div>
                <p className="text-white/40 text-xs font-mono">Gusts</p>
                <p className="text-sky-300 font-mono text-sm">{current.windGusts} km/h</p>
              </div>
              <div>
                <p className="text-white/40 text-xs font-mono">Direction</p>
                <p className="text-sky-300 font-mono text-sm">{getWindDirection(current.windDirection)} ({current.windDirection}°)</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid 2×2 */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={<Droplets className="w-4 h-4" />}
          label="Humidity"
          value={`${current.humidity}%`}
          sub={getHumidityLabel(current.humidity)}
          accent="blue"
        />
        <StatCard
          icon={<CloudRain className="w-4 h-4" />}
          label="Rain Chance"
          value={`${current.precipitationProbability}%`}
          sub={`${current.precipitation} mm now`}
          accent="teal"
        />
        <StatCard
          icon={<Sun className="w-4 h-4" />}
          label="UV Index"
          value={String(current.uvIndex)}
          sub={getUVLabel(current.uvIndex)}
          accent="amber"
        />
        <StatCard
          icon={<Cloud className="w-4 h-4" />}
          label="Cloud Cover"
          value={`${current.cloudCover}%`}
          sub={current.cloudCover < 20 ? 'Clear' : current.cloudCover < 60 ? 'Partly' : 'Overcast'}
          accent="purple"
        />
      </div>
    </div>
  );
}
