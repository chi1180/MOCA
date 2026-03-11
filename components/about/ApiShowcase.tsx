"use client";

import { useState } from "react";

type ApiEndpoint = {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  description: string;
  responseExample: string;
};

type ApiCategory = {
  id: string;
  label: string;
  icon: string;
  color: string;
  endpoints: ApiEndpoint[];
};

const API_CATEGORIES: ApiCategory[] = [
  {
    id: "reservations",
    label: "予約",
    icon: "🎫",
    color: "bg-primary",
    endpoints: [
      {
        method: "GET",
        path: "/api/reservations?date=2026-01-27",
        description: "日付で絞り込んだ予約一覧を取得",
        responseExample: `{
  "success": true,
  "data": [
    {
      "id": "a1b2c3d4-...",
      "passenger_name": "山田太郎",
      "pickup_stop_id": "uuid",
      "dropoff_stop_id": "uuid",
      "requested_pickup_time": "2026-01-27T09:00:00+09:00",
      "passenger_count": 1,
      "status": "confirmed"
    }
  ]
}`,
      },
      {
        method: "POST",
        path: "/api/reservations",
        description:
          "新規予約を作成。Zod でバリデーション後 Supabase に書き込む",
        responseExample: `{
  "success": true,
  "data": {
    "id": "a1b2c3d4-...",
    "passenger_name": "山田太郎",
    "status": "pending",
    "created_at": "2026-01-27T08:50:00+09:00"
  },
  "message": "予約を作成しました"
}`,
      },
      {
        method: "PUT",
        path: "/api/reservations/:id",
        description:
          "予約ステータスの更新（confirmed / assigned / completed / cancelled）",
        responseExample: `{
  "success": true,
  "data": {
    "id": "a1b2c3d4-...",
    "status": "assigned",
    "updated_at": "2026-01-27T08:55:00+09:00"
  },
  "message": "予約を更新しました"
}`,
      },
    ],
  },
  {
    id: "routes",
    label: "ルート",
    icon: "🗺️",
    color: "bg-violet-600",
    endpoints: [
      {
        method: "GET",
        path: "/api/routes?date=2026-01-27",
        description: "指定日の運行ルート一覧を車両情報付きで取得",
        responseExample: `{
  "success": true,
  "data": [
    {
      "id": "r1r2r3r4-...",
      "route_date": "2026-01-27",
      "status": "planned",
      "vehicle": {
        "vehicle_number": "町バス001",
        "capacity": 9
      },
      "route_data": {
        "stops": [...],
        "total_distance_km": 8.5,
        "estimated_duration_minutes": 45
      }
    }
  ]
}`,
      },
      {
        method: "POST",
        path: "/api/routes",
        description:
          "OSRM でルートを生成し Supabase に保存。失敗時はダミーデータにフォールバック",
        responseExample: `{
  "success": true,
  "data": {
    "id": "r1r2r3r4-...",
    "status": "planned",
    "route_data": {
      "stops": [
        {
          "order": 1,
          "point_name": "役場前",
          "scheduled_arrival": "2026-01-27T09:00:00+09:00"
        }
      ],
      "total_distance_km": 8.5
    }
  }
}`,
      },
    ],
  },
  {
    id: "points",
    label: "停留所",
    icon: "📍",
    color: "bg-green-600",
    endpoints: [
      {
        method: "GET",
        path: "/api/points",
        description: "全停留所を取得。is_base_point でフィルタ可能",
        responseExample: `{
  "success": true,
  "data": [
    {
      "id": "p1p2p3p4-...",
      "name": "役場前",
      "address": "東広島市福富町",
      "latitude": 34.567,
      "longitude": 132.789,
      "ability": "get_on_off",
      "type": "departure",
      "tags": ["base", "accessible"]
    }
  ]
}`,
      },
      {
        method: "POST",
        path: "/api/points",
        description:
          "新規停留所を登録。緯度・経度・乗降能力を必須項目として検証",
        responseExample: `{
  "success": true,
  "data": {
    "id": "p1p2p3p4-...",
    "name": "コミュニティセンター前",
    "ability": "get_on_off",
    "type": "traveling"
  },
  "message": "停留所を作成しました"
}`,
      },
      {
        method: "DELETE",
        path: "/api/points/:id",
        description: "停留所を削除。関連するルートが存在する場合は 409 を返す",
        responseExample: `{
  "success": true,
  "message": "停留所を削除しました"
}

// 関連データあり → 409 Conflict
{
  "success": false,
  "error": "この停留所は既存のルートで使用されています"
}`,
      },
    ],
  },
  {
    id: "vehicles",
    label: "車両",
    icon: "🚌",
    color: "bg-amber-500",
    endpoints: [
      {
        method: "GET",
        path: "/api/vehicles?status=active",
        description: "稼働中の車両一覧を取得。vehicle_type でもフィルタ可能",
        responseExample: `{
  "success": true,
  "data": [
    {
      "id": "v1v2v3v4-...",
      "vehicle_number": "町バス001",
      "vehicle_type": "minibus",
      "capacity": 9,
      "status": "active"
    }
  ]
}`,
      },
      {
        method: "PUT",
        path: "/api/vehicles/:id",
        description: "車両情報の更新。メンテナンス中などステータス変更に使用",
        responseExample: `{
  "success": true,
  "data": {
    "id": "v1v2v3v4-...",
    "status": "maintenance",
    "updated_at": "2026-01-27T07:00:00+09:00"
  },
  "message": "車両情報を更新しました"
}`,
      },
    ],
  },
];

