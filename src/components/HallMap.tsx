"use client";

import { useRef, useState, type PointerEvent, type WheelEvent } from "react";
import { useTheme } from "@/lib/useTheme";

export type HallSeat = {
  id: string;
  seat_number: string;
  section: string;
  row_index: number;
  col_index: number;
  seat_type: "reserved" | "non_reserved";
  status: "available" | "occupied" | "maintenance";
};

type HallMapProps = {
  seats: HallSeat[];
  selectedSeatId?: string | null;
  onSelectSeat?: (seat: HallSeat) => void;
};

type SectionPresetId =
  | "full"
  | "top"
  | "left"
  | "central"
  | "right"
  | "bottom";

type LegendFilter =
  | "all"
  | "open_non_reserved"
  | "reserved_cubicle"
  | "occupied"
  | "maintenance";

const SECTION_PRESETS: {
  id: SectionPresetId;
  label: string;
  scale: number;
  x: number;
  y: number;
}[] = [
  { id: "full", label: "Full Hall", scale: 1, x: 0, y: 0 },
  { id: "top", label: "Top Wall (01-18)", scale: 1.5, x: 0, y: 120 },
  { id: "left", label: "Left Wall (19-29)", scale: 1.75, x: 260, y: 0 },
  { id: "central", label: "Central Blocks (51-90)", scale: 1.55, x: 0, y: 0 },
  { id: "right", label: "Right Wall (30-40)", scale: 1.75, x: -260, y: 0 },
  { id: "bottom", label: "Bottom & Entrance", scale: 1.55, x: 0, y: -130 },
];

function matchesLegendFilter(seat: HallSeat, filter: LegendFilter): boolean {
  if (filter === "all") return true;
  if (filter === "open_non_reserved") {
    return seat.status === "available" && seat.seat_type === "non_reserved";
  }
  if (filter === "reserved_cubicle") {
    return seat.status === "available" && seat.seat_type === "reserved";
  }
  if (filter === "occupied") return seat.status === "occupied";
  if (filter === "maintenance") return seat.status === "maintenance";
  return true;
}

function SeatBox({
  seatItem,
  isSelected,
  isDimmed,
  dark,
  onSelectSeat,
}: {
  seatItem: HallSeat;
  isSelected: boolean;
  isDimmed: boolean;
  dark: boolean;
  onSelectSeat?: (seat: HallSeat) => void;
}) {
  const isAvailable = seatItem.status === "available";
  const isNonReserved = seatItem.seat_type === "non_reserved";

  const styleClass = isSelected
    ? "border-blue-600 bg-blue-600 text-white ring-2 ring-blue-300"
    : seatItem.status === "available"
      ? isNonReserved
        ? dark
          ? "border-emerald-500 bg-neutral-900 text-white hover:bg-emerald-600 cursor-pointer"
          : "border-emerald-600 bg-white text-slate-900 hover:bg-emerald-500 hover:text-white cursor-pointer"
        : dark
          ? "border-sky-500 bg-sky-950 text-sky-100 hover:bg-sky-600 cursor-pointer"
          : "border-sky-600 bg-sky-50 text-sky-950 hover:bg-sky-600 hover:text-white cursor-pointer"
      : seatItem.status === "occupied"
        ? dark
          ? "border-red-900 bg-red-950 text-red-200 cursor-not-allowed"
          : "border-red-800 bg-red-100 text-red-950 cursor-not-allowed"
        : dark
          ? "border-yellow-400 bg-yellow-400/25 text-yellow-200 cursor-not-allowed"
          : "border-yellow-500 bg-yellow-200 text-yellow-950 cursor-not-allowed";

  return (
    <button
      type="button"
      disabled={!isAvailable || !onSelectSeat}
      onClick={(e) => {
        e.stopPropagation();
        onSelectSeat?.(seatItem);
      }}
      onPointerDown={(e) => e.stopPropagation()}
      title={`Seat ${seatItem.seat_number} | ${seatItem.section} | ${seatItem.seat_type.replace("_", " ")} | ${seatItem.status}`}
      className={`flex h-9 w-10 shrink-0 items-center justify-center rounded border-2 text-xs font-bold transition ${styleClass} ${
        isDimmed && !isSelected
          ? "opacity-25"
          : seatItem.status !== "available"
            ? "opacity-85"
            : "opacity-100"
      }`}
    >
      {seatItem.seat_number}
    </button>
  );
}

