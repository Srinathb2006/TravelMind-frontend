import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useMemo } from 'react';

const getAnimatedParts = (value) => {
  const stringValue = String(value ?? '--');
  const match = stringValue.match(/^([^-\d]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);

  if (!match) {
    return null;
  }

  const rawNumber = match[2];
  const decimalPlaces = rawNumber.includes('.') ? rawNumber.split('.')[1].length : 0;

  return {
    prefix: match[1],
    number: Number(rawNumber.replaceAll(',', '')),
    hasGroupSeparators: rawNumber.includes(','),
    decimalPlaces,
    suffix: match[3]
  };
};

function ResultCard({ title, value, icon }) {
  const animatedParts = useMemo(() => getAnimatedParts(value), [value]);
  const motionValue = useMotionValue(animatedParts?.number ?? 0);
  const roundedValue = useTransform(motionValue, (latest) => {
    if (!animatedParts) {
      return String(value ?? '--');
    }

    const formatted = animatedParts.hasGroupSeparators
      ? new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: animatedParts.decimalPlaces,
        maximumFractionDigits: animatedParts.decimalPlaces
      }).format(latest)
      : Number.isInteger(animatedParts.number)
        ? Math.round(latest).toString()
        : latest.toFixed(2);

    return `${animatedParts.prefix}${formatted}${animatedParts.suffix}`;
  });

  useEffect(() => {
    if (!animatedParts) {
      return undefined;
    }

    motionValue.set(0);

    const controls = animate(motionValue, animatedParts.number, {
      duration: 1.15,
      ease: [0.22, 1, 0.36, 1]
    });

    return controls.stop;
  }, [animatedParts, motionValue]);

  return (
    <motion.article
      className="group relative flex min-h-[230px] min-w-0 flex-col justify-between overflow-hidden rounded-[20px] border border-white/10 bg-black p-8 shadow-[0_34px_100px_rgba(255,255,255,0.055)] backdrop-blur-xl before:absolute before:inset-0 before:rounded-[20px] before:border before:border-white/0 before:opacity-0 before:shadow-[inset_0_0_34px_rgba(255,255,255,0.12),0_0_44px_rgba(255,255,255,0.12)] before:transition before:duration-500 after:absolute after:inset-px after:rounded-[19px] after:bg-[linear-gradient(145deg,rgba(255,255,255,0.075),rgba(255,255,255,0.015)_42%,rgba(255,255,255,0.045))] after:opacity-80 after:content-[''] hover:before:border-white/25 hover:before:opacity-100 max-[640px]:min-h-[190px] max-[640px]:p-6"
      variants={{
        hidden: { opacity: 0, y: 34, scale: 0.98 },
        visible: { opacity: 1, y: 0, scale: 1 }
      }}
      whileHover={{
        y: -10,
        scale: 1.018,
        borderColor: 'rgba(255,255,255,0.34)',
        boxShadow: '0 38px 120px rgba(255,255,255,0.095)'
      }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative z-[1] flex items-start justify-between gap-5">
        <span className="block text-sm font-bold uppercase tracking-[0.2em] text-[#888888]">
          {title}
        </span>
        <div
          className="grid h-12 w-12 flex-none place-items-center rounded-2xl border border-white/15 bg-white/[0.035] text-white transition duration-500 group-hover:border-white/35 group-hover:bg-white/[0.07]"
          aria-hidden="true"
        >
          {icon || <span className="h-4 w-4 rounded-full border border-current opacity-80" />}
        </div>
      </div>

      <motion.strong
        className="relative z-[1] block min-w-0 max-w-full break-words text-[clamp(1.5rem,3vw,3.2rem)] font-black leading-[1.1] tracking-normal text-white max-[560px]:text-[clamp(1.7rem,10vw,3rem)]"
        layout
      >
        {animatedParts ? roundedValue : value}
      </motion.strong>

      <div className="relative z-[1] h-px w-full bg-gradient-to-r from-white/0 via-white/35 to-white/0 opacity-60" />
    </motion.article>
  );
}

export default ResultCard;
