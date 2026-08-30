import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ResultsSection,
  RouteMap,
  TravelRiskCard,
  TripForm
} from '../components';
import { useTripHistory } from '../hooks/useTripHistory';
import { useTripContext } from '../context/TripContext';

const sectionReveal = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.18 },
  transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
};

/** Quick nav pill linking to another page. */
function NavPill({ to, children, primary = false }) {
  return (
    <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}>
      <Link
        to={to}
        className={
          primary
            ? 'inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-black no-underline shadow-[0_16px_48px_rgba(255,255,255,0.14)] transition hover:opacity-90'
            : 'inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3 text-sm font-black text-white no-underline transition hover:border-white/40'
        }
      >
        {children}
      </Link>
    </motion.div>
  );
}

function Dashboard() {
  // Shared trip state via context
  const {
    tripResults, setTripResults,
    tripLocations, setTripLocations,
    routeDistanceKm, setRouteDistanceKm
  } = useTripContext();

  // Local UI state
  const [savedForCurrent, setSavedForCurrent] = useState(false);
  const { saveTrip } = useTripHistory();

  // Reset "saved" flag whenever a new prediction arrives
  useEffect(() => {
    setSavedForCurrent(false);
  }, [tripResults]);

  // Automatically save to Trip History on new prediction
  useEffect(() => {
    if (tripResults && !savedForCurrent) {
      saveTrip({
        // Locations
        origin: tripLocations.origin || 'Unknown',
        destination: tripLocations.destination || tripResults.Destination || 'Unknown',
        distanceKm: routeDistanceKm ?? 0,

        // Input details
        vehicleName: tripResults.vehicleName || 'Unknown',
        vehicleType: tripResults.vehicleType || 'Unknown',
        engineCC: tripResults.engineCc || tripResults.engineCC || 0,
        fuelType: tripResults.fuelType || 'Unknown',
        weather: tripResults.weather || 'Unknown',
        roadType: tripResults.roadType || 'Unknown',
        temperature: tripResults.temperature || 0,
        departureHour: tripResults.departureHour || 0,
        passengers: tripResults.passengers || 0,
        luggageKg: tripResults.luggageKg || 0,
        weekend: tripResults.weekend || false,
        drivingStyle: tripResults.drivingStyle || 'Unknown',
        vehicleAge: tripResults.vehicleAge || 0,
        mileage: tripResults.mileage || 0,

        // Output results
        fuelUsed: tripResults.FuelUsed ?? 0,
        estimatedFuelCost: tripResults.EstimatedFuelCost ?? 0,
        fatigue: tripResults.Fatigue ?? '—',
        comfortScore: tripResults.ComfortScore ?? 0,
        tripRating: tripResults.TripRating ?? '—',
        riskScore: tripResults.TravelRiskScore ?? 0,
        riskLevel: tripResults.TravelRiskLevel ?? 'Low',
        riskFactors: tripResults.RiskFactors || [],
        recommendations: tripResults.Recommendations || []
      });
      setSavedForCurrent(true);
    }
  }, [tripResults, savedForCurrent, saveTrip, tripLocations, routeDistanceKm]);

  const hasResults = tripResults !== null;

  return (
    <motion.main
      className="app-background relative min-h-screen overflow-hidden bg-black text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
    >
      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="hero-section relative mx-auto flex min-h-[calc(100vh-72px)] max-w-[1240px] flex-col items-center justify-center overflow-hidden px-8 py-24 text-center max-[800px]:px-5 max-[640px]:py-16">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-particles" aria-hidden="true">
          <span /><span /><span /><span /><span /><span />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-[1080px]"
        >
          <motion.h1
            className="m-0 text-[clamp(4rem,12vw,10rem)] font-black leading-[0.84] tracking-[-0.065em] text-white"
            initial={{ opacity: 0, y: 44, filter: 'blur(14px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            TravelMind AI
          </motion.h1>
          <p className="mx-auto mt-8 max-w-2xl text-[clamp(1.15rem,2.3vw,1.75rem)] leading-[1.45] text-[#CCCCCC]">
            Intelligent travel analytics powered by machine learning.
          </p>
          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <motion.a
              href="#trip-form"
              className="rounded-full bg-white px-7 py-4 text-sm font-black text-black no-underline shadow-[0_20px_60px_rgba(255,255,255,0.16)]"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              Predict Trip Insights
            </motion.a>
          </div>
        </motion.div>

        <motion.a
          className="scroll-indicator absolute bottom-9 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[#888888] no-underline"
          href="#dashboard"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.7 }}
        >
          Scroll
          <span className="h-10 w-px bg-white/30" />
        </motion.a>
      </section>

      {/* ── Main content ──────────────────────────────────────── */}
      <div className="mx-auto max-w-[1240px] px-8 pb-20 max-[800px]:px-5" id="dashboard">

        {/* Compact Welcome Section */}
        <motion.section {...sectionReveal} className="pt-8 pb-6 text-center max-[640px]:pt-6 max-[640px]:pb-4">
          <h2 className="m-0 text-[clamp(2rem,5vw,3rem)] font-black leading-none tracking-[-0.03em] text-white">
            Plan Smarter. Travel Safer.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl px-4 text-base font-medium leading-relaxed text-[#AAAAAA]">
            AI-powered predictions for fuel usage, driver fatigue, travel comfort, and travel risk.
          </p>
        </motion.section>

        {/* Trip prediction form */}
        <motion.section {...sectionReveal} className="pb-12">
          <TripForm
            onLocationsChange={setTripLocations}
            onResults={setTripResults}
            routeDistanceKm={routeDistanceKm}
          />
        </motion.section>

        {/* Map and Summary */}
        <motion.section {...sectionReveal} className="py-8">
          <RouteMap
            className="mb-10"
            origin={tripLocations.origin}
            destination={tripLocations.destination}
            onRouteChange={(info) => setRouteDistanceKm(info ? info.distanceKm : null)}
          />
        </motion.section>

        {/* Prediction results */}
        <motion.section {...sectionReveal} className="py-12">
          <ResultsSection results={tripResults} />
        </motion.section>

        {/* Save Trip + post-prediction navigation ────────────── */}
        <AnimatePresence>
          {hasResults && (
            <motion.div
              className="mb-6 overflow-hidden rounded-[20px] border border-white/10 bg-white/[0.025] p-6 backdrop-blur-xl"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex flex-wrap items-center justify-between gap-6">
                {/* Auto-saved badge */}
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-6 py-3 text-sm font-black text-white shadow-[0_12px_40px_rgba(255,255,255,0.06)]">
                    <span className="text-base leading-none">✓</span> Trip Auto-Saved
                  </div>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#888888]">
                    Saved to history
                  </span>
                </div>

                {/* Quick links to detailed pages */}
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#888888]">
                    Explore
                  </span>
                  <NavPill to="/insights">Insights →</NavPill>
                  <NavPill to="/recommendations">Recommendations →</NavPill>
                  <NavPill to="/history" primary>History →</NavPill>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Travel risk assessment */}
        <motion.section {...sectionReveal} className="py-12">
          <TravelRiskCard results={tripResults} />
        </motion.section>

        {/* Value prop CTA */}
        <motion.section
          {...sectionReveal}
          className="my-12 rounded-[20px] border border-white/10 bg-white/[0.035] p-10 shadow-[0_30px_90px_rgba(255,255,255,0.04)] backdrop-blur-xl max-[640px]:p-6"
        >
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.22em] text-[#888888]">
            Recommendation
          </p>
          <h2 className="m-0 max-w-3xl text-[clamp(2rem,5vw,4.5rem)] font-black leading-none tracking-[-0.045em]">
            Turn every route into a measurable decision.
          </h2>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-[#CCCCCC]">
            Compare predicted load, driver conditions, travel timing, and route profile before the trip starts.
          </p>
          {hasResults && (
            <div className="mt-8 flex flex-wrap gap-4">
              <NavPill to="/insights" primary>View Detailed Insights →</NavPill>
              <NavPill to="/recommendations">Recommendations →</NavPill>
            </div>
          )}
        </motion.section>
      </div>

      <footer className="border-t border-white/10 px-8 py-10 text-center text-sm text-[#888888] max-[800px]:px-5">
        TravelMind AI. Intelligent Travel Recommendation Platform.
      </footer>
    </motion.main>
  );
}

export default Dashboard;
