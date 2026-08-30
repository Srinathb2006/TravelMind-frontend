import { motion } from 'framer-motion';
import ResultCard from './ResultCard';

const formatCurrency = (value) => {
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) return '--';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(numberValue);
};

/**
 * Build the result card list only from real prediction data.
 * Returns null values as '--' so ResultCard shows its placeholder state.
 */
const formatResults = (results) => [
  {
    title: 'Fuel Used',
    value: results?.FuelUsed != null ? `${results.FuelUsed} L` : '--'
  },
  {
    title: 'Estimated Fuel Cost',
    value: results?.EstimatedFuelCost != null ? formatCurrency(results.EstimatedFuelCost) : '--'
  },
  {
    title: 'Travel Risk Score',
    value: results?.TravelRiskScore != null ? `${results.TravelRiskScore}` : '--'
  },
  {
    title: 'Travel Risk Level',
    value: results?.TravelRiskLevel ?? '--'
  },
  {
    title: 'Fatigue',
    value: results?.Fatigue ?? '--'
  },
  {
    title: 'Comfort Score',
    value: results?.ComfortScore != null ? `${results.ComfortScore}` : '--'
  },
  {
    title: 'Trip Rating',
    value: results?.TripRating ?? '--'
  }
];

function ResultsSection({ results }) {
  const resultCards = formatResults(results);

  return (
    <section id="insights" aria-label="Trip analysis results">
      <div className="mb-10">
        <span className="mb-4 block text-sm font-bold uppercase tracking-[0.22em] text-[#888888]">
          Results
        </span>
        <h2 className="m-0 text-[clamp(2rem,5vw,4rem)] font-black leading-none tracking-[-0.045em] text-white">
          Model output
        </h2>
      </div>

      {!results && (
        <motion.div
          className="rounded-[20px] border border-white/10 bg-white/[0.025] p-8 text-[#CCCCCC] backdrop-blur-xl"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="m-0 text-lg leading-8">
            Run a prediction to see model output here.
          </p>
        </motion.div>
      )}

      {results && (
        <motion.div
          className="grid grid-cols-4 gap-6 max-[1280px]:grid-cols-3 max-[820px]:grid-cols-2 max-[560px]:grid-cols-1"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1 } }
          }}
        >
          {resultCards.map((result) => (
            <ResultCard key={result.title} title={result.title} value={result.value} />
          ))}
        </motion.div>
      )}
    </section>
  );
}

export default ResultsSection;
