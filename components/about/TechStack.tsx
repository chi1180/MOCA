type TechItem = {
  name: string;
  description: string;
  role: string;
  color: string;
  icon: string;
  docsUrl: string;
};

const TECH_ITEMS: TechItem[] = [
  {
    name: "Next.js 16",
    description: "App Router・React Server Components・Route Handlers を活用したフルスタックフレームワーク",
    role: "フレームワーク",
    color: "bg-gray-900 text-white",
    icon: "▲",
    docsUrl: "https://nextjs.org",
  },
  {
    name: "React 19",
    description: "Server / Client Components の使い分けで、最小限の JS バンドルと高いインタラクティビティを両立",
    role: "UI ライブラリ",
    color: "bg-cyan-500 text-white",
    icon: "⚛️",
    docsUrl: "https://react.dev",
  },
  {
    name: "TypeScript",
    description: "Zod スキーマと組み合わせた End-to-End 型安全。API リクエスト・レスポンスまで型が通る",
    role: "型システム",
    color: "bg-blue-600 text-white",
    icon: "TS",
    docsUrl: "https://www.typescriptlang.org",
  },
  {
    name: "Supabase",
    description: "PostgreSQL ベースの BaaS。リアルタイム DB・Row Level Security・型生成を利用",
    role: "データベース / バックエンド",
    color: "bg-emerald-600 text-white",
    icon: "🗄️",
    docsUrl: "https://supabase.com",
  },
  {
    name: "OSRM",
    description: "Open Source Routing Machine。OpenStreetMap データを使った高速ルート最適化エンジン",
    role: "ルーティングエンジン",
    color: "bg-violet-600 text-white",
    icon: "🗺️",
    docsUrl: "http://project-osrm.org",
  },
  {
    name: "Leaflet + OSM",
    description: "軽量インタラクティブ地図ライブラリ。SSR を避けた dynamic import でクライアント専用描画",
    role: "地図 / GIS",
    color: "bg-green-600 text-white",
    icon: "📍",
    docsUrl: "https://leafletjs.com",
  },
  {
    name: "Tailwind CSS v4",
    description: "@theme による CSS 変数ベースのデザイントークン管理。カラーパレットをプロジェクト全体で一元管理",
    role: "スタイリング",
    color: "bg-sky-500 text-white",
    icon: "🎨",
    docsUrl: "https://tailwindcss.com",
  },
  {
    name: "Zod",
    description: "API ルートの入力バリデーション。スキーマからエラーメッセージを自動生成し日本語化",
    role: "バリデーション",
    color: "bg-rose-500 text-white",
    icon: "🛡️",
    docsUrl: "https://zod.dev",
  },
];

export default function TechStack() {
  return (
    <section className="w-full min-h-screen flex flex-col items-center justify-center bg-background snap-start py-20 px-4">
      <div className="w-full max-w-4xl flex flex-col gap-10">
        {/* Heading */}
        <div className="text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-secondary/20 text-text-primary text-sm font-semibold mb-3">
            Tech Stack
          </span>
          <h2 className="text-4xl font-black text-text-primary">技術スタック</h2>
          <p className="mt-2 text-text-secondary text-base">
            モダンなオープンソース技術を組み合わせたフルスタック構成
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TECH_ITEMS.map((item) => (
            <div
              key={item.name}
              className="flex gap-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300 group"
            >
              {/* Icon badge */}
              <div
                className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg shadow-sm ${item.color}`}
              >
                {item.icon}
              </div>

              {/* Text */}
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-text-primary text-base leading-tight">
                    {item.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-medium">
                    {item.role}
                  </span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-400">
          すべてオープンソース技術で構築。外部サービス依存は Supabase のみ。
        </p>
      </div>
    </section>
  );
}
