import { motion } from 'framer-motion';

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 22, filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
  }
};

// Category definitions: matching keywords to bucket names
const CATEGORIES = [
  {
    key: 'fuel',
    title: 'Fuel & Economy',
    metricFn: (r) => r?.FuelUsed != null ? `Predicted: ${r.FuelUsed} L` : null,
    match: (txt) => txt.includes('fuel') || txt.includes('econom') || txt.includes('cost')
  },
  {
    key: 'driver',
    title: 'Driver Condition',
    metricFn: (r) => r?.Fatigue ? `Fatigue: ${r.Fatigue}` : null,
    match: (txt) => txt.includes('fatigue') || txt.includes('rest') || txt.includes('driver') || txt.includes('break')
  },
  {
    key: 'comfort',
    title: 'Comfort',
    metricFn: (r) => r?.ComfortScore != null ? `Score: ${r.ComfortScore}/100` : null,
    match: (txt) => txt.includes('comfort') || txt.includes('passenger') || txt.includes('seat')
  },
  {
    key: 'trip',
    title: 'Trip Quality',
    metricFn: (r) => r?.TripRating ? `Rating: ${r.TripRating}` : null,
    match: (txt) => txt.includes('trip') || txt.includes('rating') || txt.includes('journey') || txt.includes('route')
  },
  {
    key: 'risk',
    title: 'Travel Risk',
    metricFn: (r) => r?.TravelRiskScore != null
      ? `${r.TravelRiskLevel ?? 'N/A'} (${r.TravelRiskScore}/100)`
      : null,
    match: () => false // Risk factors are explicitly added separately
  }
];

/**
 * Builds the active category list from prediction results.
 * Falls back to positive guidance placeholders when conditions are good.
 */
function buildCategories(results) {
  const recs = Array.isArray(results?.Recommendations)
    ? results.Recommendations.filter(Boolean)
    : [];
  const riskFactors = Array.isArray(results?.RiskFactors)
    ? results.RiskFactors.filter(Boolean)
    : [];

  // Initialise bucket maps
  const buckets = Object.fromEntries(
    CATEGORIES.map((c) => [c.key, { ...c, items: [], metric: c.metricFn(results) }])
  );

  // Assign each recommendation to the first matching category
  recs.forEach((rec) => {
    const txt = rec.toLowerCase();
    const matched = CATEGORIES.find((c) => c.match(txt));
    if (matched) {
      buckets[matched.key].items.push({ text: rec, isPositive: false });
    } else {
      // Uncategorised items fall into Trip Quality
      buckets.trip.items.push({ text: rec, isPositive: false });
    }
  });

  // All risk factors go into the Travel Risk bucket
  riskFactors.forEach((f) => {
    buckets.risk.items.push({ text: f, isPositive: false });
  });

  // For buckets that have a metric but no items, inject a positive guidance message
  const positiveMessages = {
    fuel: 'Fuel consumption is within an efficient range for this trip.',
    driver: 'Driver fatigue levels are within safe operating parameters. Enjoy the journey.',
    comfort: 'Comfort conditions look good. Passengers should have a pleasant experience.',
    trip: 'Trip conditions look good. Have a safe and comfortable journey.',
    risk: 'All monitored risk indicators are within safe operating parameters.'
  };

  return CATEGORIES.map((c) => {
    const bucket = buckets[c.key];
    const hasMetric = Boolean(bucket.metric);

    // Only show categories that have a metric (i.e., the engine produced data for them)
    if (!hasMetric) return null;

    const items =
      bucket.items.length > 0
        ? bucket.items
        : [{ text: positiveMessages[c.key], isPositive: true }];

    return { key: c.key, title: c.title, metric: bucket.metric, items };
  }).filter(Boolean);
}

function Recommendations({ results }) {
  if (!results) {
    return (
      <motion.div
        className="rounded-[20px] border border-white/10 bg-white/[0.025] p-8 text-[#CCCCCC] shadow-[0_24px_80px_rgba(255,255,255,0.035)] backdrop-blur-xl"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="m-0 text-lg leading-8">
          Run a prediction to generate travel recommendations.
        </p>
      </motion.div>
    );
  }

  const activeCategories = buildCategories(results);

  return (
    <section aria-label="Rule-based travel recommendations">
      {/* Category count pill */}
      <div className="mb-8 flex items-center gap-3">
        <span className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#CCCCCC]">
          {activeCategories.length} {activeCategories.length === 1 ? 'category' : 'categories'}
        </span>
      </div>

      <motion.div
        className="grid grid-cols-2 gap-5 max-[760px]:grid-cols-1"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.14 }}
        variants={containerVariants}
      >
        {activeCategories.map((category) => (
          <motion.article
            key={category.key}
            className="group relative overflow-hidden rounded-[20px] border border-white/15 bg-black/70 p-7 shadow-[0_24px_80px_rgba(255,255,255,0.05)] backdrop-blur-xl transition-colors duration-300 hover:border-white/40 max-[560px]:p-6"
            variants={itemVariants}
            whileHover={{ y: -6, transition: { duration: 0.25, ease: 'easeOut' } }}
          >
            {/* Subtle ambient glow */}
            <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-white/[0.05] blur-3xl" />

            <div className="relative z-10">
              {/* Card header */}
              <div className="mb-4 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                <h3 className="m-0 text-sm font-black uppercase tracking-[0.12em] text-white/90">
                  {category.title}
                </h3>
                {category.metric && (
                  <span className="shrink-0 rounded-full bg-white/[0.08] px-3 py-1 text-xs font-bold text-[#CCCCCC]">
                    {category.metric}
                  </span>
                )}
              </div>

              {/* Recommendation items */}
              <ul className="m-0 flex list-none flex-col gap-3 pl-0">
                {category.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span
                      className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${item.isPositive ? 'bg-green-400/70' : 'bg-white/50'
                        }`}
                      aria-hidden="true"
                    />
                    <p
                      className={`m-0 text-[0.9375rem] leading-7 ${item.isPositive ? 'text-[#B8E0C8]' : 'text-[#EDEDED]'
                        }`}
                    >
                      {item.text}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </motion.article>
        ))}
      </motion.div>
    </section>
  );
}

export default Recommendations;
