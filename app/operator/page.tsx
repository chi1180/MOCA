"use client";

import Button from "@/components/Button";
import Card from "@/components/Card";
import Dialog from "@/components/Dialog";
import Sidebar from "@/components/Sidebar";
import PointAdd from "@/components/PointAdd";
import PointList from "@/components/PointList";
import RouteList from "@/components/RouteList";
import SubpageHeader from "@/components/SubpageHeader";
import type { Point } from "@/types/api.points.types";
import type { Route } from "@/types/api.routes.types";
import {
  LucideAlertTriangle,
  LucideMapPin,
  LucidePlus,
  LucideRefreshCw,
  LucideRoute,
  LucideUsers,
  LucideZap,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import type { FukutomiMapRef } from "@/types/components.map.types";

function todayString(): string {
  return new Date().toISOString().split("T")[0];
}

export default function OperatorPage() {
  // ── Points state ──────────────────────────────────────────
  const [points, setPoints] = useState<Point[]>([]);
  const [isLoadingPoints, setIsLoadingPoints] = useState(true);
  const [pointsError, setPointsError] = useState<string | null>(null);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);

  // ── Routes state ──────────────────────────────────────────
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(true);
  const [routesError, setRoutesError] = useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);

  // ── UI state ──────────────────────────────────────────────
  const [tab, setTab] = useState<"points" | "routes">("points");
  const [isAddSidebarOpen, setIsAddSidebarOpen] = useState(false);
  const [isEditSidebarOpen, setIsEditSidebarOpen] = useState(false);
  const [editingPoint, setEditingPoint] = useState<Point | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingPoint, setDeletingPoint] = useState<Point | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const mapRef = useRef<FukutomiMapRef>(null);

  // ── Dynamic map import ────────────────────────────────────
  const FukutomiMap = useMemo(
    () =>
      dynamic(() => import("../../components/FukutomiMap"), {
        loading: () => (
          <div className="w-full h-full bg-slate-100 animate-pulse flex items-center justify-center">
            Loading Map...
          </div>
        ),
        ssr: false,
      }),
    [],
  );

  // ── Fetch points ──────────────────────────────────────────
  const fetchPoints = useCallback(async () => {
    setIsLoadingPoints(true);
    setPointsError(null);
    try {
      const response = await fetch("/api/points");
      const data = await response.json();
      if (data.success && data.data) {
        setPoints(data.data);
      } else {
        setPointsError(data.error || "ポイントの取得に失敗しました");
      }
    } catch {
      setPointsError("ネットワークエラーが発生しました");
    } finally {
      setIsLoadingPoints(false);
    }
  }, []);

  // ── Fetch today's routes ──────────────────────────────────
  const fetchRoutes = useCallback(async () => {
    setIsLoadingRoutes(true);
    setRoutesError(null);
    try {
      const response = await fetch(`/api/routes?date=${todayString()}`);
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setRoutes(data.data);
        // 先頭ルートを自動選択
        if (data.data.length > 0 && !selectedRouteId) {
          setSelectedRouteId(data.data[0].id);
          setSelectedRoute(data.data[0]);
        }
      } else {
        setRoutesError(data.error || "ルートの取得に失敗しました");
      }
    } catch {
      setRoutesError("ネットワークエラーが発生しました");
    } finally {
      setIsLoadingRoutes(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchPoints();
    fetchRoutes();
  }, [fetchPoints, fetchRoutes]);

  // ── Derived stats ─────────────────────────────────────────
  const todayRouteCount = routes.length;
  const activeRouteCount = routes.filter(
    (r) => r.status === "in_progress",
  ).length;

  // ── Point handlers ────────────────────────────────────────
  const handlePointSelect = useCallback((point: Point) => {
    setSelectedPointId(point.id);
  }, []);

  const handleMapPointClick = useCallback((point: Point) => {
    setSelectedPointId(point.id);
  }, []);

  const handleAddSidebarOpen = useCallback(() => setIsAddSidebarOpen(true), []);
  const handleAddSidebarClose = useCallback(
    () => setIsAddSidebarOpen(false),
    [],
  );
  const handlePointAddSubmit = useCallback(() => {
    setIsAddSidebarOpen(false);
    fetchPoints();
  }, [fetchPoints]);
  const handlePointAddCancel = useCallback(
    () => setIsAddSidebarOpen(false),
    [],
  );

  const handleEditSidebarOpen = useCallback((point: Point) => {
    setEditingPoint(point);
    setIsEditSidebarOpen(true);
  }, []);
  const handleEditSidebarClose = useCallback(() => {
    setIsEditSidebarOpen(false);
    setTimeout(() => setEditingPoint(null), 300);
  }, []);
  const handlePointEditSubmit = useCallback(() => {
    setIsEditSidebarOpen(false);
    setTimeout(() => {
      setEditingPoint(null);
      fetchPoints();
    }, 300);
  }, [fetchPoints]);
  const handlePointEditCancel = useCallback(() => {
    setIsEditSidebarOpen(false);
    setTimeout(() => setEditingPoint(null), 300);
  }, []);

  const handleDeleteDialogOpen = useCallback((point: Point) => {
    setDeletingPoint(point);
    setIsDeleteDialogOpen(true);
  }, []);
  const handleDeleteDialogClose = useCallback(() => {
    setIsDeleteDialogOpen(false);
    setTimeout(() => setDeletingPoint(null), 300);
  }, []);
  const handleCancelDelete = useCallback(() => {
    setIsDeleteDialogOpen(false);
    setTimeout(() => setDeletingPoint(null), 300);
  }, []);
  const handleConfirmDelete = useCallback(async () => {
    if (!deletingPoint) return;
    setIsDeleting(true);
    const loadingToast = toast.loading("ポイントを削除中...");
    try {
      const response = await fetch(`/api/points/${deletingPoint.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      toast.dismiss(loadingToast);
      if (!response.ok) {
        toast.error(result.error || "ポイントの削除に失敗しました");
        return;
      }
      toast.success(result.message || "ポイントが正常に削除されました");
      if (selectedPointId === deletingPoint.id) setSelectedPointId(null);
      setIsDeleteDialogOpen(false);
      setTimeout(() => {
        setDeletingPoint(null);
        fetchPoints();
      }, 300);
    } catch {
      toast.dismiss(loadingToast);
      toast.error("ネットワークエラーが発生しました");
    } finally {
      setIsDeleting(false);
    }
  }, [deletingPoint, selectedPointId, fetchPoints]);

  // ── Route handlers ────────────────────────────────────────
  const handleRouteSelect = useCallback((route: Route) => {
    setSelectedRouteId(route.id);
    setSelectedRoute(route);
  }, []);

  // タブ切り替え時にマップ状態をリセット
  const handleTabChange = useCallback((next: "points" | "routes") => {
    setTab(next);
    if (next === "routes") {
      setSelectedPointId(null);
    } else {
      setSelectedRoute(null);
      setSelectedRouteId(null);
    }
    // マップサイズ再計算
    setTimeout(() => mapRef.current?.invalidateSize(), 50);
  }, []);

  // ── TopCards ──────────────────────────────────────────────
  const cardData = [
    {
      description: "登録ポイント",
      color: "#155dfc",
      icon: LucideMapPin,
      value: isLoadingPoints ? "…" : points.length.toString(),
    },
    {
      description: "今日の運行ルート",
      color: "#9810fa",
      icon: LucideRoute,
      value: isLoadingRoutes ? "…" : todayRouteCount.toString(),
    },
    {
      description: "運行中ルート",
      color: "#f59e0b",
      icon: LucideZap,
      value: isLoadingRoutes ? "…" : activeRouteCount.toString(),
    },
    {
      description: "アクティブユーザ",
      color: "#10b981",
      icon: LucideUsers,
      value: "120+",
    },
  ];

  return (
    <div className="w-full h-full bg-background">
      {/* ── ADD SIDEBAR ── */}
      <Sidebar
        isOpen={isAddSidebarOpen}
        onClose={handleAddSidebarClose}
        title="新規ポイント追加"
      >
        <PointAdd
          mode="create"
          onSubmit={handlePointAddSubmit}
          onCancel={handlePointAddCancel}
          isOpen={isAddSidebarOpen}
        />
      </Sidebar>

      {/* ── EDIT SIDEBAR ── */}
      <Sidebar
        isOpen={isEditSidebarOpen}
        onClose={handleEditSidebarClose}
        title="ポイント編集"
      >
        {editingPoint && (
          <PointAdd
            mode="edit"
            editPoint={editingPoint}
            onSubmit={handlePointEditSubmit}
            onCancel={handlePointEditCancel}
            isOpen={isEditSidebarOpen}
          />
        )}
      </Sidebar>

      {/* ── DELETE DIALOG ── */}
      <Dialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDeleteDialogClose}
        title="ポイント削除の確認"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
            <LucideAlertTriangle
              size={24}
              className="text-red-500 shrink-0 mt-0.5"
            />
            <div>
              <p className="text-sm text-gray-700">
                以下のポイントを削除しますか？この操作は取り消せません。
              </p>
              {deletingPoint && (
                <div className="mt-3 p-3 bg-white rounded border border-red-100">
                  <p className="font-semibold text-gray-900">
                    {deletingPoint.name}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {deletingPoint.address}
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              label="キャンセル"
              onClick={handleCancelDelete}
              filled={true}
              disabled={isDeleting}
            />
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 border-red-600 border-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isDeleting ? "削除中..." : "削除する"}
            </button>
          </div>
        </div>
      </Dialog>

      {/* ── HEADER ── */}
      <SubpageHeader type="operator" />

      {/* ── MAIN ── */}
      <main className="max-w-7xl mx-auto space-y-8 pt-8 pb-16 px-4">
        {/* TOP Cards */}
        <section className="flex items-center justify-between gap-4">
          {cardData.map((card, index) => (
            <Card key={index.toString()} description={card.description}>
              <div className="flex items-center justify-between">
                <span
                  className="text-3xl font-semibold"
                  style={{ color: card.color }}
                >
                  {card.value}
                </span>
                <card.icon color={card.color} size={48} opacity={0.6} />
              </div>
            </Card>
          ))}
        </section>

        {/* ── Management area ── */}
        <section className="flex justify-between gap-4">
          {/* Map */}
          <div className="w-1/2 aspect-square">
            <Card
              title="福富町マップ"
              description={
                tab === "points"
                  ? "ポイントをクリックすると詳細が表示されます"
                  : "ルートを選択すると経路が表示されます"
              }
              icon={<LucideMapPin />}
            >
              <FukutomiMap
                ref={mapRef}
                points={tab === "points" ? points : []}
                selectedPointId={tab === "points" ? selectedPointId : null}
                onPointClick={
                  tab === "points" ? handleMapPointClick : undefined
                }
                selectedRoute={tab === "routes" ? selectedRoute : null}
              />
            </Card>
          </div>

          {/* List panel */}
          <div className="w-1/2 flex flex-col gap-8">
            {/* Tab buttons */}
            <div className="w-full flex gap-2">
              <Button
                label="ポイント管理"
                type="button"
                filled={tab !== "points"}
                onClick={() => handleTabChange("points")}
                icon={<LucideMapPin size={18} />}
              />
              <Button
                label="ルート管理"
                type="button"
                filled={tab !== "routes"}
                onClick={() => handleTabChange("routes")}
                icon={<LucideRoute size={18} />}
              />
            </div>

            {/* Card */}
            <div className="w-full h-full">
              <Card
                title={tab === "points" ? "ポイント一覧" : "今日のルート一覧"}
                description={
                  tab === "points"
                    ? "福富町内の乗降ポイント管理"
                    : `${todayString()} の運行ルート（${todayRouteCount}件）`
                }
                operation={
                  tab === "points" ? (
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        filled={true}
                        onClick={fetchPoints}
                        icon={
                          <LucideRefreshCw
                            size={18}
                            className={isLoadingPoints ? "animate-spin" : ""}
                          />
                        }
                      />
                      <Button
                        label="新規追加"
                        type="button"
                        filled={false}
                        onClick={handleAddSidebarOpen}
                        icon={<LucidePlus />}
                      />
                    </div>
                  ) : (
                    <Button
                      type="button"
                      filled={true}
                      onClick={fetchRoutes}
                      icon={
                        <LucideRefreshCw
                          size={18}
                          className={isLoadingRoutes ? "animate-spin" : ""}
                        />
                      }
                    />
                  )
                }
              >
                {tab === "points" ? (
                  <PointList
                    points={points}
                    selectedPointId={selectedPointId}
                    onPointSelect={handlePointSelect}
                    onPointEdit={handleEditSidebarOpen}
                    onPointDelete={handleDeleteDialogOpen}
                    isLoading={isLoadingPoints}
                    error={pointsError}
                  />
                ) : (
                  <RouteList
                    routes={routes}
                    selectedRouteId={selectedRouteId}
                    onRouteSelect={handleRouteSelect}
                    isLoading={isLoadingRoutes}
                    error={routesError}
                    showOperatorLink
                  />
                )}
              </Card>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
