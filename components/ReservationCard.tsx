"use client";

import { useState } from "react";
import {
  LucideUser,
  LucidePhone,
  LucideUsers,
  LucideMapPin,
  LucideClock,
  LucideCalendarClock,
  LucideFileText,
  LucideChevronDown,
  LucideTrash2,
  LucideLoader2,
  LucideAlertCircle,
} from "lucide-react";
import type { ReservationWithPoints } from "@/types/api.types";
import type { ReservationStatus } from "@/types/api.types";

interface ReservationCardProps {
  reservation: ReservationWithPoints;
  onCancelled?: (id: string) => void;
}

function getStatusLabel(status: string | null): string {
  switch (status) {
    case "pending":
      return "受付中";
    case "confirmed":
      return "確定";
    case "assigned":
      return "配車済";
    case "completed":
      return "完了";
    case "cancelled":
      return "キャンセル";
    default:
      return status ?? "不明";
  }
}

function getStatusColor(status: string | null): string {
  switch (status) {
    case "pending":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "confirmed":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "assigned":
      return "bg-purple-100 text-purple-800 border-purple-200";
    case "completed":
      return "bg-gray-100 text-gray-700 border-gray-200";
    case "cancelled":
      return "bg-red-100 text-red-700 border-red-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

function getStatusDot(status: string | null): string {
  switch (status) {
    case "pending":
      return "bg-yellow-400";
    case "confirmed":
      return "bg-blue-500";
    case "assigned":
      return "bg-purple-500";
    case "completed":
      return "bg-gray-400";
    case "cancelled":
      return "bg-red-400";
    default:
      return "bg-gray-400";
  }
}

const CANCELLABLE_STATUSES: ReservationStatus[] = ["pending", "confirmed"];

function formatDateTime(iso: string | null): string {
  if (!iso) return "―";
  return new Date(iso).toLocaleString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(iso: string | null): string {
  if (!iso) return "―";
  return new Date(iso).toLocaleString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

export default function ReservationCard({
  reservation,
  onCancelled,
}: ReservationCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [cancelState, setCancelState] = useState<
    "idle" | "confirming" | "loading" | "error"
  >("idle");
  const [cancelError, setCancelError] = useState<string | null>(null);

  const isCancellable = CANCELLABLE_STATUSES.includes(
    reservation.status as ReservationStatus,
  );
  const isCancelled = reservation.status === "cancelled";

  const handleCancelClick = () => {
    setCancelState("confirming");
    setCancelError(null);
  };

  const handleCancelConfirm = async () => {
    setCancelState("loading");
    setCancelError(null);
    try {
      const response = await fetch(`/api/reservations/${reservation.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error ?? "キャンセルに失敗しました");
      }
      onCancelled?.(reservation.id);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "キャンセルに失敗しました";
      setCancelError(msg);
      setCancelState("error");
    }
  };

  const handleCancelAbort = () => {
    setCancelState("idle");
    setCancelError(null);
  };

  return (
    <div
      className={`w-full rounded-lg border overflow-hidden transition-all duration-300 ${
        isCancelled
          ? "border-gray-200 bg-gray-50 opacity-70"
          : isExpanded
            ? "border-primary shadow-md ring-2 ring-primary/20"
            : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
      }`}
    >
      {/* ── サマリ行（クリックで展開） ── */}
      <button
        type="button"
        onClick={() => setIsExpanded((v) => !v)}
        className="w-full p-4 text-left hover:bg-gray-50/60 transition-colors"
      >
        <div className="flex items-center gap-3">
          {/* ステータスドット */}
          <div
            className={`shrink-0 w-2.5 h-2.5 rounded-full mt-0.5 ${getStatusDot(reservation.status)}`}
          />

          {/* メイン情報 */}
          <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-y-1 gap-x-4">
            {/* 乗客名 ＆ ステータスバッジ */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-gray-900 truncate">
                {reservation.passenger_name}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium border shrink-0 ${getStatusColor(reservation.status)}`}
              >
                {getStatusLabel(reservation.status)}
              </span>
            </div>

            {/* 乗車時刻 */}
            <div className="flex items-center gap-1 text-sm text-gray-500 sm:justify-end">
              <LucideCalendarClock size={13} className="shrink-0" />
              <span className="whitespace-nowrap">
                {formatDateTime(reservation.requested_pickup_time)}
              </span>
            </div>

            {/* ルート概要（乗車地 → 降車地） */}
            <div className="flex items-center gap-1 text-sm text-gray-600 col-span-full">
              <LucideMapPin size={13} className="shrink-0 text-blue-500" />
              <span className="truncate">
                {reservation.pickup_point?.name ?? "―"}
              </span>
              <span className="text-gray-400 mx-1">→</span>
              <LucideMapPin size={13} className="shrink-0 text-orange-500" />
              <span className="truncate">
                {reservation.dropoff_point?.name ?? "―"}
              </span>
            </div>
          </div>

          {/* 展開シェブロン */}
          <div
            className={`shrink-0 transition-transform duration-300 text-gray-400 ${
              isExpanded ? "rotate-180" : ""
            }`}
          >
            <LucideChevronDown size={18} />
          </div>
        </div>
      </button>

      {/* ── 展開詳細 ── */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-out ${
          isExpanded ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="border-t border-gray-200 p-4 space-y-4 bg-white">
          {/* 詳細グリッド */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {/* 乗客名 */}
            <div className="flex items-start gap-2">
              <LucideUser
                size={15}
                className="shrink-0 text-gray-400 mt-0.5"
              />
              <div>
                <p className="text-xs text-gray-500 mb-0.5">乗客名</p>
                <p className="font-medium text-gray-800">
                  {reservation.passenger_name}
                </p>
              </div>
            </div>

            {/* 電話番号 */}
            <div className="flex items-start gap-2">
              <LucidePhone
                size={15}
                className="shrink-0 text-gray-400 mt-0.5"
              />
              <div>
                <p className="text-xs text-gray-500 mb-0.5">電話番号</p>
                <a
                  href={`tel:${reservation.passenger_phone}`}
                  className="font-medium text-blue-600 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {reservation.passenger_phone}
                </a>
              </div>
            </div>

            {/* 乗車人数 */}
            <div className="flex items-start gap-2">
              <LucideUsers
                size={15}
                className="shrink-0 text-gray-400 mt-0.5"
              />
              <div>
                <p className="text-xs text-gray-500 mb-0.5">乗車人数</p>
                <p className="font-medium text-gray-800">
                  {reservation.passenger_count ?? 1}名
                </p>
              </div>
            </div>

            {/* 希望乗車時刻 */}
            <div className="flex items-start gap-2">
              <LucideClock
                size={15}
                className="shrink-0 text-gray-400 mt-0.5"
              />
              <div>
                <p className="text-xs text-gray-500 mb-0.5">希望乗車時刻</p>
                <p className="font-medium text-gray-800">
                  {formatDateTime(reservation.requested_pickup_time)}
                </p>
              </div>
            </div>

            {/* 乗車地 */}
            <div className="flex items-start gap-2">
              <LucideMapPin
                size={15}
                className="shrink-0 text-blue-400 mt-0.5"
              />
              <div>
                <p className="text-xs text-gray-500 mb-0.5">乗車地</p>
                <p className="font-medium text-gray-800">
                  {reservation.pickup_point?.name ?? "―"}
                </p>
                {reservation.pickup_point?.address && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    {reservation.pickup_point.address}
                  </p>
                )}
              </div>
            </div>

            {/* 降車地 */}
            <div className="flex items-start gap-2">
              <LucideMapPin
                size={15}
                className="shrink-0 text-orange-400 mt-0.5"
              />
              <div>
                <p className="text-xs text-gray-500 mb-0.5">降車地</p>
                <p className="font-medium text-gray-800">
                  {reservation.dropoff_point?.name ?? "―"}
                </p>
                {reservation.dropoff_point?.address && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    {reservation.dropoff_point.address}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 備考 */}
          {reservation.notes && (
            <div className="flex items-start gap-2 text-sm">
              <LucideFileText
                size={15}
                className="shrink-0 text-gray-400 mt-0.5"
              />
              <div>
                <p className="text-xs text-gray-500 mb-0.5">備考</p>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {reservation.notes}
                </p>
              </div>
            </div>
          )}

          {/* メタ情報 */}
          <div className="text-xs text-gray-400 pt-2 border-t border-gray-100 space-y-0.5">
            <p>予約ID: {reservation.id}</p>
            <p>受付日時: {formatDate(reservation.created_at)}</p>
            {reservation.updated_at &&
              reservation.updated_at !== reservation.created_at && (
                <p>更新日時: {formatDate(reservation.updated_at)}</p>
              )}
          </div>

          {/* キャンセルエリア */}
          {isCancellable && (
            <div className="pt-2 border-t border-gray-100">
              {cancelState === "idle" && (
                <button
                  type="button"
                  onClick={handleCancelClick}
                  className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors"
                >
                  <LucideTrash2 size={14} />
                  予約をキャンセルする
                </button>
              )}

              {cancelState === "confirming" && (
                <div className="flex items-center gap-3 flex-wrap">
                  <p className="text-sm text-gray-700">
                    本当にキャンセルしますか？
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCancelConfirm}
                      className="px-3 py-1.5 rounded-md bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors"
                    >
                      キャンセルする
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelAbort}
                      className="px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 text-sm hover:bg-gray-50 transition-colors"
                    >
                      戻る
                    </button>
                  </div>
                </div>
              )}

              {cancelState === "loading" && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <LucideLoader2 size={14} className="animate-spin" />
                  処理中...
                </div>
              )}

              {cancelState === "error" && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-red-600">
                    <LucideAlertCircle size={14} />
                    {cancelError}
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelAbort}
                    className="text-xs text-gray-500 underline hover:text-gray-700"
                  >
                    閉じる
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
