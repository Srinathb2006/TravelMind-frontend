import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';

// ──────────────────────────────────────────────────────────────
// Pure helpers
// ──────────────────────────────────────────────────────────────
function formatRelativeTime(isoString) {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function formatINR(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
}

function avg(arr) {
  if (!arr.length) return 0;
  return arr.reduce((s, v) => s + Number(v), 0) / arr.length;
}

// ──────────────────────────────────────────────────────────────
// Stat card (analytics row)
// ──────────────────────────────────────────────────────────────
const statVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
  }
};

function StatCard({ label, value, unit }) {
  return (
    <motion.div
      className="rounded-[16px] border border-white/10 bg-white/[0.025] p-5"
      variants={statVariants}
    >
      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#888888]">
        {label}
      </p>
      <p className="m-0 text-2xl font-black leading-none text-white">
        {value}
        {unit && (
          <span className="ml-1.5 text-xs font-bold text-white/35">{unit}</span>
        )}
      </p>
    </motion.div>
  );
}

// ──────────────────────────────────────────────────────────────
// Individual trip card
// ──────────────────────────────────────────────────────────────
const RISK_STYLE = {
  Low: 'text-white/45 border-white/[0.12]',
  Moderate: 'text-white/65 border-white/[0.28]',
  High: 'text-white/[0.88] border-white/[0.55]',
  Critical: 'text-white border-white'
};

const FATIGUE_STYLE = {
  Low: 'text-white/45',
  Medium: 'text-white/70',
  High: 'text-white/[0.95]'
};

