'use client';
import { useState, useRef } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';

interface SearchBarProps {
  onSearch: (city: string) => void;
  onLocate: () => void;
  loading: boolean;
  locationName?: string;
}

export default function SearchBar({ onSearch, onLocate, loading, locationName }: SearchBarProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSearch(value.trim());
      setValue('');
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-sky-400/60 w-4 h-4 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="Search city…"
            className="
              w-full pl-11 pr-4 py-3 rounded-2xl
              glass text-white placeholder-white/30
              font-sans text-sm font-medium
              border border-white/10
              focus:outline-none focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/20
              transition-all duration-200
            "
            disabled={loading}
          />
        </div>
        <button
          type="button"
          onClick={onLocate}
          disabled={loading}
          title="Use my location"
          className="
            p-3 rounded-2xl glass border border-white/10
            text-aurora-teal hover:text-white hover:border-aurora-teal/50
            hover:bg-aurora-teal/10 transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            flex-shrink-0
          "
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <MapPin className="w-4 h-4" />
          )}
        </button>
      </form>
      {locationName && (
        <p className="mt-2 text-center text-white/40 text-xs font-mono tracking-wider">
          {locationName}
        </p>
      )}
    </div>
  );
}
