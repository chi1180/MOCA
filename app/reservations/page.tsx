"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import SubpageHeader from "@/components/SubpageHeader";
import ReservationCard from "@/components/ReservationCard";
import type {
  ReservationWithPoints,
  ReservationStatus,
} from "@/types/api.types";
import {
  LucideCalendar,
  LucideFilter,
  LucideRefreshCw,
  LucideInbox,
  LucideBus,
  LucideX,
} from "lucide-react";

const STATUS_OPTIONS: { value: ReservationStatus | "all"; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "pending", label: "受付中" },
  { value: "confirmed", label: "確定" },
  { value: "assigned", label: "配車済" },
  { value: "completed", label: "完了" },
  { value: "cancelled", label: "キャンセル" },
];

function todayString(): string {
  return new Date().toISOString().split("T")[0];
}

function ReservationsContent() {
  const searchParams = useSearchParams();

  const [reservations, setReservations] = useState<ReservationWithPoints[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // フィルタ状態
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | "all">(
    (searchParams.get("status") as ReservationStatus | null) ?? "all",
  );
  const [dateFilter, setDateFilter] = useState<string>(
    searchParams.get("date") ?? "",
  );

  // route_id は URL パラメータから読み取るのみ（UI で変更不可）
  const routeIdFilter = searchParams.get("route_id") ?? "";

  const fetchReservations = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (dateFilter) params.set("date", dateFilter);
      if (routeIdFilter) params.set("route_id", routeIdFilter);

      const url = `/api/reservations${params.size > 0 ? `?${params.toString()}` : ""}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`予約データの取得に失敗しました (${response.status})`);
      }

      const data = await response.json();
      setReservations(data.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "不明なエラーが発生しました",
      );
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, dateFilter, routeIdFilter]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  // キャンセル後に当該予約のステータスをローカルで更新
  const handleCancelled = useCallback((id: string) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "cancelled" } : r)),
    );
  }, []);

  const handleResetFilters = () => {
    setStatusFilter("all");
    setDateFilter("");
  };

  const hasActiveFilter =
    statusFilter !== "all" || dateFilter !== "" || routeIdFilter !== "";

  // 件数サマリ
  const countByStatus = reservations.reduce<Record<string, number>>(
    (acc, r) => {
      const s = r.status ?? "unknown";
      acc[s] = (acc[s] ?? 0) + 1;
      return acc;
    },
    {},
  );

  return (
    <main className="max-w-4xl mx-auto space-y-6 pt-8 pb-16 px-4">
      {/* ページタイトル */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-gray-900">予約一覧</h1>
        <p className="text-gray-500 text-sm">
          乗車予約の確認・キャンセルができます
        </p>
      </div>

      {/* ルートIDフィルタ中バナー */}
      {routeIdFilter && (
        <div className="flex items-center justify-between gap-3 bg-primary/10 border border-primary/30 rounded-lg px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-primary font-medium">
            <LucideBus size={16} className="shrink-0" />
            <span>
              ルート{" "}
              <span className="font-mono font-bold">{routeIdFilter}</span>{" "}
              に紐づく予約を表示中
            </span>
          </div>
          <Link
            href="/reservations"
            className="flex items-center gap-1 text-xs text-primary hover:text-primary/70 border border-primary/30 rounded-md px-2 py-1 hover:bg-primary/10 transition-colors whitespace-nowrap"
          >
            <LucideX size={12} />
            解除
          </Link>
        </div>
      )}

      {/* フィルタパネル */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <LucideFilter size={15} />
          絞り込み
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {/* ステータスフィルタ */}
          <div className="flex flex-col gap-1 flex-1">
            <label className="text-xs text-gray-500 font-medium">
              ステータス
            </label>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatusFilter(value)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    statusFilter === value
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary"
                  }`}
                >
                  {label}
                  {value !== "all" && countByStatus[value] != null && (
                    <span
                      className={`ml-1 text-[10px] ${
                        statusFilter === value ? "opacity-80" : "text-gray-400"
                      }`}
                    >
                      ({countByStatus[value]})
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* 日付フィルタ */}
          <div className="flex flex-col gap-1 sm:w-52">
            <label className="text-xs text-gray-500 font-medium flex items-center gap-1">
              <LucideCalendar size={12} />
              日付で絞り込み
            </label>
            <div className="flex gap-1.5">
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="flex-1 px-2.5 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter("")}
                  className="px-2 text-xs text-gray-400 hover:text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
                  title="日付をクリア"
                >
                  ✕
                </button>
              )}
              <button
                type="button"
                onClick={() => setDateFilter(todayString())}
                className="px-2.5 py-1.5 text-xs border border-gray-200 rounded-md text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors whitespace-nowrap"
              >
                今日
              </button>
            </div>
          </div>
        </div>

        {/* フィルタリセット & 再読み込み */}
        <div className="flex items-center justify-between pt-1">
          {hasActiveFilter ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              フィルタをリセット
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={fetchReservations}
            disabled={isLoading}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary transition-colors disabled:opacity-40"
          >
            <LucideRefreshCw
              size={13}
              className={isLoading ? "animate-spin" : ""}
            />
            更新
          </button>
        </div>
      </div>

      {/* 件数表示 */}
      {!isLoading && !error && (
        <p className="text-sm text-gray-500">
          {reservations.length === 0
            ? "予約が見つかりません"
            : `${reservations.length}件の予約`}
        </p>
      )}

      {/* ローディング */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-4 border-gray-200 border-t-primary rounded-full animate-spin mx-auto" />
            <p className="text-gray-500 text-sm">読み込み中...</p>
          </div>
        </div>
      )}

      {/* エラー */}
      {error && !isLoading && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <span className="text-red-400 text-lg leading-none mt-0.5">⚠</span>
          <div className="space-y-1">
            <p className="text-red-800 text-sm font-medium">
              データの取得に失敗しました
            </p>
            <p className="text-red-600 text-xs">{error}</p>
            <button
              type="button"
              onClick={fetchReservations}
              className="mt-1 text-xs text-red-600 underline hover:text-red-800"
            >
              再試行
            </button>
          </div>
        </div>
      )}

      {/* 空状態 */}
      {!isLoading && !error && reservations.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
            <LucideInbox size={28} className="text-gray-400" />
          </div>
          <div className="space-y-1">
            <p className="text-gray-600 font-medium">予約がありません</p>
            <p className="text-gray-400 text-sm">
              {hasActiveFilter
                ? "絞り込み条件を変更してみてください"
                : "まだ予約が登録されていません"}
            </p>
          </div>
        </div>
      )}

      {/* 予約カード一覧 */}
      {!isLoading && !error && reservations.length > 0 && (
        <div className="space-y-2">
          {reservations.map((reservation) => (
            <ReservationCard
              key={reservation.id}
              reservation={reservation}
              onCancelled={handleCancelled}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default function ReservationsPage() {
  return (
    <div className="w-full h-full bg-background">
      <SubpageHeader type="reservations" />
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-16">
            <div className="text-center space-y-3">
              <div className="w-10 h-10 border-4 border-gray-200 border-t-primary rounded-full animate-spin mx-auto" />
              <p className="text-gray-500 text-sm">読み込み中...</p>
            </div>
          </div>
        }
      >
        <ReservationsContent />
      </Suspense>
    </div>
  );
}