function CentralBlock({
  title,
  seats,
  selectedSeatId,
  legendFilter,
  dark,
  onSelectSeat,
}: {
  title: string;
  seats: HallSeat[];
  selectedSeatId?: string | null;
  legendFilter: LegendFilter;
  dark: boolean;
  onSelectSeat?: (seat: HallSeat) => void;
}) {
  const rows = Array.from(new Set(seats.map((s) => s.row_index))).sort(
    (a, b) => a - b
  );

  return (
    <div
      style={{
        backgroundColor: dark ? "#111111" : "#f8fafc",
        borderColor: dark ? "#2a2a2a" : "#cbd5e1",
      }}
      className="flex flex-col items-center rounded-xl border-2 px-3 py-3"
    >
      <span
        style={{ color: dark ? "#a3a3a3" : "#64748b" }}
        className="mb-2 text-[10px] font-bold uppercase tracking-wider"
      >
        {title}
      </span>
      <div className="space-y-1.5">
        {rows.map((rowNum) => {
          const rowSeats = seats
            .filter((s) => s.row_index === rowNum)
            .sort((a, b) => a.col_index - b.col_index);
          const leftSeat = rowSeats[0];
          const rightSeat = rowSeats[1];

          return (
            <div key={rowNum} className="flex items-center gap-2">
              {leftSeat ? (
                <SeatBox
                  seatItem={leftSeat}
                  isSelected={selectedSeatId === leftSeat.id}
                  isDimmed={!matchesLegendFilter(leftSeat, legendFilter)}
                  dark={dark}
                  onSelectSeat={onSelectSeat}
                />
              ) : (
                <span className="h-9 w-10" />
              )}
              <div
                style={{
                  backgroundColor: dark ? "#262626" : "#e2e8f0",
                  borderColor: dark ? "#404040" : "#cbd5e1",
                }}
                className="h-9 w-5 rounded border"
              />
              {rightSeat ? (
                <SeatBox
                  seatItem={rightSeat}
                  isSelected={selectedSeatId === rightSeat.id}
                  isDimmed={!matchesLegendFilter(rightSeat, legendFilter)}
                  dark={dark}
                  onSelectSeat={onSelectSeat}
                />
              ) : (
                <span className="h-9 w-10" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HallMap({ seats, selectedSeatId, onSelectSeat }: HallMapProps) {
  const { dark, toggleDark } = useTheme();
  const [activePreset, setActivePreset] = useState<SectionPresetId>("full");
  const [legendFilter, setLegendFilter] = useState<LegendFilter>("all");
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const dragOriginRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const topWall = seats
    .filter((s) => s.section === "Top Wall")
    .sort((a, b) => a.col_index - b.col_index);

  const leftWall = seats
    .filter((s) => s.section === "Left Wall")
    .sort((a, b) => a.row_index - b.row_index);

  const rightWall = seats
    .filter((s) => s.section === "Right Wall")
    .sort((a, b) => a.row_index - b.row_index);

  const bottomLeft = seats
    .filter((s) => s.section === "Bottom Left")
    .sort((a, b) => a.col_index - b.col_index);

  const bottomRight = seats
    .filter((s) => s.section === "Bottom Right")
    .sort((a, b) => a.col_index - b.col_index);

  const centralA = seats.filter((s) => s.section === "Central Block A");
  const centralB = seats.filter((s) => s.section === "Central Block B");

  function toggleLegendFilter(nextFilter: Exclude<LegendFilter, "all">) {
    setLegendFilter((prev) => (prev === nextFilter ? "all" : nextFilter));
  }

  function applyPreset(presetId: SectionPresetId) {
    const preset = SECTION_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(preset.id);
    setZoom(preset.scale);
    setPan({ x: preset.x, y: preset.y });
  }

  function stepZoom(delta: number) {
    setZoom((prev) => {
      const next = Math.min(2.4, Math.max(0.8, Number((prev + delta).toFixed(2))));
      if (next === 1) {
        setPan({ x: 0, y: 0 });
        setActivePreset("full");
      }
      return next;
    });
  }

  function handleWheel(e: WheelEvent<HTMLDivElement>) {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    stepZoom(e.deltaY < 0 ? 0.15 : -0.15);
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!isDragging || !dragOriginRef.current) return;
    const dx = e.clientX - dragOriginRef.current.startX;
    const dy = e.clientY - dragOriginRef.current.startY;
    setPan({
      x: dragOriginRef.current.origX + dx,
      y: dragOriginRef.current.origY + dy,
    });
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    setIsDragging(false);
    dragOriginRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  const panelBg = dark ? "#0a0a0a" : "#f8fafc";
  const cardBg = dark ? "#050505" : "#ffffff";
  const borderCol = dark ? "#262626" : "#e2e8f0";
  const textCol = dark ? "#ffffff" : "#0f172a";
  const mutedCol = dark ? "#a3a3a3" : "#475569";

  return (
    <div style={{ color: textCol }} className="space-y-4">
      <div
        style={{ backgroundColor: panelBg, borderColor: borderCol, color: mutedCol }}
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleLegendFilter("open_non_reserved")}
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 transition ${
              legendFilter === "open_non_reserved" ? "ring-1 ring-emerald-500 font-bold" : ""
            }`}
          >
            <span className="h-3.5 w-3.5 rounded-sm border-2 border-emerald-600 bg-white" />
            Open / Non-Reserved
          </button>

          <button
            type="button"
            onClick={() => toggleLegendFilter("reserved_cubicle")}
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 transition ${
              legendFilter === "reserved_cubicle" ? "ring-1 ring-sky-500 font-bold" : ""
            }`}
          >
            <span className="h-3.5 w-3.5 rounded-sm border-2 border-sky-600 bg-sky-50" />
            Reserved Cubicle
          </button>

          <button
            type="button"
            onClick={() => toggleLegendFilter("occupied")}
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 transition ${
              legendFilter === "occupied" ? "ring-1 ring-red-500 font-bold" : ""
            }`}
          >
            <span className="h-3.5 w-3.5 rounded-sm border-2 border-red-900 bg-red-950" />
            Occupied
          </button>

          <button
            type="button"
            onClick={() => toggleLegendFilter("maintenance")}
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 transition ${
              legendFilter === "maintenance" ? "ring-1 ring-yellow-500 font-bold" : ""
            }`}
          >
            <span className="h-3.5 w-3.5 rounded-sm border-2 border-yellow-400 bg-yellow-300" />
            Maintenance
          </button>

          <button
            type="button"
            onClick={() => {
              setLegendFilter("all");
              applyPreset("full");
            }}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 transition"
            title="Reset filter & view full hall"
          >
            <span className="h-3.5 w-3.5 rounded-sm bg-blue-600" />
            Selected
          </button>

          {legendFilter !== "all" && (
            <button
              type="button"
              onClick={() => setLegendFilter("all")}
              style={{ backgroundColor: dark ? "#262626" : "#e2e8f0", color: textCol }}
              className="ml-1 rounded px-2 py-0.5 text-[11px] font-semibold"
            >
              Show All
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span style={{ color: textCol }} className="font-semibold">
            Total Seats: {seats.length} (01-50 Wall | 51-90 Central)
          </span>
          <button
            type="button"
            onClick={toggleDark}
            style={{
              backgroundColor: dark ? "#ffffff" : "#000000",
              color: dark ? "#000000" : "#ffffff",
            }}
            className="rounded-md px-2.5 py-1 text-[11px] font-bold"
          >
            {dark ? "Light Mode" : "Dark Mode"}
          </button>
        </div>
      </div>

      <div
        style={{ backgroundColor: cardBg, borderColor: borderCol }}
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span style={{ color: mutedCol }} className="mr-1 text-[11px] font-bold uppercase tracking-wider">
            Zoom Section:
          </span>
          {SECTION_PRESETS.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                style={{
                  backgroundColor: active ? (dark ? "#ffffff" : "#000000") : (dark ? "#171717" : "#f1f5f9"),
                  color: active ? (dark ? "#000000" : "#ffffff") : textCol,
                }}
                className="rounded-md px-2.5 py-1 text-xs font-semibold transition"
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <span style={{ color: mutedCol }} className="hidden text-[11px] sm:inline">
            Drag map to slide | Ctrl+Scroll to zoom
          </span>
          <button
            type="button"
            onClick={() => stepZoom(-0.2)}
            style={{ backgroundColor: panelBg, borderColor: borderCol, color: textCol }}
            className="h-7 w-7 rounded border text-sm font-bold"
            title="Zoom Out"
          >
            -
          </button>
          <span className="min-w-[46px] text-center text-xs font-bold">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => stepZoom(0.2)}
            style={{ backgroundColor: panelBg, borderColor: borderCol, color: textCol }}
            className="h-7 w-7 rounded border text-sm font-bold"
            title="Zoom In"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => {
              setLegendFilter("all");
              applyPreset("full");
            }}
            style={{ backgroundColor: panelBg, borderColor: borderCol, color: textCol }}
            className="rounded border px-2.5 py-1 text-xs font-semibold"
          >
            Reset
          </button>
        </div>
      </div>

      <div
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          backgroundColor: dark ? "#050505" : "#f1f5f9",
          borderColor: dark ? "#404040" : "#000000",
        }}
        className={`relative h-[560px] overflow-hidden rounded-2xl border-4 select-none touch-none ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "center center",
          }}
          className="flex h-full w-full items-center justify-center p-4 transition-transform duration-150 ease-out"
        >
          <div
            style={{ backgroundColor: cardBg, borderColor: borderCol }}
            className="w-[880px] space-y-4 rounded-xl border p-4 shadow-sm"
          >
            <div
              style={{ borderColor: borderCol }}
              className="flex items-center justify-between gap-1 border-b border-dashed pb-3"
            >
              {topWall.map((seat) => (
                <SeatBox
                  key={seat.id}
                  seatItem={seat}
                  isSelected={selectedSeatId === seat.id}
                  isDimmed={!matchesLegendFilter(seat, legendFilter)}
                  dark={dark}
                  onSelectSeat={onSelectSeat}
                />
              ))}
            </div>

            <div className="flex items-start justify-between gap-4 px-1">
              <div className="flex flex-col gap-1.5">
                {leftWall.map((seat) => (
                  <SeatBox
                    key={seat.id}
                    seatItem={seat}
                    isSelected={selectedSeatId === seat.id}
                    isDimmed={!matchesLegendFilter(seat, legendFilter)}
                    dark={dark}
                    onSelectSeat={onSelectSeat}
                  />
                ))}
              </div>

              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-1">
                <div
                  style={{ color: mutedCol }}
                  className="text-center text-[11px] font-bold uppercase tracking-wider"
                >
                  2 Central Study Blocks | 40 Seats Total (20 Per Block)
                </div>
                <div className="flex items-start justify-center gap-8">
                  <CentralBlock
                    title="Block A (51-70)"
                    seats={centralA}
                    selectedSeatId={selectedSeatId}
                    legendFilter={legendFilter}
                    dark={dark}
                    onSelectSeat={onSelectSeat}
                  />
                  <CentralBlock
                    title="Block B (71-90)"
                    seats={centralB}
                    selectedSeatId={selectedSeatId}
                    legendFilter={legendFilter}
                    dark={dark}
                    onSelectSeat={onSelectSeat}
                  />
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="flex flex-col gap-1.5">
                  {rightWall.map((seat) => (
                    <SeatBox
                      key={seat.id}
                      seatItem={seat}
                      isSelected={selectedSeatId === seat.id}
                      isDimmed={!matchesLegendFilter(seat, legendFilter)}
                      dark={dark}
                      onSelectSeat={onSelectSeat}
                    />
                  ))}
                </div>
                <div
                  style={{ backgroundColor: panelBg, color: mutedCol }}
                  className="mt-1 rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider"
                >
                  Clear Walkway
                </div>
              </div>
            </div>

            <div
              style={{ borderColor: dark ? "#404040" : "#000000" }}
              className="flex items-end justify-between gap-3 border-t-2 pt-3"
            >
              <div className="flex items-center gap-3">
                <div
                  style={{
                    backgroundColor: dark ? "#141414" : "#f5f5f5",
                    borderColor: dark ? "#525252" : "#000000",
                    color: textCol,
                  }}
                  className="grid grid-cols-2 rounded-lg border-2 text-center text-[10px] font-bold"
                >
                  <div
                    style={{ borderColor: dark ? "#525252" : "#000000" }}
                    className="border-r-2 px-3 py-2"
                  >
                    MALE
                    <div className="font-normal">TOILET</div>
                  </div>
                  <div className="px-3 py-2">
                    FEMALE
                    <div className="font-normal">TOILET</div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {bottomLeft.map((seat) => (
                    <SeatBox
                      key={seat.id}
                      seatItem={seat}
                      isSelected={selectedSeatId === seat.id}
                      isDimmed={!matchesLegendFilter(seat, legendFilter)}
                      dark={dark}
                      onSelectSeat={onSelectSeat}
                    />
                  ))}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: dark ? "#ffffff" : "#000000",
                  color: dark ? "#000000" : "#ffffff",
                }}
                className="rounded-lg px-5 py-2 text-xs font-bold uppercase tracking-widest"
              >
                Entrance
              </div>

              <div className="flex items-center gap-1.5">
                {bottomRight.map((seat) => (
                  <SeatBox
                    key={seat.id}
                    seatItem={seat}
                    isSelected={selectedSeatId === seat.id}
                    isDimmed={!matchesLegendFilter(seat, legendFilter)}
                    dark={dark}
                    onSelectSeat={onSelectSeat}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
