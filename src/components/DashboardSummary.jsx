import { motion } from 'framer-motion';
import MetricCard from './MetricCard';

function DashboardSummary({ results }) {
  if (!results) {
    return (
      <motion.div
        className="rounded-[20px] border border-white/10 bg-black p-8 shadow-[0_34px_100px_rgba(255,255,255,0.04)] max-[640px]:p-6"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="rounded-[16px] border border-white/10 bg-white/[0.025] p-6 text-center">
          <p className="m-0 text-lg leading-8 text-[#CCCCCC]">
            No prediction data available. Please configure and predict a trip below to view intelligent analytics.
          </p>
        </div>
      </motion.div>
    );
  }

  const metrics = [
    { label: 'Predicted Fuel Used', value: `${results.FuelUsed} L` },
    { label: 'Driver Fatigue Risk', value: results.Fatigue },
    { label: 'Comfort Score', value: `${results.ComfortScore}/100` },
    { label: 'Trip Rating', value: results.TripRating },
    { label: 'Travel Risk Score', value: `${results.TravelRiskScore}/100` },
    { label: 'Travel Risk Level', value: results.TravelRiskLevel }
  ];

  return (
    <motion.div
      className="grid grid-cols-3 gap-5 max-[1024px]:grid-cols-2 max-[520px]:grid-cols-1"
      aria-label="Travel analytics summary"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.08
          }
        }
      }}
    >
      {metrics.map((metric) => (
        <MetricCard key={metric.label} label={metric.label} value={metric.value} />
      ))}
    </motion.div>
  );
}

export default DashboardSummary;
