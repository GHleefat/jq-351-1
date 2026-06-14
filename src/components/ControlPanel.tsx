import {
  RotateCcw,
  Anchor,
  Lock,
  Unlock,
  ChevronDown,
  ChevronUp,
  Wind,
  Droplets,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { usePhysicsStore } from "@/store/physicsStore";
import type { PinMode } from "@/types";
import { cn } from "@/lib/utils";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  icon?: React.ReactNode;
  unit?: string;
  gradientFrom?: string;
  gradientTo?: string;
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  icon,
  unit = "",
  gradientFrom = "#22d3ee",
  gradientTo = "#0ea5e9",
}: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2 text-cyan-50/90 text-xs font-medium">
          {icon}
          <span>{label}</span>
        </div>
        <span className="text-[11px] font-mono text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-400/20">
          {value.toFixed(3)}
          {unit}
        </span>
      </div>
      <div className="relative h-2 rounded-full bg-slate-800/80 border border-slate-700/50 overflow-visible">
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${gradientFrom}, ${gradientTo})`,
            boxShadow: `0 0 12px ${gradientTo}80`,
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 shadow-lg pointer-events-none"
          style={{
            left: `calc(${pct}% - 8px)`,
            borderColor: gradientTo,
            boxShadow: `0 0 10px ${gradientTo}, 0 0 20px ${gradientTo}60`,
          }}
        />
      </div>
    </div>
  );
}

const pinModeLabels: Record<PinMode, { label: string; desc: string }> = {
  top: { label: "顶部", desc: "顶部一排固定" },
  left: { label: "左侧", desc: "左列固定（旗帜）" },
  corners: { label: "四角", desc: "四个角固定（蹦床）" },
  none: { label: "无", desc: "自由漂浮" },
  custom: { label: "自定义", desc: "点击质点切换固定" },
};

interface ControlPanelProps {
  onReset: () => void;
}

export default function ControlPanel({ onReset }: ControlPanelProps) {
  const [collapsed, setCollapsed] = useState(false);

  const {
    gravity,
    stiffness,
    damping,
    windX,
    windY,
    pinMode,
    setGravity,
    setStiffness,
    setDamping,
    setWindX,
    setWindY,
    setPinMode,
    resetToDefaults,
  } = usePhysicsStore();

  const handleReset = () => {
    resetToDefaults();
    onReset();
  };

  const pinModes: PinMode[] = ["top", "left", "corners", "none"];

  return (
    <div className="absolute top-5 right-5 w-72 z-20 pointer-events-auto">
      <div className="rounded-2xl border backdrop-blur-2xl bg-slate-900/60 border-cyan-500/20 shadow-[0_8px_32px_rgba(6,182,212,0.15)] overflow-hidden">
        <div
          className="flex items-center justify-between px-4 py-3 border-b border-cyan-500/10 bg-gradient-to-r from-cyan-500/5 to-transparent cursor-pointer select-none"
          onClick={() => setCollapsed(!collapsed)}
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-[13px] font-bold text-cyan-50 tracking-tight">
                物理参数
              </div>
              <div className="text-[10px] text-cyan-400/70">
                实时调节模拟参数
              </div>
            </div>
          </div>
          {collapsed ? (
            <ChevronDown className="w-4 h-4 text-cyan-400/70" />
          ) : (
            <ChevronUp className="w-4 h-4 text-cyan-400/70" />
          )}
        </div>

        {!collapsed && (
          <div className="p-4 space-y-5">
            <div>
              <div className="text-[11px] font-semibold text-cyan-300/90 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <Anchor className="w-3.5 h-3.5" />
                固定模式
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {pinModes.map((m) => {
                  const active = pinMode === m;
                  return (
                    <button
                      key={m}
                      onClick={() => {
                        setPinMode(m);
                        onReset();
                      }}
                      title={pinModeLabels[m].desc}
                      className={cn(
                        "py-1.5 px-2 rounded-lg text-[11px] font-medium transition-all duration-200 border",
                        active
                          ? "bg-gradient-to-br from-orange-500 to-orange-600 text-white border-orange-400/60 shadow-lg shadow-orange-500/30 scale-105"
                          : "bg-slate-800/60 text-slate-300 border-slate-700/60 hover:bg-slate-700/60 hover:text-cyan-200 hover:border-cyan-500/40",
                      )}
                    >
                      {pinModeLabels[m].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-cyan-300/90 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                力学参数
              </div>
              <Slider
                label="重力"
                icon={<Droplets className="w-3.5 h-3.5 text-blue-300" />}
                value={gravity}
                min={0}
                max={1}
                step={0.005}
                onChange={setGravity}
                gradientFrom="#3b82f6"
                gradientTo="#1d4ed8"
              />
              <Slider
                label="弹性刚度"
                icon={<Zap className="w-3.5 h-3.5 text-fuchsia-300" />}
                value={stiffness}
                min={0.3}
                max={1}
                step={0.005}
                onChange={setStiffness}
                gradientFrom="#e879f9"
                gradientTo="#a21caf"
              />
              <Slider
                label="空气阻尼"
                icon={<Unlock className="w-3.5 h-3.5 text-emerald-300" />}
                value={damping}
                min={0.9}
                max={1}
                step={0.001}
                onChange={setDamping}
                gradientFrom="#34d399"
                gradientTo="#047857"
              />
            </div>

            <div>
              <div className="text-[11px] font-semibold text-cyan-300/90 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5" />
                风力
              </div>
              <Slider
                label="水平风力 (X)"
                icon={<Wind className="w-3.5 h-3.5 text-sky-300" />}
                value={windX}
                min={-0.5}
                max={0.5}
                step={0.005}
                onChange={setWindX}
                gradientFrom="#38bdf8"
                gradientTo="#0284c7"
              />
              <Slider
                label="垂直风力 (Y)"
                value={windY}
                min={-0.3}
                max={0.3}
                step={0.005}
                onChange={setWindY}
                gradientFrom="#22d3ee"
                gradientTo="#0e7490"
              />
            </div>

            <button
              onClick={handleReset}
              className="w-full mt-1 group relative overflow-hidden rounded-xl py-2.5 px-4 text-[13px] font-semibold text-white transition-all duration-300 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 bg-[length:200%_100%] hover:bg-[position:right_center] shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <RotateCcw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                重置布料 & 参数
              </span>
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
