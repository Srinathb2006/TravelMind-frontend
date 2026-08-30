import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';

const emptyRecommendationText = 'No specific recommendations. Your trip conditions look good.';

function AITravelAdvisor({ recommendations = [] }) {
  const fullText = useMemo(() => {
    const recommendationItems = Array.isArray(recommendations)
      ? recommendations.filter(Boolean)
      : [];

    return recommendationItems.length > 0
      ? recommendationItems.join('\n')
      : emptyRecommendationText;
  }, [recommendations]);
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    setDisplayedText('');

    let index = 0;
    const intervalId = window.setInterval(() => {
      index += 1;
      setDisplayedText(fullText.slice(0, index));

      if (index >= fullText.length) {
        window.clearInterval(intervalId);
      }
    }, 28);

    return () => window.clearInterval(intervalId);
  }, [fullText]);

  return (
    <motion.article
      className="relative overflow-hidden rounded-[20px] border border-white/10 bg-black p-8 shadow-[0_34px_100px_rgba(255,255,255,0.055)] max-[640px]:p-6"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{
        y: -6,
        borderColor: 'rgba(255,255,255,0.28)',
        boxShadow: '0 38px 120px rgba(255,255,255,0.08)'
      }}
    >
      <div className="absolute inset-px rounded-[19px] bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.09),transparent_34%),linear-gradient(145deg,rgba(255,255,255,0.055),rgba(255,255,255,0.012))]" />

      <div className="relative z-[1]">
        <div className="mb-8 flex items-center justify-between gap-4 max-[560px]:block">
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.22em] text-[#888888]">
              Rule-Based Advisor
            </p>
            <h2 className="m-0 text-[clamp(2rem,5vw,4rem)] font-black leading-none tracking-[-0.045em] text-white">
              Overall Trip Assessment
            </h2>
          </div>

          <span className="inline-flex rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#CCCCCC] max-[560px]:mt-5">
            Live advisory
          </span>
        </div>

        <div className="min-h-[184px] rounded-[20px] border border-white/10 bg-black/70 p-6 font-mono text-base leading-8 text-[#CCCCCC] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] max-[640px]:p-5">
          <p className="m-0 whitespace-pre-line">
            {displayedText}
            <motion.span
              className="ml-1 inline-block h-5 w-2 translate-y-1 bg-white"
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden="true"
            />
          </p>
        </div>
      </div>
    </motion.article>
  );
}

export default AITravelAdvisor;
