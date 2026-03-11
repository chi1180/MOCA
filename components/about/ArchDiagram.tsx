"use client";

import { useEffect, useRef, useState } from "react";

type Node = {
  id: string;
  label: string;
  sublabel?: string;
  color: string;
  textColor: string;
  x: number; // percent
  y: number; // percent
  icon: string;
};

type Edge = {
  from: string;
  to: string;
  label: string;
  animated?: boolean;
};

const NODES: Node[] = [
  {
    id: "browser",
    label: "ブラウザ",
    sublabel: "乗客 / オペレーター",
    color: "#fa812f",
    textColor: "#fff",
    x: 50,
    y: 5,
    icon: "🖥️",
  },
  {
    id: "nextjs",
    label: "Next.js App Router",
    sublabel: "React 19 + TypeScript",
    color: "#1a1a1a",
    textColor: "#fff",
    x: 50,
    y: 33,
    icon: "▲",
  },
  {
    id: "supabase",
    label: "Supabase",
    sublabel: "PostgreSQL DB + Auth",
    color: "#3ecf8e",
    textColor: "#fff",
    x: 18,
    y: 65,
    icon: "🗄️",
  },
  {
    id: "osrm",
    label: "OSRM",
    sublabel: "ルート最適化エンジン",
    color: "#7c3aed",
    textColor: "#fff",
    x: 82,
    y: 65,
    icon: "🗺️",
  },
  {
    id: "leaflet",
    label: "Leaflet / OSM",
    sublabel: "インタラクティブ地図",
    color: "#16a34a",
    textColor: "#fff",
    x: 50,
    y: 90,
    icon: "📍",
  },
];

const EDGES: Edge[] = [
  { from: "browser", to: "nextjs", label: "HTTP / React RSC", animated: true },
  { from: "nextjs", to: "supabase", label: "Supabase Client", animated: true },
  { from: "nextjs", to: "osrm", label: "OSRM HTTP API", animated: true },
  {
    from: "nextjs",
    to: "leaflet",
    label: "GeoJSON / Markers",
    animated: false,
  },
];

function getNodeCenter(node: Node, w: number, h: number) {
  return {
    x: (node.x / 100) * w,
    y: (node.y / 100) * h,
  };
}

export default function ArchDiagram() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 800, h: 500 });
  const [visibleNodes, setVisibleNodes] = useState<Set<string>>(new Set());
  const [visibleEdges, setVisibleEdges] = useState<Set<string>>(new Set());

  // Measure container
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDims({ w: rect.width, h: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // Staggered entrance animation
  useEffect(() => {
    const nodeOrder = NODES.map((n) => n.id);
    nodeOrder.forEach((id, i) => {
      setTimeout(() => {
        setVisibleNodes((prev) => new Set([...prev, id]));
      }, i * 150);
    });
    EDGES.forEach((e, i) => {
      const key = `${e.from}-${e.to}`;
      setTimeout(
        () => {
          setVisibleEdges((prev) => new Set([...prev, key]));
        },
        NODES.length * 150 + i * 200,
      );
    });
  }, []);

  const NODE_W = Math.min(160, dims.w * 0.18);
  const NODE_H = 64;

  return (
    <section
      id="architecture"
      className="w-full min-h-screen flex flex-col items-center justify-center bg-white snap-start py-20 px-4"
    >
      <div className="w-full max-w-4xl flex flex-col gap-10">
        {/* Heading */}
        <div className="text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-3">
            Architecture
          </span>
          <h2 className="text-4xl font-black text-text-primary">
            システム構成
          </h2>
          <p className="mt-2 text-text-secondary text-base">
            Next.js を中心に、DB・ルーティング・地図が連携するフルスタック構成
          </p>
        </div>

        {/* Diagram */}
        <div
          ref={containerRef}
          className="relative w-full"
          style={{ height: Math.min(500, dims.w * 0.62) }}
        >
          {/* SVG edges */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox={`0 0 ${dims.w} ${dims.h}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="8"
                markerHeight="8"
                refX="4"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L8,3 z" fill="#d1d5db" />
              </marker>
              {/* animated dash */}
              <style>{`
                @keyframes dash {
                  to { stroke-dashoffset: -24; }
                }
                .animated-edge {
                  stroke-dasharray: 6 6;
                  animation: dash 1.2s linear infinite;
                }
              `}</style>
            </defs>

            {EDGES.map((edge) => {
              const fromNode = NODES.find((n) => n.id === edge.from);
              const toNode = NODES.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;
              const from = getNodeCenter(fromNode, dims.w, dims.h);
              const to = getNodeCenter(toNode, dims.w, dims.h);
              const key = `${edge.from}-${edge.to}`;
              const visible = visibleEdges.has(key);

              // midpoint for label
              const mx = (from.x + to.x) / 2;
              const my = (from.y + to.y) / 2;

              return (
                <g
                  key={key}
                  style={{
                    opacity: visible ? 1 : 0,
                    transition: "opacity 0.4s",
                  }}
                >
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke="#d1d5db"
                    strokeWidth={2}
                    markerEnd="url(#arrowhead)"
                    className={edge.animated ? "animated-edge" : ""}
                  />
                  <rect
                    x={mx - 52}
                    y={my - 10}
                    width={104}
                    height={20}
                    rx={10}
                    fill="white"
                    stroke="#e5e7eb"
                    strokeWidth={1}
                  />
                  <text
                    x={mx}
                    y={my + 4}
                    textAnchor="middle"
                    fontSize={10}
                    fill="#6b7280"
                    fontFamily="sans-serif"
                  >
                    {edge.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Nodes */}
          {NODES.map((node) => {
            const cx = (node.x / 100) * dims.w;
            const cy = (node.y / 100) * dims.h;
            const visible = visibleNodes.has(node.id);

            return (
              <div
                key={node.id}
                className="absolute flex flex-col items-center justify-center rounded-xl shadow-lg text-center transition-all duration-500"
                style={{
                  width: NODE_W,
                  height: NODE_H,
                  left: cx - NODE_W / 2,
                  top: cy - NODE_H / 2,
                  backgroundColor: node.color,
                  color: node.textColor,
                  opacity: visible ? 1 : 0,
                  transform: visible
                    ? "scale(1) translateY(0)"
                    : "scale(0.8) translateY(8px)",
                  padding: "0.5rem",
                }}
              >
                <div className="text-lg leading-none">{node.icon}</div>
                <div className="font-bold text-xs leading-tight mt-0.5">
                  {node.label}
                </div>
                {node.sublabel && (
                  <div className="text-[10px] opacity-80 leading-tight mt-0.5">
                    {node.sublabel}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-4 text-sm text-text-secondary">
          <div className="flex items-center gap-2">
            <svg width={32} height={12} aria-hidden="true">
              <line
                x1={0}
                y1={6}
                x2={32}
                y2={6}
                stroke="#d1d5db"
                strokeWidth={2}
                strokeDasharray="6 6"
              />
            </svg>
            <span>リアルタイムデータフロー</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width={32} height={12} aria-hidden="true">
              <line
                x1={0}
                y1={6}
                x2={32}
                y2={6}
                stroke="#d1d5db"
                strokeWidth={2}
              />
            </svg>
            <span>静的レンダリング</span>
          </div>
        </div>
      </div>
    </section>
  );
}
