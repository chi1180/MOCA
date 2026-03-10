"use client";

import { useEffect, useState } from "react";
import Card from "./Card";
import BookingForm from "./BookingForm";
import RouteList from "./RouteList";
import dynamic from "next/dynamic";
import { LucideMap } from "lucide-react";
import { useMemo, useRef } from "react";
import type { Route } from "@/types/api.routes.types";
import type { FukutomiMapRef } from "@/types/components.map.types";

export default function Booking() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mapRef = useRef<FukutomiMapRef>(null);

  const FukutomiMap = useMemo(
    () =>
      dynamic(() => import("./FukutomiMap"), {
        loading: () => (
          <div className="w-full h-full bg-slate-100 animate-pulse flex items-center justify-center">
            Loading Map...
          </div>
        ),
        ssr: false,
      }),
    [],
  );

  // ルートデータを取得
  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // 今日の日付を取得 (YYYY-MM-DD形式)
        const today = new Date();
        const dateStr = today.toISOString().split("T")[0];

        const response = await fetch(`/api/routes?date=${dateStr}`);

        if (!response.ok) {
          throw new Error("ルートデータの取得に失敗しました");
        }

        const data = await response.json();

        if (data.success && Array.isArray(data.data)) {
          setRoutes(data.data);
          // 最初のルートを自動選択
          if (data.data.length > 0) {
            setSelectedRouteId(data.data[0].id);
            setSelectedRoute(data.data[0]);
          }
        } else {
          setRoutes([]);
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "不明なエラーが発生しました";
        setError(errorMessage);
        console.error("Error fetching routes:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoutes();
  }, []);

  const handleRouteSelect = (route: Route) => {
    setSelectedRouteId(route.id);
    setSelectedRoute(route);
  };

  return (
    <div className="flex gap-6 w-full h-full min-h-0">
      {/* 左：マップ（高さいっぱいに広がる） */}
      <div className="flex-1 min-w-0 min-h-0">
        <Card
          title="福富町マップ"
          description="運行ルートと停留所を地図で確認できます"
          icon={<LucideMap />}
        >
          <div className="rounded-md overflow-hidden h-full">
            <FukutomiMap ref={mapRef} selectedRoute={selectedRoute} />
          </div>
        </Card>
      </div>

      {/* 右：操作パネル（内部スクロール） */}
      <div className="flex-1 min-w-0 h-full flex gap-2 overflow-hidden">
        {/* STEP 1：ルート選択 */}
        <div className="flex flex-col flex-1 min-w-0 min-h-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-2 px-1">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-white text-xs font-bold">
              1
            </span>
            <span className="text-sm font-semibold text-gray-600">
              運行ルートを選択
            </span>
          </div>
          <Card title="今日の運行ルート" description="利用するルートを選択">
            <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
              <RouteList
                routes={routes}
                selectedRouteId={selectedRouteId}
                onRouteSelect={handleRouteSelect}
                isLoading={isLoading}
                error={error}
              />
            </div>
          </Card>
        </div>

        {/* STEP 2：予約フォーム */}
        <div className="flex flex-col flex-1 min-w-0 min-h-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-2 px-1">
            <span
              className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold
 transition-colors ${
   selectedRoute ? "bg-primary text-white" : "bg-gray-200 text-gray-400"
 }`}
            >
              2
            </span>
            <span
              className={`text-sm font-semibold transition-colors ${
                selectedRoute ? "text-gray-600" : "text-gray-400"
              }`}
            >
              乗車予約を入力
            </span>
          </div>
          <Card title="乗車予約" description="乗降ポイントと希望時刻を入力">
            <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
              <BookingForm selectedRoute={selectedRoute} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
