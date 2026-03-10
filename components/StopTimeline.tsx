"use client";

import { useEffect, useRef } from "react";
import { LucideLoader2, LucideMapPinOff } from "lucide-react";
import type { RouteStop } from "@/types/api.routes.types";

interface StopTimelineProps {
  stops: RouteStop[];
  selectedStopId: string | null;
  onStopSelect: (stop: RouteStop) => void;
  isLoading?: boolean;
  error?: string | null;
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

type StopAbility = "get_on" | "get_off" | "get_on_off";

function getAbilityLabel(ability: StopAbility): string {
  switch (ability) {
    case "get_on":
      return "乗車";
    case "get_off":
      return "降車";
    case "get_on_off":
      return "乗降";
  }
}

function getAbilityColor(ability: StopAbility): string {
  switch (ability) {
    case "get_on":
      return "border-blue-400 bg-blue-50";
    case "get_off":
      return "border-orange-400 bg-orange-50";
    case "get_on_off":
      return "border-green-400 bg-green-50";
  }
}

function getAbilityDotsColor(ability: StopAbility): string {
  switch (ability) {
    case "get_on":
      return "bg-blue-500";
    case "get_off":
      return "bg-orange-500";
    case "get_on_off":
      return "bg-green-500";
  }
}

export default function StopTimeline({
  stops,
  selectedStopId,
  onStopSelect,
  isLoading = false,
  error = null,
}: StopTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedCardRef = useRef<HTMLButtonElement>(null);

  // Scroll to selected stop
  useEffect(() => {
    if (selectedStopId && selectedCardRef.current && containerRef.current) {
      selectedCardRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [selectedStopId]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500">
        <LucideLoader2 size={32} className="animate-spin mb-3" />
        <p className="text-sm">停留所情報を読み込み中...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-red-500">
        <LucideMapPinOff size={32} className="mb-3 opacity-60" />
        <p className="text-sm font-medium">エラーが発生しました</p>
        <p className="text-xs mt-1 text-gray-500">{error}</p>
      </div>
    );
  }

  // Empty state
  if (stops.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500">
        <LucideMapPinOff size={32} className="mb-3 opacity-60" />
        <p className="text-sm font-medium">停留所がありません</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex flex-col gap-0 max-h-full overflow-y-auto pr-2"
    >
      {stops.map((stop, index) => {
        const isSelected = selectedStopId === stop.point_id;
        const isLast = index === stops.length - 1;

        return (
          <button
            type="button"
            key={stop.point_id}
            onClick={() => onStopSelect(stop)}
            ref={isSelected ? selectedCardRef : null}
            className={`
              text-left p-4 transition-all duration-200 relative
              ${isSelected ? "bg-primary/5" : "hover:bg-gray-50"}
            `}
          >
            {/* Timeline connector */}
            <div className="absolute left-6 top-0 bottom-0 flex flex-col items-center">
              {/* Dot */}
              <div
                className={`
                  absolute top-4 w-4 h-4 rounded-full border-2 z-10
                  ${
                    isSelected
                      ? `${getAbilityDotsColor(stop.ability)} border-white ring-2 ring-offset-2 ring-primary`
                      : `${getAbilityDotsColor(stop.ability)} border-white`
                  }
                `}
              />

              {/* Line */}
              {!isLast && (
                <div
                  className={`
                    absolute top-8 bottom-0 w-0.5
                    ${isSelected ? "bg-primary" : "bg-gray-300"}
                  `}
                />
              )}
            </div>

            {/* Content */}
            <div className="ml-12">
              <div
                className={`
                  p-3 rounded-lg border-l-4 transition-all
                  ${getAbilityColor(stop.ability)}
                  ${isSelected ? "ring-2 ring-primary shadow-md" : ""}
                `}
              >
                {/* Stop number and name */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {stop.point_name}
                    </h4>
                    <div className="flex gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-primary text-white">
                        {getAbilityLabel(stop.ability)}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-gray-200 text-gray-800">
                        {index + 1}番目
                      </span>
                    </div>
                  </div>
                </div>

                {/* Time information */}
                <div className="space-y-1 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <span className="font-medium min-w-12">到着:</span>
                    <span className="font-mono">
                      {formatTime(stop.scheduled_arrival)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium min-w-12">出発:</span>
                    <span className="font-mono">
                      {formatTime(stop.scheduled_departure)}
                    </span>
                  </div>

                  {/* Stop duration */}
                  <div className="flex items-center gap-2 text-xs text-gray-600 mt-2 pt-2 border-t border-current border-opacity-20">
                    <span className="font-medium">停車時間:</span>
                    <span>
                      {Math.round(
                        (new Date(stop.scheduled_departure).getTime() -
                          new Date(stop.scheduled_arrival).getTime()) /
                          60000,
                      )}
                      分
                    </span>
                  </div>
                </div>

                {/* Coordinates (small) */}
                <div className="text-xs text-gray-500 mt-2 font-mono">
                  {stop.latitude.toFixed(6)}, {stop.longitude.toFixed(6)}
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
