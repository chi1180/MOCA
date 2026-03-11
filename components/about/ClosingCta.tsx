import Link from "next/link";

type LinkItem = {
  label: string;
  href: string;
  description: string;
  icon: string;
  external?: boolean;
};

const LINKS: LinkItem[] = [
  {
    label: "乗客画面を試す",
    href: "/",
    description: "バスの予約・ルート確認をデモ体験",
    icon: "👤",
  },
  {
    label: "事業者ダッシュボード",
    href: "/operator",
    description: "停留所・ルート・車両の管理画面",
    icon: "🏢",
  },
  {
    label: "プロジェクト",
    href: "https://github.com/chi1180/MOCA",
    description: "GitHub でコードを公開",
    icon: "📄",
    external: true,
  },
];

type StatItem = {
  value: string;
  label: string;
};

const STATS: StatItem[] = [
  { value: "5+", label: "API リソース" },
  { value: "20+", label: "エンドポイント" },
  { value: "2", label: "ユーザーロール" },
  { value: "100%", label: "OSS スタック" },
];

export default function ClosingCta() {
  return (
    <section className="w-full min-h-screen flex flex-col items-center justify-center bg-primary snap-start py-20 px-4">
      <div className="w-full max-w-4xl flex flex-col items-center gap-12">
        {/* Heading */}
        <div className="text-center flex flex-col gap-4">
          <h2 className="text-4xl font-black text-white leading-tight">
            実際に動かして
            <br />
            みてください
          </h2>
          <p className="text-base text-white/80 max-w-xl leading-relaxed">
            このデモ環境では乗客予約・ルート表示・オペレーター管理をすべて体験できます。
            <br />
            コードはすべて公開予定です。
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1 p-4 bg-white/10 rounded-xl backdrop-blur-sm"
            >
              <span className="text-3xl font-black text-white">
                {stat.value}
              </span>
              <span className="text-xs text-white/70 font-medium text-center">
                {stat.label}
              </span>
            </div>
          ))}
        </div>

        {/* CTA cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
          {LINKS.map((link) => {
            const inner = (
              <div
                key={link.label}
                className="flex flex-col items-center justify-center gap-3 p-6 bg-white rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center h-full"
              >
                <span className="text-4xl">{link.icon}</span>
                <div className="flex flex-col gap-1">
                  <span className="font-bold text-text-primary text-base leading-tight">
                    {link.label}
                  </span>
                  <span className="text-xs text-text-secondary leading-relaxed">
                    {link.description}
                  </span>
                </div>
                <span className="mt-auto text-primary text-sm font-semibold">
                  {link.external ? "開く ↗" : "開く →"}
                </span>
              </div>
            );

            return link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex"
              >
                {inner}
              </a>
            ) : (
              <Link key={link.label} href={link.href} className="flex">
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
