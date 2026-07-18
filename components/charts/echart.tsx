"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import {
  BarChart,
  CandlestickChart,
  HeatmapChart,
  LineChart,
  ScatterChart,
} from "echarts/charts";
import {
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  TooltipComponent,
  VisualMapComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsCoreOption } from "echarts/core";
import { cn } from "@/lib/utils";

echarts.use([
  LineChart,
  BarChart,
  CandlestickChart,
  HeatmapChart,
  ScatterChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  MarkLineComponent,
  MarkAreaComponent,
  DataZoomComponent,
  VisualMapComponent,
  CanvasRenderer,
]);

const MONO = "IBM Plex Mono, ui-monospace, monospace";

/** Restrained base style shared by every chart (spec §15). */
const BASE: EChartsCoreOption = {
  animationDuration: 600,
  textStyle: { fontFamily: MONO, color: "#737373", fontSize: 11 },
  grid: { left: 8, right: 8, top: 24, bottom: 8, containLabel: true },
  tooltip: {
    trigger: "axis",
    backgroundColor: "#ffffff",
    borderColor: "#e7e7e7",
    borderWidth: 1,
    borderRadius: 2,
    padding: [8, 10],
    textStyle: { color: "#0a0a0a", fontFamily: MONO, fontSize: 11 },
    extraCssText: "box-shadow:none;",
  },
  legend: {
    top: 0,
    left: 0,
    itemWidth: 14,
    itemHeight: 2,
    icon: "rect",
    textStyle: { color: "#737373", fontFamily: MONO, fontSize: 11 },
  },
};

export function EChart({
  option,
  className,
  ariaLabel,
  renderDeps = [],
}: {
  option: EChartsCoreOption;
  className?: string;
  ariaLabel: string;
  /** Extra values that should trigger a re-render with notMerge */
  renderDeps?: unknown[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const optionRef = useRef(option);
  useEffect(() => {
    optionRef.current = option;
  });

  // Lazily init when scrolled into view; keep main thread light (§22)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const init = () => {
      if (chartRef.current) return;
      const chart = echarts.init(el, undefined, { renderer: "canvas" });
      chart.setOption({
        ...BASE,
        ...(reduced ? { animation: false } : {}),
        ...optionRef.current,
      });
      chartRef.current = chart;
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          init();
          io.disconnect();
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(el);

    // Fallback: IO callbacks are suspended in hidden/background tabs —
    // make sure charts still initialize shortly after mount.
    const fallback = window.setTimeout(init, 1500);

    const ro = new ResizeObserver(() => chartRef.current?.resize());
    ro.observe(el);

    return () => {
      window.clearTimeout(fallback);
      io.disconnect();
      ro.disconnect();
      chartRef.current?.dispose();
      chartRef.current = null;
    };
  }, []);

  // Update options when data changes
  useEffect(() => {
    chartRef.current?.setOption({ ...BASE, ...option }, { notMerge: true });
  }, [option, ...renderDeps]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel}
      className={cn("h-72 w-full", className)}
    />
  );
}

/** Palette + shared constants for option builders. */
export const CHART = {
  ink: "#0a0a0a",
  dim: "#737373",
  faint: "#b0b0b0",
  lightgray: "#d9d9d9",
  border: "#e7e7e7",
  surface: "#f7f7f5",
  positive: "#1f7a4d",
  negative: "#b3362c",
  mono: MONO,
};
