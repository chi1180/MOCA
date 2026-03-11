"use client";

import { useState } from "react";

type Step = {
  id: number;
  title: string;
  description: string;
  detail: string;
  icon: string;
  color: string;
  codeSnippet: string;
  codeFile: string;
};

const STEPS: Step[] = [
  {
    id: 1,
    title: "乗客が予約を入力",
    description: "乗客はブラウザから乗降ポイント・希望時刻・人数を入力して送信",
    detail:
      "BookingForm コンポーネントが選択中のルートを受け取り、停留所の一覧を動的に表示。フォームは Zod スキーマでクライアント側でも検証されます。",
    icon: "👤",
    color: "bg-primary",
    codeSnippet: `// POST /api/reservations
{
  passenger_name: "山田太郎",
  pickup_stop_id: "uuid",
  dropoff_stop_id: "uuid",
  requested_pickup_time: "2026-01-27T09:00:00+09:00",
  passenger_count: 1
}`,
    codeFile: "app/api/reservations/route.ts",
  },
  {
    id: 2,
    title: "API Route がバリデーション",
    description:
      "Next.js Route Handler が Zod でリクエストを検証し Supabase に書き込む",
    detail:
      "validateBody() ヘルパーが JSON パースと Zod 検証を一括処理。エラー時は日本語メッセージ付きの 400 レスポンスを返します。handleSupabaseError() が DB 例外を統一フォーマットに変換。",
    icon: "⚙️",
    color: "bg-blue-600",
    codeSnippet: `// lib/api-helpers.ts
const { data, error } = await validateBody(
  request,
  ReservationCreateSchema
);
if (error) return errorResponse(error, 400);

const { data: row, error: dbErr } =
  await supabase
    .from("reservations")
    .insert(data)
    .select()
    .single();`,
    codeFile: "lib/api-helpers.ts",
  },
  {
    id: 3,
    title: "OSRM でルート最適化",
    description:
      "OpenStreetMap ベースの OSRM エンジンが停留所間の最短経路と所要時間を計算",
    detail:
      "getOrGenerateRouteData() は OSRM HTTP API を呼び出し、失敗時は generateDummyRouteData() にフォールバック。返却された GeoJSON は route_data として Supabase に保存されます。",
    icon: "🗺️",
    color: "bg-violet-600",
    codeSnippet: `// lib/osrm.ts
const url =
  \`https://router.project-osrm.org/route/v1/\` +
  \`driving/\${coords}&overview=full\` +
  \`&geometries=geojson&steps=true\`;

const res = await fetch(url);
const { routes } = await res.json();
// GeoJSON polyline → stop schedule`,
    codeFile: "lib/osrm.ts",
  },
  {
    id: 4,
    title: "Leaflet 地図に描画",
    description:
      "ルート GeoJSON と停留所マーカーをインタラクティブ地図にリアルタイム反映",
    detail:
      "FukutomiMap は SSR を避けるため dynamic import で読み込まれます。selectedRoute が変わるたびに Polyline・Marker が差し替えられ、地図が自動フィットします。",
    icon: "📍",
    color: "bg-green-600",
    codeSnippet: `// components/FukutomiMap.tsx
<MapContainer center={CENTER} zoom={13}>
  <TileLayer url={OSM_TILE_URL} />
  {selectedRoute && (
    <Polyline
      positions={routeCoords}
      color="#fa812f"
    />
  )}
  {stops.map(stop => (
    <Marker key={stop.id} position={...} />
  ))}
</MapContainer>`,
    codeFile: "components/FukutomiMap.tsx",
  },
  {
    id: 5,
    title: "オペレーターが管理・配車",
    description:
      "事業者ダッシュボードで予約確認・ルート編集・車両割り当てをリアルタイムに操作",
    detail:
      "operator ページは Points / Routes / Vehicles の CRUD を完備。変更はすべて同じ API Route 経由で Supabase に反映され、乗客側の地図にも即座に反映されます。",
    icon: "🏢",
    color: "bg-amber-500",
    codeSnippet: `// app/operator/page.tsx
// CRUD フロー: Points → Routes → Vehicles
// PUT /api/routes/:id
{
  status: "in_progress",
  vehicle_id: "uuid",
  route_data: { stops: [...] }
}`,
    codeFile: "app/operator/page.tsx",
  },
];

export default function DataFlow() {
  const [activeStep, setActiveStep] = useState<number>(1);

  const step = STEPS.find((s) => s.id === activeStep) ?? STEPS[0];

  return (
    <section className="w-full min-h-screen flex flex-col items-center justify-center bg-white snap-start py-20 px-4">
      <div className="w-full max-w-4xl flex flex-col gap-10">
        {/* Heading */}
        <div className="text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-accent/10 text-accent text-sm font-semibold mb-3">
            Data Flow
          </span>
          <h2 className="text-4xl font-black text-text-primary">
            データフロー
          </h2>
          <p className="mt-2 text-text-secondary text-base">
            予約からルート配車まで、データがどう流れるかをステップで追う
          </p>
        </div>

        {/* Step selector */}
        <div className="flex items-center justify-between gap-1">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setActiveStep(s.id)}
                className={`flex flex-col items-center gap-1.5 flex-1 min-w-0 transition-all duration-300 group`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shadow transition-all duration-300 ${
                    activeStep === s.id
                      ? `${s.color} text-white scale-110 shadow-md`
                      : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                  }`}
                >
                  {s.icon}
                </div>
                <span
                  className={`text-xs font-semibold text-center leading-tight hidden sm:block transition-colors duration-300 ${
                    activeStep === s.id ? "text-text-primary" : "text-gray-400"
                  }`}
                >
                  {s.title}
                </span>
              </button>

              {/* Connector */}
              {i < STEPS.length - 1 && (
                <div
                  className={`h-0.5 w-4 flex-shrink-0 transition-colors duration-300 ${
                    activeStep > s.id ? "bg-primary" : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Detail panel */}
        <div
          key={step.id}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn"
        >
          {/* Left: description */}
          <div className="flex flex-col gap-4 justify-center">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl text-white shadow ${step.color}`}
              >
                {step.icon}
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Step {step.id}
                </div>
                <h3 className="text-xl font-black text-text-primary leading-tight">
                  {step.title}
                </h3>
              </div>
            </div>

            <p className="text-base font-semibold text-text-primary leading-relaxed">
              {step.description}
            </p>
            <p className="text-sm text-text-secondary leading-relaxed">
              {step.detail}
            </p>

            {/* Navigation buttons */}
            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => setActiveStep((p) => Math.max(1, p - 1))}
                disabled={activeStep === 1}
                className="px-4 py-2 rounded-lg border-2 border-gray-200 text-sm font-semibold text-gray-500 hover:border-primary hover:text-primary transition-colors duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← 前へ
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveStep((p) => Math.min(STEPS.length, p + 1))
                }
                disabled={activeStep === STEPS.length}
                className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:brightness-90 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                次へ →
              </button>
            </div>
          </div>

          {/* Right: code snippet */}
          <div className="flex flex-col gap-2">
            {/* File label */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 rounded-t-lg">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500 opacity-80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-80" />
                <div className="w-3 h-3 rounded-full bg-green-500 opacity-80" />
              </div>
              <span className="text-xs text-gray-400 font-mono ml-1">
                {step.codeFile}
              </span>
            </div>
            <pre className="flex-1 bg-gray-900 text-gray-100 text-xs font-mono p-4 rounded-b-lg overflow-x-auto leading-relaxed whitespace-pre-wrap">
              <code>{step.codeSnippet}</code>
            </pre>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.35s ease both; }
      `}</style>
    </section>
  );
}
