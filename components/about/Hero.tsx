import Link from "next/link";
import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative w-full min-h-[calc(100vh-5rem)] flex flex-col items-center justify-center bg-background overflow-hidden snap-start">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-primary opacity-10" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-secondary opacity-10" />
        <div className="absolute top-1/2 left-1/4 w-48 h-48 rounded-full bg-accent opacity-5" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-8 text-center max-w-4xl">
        {/* Logo + title */}
        <div className="flex items-center gap-5">
          <div className="relative w-20 h-20 drop-shadow-lg">
            <Image
              src="/icon.png"
              alt="MOCA Icon"
              fill
              className="object-contain"
            />
          </div>
          <div className="text-left">
            <h1 className="text-6xl font-black text-text-primary tracking-tight">
              MOCA
            </h1>
            <p className="text-lg text-text-secondary font-medium">
              Mobility Coordination App
            </p>
          </div>
        </div>

        {/* Tagline */}
        <div className="flex flex-col gap-3">
          <p className="text-2xl font-bold text-text-primary leading-relaxed">
            オンデマンドバスの配車を、
            <span className="text-primary">AIと地図</span>でスマートに。
          </p>
          <p className="text-base text-text-secondary leading-relaxed max-w-2xl">
            広島県東広島市福富町を舞台に、乗客の予約からルート最適化・オペレーター管理までを
            ワンストップで実現するモビリティ調整プラットフォームです。
          </p>
        </div>

        {/* Badge row */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {[
            { label: "Next.js 16", color: "bg-gray-900 text-white" },
            { label: "TypeScript", color: "bg-blue-600 text-white" },
            { label: "Supabase", color: "bg-emerald-600 text-white" },
            { label: "OSRM", color: "bg-violet-600 text-white" },
            { label: "Leaflet", color: "bg-green-600 text-white" },
            { label: "Tailwind CSS v4", color: "bg-sky-500 text-white" },
          ].map(({ label, color }) => (
            <span
              key={label}
              className={`px-3 py-1 rounded-full text-sm font-semibold ${color} shadow-sm`}
            >
              {label}
            </span>
          ))}
        </div>

        {/* CTA buttons */}
        <div className="flex gap-4 mt-2">
          <Link
            href="/"
            className="px-6 py-3 rounded-lg bg-primary text-white font-bold text-base shadow-md hover:brightness-90 transition-all duration-300"
          >
            デモを試す →
          </Link>
          <a
            href="#architecture"
            className="px-6 py-3 rounded-lg border-2 border-primary text-primary font-bold text-base hover:bg-primary hover:text-white transition-all duration-300"
          >
            技術解説を見る ↓
          </a>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-10 flex flex-col items-center gap-2 animate-bounce">
        <span className="text-xs text-text-secondary">スクロール</span>
        <svg
          className="w-5 h-5 text-primary"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
    </section>
  );
}
