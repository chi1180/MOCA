"use client";

import { useState } from "react";
import type { Route, RouteStop } from "@/types/api.routes.types";
import {
  LucideCalendarClock,
  LucideCheckCircle2,
  LucideLoader2,
  LucideMapPin,
  LucideUser,
  LucidePhone,
  LucideUsers,
  LucideAlertCircle,
} from "lucide-react";

interface BookingFormProps {
  selectedRoute: Route | null;
}

interface FormState {
  passengerName: string;
  passengerPhone: string;
  passengerCount: number;
  pickupStopId: string;
  dropoffStopId: string;
  requestedPickupTime: string;
  notes: string;
}

interface SubmitState {
  status: "idle" | "loading" | "success" | "error";
  message: string | null;
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toLocalDatetimeValue(isoString: string): string {
  const date = new Date(isoString);
  const yyyy = date.getFullYear();
  const MM = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${yyyy}-${MM}-${dd}T${hh}:${mm}`;
}

const INITIAL_FORM: FormState = {
  passengerName: "",
  passengerPhone: "",
  passengerCount: 1,
  pickupStopId: "",
  dropoffStopId: "",
  requestedPickupTime: "",
  notes: "",
};

export default function BookingForm({ selectedRoute }: BookingFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitState, setSubmitState] = useState<SubmitState>({
    status: "idle",
    message: null,
  });

  // order順にソートした全停留所
  const stops: RouteStop[] = [...(selectedRoute?.route_data?.stops ?? [])].sort(
    (a, b) => a.order - b.order,
  );

  const selectedPickup = stops.find((s) => s.point_id === form.pickupStopId);
  const selectedDropoff = stops.find((s) => s.point_id === form.dropoffStopId);

  // ability から乗車可能か・降車可能かを判定するヘルパー
  const canPickup = (stop: RouteStop) =>
    stop.ability === "get_on" || stop.ability === "get_on_off";
  const canDropoff = (stop: RouteStop) =>
    stop.ability === "get_off" || stop.ability === "get_on_off";

  // 停留所クリック時の選択ロジック
  const handleStopClick = (stop: RouteStop) => {
    // 乗車地未選択 → 乗車地を選択（乗車可能な停留所のみ）
    if (!form.pickupStopId) {
      if (!canPickup(stop)) return;
      setForm((prev) => ({
        ...prev,
        pickupStopId: stop.point_id,
        dropoffStopId: "",
        requestedPickupTime: toLocalDatetimeValue(stop.scheduled_departure),
      }));
      return;
    }

    // 乗車地と同じ停留所をクリック → リセット
    if (stop.point_id === form.pickupStopId) {
      setForm((prev) => ({
        ...prev,
        pickupStopId: "",
        dropoffStopId: "",
        requestedPickupTime: "",
      }));
      return;
    }

    // 降車地未選択 → 降車地を選択（降車可能かつ乗車地より後）
    if (!form.dropoffStopId) {
      if (!canDropoff(stop)) return;
      if (stop.order <= (selectedPickup?.order ?? Infinity)) return;
      setForm((prev) => ({ ...prev, dropoffStopId: stop.point_id }));
      return;
    }

    // 降車地と同じ停留所をクリック → 降車地のみリセット
    if (stop.point_id === form.dropoffStopId) {
      setForm((prev) => ({ ...prev, dropoffStopId: "" }));
      return;
    }

    // 両方選択済みで別の停留所 → 乗車地から再選択（乗車可能な停留所のみ）
    if (canPickup(stop)) {
      setForm((prev) => ({
        ...prev,
        pickupStopId: stop.point_id,
        dropoffStopId: "",
        requestedPickupTime: toLocalDatetimeValue(stop.scheduled_departure),
      }));
    }
  };

  // 各停留所の表示状態
  type StopState =
    | "pickup-selected"
    | "dropoff-selected"
    | "in-range"
    | "pickup-candidate"
    | "dropoff-candidate"
    | "disabled";

  const getStopState = (stop: RouteStop): StopState => {
    if (stop.point_id === form.pickupStopId) return "pickup-selected";
    if (stop.point_id === form.dropoffStopId) return "dropoff-selected";

    const pickupOrder = selectedPickup?.order ?? null;
    const dropoffOrder = selectedDropoff?.order ?? null;

    if (
      pickupOrder !== null &&
      dropoffOrder !== null &&
      stop.order > pickupOrder &&
      stop.order < dropoffOrder
    ) {
      return "in-range";
    }

    if (!form.pickupStopId) {
      return canPickup(stop) ? "pickup-candidate" : "disabled";
    }

    if (!form.dropoffStopId) {
      if (canDropoff(stop) && stop.order > (pickupOrder ?? Infinity)) {
        return "dropoff-candidate";
      }
      return "disabled";
    }

    // 両方選択済み：乗車可能な停留所のみクリック可能
    return canPickup(stop) ? "pickup-candidate" : "disabled";
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "passengerCount" ? Number(value) : value,
    }));
  };

  const validate = (): string | null => {
    if (!form.passengerName.trim()) return "お名前を入力してください";
    if (!form.passengerPhone.trim()) return "電話番号を入力してください";
    if (!form.pickupStopId) return "乗車地を選択してください";
    if (!form.dropoffStopId) return "降車地を選択してください";
    if (form.pickupStopId === form.dropoffStopId)
      return "乗車地と降車地は異なる地点を選択してください";
    const pickupOrder =
      stops.find((s) => s.point_id === form.pickupStopId)?.order ?? 0;
    const dropoffOrder =
      stops.find((s) => s.point_id === form.dropoffStopId)?.order ?? 0;
    if (dropoffOrder <= pickupOrder)
      return "降車地は乗車地より後の停留所を選択してください";
    if (!form.requestedPickupTime) return "希望乗車時刻を入力してください";
    if (form.passengerCount < 1) return "乗車人数は1名以上です";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setSubmitState({ status: "error", message: validationError });
      return;
    }

    setSubmitState({ status: "loading", message: null });

    try {
      // datetime-local の値を ISO 8601 (offset付き) に変換
      const pickupTimeISO = new Date(form.requestedPickupTime).toISOString();

      const body = {
        passenger_name: form.passengerName.trim(),
        passenger_phone: form.passengerPhone.trim(),
        pickup_stop_id: form.pickupStopId,
        dropoff_stop_id: form.dropoffStopId,
        requested_pickup_time: pickupTimeISO,
        passenger_count: form.passengerCount,
        assigned_route_id: selectedRoute?.id ?? null,
        notes: form.notes.trim() || null,
        status: "pending",
      };

      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error ?? "予約の送信に失敗しました");
      }

      setSubmitState({ status: "success", message: "予約が完了しました！" });
      setForm(INITIAL_FORM);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "不明なエラーが発生しました";
      setSubmitState({ status: "error", message: msg });
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setSubmitState({ status: "idle", message: null });
  };

  // ルート未選択時
  if (!selectedRoute) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-gray-400 gap-3">
        <LucideMapPin size={32} className="opacity-50" />
        <p className="text-sm text-center">
          左のリストから運行ルートを選択してください
        </p>
      </div>
    );
  }

  // 送信成功
  if (submitState.status === "success") {
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-4 text-center">
        <LucideCheckCircle2 size={48} className="text-green-500" />
        <p className="text-lg font-semibold text-gray-800">
          予約が完了しました
        </p>
        <p className="text-sm text-gray-500">
          ご予約ありがとうございます。当日スタッフがお迎えに参ります。
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="mt-2 px-5 py-2 rounded-md bg-primary text-white text-sm font-medium hover:brightness-90 transition-all"
        >
          続けて予約する
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
      {/* エラー表示 */}
      {submitState.status === "error" && submitState.message && (
        <div className="flex items-start gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
          <LucideAlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{submitState.message}</span>
        </div>
      )}

      {/* お名前 */}
      <div className="flex flex-col gap-1">
        <label
          htmlFor="passengerName"
          className="flex items-center gap-1.5 text-sm font-medium text-gray-700"
        >
          <LucideUser size={14} />
          お名前
          <span className="text-red-500 text-xs">*</span>
        </label>
        <input
          id="passengerName"
          type="text"
          name="passengerName"
          value={form.passengerName}
          onChange={handleChange}
          placeholder="山田 太郎"
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition"
        />
      </div>

      {/* 電話番号 */}
      <div className="flex flex-col gap-1">
        <label
          htmlFor="passengerPhone"
          className="flex items-center gap-1.5 text-sm font-medium text-gray-700"
        >
          <LucidePhone size={14} />
          電話番号
          <span className="text-red-500 text-xs">*</span>
        </label>
        <input
          id="passengerPhone"
          type="tel"
          name="passengerPhone"
          value={form.passengerPhone}
          onChange={handleChange}
          placeholder="090-0000-0000"
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition"
        />
      </div>

      {/* 乗降地点選択 */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
          <LucideMapPin size={14} className="text-blue-500" />
          乗降地点
          <span className="text-red-500 text-xs">*</span>
        </div>

        {/* 操作ガイド */}
        <p className="text-xs text-gray-400 leading-relaxed">
          {!form.pickupStopId
            ? "🔵 乗車する停留所をタップしてください"
            : !form.dropoffStopId
              ? "🟠 降車する停留所をタップしてください"
              : "✅ 乗降地点が選択されています（再選択するにはタップ）"}
        </p>

        {stops.length === 0 ? (
          <p className="text-xs text-gray-400 py-1">
            このルートに停留所がありません
          </p>
        ) : (
          <div className="flex flex-col rounded-md border border-gray-200 overflow-hidden">
            {stops.map((stop, idx) => {
              const state = getStopState(stop);
              const isClickable =
                state === "pickup-selected" ||
                state === "dropoff-selected" ||
                state === "pickup-candidate" ||
                state === "dropoff-candidate";

              const containerCls = [
                "relative flex items-center gap-3 px-3 py-2.5 text-sm transition-colors select-none",
                isClickable ? "cursor-pointer" : "cursor-default",
                state === "pickup-selected"
                  ? "bg-blue-50 hover:bg-blue-100"
                  : state === "dropoff-selected"
                    ? "bg-orange-50 hover:bg-orange-100"
                    : state === "in-range"
                      ? "bg-green-50"
                      : state === "pickup-candidate"
                        ? "hover:bg-blue-50"
                        : state === "dropoff-candidate"
                          ? "hover:bg-orange-50"
                          : "opacity-40",
                idx !== 0 ? "border-t border-gray-100" : "",
              ]
                .filter(Boolean)
                .join(" ");

              // 左の縦線（区間表示）
              // この停留所の「上のライン」= 1つ前の停留所との接続線
              // 乗車地点(含む) 〜 降車地点(含む) の区間を緑にする
              const pickupOrder = selectedPickup?.order ?? null;
              const dropoffOrder = selectedDropoff?.order ?? null;
              const isInGreenSegment =
                pickupOrder !== null &&
                dropoffOrder !== null &&
                stop.order > pickupOrder &&
                stop.order <= dropoffOrder;
              const lineTopCls = isInGreenSegment
                ? "bg-green-400"
                : "bg-gray-200";

              // ドット色
              const dotCls =
                state === "pickup-selected"
                  ? "bg-blue-500 ring-2 ring-blue-300"
                  : state === "dropoff-selected"
                    ? "bg-orange-500 ring-2 ring-orange-300"
                    : state === "in-range"
                      ? "bg-green-400"
                      : state === "pickup-candidate"
                        ? "bg-blue-200"
                        : state === "dropoff-candidate"
                          ? "bg-orange-200"
                          : "bg-gray-300";

              return (
                <button
                  key={stop.point_id}
                  type="button"
                  className={containerCls}
                  onClick={() => handleStopClick(stop)}
                  disabled={!isClickable}
                  aria-label={`${stop.point_name} ${state === "pickup-selected" ? "（乗車地点）" : state === "dropoff-selected" ? "（降車地点）" : ""}`}
                >
                  {/* 縦ライン + ドット */}
                  <div className="flex flex-col items-center self-stretch w-4 shrink-0">
                    {/* 上ライン */}
                    <div
                      className={`w-0.5 flex-1 ${idx === 0 ? "opacity-0" : lineTopCls}`}
                    />
                    {/* ドット */}
                    <div
                      className={`w-3 h-3 rounded-full shrink-0 ${dotCls}`}
                    />
                    {/* 下ライン */}
                    <div
                      className={`w-0.5 flex-1 ${idx === stops.length - 1 ? "opacity-0" : "bg-gray-200"}`}
                    />
                  </div>

                  {/* 停留所情報 */}
                  <div className="flex flex-col flex-1 min-w-0">
                    <span
                      className={`font-medium truncate ${
                        state === "pickup-selected"
                          ? "text-blue-700"
                          : state === "dropoff-selected"
                            ? "text-orange-700"
                            : state === "in-range"
                              ? "text-green-700"
                              : "text-gray-700"
                      }`}
                    >
                      {stop.point_name}
                    </span>
                    <span className="text-xs text-gray-400">
                      {stop.ability === "get_on_off"
                        ? `${formatTime(stop.scheduled_arrival)} 着 / ${formatTime(stop.scheduled_departure)} 発`
                        : stop.ability === "get_on"
                          ? `${formatTime(stop.scheduled_departure)} 発`
                          : `${formatTime(stop.scheduled_arrival)} 着`}
                    </span>
                  </div>

                  {/* バッジ */}
                  {state === "pickup-selected" && (
                    <span className="shrink-0 text-xs font-bold px-1.5 py-0.5 rounded bg-blue-500 text-white">
                      乗車
                    </span>
                  )}
                  {state === "dropoff-selected" && (
                    <span className="shrink-0 text-xs font-bold px-1.5 py-0.5 rounded bg-orange-500 text-white">
                      降車
                    </span>
                  )}
                  {state === "pickup-candidate" && (
                    <span className="shrink-0 text-xs text-blue-400">
                      乗車↑
                    </span>
                  )}
                  {state === "dropoff-candidate" && (
                    <span className="shrink-0 text-xs text-orange-400">
                      降車↑
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 希望乗車時刻 */}
      <div className="flex flex-col gap-1">
        <label
          htmlFor="requestedPickupTime"
          className="flex items-center gap-1.5 text-sm font-medium text-gray-700"
        >
          <LucideCalendarClock size={14} />
          希望乗車時刻
          <span className="text-red-500 text-xs">*</span>
        </label>
        <input
          id="requestedPickupTime"
          type="datetime-local"
          name="requestedPickupTime"
          value={form.requestedPickupTime}
          onChange={handleChange}
          min={
            selectedPickup
              ? toLocalDatetimeValue(selectedPickup.scheduled_arrival)
              : undefined
          }
          max={
            selectedPickup
              ? toLocalDatetimeValue(selectedPickup.scheduled_departure)
              : undefined
          }
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition"
        />
        {selectedPickup && (
          <p className="text-xs text-gray-400">
            目安：{formatTime(selectedPickup.scheduled_arrival)} 〜{" "}
            {formatTime(selectedPickup.scheduled_departure)}
          </p>
        )}
      </div>

      {/* 乗車人数 */}
      <div className="flex flex-col gap-1">
        <label
          htmlFor="passengerCount"
          className="flex items-center gap-1.5 text-sm font-medium text-gray-700"
        >
          <LucideUsers size={14} />
          乗車人数
          <span className="text-red-500 text-xs">*</span>
        </label>
        <input
          id="passengerCount"
          type="number"
          name="passengerCount"
          value={form.passengerCount}
          onChange={handleChange}
          min={1}
          max={20}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition"
        />
      </div>

      {/* 備考 */}
      <div className="flex flex-col gap-1">
        <label htmlFor="notes" className="text-sm font-medium text-gray-700">
          備考（任意）
        </label>
        <textarea
          id="notes"
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows={2}
          placeholder="車椅子使用など、特記事項があればご記入ください"
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition resize-none"
        />
      </div>

      {/* 送信ボタン */}
      <button
        type="submit"
        disabled={submitState.status === "loading"}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-md bg-primary text-white font-semibold text-sm hover:brightness-90 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitState.status === "loading" ? (
          <>
            <LucideLoader2 size={16} className="animate-spin" />
            送信中...
          </>
        ) : (
          "予約する"
        )}
      </button>
    </form>
  );
}