const METHOD_COLORS: Record<string, string> = {
  GET: "bg-emerald-100 text-emerald-700",
  POST: "bg-blue-100 text-blue-700",
  PUT: "bg-amber-100 text-amber-700",
  DELETE: "bg-red-100 text-red-700",
};

export default function ApiShowcase() {
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    API_CATEGORIES[0].id,
  );
  const [activeEndpointIndex, setActiveEndpointIndex] = useState<number>(0);

  const category =
    API_CATEGORIES.find((c) => c.id === activeCategoryId) ?? API_CATEGORIES[0];
  const endpoint = category.endpoints[activeEndpointIndex];

  const handleCategoryChange = (id: string) => {
    setActiveCategoryId(id);
    setActiveEndpointIndex(0);
  };

  return (
    <section className="w-full min-h-screen flex flex-col items-center justify-center bg-background snap-start py-20 px-4">
      <div className="w-full max-w-4xl flex flex-col gap-10">
        {/* Heading */}
        <div className="text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold mb-3">
            REST API
          </span>
          <h2 className="text-4xl font-black text-text-primary">API 設計</h2>
          <p className="mt-2 text-text-secondary text-base">
            全エンドポイントで統一されたレスポンス形式。Zod による入力検証を完備
          </p>
        </div>

        {/* Response format banner */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
            <span className="text-xl">✅</span>
            <div>
              <div className="font-bold text-emerald-800 text-sm">Success</div>
              <code className="text-xs text-emerald-700 font-mono">
                {"{ success: true, data: {...}, message?: string }"}
              </code>
            </div>
          </div>
          <div className="flex-1 flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
            <span className="text-xl">❌</span>
            <div>
              <div className="font-bold text-red-800 text-sm">Error</div>
              <code className="text-xs text-red-700 font-mono">
                {"{ success: false, error: string, details?: [...] }"}
              </code>
            </div>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 flex-wrap">
          {API_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 ${
                activeCategoryId === cat.id
                  ? `${cat.color} text-white shadow-md scale-105`
                  : "bg-white border border-gray-200 text-gray-600 hover:border-gray-400"
              }`}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Endpoint selector + detail */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Left: endpoint list */}
          <div className="flex flex-col gap-2">
            {category.endpoints.map((ep, i) => (
              <button
                key={`${activeCategoryId}-${ep.path}-${ep.method}`}
                type="button"
                onClick={() => setActiveEndpointIndex(i)}
                className={`flex flex-col items-start gap-1.5 p-3 rounded-lg border text-left transition-all duration-200 ${
                  activeEndpointIndex === i
                    ? "border-primary bg-white shadow-sm"
                    : "border-gray-100 bg-white hover:border-gray-300"
                }`}
              >
                <span
                  className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${METHOD_COLORS[ep.method]}`}
                >
                  {ep.method}
                </span>
                <span className="text-xs font-mono text-gray-700 break-all leading-tight">
                  {ep.path}
                </span>
              </button>
            ))}
          </div>

          {/* Right: detail */}
          <div
            key={`${activeCategoryId}-${activeEndpointIndex}`}
            className="md:col-span-2 flex flex-col gap-3"
            style={{ animation: "fadeIn 0.3s ease both" }}
          >
            {/* Description */}
            <div className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
              <span
                className={`px-2 py-1 rounded font-bold font-mono text-sm ${METHOD_COLORS[endpoint.method]}`}
              >
                {endpoint.method}
              </span>
              <div className="flex flex-col gap-1">
                <code className="text-sm font-mono text-text-primary break-all">
                  {endpoint.path}
                </code>
                <p className="text-sm text-text-secondary">
                  {endpoint.description}
                </p>
              </div>
            </div>

            {/* Response */}
            <div className="flex flex-col gap-0">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 rounded-t-lg">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 opacity-80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 opacity-80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500 opacity-80" />
                </div>
                <span className="text-xs text-gray-400 font-mono ml-1">
                  Response JSON
                </span>
              </div>
              <pre className="bg-gray-900 text-gray-100 text-xs font-mono p-4 rounded-b-lg overflow-x-auto leading-relaxed whitespace-pre-wrap">
                <code>{endpoint.responseExample}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}
