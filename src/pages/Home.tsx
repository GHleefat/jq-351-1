import { useState, useCallback } from "react";
import ClothCanvas from "@/components/ClothCanvas";
import ControlPanel from "@/components/ControlPanel";
import PresetBar from "@/components/PresetBar";
import { Info, MousePointer2 } from "lucide-react";

export default function Home() {
  const [resetSignal, setResetSignal] = useState(0);
  const triggerReset = useCallback(() => {
    setResetSignal((n) => n + 1);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#071020] text-white select-none">
      <ClothCanvas resetSignal={resetSignal} />

      <div className="absolute top-5 left-5 z-20 pointer-events-none">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.5)]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-6 h-6 text-white"
              >
                <path
                  d="M4 4l16 0M4 8l16 0M4 12l16 0M4 16l16 0M4 20l16 0M4 4l0 16M8 4l0 16M12 4l0 16M16 4l0 16M20 4l0 16"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-cyan-400/30 to-indigo-600/30 blur-xl -z-10" />
          </div>
          <div>
            <h1 className="text-[22px] font-extrabold tracking-tight bg-gradient-to-r from-cyan-200 via-white to-blue-200 bg-clip-text text-transparent">
              布料物理模拟器
            </h1>
            <p className="text-[12px] text-cyan-300/80 font-medium">
              Cloth Physics Simulator · 弹簧-质点系统
            </p>
          </div>
        </div>

        <div className="rounded-xl border backdrop-blur-xl bg-slate-900/50 border-white/5 p-3 max-w-[280px] shadow-xl pointer-events-auto">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[11px] font-bold text-cyan-200 uppercase tracking-wider">
              操作指南
            </span>
          </div>
          <ul className="space-y-1.5 text-[11px] text-slate-300">
            <li className="flex items-start gap-2">
              <MousePointer2 className="w-3 h-3 mt-0.5 text-orange-400 flex-shrink-0" />
              <span>
                <b className="text-orange-300">拖拽</b>布料任意点查看弹性变形
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-3 h-3 mt-0.5 rounded-full bg-cyan-400/60 flex-shrink-0 flex items-center justify-center text-[8px]">
                1
              </span>
              <span>
                松开鼠标观察<b className="text-cyan-300">回弹震荡</b>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-3 h-3 mt-0.5 rounded-full bg-fuchsia-400/60 flex-shrink-0 flex items-center justify-center text-[8px]">
                2
              </span>
              <span>
                调节右上角<b className="text-fuchsia-300">物理参数</b>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-3 h-3 mt-0.5 rounded-full bg-emerald-400/60 flex-shrink-0 flex items-center justify-center text-[8px]">
                3
              </span>
              <span>
                切换底部<b className="text-emerald-300">场景预设</b>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-3 h-3 mt-0.5 rounded-full bg-orange-400/60 flex-shrink-0 flex items-center justify-center text-[8px]">
                ●
              </span>
              <span>
                <b className="text-orange-300">橙色圆点</b>为固定点
              </span>
            </li>
          </ul>
        </div>
      </div>

      <ControlPanel onReset={triggerReset} />

      <PresetBar onReset={triggerReset} />

      <div className="absolute bottom-6 right-6 z-20 pointer-events-none">
        <div className="flex items-center gap-4 text-[10px] text-slate-500/80 font-mono">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <span>Verlet 积分运行中</span>
          </div>
          <div className="h-3 w-px bg-white/10" />
          <div>弹簧-质点 · 松弛迭代</div>
        </div>
      </div>

      <div
        className="absolute pointer-events-none inset-0 opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}
