import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TripInsightsCard, AITravelAdvisor } from '../components';
import { useTripContext } from '../context/TripContext';

const sectionReveal = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
};

function InsightsPage() {
  const { tripResults, tripLocations, routeDistanceKm } = useTripContext();
  const hasResults = tripResults !== null;

  return (
    <motion.main
      className="relative min-h-screen bg-black text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <div className="mx-auto max-w-[1240px] px-8 pb-24 pt-12 max-[800px]:px-5">

        {/* ── Page header ────────────────────────────────────── */}
        <motion.div
          className="mb-14"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-[#888888]">
            Trip Intelligence
          </p>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h1 className="m-0 text-[clamp(2.4rem,7vw,5rem)] font-black leading-none tracking-[-0.05em] text-white">
              Trip Insights
            </h1>
            {!hasResults && (
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-5 py-2.5 text-sm font-black text-white no-underline transition hover:border-white/40"
              >
                ← Run a prediction first
              </Link>
            )}
          </div>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#AAAAAA]">
            A clear interpretation of your trip's ML prediction results using a transparent rule-based engine.
          </p>
        </motion.div>

        {/* ── Prediction Analysis ─────────────────────────────── */}
        <motion.section {...sectionReveal} className="mb-12" aria-labelledby="prediction-analysis-heading">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-[#888888]">
            Prediction Analysis
          </p>
          <TripInsightsCard
            results={tripResults}
            tripLocations={tripLocations}
            routeDistanceKm={routeDistanceKm}
          />
        </motion.section>

        {/* ── Overall Trip Assessment ──────────────────────────── */}
        <motion.section {...sectionReveal} className="mb-12" aria-labelledby="trip-advisor-heading">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-[#888888]">
            Trip Advisor
          </p>
          <AITravelAdvisor recommendations={tripResults?.Recommendations} />
        </motion.section>

        {/* ── Navigation ──────────────────────────────────────── */}
        <motion.div {...sectionReveal} className="flex flex-wrap gap-4 pt-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3 text-sm font-black text-white no-underline transition hover:border-white/40"
          >
            ← Dashboard
          </Link>
          <Link
            to="/recommendations"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-black no-underline shadow-[0_16px_48px_rgba(255,255,255,0.14)] transition hover:opacity-90"
          >
            View Recommendations →
          </Link>
        </motion.div>
      </div>

      <footer className="border-t border-white/10 px-8 py-10 text-center text-sm text-[#888888]">
        TravelMind AI. Intelligent Travel Recommendation Platform.
      </footer>
    </motion.main>
  );
}

export default InsightsPage;
