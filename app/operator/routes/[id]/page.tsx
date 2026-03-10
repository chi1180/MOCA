"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import SubpageHeader from "@/components/SubpageHeader";
import type { Route } from "@/types/api.routes.types";
import type { FukutomiMapRef } from "@/types/components.map.types";
import {
  LucideArrowLeft,
  LucideBus,
  LucideCalendarCheck,
  LucideRuler,
  LucideTimer,
  LucideMapPin,
  LucideAlertCircle,
  LucideClipboardList,
  LucideRefreshCw,
  LucideArrowRight,
  LucideUsers,
} from "lucide-react";

// ── helpers ──────────────────────────────────────────────────────────────────

function getStatusLabel(status: string): string {
  switch (status) {
    case "planned":
      return "予定中";
    case "in_progress":
      return "運行中";
    case "completed":
      return "完了";
    case "cancelled":
      return "キャンセル";
    default:
      return status;
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case "planned":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "in_progress":
      return "bg-green-100 text-green-800 border-green-200";
    case "completed":
      return "bg-gray-100 text-gray-700 border-gray-200";
    case "cancelled":
      return "bg-red-100 text-red-700 border-red-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

function getAbilityLabel(ability: string): { label: string; cls: string } {
  switch (ability) {
    case "get_on":
      return { label: "乗車のみ", cls: "bg-green-100 text-green-800" };
    case "get_off":
      return { label: "降車のみ", cls: "bg-red-100 text-red-800" };
    case "get_on_off":
      return { label: "乗降可", cls: "bg-blue-100 text-blue-800" };
    default:
      return { label: ability, cls: "bg-gray-100 text-gray-700" };
  }
}

function fmt(iso: string): string {
  return new Date(iso).toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ── component ─────────────────────────────────────────────────────────────────

export default function OperatorRouteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [route, setRoute] = useState<Route | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);

  const mapRef = useRef<FukutomiMapRef>(null);

  const FukutomiMap = useMemo(
    () =>
      dynamic(() => import("@/components/FukutomiMap"), {
        loading: () => (
          <div className="w-full h-full bg-slate-100 animate-pulse flex items-center justify-center">
            <span className="text-gray-500 text-sm">地図を読み込み中...</span>
          </div>
        ),
        ssr: false,
      }),
    [],
  );

  const fetchRoute = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/routes/${id}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "ルートの取得に失敗しました");
      }
      setRoute(data.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "不明なエラーが発生しました",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchRoute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleStopClick = (stopId: string, lat: number, lng: number) => {
    setSelectedStopId(stopId);
    mapRef.current?.flyToPoint(lat, lng, 17);
    setTimeout(() => mapRef.current?.openPopupForStop(stopId), 600);
  };

  // ── loading ──────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="w-full h-full bg-background">
        <SubpageHeader type="operator" />
        <div className="flex items-center justify-center py-32">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-4 border-gray-200 border-t-primary rounded-full animate-spin mx-auto" />
            <p className="text-gray-500 text-sm">読み込み中...</p>
          </div>
        </div>
      </div>
    );
  }

  // ── error ─────────────────────────────────────────────────────────────────

  if (error || !route) {
    return (
      <div className="w-full h-full bg-background">
        <SubpageHeader type="operator" />
        <main className="max-w-4xl mx-auto pt-12 px-4 space-y-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-start gap-4">
            <LucideAlertCircle
              size={24}
              className="text-red-500 shrink-0 mt-0.5"
            />
            <div className="space-y-2">
              <p className="font-semibold text-red-800">
                ルートの取得に失敗しました
              </p>
              <p className="text-red-600 text-sm">{error}</p>
              <button
                type="button"
                onClick={fetchRoute}
                className="mt-2 flex items-center gap-1.5 text-sm text-red-600 underline hover:text-red-800"
              >
                <LucideRefreshCw size={14} />
                再試行
              </button>
            </div>
          </div>
          <Link
            href="/operator"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary transition-colors"
          >
            <LucideArrowLeft size={16} />
            管理画面に戻る
          </Link>
        </main>
      </div>
    );
  }

  // ── main ──────────────────────────────────────────────────────────────────

  const stops = route.route_data.stops ?? [];
  const reservedStops = stops.filter((s) => s.reservation_id !== null);

  return (
    <div className="w-full min-h-full bg-background">
      <SubpageHeader type="operator" />

      <main className="max-w-7xl mx-auto pt-8 pb-20 px-4 space-y-8">
        {/* ── Breadcrumb & title ── */}
        <div className="space-y-3">
          <Link
            href="/operator"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors"
          >
            <LucideArrowLeft size={15} />
            管理画面に戻る
          </Link>

          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shrink-0">
                <LucideBus size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">ルート詳細</h1>
                <p className="text-sm text-gray-500 font-mono">{route.id}</p>
              </div>
            </div>
            <span
              className={`self-start text-sm px-3 py-1 rounded-full font-medium border ${getStatusColor(route.status)}`}
            >
              {getStatusLabel(route.status)}
            </span>
          </div>
        </div>

        {/* ── Summary cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* 運行日 */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 flex items-center gap-3 shadow-sm">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <LucideCalendarCheck size={18} className="text-primary" />
            </div>
            <div>
              <p className="text-xs text-gray-500">運行日</p>
              <p className="font-semibold text-gray-900 text-sm">
                {route.route_date}
              </p>
            </div>
          </div>

          {/* 走行距離 */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 flex items-center gap-3 shadow-sm">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <LucideRuler size={18} className="text-primary" />
            </div>
            <div>
              <p className="text-xs text-gray-500">走行距離</p>
              <p className="font-semibold text-gray-900 text-sm">
                {route.route_data.total_distance_km.toFixed(1)} km
              </p>
            </div>
          </div>

          {/* 予定時間 */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 flex items-center gap-3 shadow-sm">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <LucideTimer size={18} className="text-primary" />
            </div>
            <div>
              <p className="text-xs text-gray-500">予定時間</p>
              <p className="font-semibold text-gray-900 text-sm">
                {route.route_data.estimated_duration_minutes} 分
              </p>
            </div>
          </div>

          {/* 停車数 / 予約数 */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 flex items-center gap-3 shadow-sm">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <LucideMapPin size={18} className="text-primary" />
            </div>
            <div>
              <p className="text-xs text-gray-500">停車地点</p>
              <p className="font-semibold text-gray-900 text-sm">
                {stops.length} 箇所
                {reservedStops.length > 0 && (
                  <span className="ml-1 text-xs text-primary font-normal">
                    （予約 {reservedStops.length} 件）
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* ── Main 2-col layout ── */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left: stops timeline + reservation link */}
          <div className="lg:w-2/5 space-y-4">
            {/* Reservation link banner */}
            <Link
              href={`/reservations?route_id=${route.id}`}
              className="flex items-center justify-between gap-3 bg-primary/10 border border-primary/30 rounded-lg px-4 py-3 hover:bg-primary/20 transition-colors group"
            >
              <div className="flex items-center gap-2 text-primary font-medium text-sm">
                <LucideClipboardList size={16} />
                このルートの予約一覧を確認する
              </div>
              <LucideArrowRight
                size={16}
                className="text-primary group-hover:translate-x-0.5 transition-transform"
              />
            </Link>

            {/* Stops timeline */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                <LucideMapPin size={15} className="text-primary" />
                <h2 className="font-semibold text-gray-800 text-sm">
                  停車地点 ({stops.length} 箇所)
                </h2>
              </div>

              <div className="divide-y divide-gray-100 max-h-[520px] overflow-y-auto">
                {stops.length === 0 ? (
                  <div className="py-10 text-center text-gray-400 text-sm">
                    停車地点が登録されていません
                  </div>
                ) : (
                  stops.map((stop, idx) => {
                    const isSelected = selectedStopId === stop.point_id;
                    const { label: abilityLabel, cls: abilityCls } =
                      getAbilityLabel(stop.ability);
                    return (
                      <button
                        key={`${stop.point_id}-${idx}`}
                        type="button"
                        onClick={() =>
                          handleStopClick(
                            stop.point_id,
                            stop.latitude,
                            stop.longitude,
                          )
                        }
                        className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors ${
                          isSelected
                            ? "bg-primary/8 border-l-2 border-primary"
                            : "hover:bg-gray-50 border-l-2 border-transparent"
                        }`}
                      >
                        {/* Order badge */}
                        <div className="shrink-0 w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center mt-0.5">
                          {idx + 1}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-gray-900 text-sm truncate">
                              {stop.point_name}
                            </span>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0 ${abilityCls}`}
                            >
                              {abilityLabel}
                            </span>
                            {stop.reservation_id && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium bg-orange-100 text-orange-800 shrink-0 flex items-center gap-0.5">
                                <LucideUsers size={9} />
                                予約あり
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span>到着 {fmt(stop.scheduled_arrival)}</span>
                            <span className="text-gray-300">|</span>
                            <span>出発 {fmt(stop.scheduled_departure)}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Meta info */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm px-4 py-3 space-y-1 text-xs text-gray-400">
              <p>
                作成日時: {new Date(route.created_at).toLocaleString("ja-JP")}
              </p>
              <p>
                更新日時: {new Date(route.updated_at).toLocaleString("ja-JP")}
              </p>
              {route.vehicle_id && <p>車両 ID: {route.vehicle_id}</p>}
            </div>
          </div>

          {/* Right: map */}
          <div className="lg:w-3/5 h-[520px] lg:h-auto min-h-[400px] rounded-lg border border-gray-200 overflow-hidden shadow-sm">
            <FukutomiMap ref={mapRef} selectedRoute={route} />
          </div>
        </div>
      </main>
    </div>
  );
}
