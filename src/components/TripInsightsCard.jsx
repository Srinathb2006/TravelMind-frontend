import { motion } from 'framer-motion';
import { generateTripInsights } from '../utils/tripInsightEngine';

// ──────────────────────────────────────────────────────────────
// Sub-components
// ──────────────────────────────────────────────────────────────

function InsightLabel({ children }) {
  return (
    <p className="mb-3 text-[10px] font-black uppercase tracking-[0.26em] text-[#888888]">
      {children}
    </p>
  );
}

const blockVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }
  })
};

// ──────────────────────────────────────────────────────────────
// Empty state
// ──────────────────────────────────────────────────────────────
function EmptyInsights() {
  return (
    <motion.article
      className="rounded-[20px] border border-white/10 bg-black p-8 shadow-[0_34px_100px_rgba(255,255,255,0.04)] max-[640px]:p-6"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      <SectionHeader />
      <div className="mt-6 rounded-[16px] border border-white/10 bg-white/[0.025] p-6">
        <p className="m-0 text-lg leading-8 text-[#CCCCCC]">
          Run a prediction first to generate your personalised trip insights.
        </p>
      </div>
    </motion.article>
  );
}

// ──────────────────────────────────────────────────────────────
// Section header (status badge only — page owns the h1/label)
// ──────────────────────────────────────────────────────────────
function SectionBadge() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.03] px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
      <span className="h-1.5 w-1.5 rounded-full bg-white/35" aria-hidden="true" />
      Prediction Interpretation
    </span>
  );
}

// ──────────────────────────────────────────────────────────────
// Main component
// ──────────────────────────────────────────────────────────────
function TripInsightsCard({ results, tripLocations, routeDistanceKm }) {
  if (!results) return <EmptyInsights />;

  const insights = generateTripInsights(results, tripLocations, routeDistanceKm);

  return (
    <motion.article
      className="relative overflow-hidden rounded-[20px] border border-white/15 bg-black shadow-[0_34px_100px_rgba(255,255,255,0.055)]"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Animated accent line */}
      <motion.div
        className="h-px w-full bg-gradient-to-r from-transparent via-white/35 to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.3, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      />

      <div className="p-8 max-[640px]:p-5">
        {/* ── Status badge ─────────────────────────────────── */}
        <motion.div
          className="mb-8 flex justify-end"
          custom={0}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={blockVariants}
        >
          <SectionBadge />
        </motion.div>

        {/* ── Driver Condition & Quality ───────────────────────── */}
        <div className="mb-8 grid grid-cols-2 gap-5 max-[760px]:grid-cols-1">
          <motion.div
            className="rounded-[16px] border border-white/[0.08] bg-white/[0.025] p-6"
            custom={0.1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={blockVariants}
          >
            <InsightLabel>Driver Condition Analysis</InsightLabel>
            <p className="m-0 text-[1.05rem] leading-[1.65] text-white">
              {insights.driverConditionAnalysis}
            </p>
          </motion.div>
          <motion.div
            className="rounded-[16px] border border-white/[0.08] bg-white/[0.025] p-6"
            custom={0.2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={blockVariants}
          >
            <InsightLabel>Trip Quality Analysis</InsightLabel>
            <p className="m-0 text-[1.05rem] leading-[1.65] text-white">
              {insights.tripQualityAnalysis}
            </p>
          </motion.div>
        </div>

        {/* ── Divider ─────────────────────────────────────── */}
        <div className="mb-8 h-px w-full bg-white/[0.07]" />

        {/* ── Comfort & Fuel ───────────────────────────── */}
        <div className="mb-8 grid grid-cols-2 gap-5 max-[760px]:grid-cols-1">
          <motion.div
            className="rounded-[16px] border border-white/[0.08] bg-transparent p-2"
            custom={0.3}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={blockVariants}
          >
            <InsightLabel>Comfort Analysis</InsightLabel>
            <p className="m-0 text-sm leading-[1.75] text-[#CCCCCC]">
              {insights.comfortAnalysis}
            </p>
          </motion.div>

          <motion.div
            className="rounded-[16px] border border-white/[0.08] bg-transparent p-2"
            custom={0.4}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={blockVariants}
          >
            <InsightLabel>Fuel Analysis</InsightLabel>
            <p className="m-0 text-sm leading-[1.75] text-[#CCCCCC]">
              {insights.fuelAnalysis}
            </p>
          </motion.div>
        </div>

        {/* ── Divider ─────────────────────────────────────── */}
        <div className="mb-8 h-px w-full bg-white/[0.07]" />

        {/* ── Travel Risk ─────────────────────────────────── */}
        <motion.div
          className="rounded-[16px] border border-white/10 bg-white/[0.025] p-6 shadow-sm"
          custom={0.5}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={blockVariants}
        >
          <InsightLabel>Travel Risk Analysis</InsightLabel>
          <p className="m-0 text-[1.1rem] leading-[1.75] text-white">
            {insights.travelRiskAnalysis}
          </p>
        </motion.div>

        {/* ── Footer note ─────────────────────────────────── */}
        <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.18em] text-white/20">
          Interpretations are generated using a rule-based engine that explains the existing ML prediction results. No additional AI model is used.
        </p>
      </div>
    </motion.article>
  );
}

export default TripInsightsCard;
