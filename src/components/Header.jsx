import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';

const navLinks = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/insights', label: 'Insights' },
  { to: '/recommendations', label: 'Recommendations' },
  { to: '/history', label: 'History' }
];

function Header() {
  return (
    <motion.header
      className="sticky top-0 z-30 w-full border-b border-white/10 bg-black/75 backdrop-blur-2xl"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mx-auto flex min-h-[72px] max-w-[1240px] items-center justify-between gap-8 px-8 py-4 max-[820px]:px-5">
        <NavLink
          to="/"
          className="inline-flex min-w-0 items-center text-white no-underline"
          aria-label="TravelMind AI home"
        >
          <span
            className="mr-3 grid h-9 w-9 flex-none place-items-center rounded-xl border border-white/20 bg-white text-xs font-black text-black shadow-[0_18px_40px_rgba(255,255,255,0.08)]"
            aria-hidden="true"
          >
            TM
          </span>
          <span>
            <span className="block text-base font-black leading-none tracking-[-0.01em]">TravelMind AI</span>
          </span>
        </NavLink>

        <nav
          className="flex items-center justify-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 max-[560px]:hidden"
          aria-label="Primary navigation"
        >
          {navLinks.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive
                  ? 'rounded-full bg-white px-4 py-2 text-sm font-black text-black transition'
                  : 'rounded-full px-4 py-2 text-sm font-semibold text-[#CCCCCC] transition hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black focus-visible:outline-none'
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Mobile nav — compact icon links */}
        <nav className="hidden max-[560px]:flex items-center gap-2" aria-label="Mobile navigation">
          {navLinks.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive
                  ? 'rounded-full bg-white px-3 py-1.5 text-[11px] font-black text-black no-underline'
                  : 'rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-[#CCCCCC] no-underline'
              }
            >
              {label.slice(0, 4)}
            </NavLink>
          ))}
        </nav>
      </div>
    </motion.header>
  );
}

export default Header;
