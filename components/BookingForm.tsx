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
  pickupStopId: string | null;
  dropoffStopId: string | null;
  requestedPickupTime: string;
  notes: string;
}

interface SubmitState {
  status: "idle" | "loading" | "success" | "error";
  message: string | null;
  fieldErrors?: Array<{
    field: string;
    message: string;
  }>;
}

const INITIAL_FORM: FormState = {
  passengerName: "",
  passengerPhone: "",
  passengerCount: 1,
  pickupStopId: null,
  dropoffStopId: null,
  requestedPickupTime: "",
  notes: "",
};

export default function BookingForm({ selectedRoute }: BookingFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitState, setSubmitState] = useState<SubmitState>({
    status: "idle",
    message: null,
  });

  // All stops sorted by order
  const stops = selectedRoute?.route_data?.stops ?? [];

  const selectedPickup = stops.find((s) => s.point_id === form.pickupStopId);
  const selectedDropoff = stops.find((s) => s.point_id === form.dropoffStopId);

  const handleStopClick = (stop: RouteStop) => {
    // If pickup stop is not yet selected, select it
    if (!form.pickupStopId) {
      setForm((prev) => ({
        ...prev,
        pickupStopId: stop.point_id,
        // Clear dropoff if it is before or equal to the new pickup stop
        dropoffStopId:
          prev.dropoffStopId !== null &&
          (stops.find((s) => s.point_id === prev.dropoffStopId)?.order ?? -1) >
            stop.order
            ? prev.dropoffStopId
            : null,
        requestedPickupTime: "",
      }));
      return;
    }

    // If pickup is selected and dropoff is not, select dropoff
    if (form.pickupStopId && !form.dropoffStopId) {
      setForm((prev) => ({
        ...prev,
        dropoffStopId: stop.point_id,
      }));
      return;
    }

    // If both are selected
    if (form.pickupStopId && form.dropoffStopId) {
      // If the same stop as pickup is clicked, deselect both
      if (stop.point_id === form.pickupStopId) {
        setForm((prev) => ({
          ...prev,
          pickupStopId: null,
          dropoffStopId: null,
          requestedPickupTime: "",
        }));
        return;
      }

      // If the same stop as dropoff is clicked, deselect dropoff
      if (stop.point_id === form.dropoffStopId) {
        setForm((prev) => ({
          ...prev,
          dropoffStopId: null,
        }));
        return;
      }

      // Otherwise, select the new pickup stop and clear dropoff
      setForm((prev) => ({
        ...prev,
        pickupStopId: stop.point_id,
        dropoffStopId: null,
        requestedPickupTime: "",
      }));
    }
  };

  type StopState =
    | "pickup-selected"
    | "dropoff-selected"
    | "pickup-candidate"
    | "dropoff-candidate"
    | "in-range"
    | "unavailable";

  const getStopState = (stop: RouteStop): StopState => {
    if (stop.point_id === form.pickupStopId) return "pickup-selected";
    if (stop.point_id === form.dropoffStopId) return "dropoff-selected";

    if (!form.pickupStopId) return "pickup-candidate";

    if (form.pickupStopId && !form.dropoffStopId) {
      if (selectedPickup && stop.order > selectedPickup.order)
        return "dropoff-candidate";
      return "unavailable";
    }

    // Both are selected
    if (
      selectedPickup &&
      selectedDropoff &&
      stop.order > selectedPickup.order &&
      stop.order < selectedDropoff.order
    ) {
      return "in-range";
    }

    return "unavailable";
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSubmitState({ status: "loading", message: null });

    try {
      // Convert datetime-local value to ISO 8601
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

      if (!response.ok) {
        // Handle server-side validation errors
        if (data.details && Array.isArray(data.details)) {
          setSubmitState({
            status: "error",
            message: data.error ?? "入力値が不正です",
            fieldErrors: data.details,
          });
          return;
        }

        throw new Error(data.error ?? "予約の送信に失敗しました");
      }

      if (!data.success) {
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

  // When no route is selected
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

  // On successful submission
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
        <div className="flex flex-col gap-2 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
          <div className="flex items-start gap-2">
            <LucideAlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{submitState.message}</span>
          </div>

          {/* フィールドごとのエラー表示 */}
          {submitState.fieldErrors && submitState.fieldErrors.length > 0 && (
            <ul className="ml-6 list-disc text-xs">
              {submitState.fieldErrors.map((err) => (
                <li key={err.field}>
                  <span className="font-medium">{err.field}:</span>{" "}
                  {err.message}
                </li>
              ))}
            </ul>
          )}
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
          required
          minLength={1}
          maxLength={100}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition invalid:border-red-500"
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
          required
          pattern="[0-9\-]{10,13}"
          minLength={10}
          maxLength={13}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition invalid:border-red-500"
        />
        <p className="text-xs text-gray-400">
          例：090-1234-5678 または 09012345678
        </p>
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
          required
          min={1}
          max={20}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition invalid:border-red-500"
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
                idx !== 0 ? "border-t border-gray-200" : "",
              ]
                .filter(Boolean)
                .join(" ");

              const dotCls =
                state === "pickup-selected"
                  ? "bg-blue-500"
                  : state === "dropoff-selected"
                    ? "bg-orange-500"
                    : state === "in-range"
                      ? "bg-green-400"
                      : state === "pickup-candidate" ||
                          state === "dropoff-candidate"
                        ? "bg-gray-300"
                        : "bg-gray-200";

              const label =
                state === "pickup-selected"
                  ? "乗車"
                  : state === "dropoff-selected"
                    ? "降車"
                    : null;

              return (
                <button
                  key={stop.point_id}
                  type="button"
                  className={containerCls}
                  onClick={() => isClickable && handleStopClick(stop)}
                  disabled={!isClickable}
                >
                  {/* 接続線 */}
                  {idx !== 0 && (
                    <div className="absolute left-4.5 top-0 w-0.5 h-2.5 bg-gray-200" />
                  )}
                  {idx !== stops.length - 1 && (
                    <div className="absolute left-4.5 bottom-0 w-0.5 h-2.5 bg-gray-200" />
                  )}

                  {/* 停留所ドット */}
                  <div
                    className={`w-3 h-3 ml-px rounded-full shrink-0 z-10 ${dotCls}`}
                  />

                  {/* 停留所名 */}
                  <span className="flex-1 font-medium text-gray-800">
                    {stop.point_name}
                  </span>

                  {/* 乗車/降車ラベル */}
                  {label && (
                    <span
                      className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
                        state === "pickup-selected"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 希望乗車時刻 */}
      {form.pickupStopId && (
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
            required
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition invalid:border-red-500"
          />
        </div>
      )}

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
          placeholder="車いす対応など特記事項があればご記入ください"
          rows={3}
          maxLength={500}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition resize-none"
        />
      </div>

      {/* 送信ボタン */}
      <button
        type="submit"
        disabled={
          submitState.status === "loading" ||
          !form.pickupStopId ||
          !form.dropoffStopId ||
          !form.requestedPickupTime
        }
        className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-md bg-primary text-white text-sm font-semibold hover:brightness-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitState.status === "loading" ? (
          <>
            <LucideLoader2 size={16} className="animate-spin" />
            送信中...
          </>
        ) : (
          "予約を申し込む"
        )}
      </button>
    </form>
  );
}
