function DashboardHeader() {
  return (
    <header className="mb-7 flex items-start justify-between gap-6 max-[800px]:block">
      <div>
        <h1 className="mb-2 text-3xl font-black text-white">TravelMind AI</h1>
        <p className="m-0 max-w-2xl leading-relaxed text-[#CCCCCC]">
          AI-powered travel analytics dashboard for route insights, passenger comfort,
          fatigue signals, fuel usage, and trip ratings.
        </p>
      </div>
      <span className="inline-block flex-none rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 font-semibold text-white max-[800px]:mt-4">
        Prototype
      </span>
    </header>
  );
}

export default DashboardHeader;
