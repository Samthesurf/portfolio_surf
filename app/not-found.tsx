import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HeaderNav from "../components/HeaderNav";
import AnimatedText from "../components/AnimatedText";

export const metadata: Metadata = {
  title: "Page not found",
  description:
    "The page you are looking for does not exist on Samuel Surf's portfolio. Head back home or explore his projects and blog.",
  robots: {
    index: false,
    follow: true,
  },
};

const quickLinks = [
  { name: "About", href: "/about" },
  { name: "Projects", href: "/#projects" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/#contact" },
];

const agentLinks = [
  { name: "Sitemap", href: "/sitemap.xml" },
  { name: "llms.txt", href: "/llms.txt" },
  { name: "llms-full.txt", href: "/llms-full.txt" },
];

export default function NotFound() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-white text-slate-900 transition-colors duration-300 selection:bg-blue-500/30 selection:text-blue-200 dark:bg-[#030303] dark:text-white">
      <HeaderNav />

      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 pb-10 pt-32 text-center sm:px-6">
        {/* Blue 3D map pin */}
        <div className="animate-fade-up mb-7 sm:mb-9">
          <Image
            src="/assets/3d/map-pin-blue.webp"
            alt=""
            width={512}
            height={512}
            priority
            className="h-28 w-28 drop-shadow-[0_18px_28px_rgba(59,130,246,0.35)] sm:h-36 sm:w-36 lg:h-40 lg:w-40"
          />
        </div>

        {/* Signature script accent, mirrors the hero */}
        <div className="animate-fade-up mb-3" style={{ animationDelay: "0.1s" }}>
          <AnimatedText
            text="Looks like you've drifted off course."
            className="font-rubik-wet-paint text-xl text-blue-500 dark:text-blue-400 sm:text-2xl md:text-3xl"
            staggerDuration={0.035}
          />
        </div>

        {/* Giant 404 */}
        <p
          aria-hidden="true"
          className="text-gradient animate-fade-up mb-1 select-none text-[clamp(5.5rem,26vw,11rem)] font-bold leading-none tracking-tighter"
          style={{ animationDelay: "0.18s" }}
        >
          404
        </p>

        <h1
          className="animate-fade-up mb-3 text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl"
          style={{ animationDelay: "0.26s" }}
        >
          This page doesn&apos;t exist.
        </h1>

        <p
          className="animate-fade-up mb-8 max-w-md text-base leading-relaxed text-slate-500 dark:text-gray-400 sm:text-lg"
          style={{ animationDelay: "0.34s" }}
        >
          The page you&apos;re looking for may have been moved, renamed, or never
          existed. Let&apos;s get you back on track.
        </p>

        {/* CTAs */}
        <div
          className="animate-fade-up flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-5"
          style={{ animationDelay: "0.42s" }}
        >
          <Link
            href="/"
            className="w-full rounded-full bg-slate-900 px-7 py-3 text-base font-bold text-white shadow-[0_0_10px_rgba(0,0,0,0.1)] transition-all hover:bg-slate-700 active:scale-95 sm:w-auto sm:px-8 sm:py-3.5 dark:bg-white dark:text-black dark:shadow-[0_0_10px_rgba(255,255,255,0.2)] dark:hover:bg-gray-200"
          >
            Back to home
          </Link>
          <Link
            href="/#projects"
            className="group flex w-full items-center justify-center gap-2 rounded-full border border-slate-900 px-7 py-3 text-base font-semibold text-slate-900 backdrop-blur-sm transition-all hover:border-slate-900 hover:bg-slate-100 active:scale-95 sm:w-auto sm:px-8 sm:py-3.5 dark:border-white/10 dark:text-white dark:hover:border-white/30 dark:hover:bg-white/5"
          >
            Explore projects
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {/* Quick links */}
        <nav
          aria-label="Popular pages"
          className="animate-fade-up mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
          style={{ animationDelay: "0.5s" }}
        >
          {quickLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-blue-500/60 hover:text-blue-600 dark:border-white/10 dark:text-gray-300 dark:hover:border-blue-400/60 dark:hover:text-blue-400"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Agent-friendly index for crawlers — visible but subtle */}
        <nav
          aria-label="Agent index"
          className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
          style={{ animationDelay: "0.54s" }}
        >
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-gray-500">
            For agents:
          </span>
          {agentLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="rounded-full border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:border-blue-500/60 hover:text-blue-600 dark:border-white/15 dark:text-gray-400 dark:hover:border-blue-400/60 dark:hover:text-blue-400"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <p
          className="animate-fade-up mt-auto pt-10 text-xs text-slate-400 dark:text-gray-400"
          style={{ animationDelay: "0.58s" }}
        >
          © {new Date().getFullYear()} Samuel Surf · Full Stack Developer
        </p>
      </main>
    </div>
  );
}