function TripCard({ trip, onDelete }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const riskCls = RISK_STYLE[trip.riskLevel] ?? 'text-white/55 border-white/15';
  const fatigueCls = FATIGUE_STYLE[trip.fatigue] ?? 'text-white/60';

  return (
    <motion.article
      layout
      className={`group relative overflow-hidden rounded-[18px] border bg-black shadow-[0_18px_55px_rgba(255,255,255,0.03)] transition-colors duration-300 ${isExpanded ? 'border-white/[0.35]' : 'border-white/10 hover:border-white/[0.22]'} cursor-pointer`}
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.93, transition: { duration: 0.22 } }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="p-5">
        {/* Subtle hover glow */}
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-white/0 transition-all duration-300 group-hover:bg-white/30 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]" />

        {/* Delete button — visible on hover (desktop) or always on touch */}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(trip.id); }}
          className="absolute right-3.5 top-3.5 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-sm leading-none text-white/25 transition-all duration-200 hover:border-white/35 hover:text-white/80 md:opacity-0 md:group-hover:opacity-100 z-10"
          aria-label={`Delete trip from ${trip.origin} to ${trip.destination}`}
          title="Delete trip"
        >
          ×
        </button>

        {/* Timestamp */}
        <p className="mb-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#888888]">
          {formatRelativeTime(trip.timestamp)}
        </p>

        {/* Route */}
        <div className="mb-4">
          <p
            className="text-sm font-black leading-snug text-white"
            style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            title={trip.origin}
          >
            {trip.origin}
          </p>
          <p className="my-1 text-xs text-white/25">↓</p>
          <p
            className="text-sm font-black leading-snug text-white"
            style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            title={trip.destination}
          >
            {trip.destination}
          </p>
        </div>

        {/* Metrics grid */}
        <div className="mb-4 grid grid-cols-3 gap-1.5 rounded-[10px] border border-white/[0.08] bg-white/[0.025] p-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wider text-[#888888]">Distance</p>
            <p className="mt-0.5 text-sm font-black leading-none text-white">
              {Number(trip.distanceKm).toFixed(1)}
              <span className="ml-0.5 text-[10px] font-bold text-white/35">km</span>
            </p>
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wider text-[#888888]">Fuel</p>
            <p className="mt-0.5 text-sm font-black leading-none text-white">
              {Number(trip.fuelUsed).toFixed(1)}
              <span className="ml-0.5 text-[10px] font-bold text-white/35">L</span>
            </p>
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wider text-[#888888]">Cost</p>
            <p className="mt-0.5 text-sm font-black leading-none text-white">
              {formatINR(trip.estimatedFuelCost)}
            </p>
          </div>
        </div>

        {/* Status badges */}
        <div className="flex flex-wrap gap-1.5">
          <span
            className={`rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] ${fatigueCls}`}
          >
            {trip.fatigue} Fatigue
          </span>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-white/55">
            {trip.tripRating}
          </span>
          <span
            className={`rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] ${riskCls}`}
          >
            Risk {trip.riskScore}
          </span>

          <span className="rounded-full px-2.5 py-1 text-[9px] font-bold text-white/30 ml-auto flex items-center">
            {isExpanded ? 'Hide Details ▲' : 'Details ▼'}
          </span>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/[0.06] bg-black/50"
          >
            <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4 cursor-default" onClick={(e) => e.stopPropagation()}>

              <div className="col-span-full mb-2">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#888888]">Trip Configuration</p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-[#666666] uppercase">Vehicle</p>
                <p className="text-sm text-white">{trip.vehicleName} ({trip.vehicleAge}yr)</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#666666] uppercase">Vehicle Type / CC</p>
                <p className="text-sm text-white">{trip.vehicleType} / {trip.engineCC}cc</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#666666] uppercase">Fuel details</p>
                <p className="text-sm text-white">{trip.fuelType} (avg {trip.mileage}km/l)</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#666666] uppercase">Load</p>
                <p className="text-sm text-white">{trip.passengers} Pax, {trip.luggageKg}kg</p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-[#666666] uppercase">Weather & Temp</p>
                <p className="text-sm text-white">{trip.weather}, {trip.temperature}°C</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#666666] uppercase">Road Type</p>
                <p className="text-sm text-white">{trip.roadType}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#666666] uppercase">Time / Day</p>
                <p className="text-sm text-white">{trip.departureHour}:00 ({trip.weekend ? 'Weekend' : 'Weekday'})</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#666666] uppercase">Driving Style</p>
                <p className="text-sm text-white">{trip.drivingStyle}</p>
              </div>

              <div className="col-span-full mb-2 mt-4">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#888888]">Prediction Outputs</p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-[#666666] uppercase">Comfort Score</p>
                <p className="text-sm text-white">{trip.comfortScore} / 100</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#666666] uppercase">Travel Risk Level</p>
                <p className={`text-sm ${riskCls}`}>{trip.riskLevel}</p>
              </div>

              {trip.riskFactors && trip.riskFactors.length > 0 && (
                <div className="col-span-full mt-2">
                  <p className="text-[10px] font-bold text-[#666666] uppercase">Detected Risk Factors</p>
                  <ul className="list-disc pl-4 mt-1 text-sm text-[#CCCCCC]">
                    {trip.riskFactors.map((factor, i) => <li key={i}>{factor}</li>)}
                  </ul>
                </div>
              )}
              {trip.recommendations && trip.recommendations.length > 0 && (
                <div className="col-span-full mt-2">
                  <p className="text-[10px] font-bold text-[#666666] uppercase">Actionable Recommendations</p>
                  <ul className="list-disc pl-4 mt-1 text-sm text-[#CCCCCC]">
                    {trip.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                  </ul>
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

// ──────────────────────────────────────────────────────────────
// Main section
// ──────────────────────────────────────────────────────────────
function TripHistorySection({ trips, onDelete, onClearAll }) {
  // Aggregate analytics
  const stats = useMemo(() => {
    if (!trips.length) return null;
    return {
      total: trips.length,
      avgDistance: avg(trips.map((t) => t.distanceKm)).toFixed(1),
      avgFuel: avg(trips.map((t) => t.fuelUsed)).toFixed(1),
      avgComfort: avg(trips.map((t) => t.comfortScore)).toFixed(1),
      avgRisk: Math.round(avg(trips.map((t) => t.riskScore)))
    };
  }, [trips]);

  return (
    <section id="trip-history" aria-label="Trip History and Analytics">
      {/* Controls: count + clear all */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#CCCCCC]">
            {trips.length} {trips.length === 1 ? 'Trip' : 'Trips'}
          </span>

          {trips.length > 0 && (
            <motion.button
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#CCCCCC] transition-colors hover:border-white/40 hover:text-white"
              onClick={onClearAll}
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.97 }}
            >
              Clear All
            </motion.button>
          )}
        </div>
      </div>

      {/* Analytics bar */}
      {stats && (
        <motion.div
          className="mb-8 grid grid-cols-5 gap-4 max-[1040px]:grid-cols-3 max-[640px]:grid-cols-2 max-[400px]:grid-cols-1"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.07 } }
          }}
        >
          <StatCard label="Total Trips" value={stats.total} />
          <StatCard label="Avg Distance" value={stats.avgDistance} unit="km" />
          <StatCard label="Avg Fuel Used" value={stats.avgFuel} unit="L" />
          <StatCard label="Avg Comfort" value={stats.avgComfort} unit="/ 100" />
          <StatCard label="Avg Risk Score" value={stats.avgRisk} unit="/ 100" />
        </motion.div>
      )}

      {/* Trip list or empty state */}
      {trips.length === 0 ? (
        <motion.div
          className="rounded-[20px] border border-white/10 bg-white/[0.025] p-8 text-center backdrop-blur-xl"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="m-0 text-lg leading-8 text-[#CCCCCC]">
            No trips saved yet. Run a prediction on the Dashboard — trips are saved automatically.
          </p>
        </motion.div>
      ) : (
        <motion.div
          className="grid grid-cols-3 gap-5 max-[1040px]:grid-cols-2 max-[640px]:grid-cols-1"
          layout
        >
          <AnimatePresence mode="popLayout">
            {trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} onDelete={onDelete} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}

export default TripHistorySection;
