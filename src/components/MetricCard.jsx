import { motion } from 'framer-motion';

function MetricCard({ label, value }) {
  return (
    <motion.article
      className="min-h-[150px] rounded-[20px] border border-white/10 bg-white/[0.035] p-6 shadow-[0_24px_70px_rgba(255,255,255,0.035)] backdrop-blur-xl"
      variants={{
        hidden: { opacity: 0, y: 24 },
        visible: { opacity: 1, y: 0 }
      }}
      whileHover={{ y: -6, scale: 1.015, borderColor: 'rgba(255,255,255,0.28)' }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="mb-5 block text-sm font-semibold text-[#888888]">{label}</span>
      <strong className="text-4xl font-black tracking-[-0.04em] text-white">{value}</strong>
    </motion.article>
  );
}

export default MetricCard;
