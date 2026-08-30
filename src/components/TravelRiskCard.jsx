import { motion } from 'framer-motion';

// ──────────────────────────────────────────────────────────────
// Risk level config — purely monochrome palette
// ──────────────────────────────────────────────────────────────
const LEVEL_CONFIG = {
  Low: {
    label: 'Low Risk',
    sublabel: 'All monitored indicators are within safe operating parameters.',
    cardBorder: 'border-white/10',
    badgeBorder: 'border-white/15',
    badgeText: 'text-white/50',
    arcColor: 'rgba(255,255,255,0.35)'
  },
  Moderate: {
    label: 'Moderate Risk',
    sublabel: 'Some factors require attention before departure.',
    cardBorder: 'border-white/20',
    badgeBorder: 'border-white/35',
    badgeText: 'text-white/75',
    arcColor: 'rgba(255,255,255,0.60)'
  },
  High: {
    label: 'High Risk',
    sublabel: 'Multiple risk factors detected. Review conditions carefully.',
    cardBorder: 'border-white/30',
    badgeBorder: 'border-white/65',
    badgeText: 'text-white/90',
    arcColor: 'rgba(255,255,255,0.85)'
  },
  Critical: {
    label: 'Critical Risk',
    sublabel: 'Dangerous conditions. Consider postponing or rerouting your trip.',
    cardBorder: 'border-white/50',
    badgeBorder: 'border-white',
    badgeText: 'text-white',
    arcColor: '#ffffff'
  }
};

// ──────────────────────────────────────────────────────────────
// SVG circular gauge
// ──────────────────────────────────────────────────────────────
function RiskGauge({ score, arcColor }) {
  const SIZE = 152;
  const CX = SIZE / 2;
  const R = 56;
  const STROKE = 7;
  const CIRCUMFERENCE = 2 * Math.PI * R;

  return (
    <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        {/* Background track */}
        <circle
          cx={CX}
          cy={CX}
          r={R}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={STROKE}
        />
        {/* Animated score arc — starts at 12 o'clock via rotate(-90) */}
        <motion.circle
          cx={CX}
          cy={CX}
          r={R}
          fill="none"
          stroke={arcColor}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          transform={`rotate(-90 ${CX} ${CX})`}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - score / 100) }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        />
      </svg>

      {/* Score label in the centre */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
        <motion.span
          className="text-[2.6rem] font-black leading-none tracking-[-0.04em] text-white"
          initial={{ opacity: 0, scale: 0.65 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {score}
        </motion.span>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
          / 100
        </span>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
// Factor score breakdown bar (thin horizontal)
// ──────────────────────────────────────────────────────────────
function ScoreBar({ score }) {
  return (
    <div className="mt-3 w-[152px]">
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/[0.07]">
        <motion.div
          className="h-full rounded-full bg-white/70"
          initial={{ width: '0%' }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
        />
      </div>
      <div className="mt-1.5 flex justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/20">0</span>
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/20">100</span>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
// Main component
// ──────────────────────────────────────────────────────────────
const itemVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: (i) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.45, delay: 0.55 + i * 0.1, ease: [0.22, 1, 0.36, 1] }
  })
};

function TravelRiskCard({ results }) {
  const score = results?.TravelRiskScore;
  const level = results?.TravelRiskLevel;
  const factors = Array.isArray(results?.RiskFactors)
    ? results.RiskFactors.filter(Boolean)
    : [];

  const hasData = score !== undefined && score !== null;
  const cfg = LEVEL_CONFIG[level] ?? LEVEL_CONFIG.Moderate;

  // ── Empty state ───────────────────────────────────────────
  if (!hasData) {
    return (
      <motion.article
        className="rounded-[20px] border border-white/10 bg-black p-8 shadow-[0_34px_100px_rgba(255,255,255,0.04)] max-[640px]:p-6"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.22 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="mb-4 text-sm font-bold uppercase tracking-[0.22em] text-[#888888]">
          Risk Assessment
        </p>
        <h2 className="m-0 mb-6 text-[clamp(2rem,5vw,3.5rem)] font-black leading-none tracking-[-0.045em] text-white">
          Travel Risk Score
        </h2>
        <div className="rounded-[16px] border border-white/10 bg-white/[0.025] p-6">
          <p className="m-0 text-lg leading-8 text-[#CCCCCC]">
            Run a prediction to generate your detailed Travel Risk Assessment.
          </p>
        </div>
      </motion.article>
    );
  }

  // ── Populated state ───────────────────────────────────────
  return (
    <motion.article
      className={`relative overflow-hidden rounded-[20px] border ${cfg.cardBorder} bg-black p-8 shadow-[0_34px_100px_rgba(255,255,255,0.055)] max-[640px]:p-6`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Corner glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-white/[0.035] blur-3xl" />

      {/* ── Header ──────────────────────────────────────────── */}
      <div className="relative z-10 mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-[#888888]">
            Risk Assessment
          </p>
          <h2 className="m-0 text-[clamp(2rem,5vw,3.5rem)] font-black leading-none tracking-[-0.04em] text-white">
            Travel Risk Score
          </h2>
        </div>

        {/* Level badge */}
        <motion.span
          className={`inline-flex items-center rounded-full border ${cfg.badgeBorder} px-5 py-2 text-xs font-black uppercase tracking-[0.2em] ${cfg.badgeText}`}
          initial={{ opacity: 0, scale: 0.75 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {cfg.label}
        </motion.span>
      </div>

      {/* ── Body ────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-wrap items-start gap-8 max-[760px]:flex-col">

        {/* Gauge + bar */}
        <div className="flex flex-col items-center">
          <RiskGauge score={score} arcColor={cfg.arcColor} />
          <ScoreBar score={score} />
        </div>

        {/* Vertical divider (desktop) */}
        <div className="hidden self-stretch border-l border-white/10 md:block" />

        {/* Factor breakdown */}
        <div className="min-w-0 flex-1">
          <p className="mb-5 text-base leading-7 text-[#CCCCCC]">
            {cfg.sublabel}
          </p>

          {factors.length > 0 && (
            <ul className="space-y-3.5" aria-label="Risk factors">
              {factors.map((factor, i) => (
                <motion.li
                  key={factor.slice(0, 40)}
                  className="flex items-start gap-3"
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  variants={itemVariants}
                >
                  {/* Bullet */}
                  <span
                    className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-white/55"
                    aria-hidden="true"
                  />
                  <span className="text-sm leading-6 text-[#CCCCCC]">{factor}</span>
                </motion.li>
              ))}
            </ul>
          )}

          {/* Factor score legend */}
          <div className="mt-7 grid grid-cols-2 gap-2 rounded-[14px] border border-white/[0.08] bg-white/[0.025] p-4 text-xs font-bold text-[#888888] max-[460px]:grid-cols-1">
            <span>Fatigue &nbsp;<span className="text-white/40">0–40 pts</span></span>
            <span>Trip Rating &nbsp;<span className="text-white/40">0–30 pts</span></span>
            <span>Comfort &nbsp;<span className="text-white/40">0–20 pts</span></span>
            <span>Weather &nbsp;<span className="text-white/40">0–10 pts</span></span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default TravelRiskCard;
