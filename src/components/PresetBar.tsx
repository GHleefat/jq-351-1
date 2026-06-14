import { Flag, Hexagon, PanelTop, Sparkles } from "lucide-react";
import { usePhysicsStore } from "@/store/physicsStore";
import type { SceneMode } from "@/types";
import { cn } from "@/lib/utils";

interface PresetBarProps {
  onReset: () => void;
}

const presets: Array<{
  mode: SceneMode;
  label: string;
  desc: string;
  icon: React.ReactNode;
  gradient: string;
}> = [
  {
    mode: "flag",
    label: "旗帜飘扬",
    desc: "左侧固定+持续风力",
    icon: <Flag className="w-5 h-5" />,
    gradient: "from-red-500 via-orange-500 to-amber-500",
  },
  {
    mode: "trampoline",
    label: "蹦床",
    desc: "四角固定+高弹性",
    icon: <Hexagon className="w-5 h-5" />,
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
  },
  {
    mode: "curtain",
    label: "窗帘",
    desc: "顶部固定+轻柔摆动",
    icon: <PanelTop className="w-5 h-5" />,
    gradient: "from-violet-500 via-purple-500 to-fuchsia-500",
  },
  {
    mode: "free",
    label: "自由布料",
    desc: "无固定+自由下落",
    icon: <Sparkles className="w-5 h-5" />,
    gradient: "from-sky-500 via-blue-500 to-indigo-500",
  },
];

export default function PresetBar({ onReset }: PresetBarProps) {
  const { sceneMode, applyScenePreset } = usePhysicsStore();

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
      <div className="flex items-center gap-2 px-3 py-2 rounded-2xl border backdrop-blur-2xl bg-slate-900/50 border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
        {presets.map((p, idx) => {
          const active = sceneMode === p.mode;
          return (
            <div key={p.mode} className="relative">
              {idx > 0 && (
                <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-px h-8 bg-white/5" />
              )}
              <button
                onClick={() => {
                  applyScenePreset(p.mode);
                  setTimeout(onReset, 0);
                }}
                className={cn(
                  "relative px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 group overflow-hidden",
                  active
                    ? "bg-white/5 shadow-lg scale-[1.03]"
                    : "hover:bg-white/5",
                )}
              >
                {active && (
                  <div
                    className={cn(
                      "absolute inset-0 opacity-20 rounded-xl bg-gradient-to-r animate-pulse",
                      p.gradient,
                    )}
                  />
                )}
                <div
                  className={cn(
                    "relative z-10 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300",
                    active
                      ? `bg-gradient-to-br ${p.gradient} text-white shadow-lg`
                      : "bg-slate-800/60 text-slate-400 group-hover:text-white group-hover:bg-slate-700/60",
                  )}
                  style={
                    active
                      ? {
                          boxShadow: `0 0 24px var(--tw-shadow-color, rgba(251,146,60,0.4))`,
                        }
                      : undefined
                  }
                >
                  {p.icon}
                </div>
                <div className="relative z-10 text-left">
                  <div
                    className={cn(
                      "text-[12px] font-bold tracking-tight transition-colors",
                      active
                        ? "text-white"
                        : "text-slate-300 group-hover:text-white",
                    )}
                  >
                    {p.label}
                  </div>
                  <div
                    className={cn(
                      "text-[10px] font-medium transition-colors",
                      active
                        ? "text-slate-300/90"
                        : "text-slate-500 group-hover:text-slate-400",
                    )}
                  >
                    {p.desc}
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
