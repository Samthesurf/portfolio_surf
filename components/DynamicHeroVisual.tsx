'use client';
import dynamic from "next/dynamic";

const HeroVisual = dynamic(() => import("./HeroVisual"), {
  ssr: false,
  loading: () => <div className="h-[180px] min-h-[180px] sm:h-[240px] sm:min-h-[240px] md:h-[320px] md:min-h-[320px] lg:h-full lg:min-h-[500px] w-full animate-pulse bg-slate-100 dark:bg-white/5 rounded-3xl" aria-hidden="true" />,
});

export default HeroVisual;
