export default function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {/* Hero skeleton */}
      <div className="glass rounded-3xl p-6 border border-white/10">
        <div className="skeleton h-5 w-32 rounded-lg mb-4" />
        <div className="skeleton h-24 w-48 rounded-xl mb-4" />
        <div className="skeleton h-4 w-24 rounded-lg mb-6" />
        <div className="grid grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-2xl" />
          ))}
        </div>
      </div>

      {/* Stats skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass rounded-3xl p-5 border border-white/10">
          <div className="skeleton h-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" />
          ))}
        </div>
      </div>

      {/* Hourly skeleton */}
      <div className="glass rounded-3xl p-5 border border-white/10">
        <div className="skeleton h-4 w-40 rounded mb-4" />
        <div className="flex gap-2 overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="skeleton h-24 w-14 rounded-2xl flex-shrink-0" />
          ))}
        </div>
      </div>

      {/* Weekly skeleton */}
      <div className="glass rounded-3xl p-5 border border-white/10">
        <div className="skeleton h-4 w-32 rounded mb-4" />
        <div className="space-y-3">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="skeleton h-12 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
