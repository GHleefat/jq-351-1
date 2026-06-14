import { useRef, useEffect, useCallback, useState } from "react";
import { useClothPhysics } from "@/hooks/useClothPhysics";
import { usePhysicsStore } from "@/store/physicsStore";

interface ClothCanvasProps {
  resetSignal: number;
}

export default function ClothCanvas({ resetSignal }: ClothCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number>(0);
  const dragIdxRef = useRef<number>(-1);
  const mousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const hoverIdxRef = useRef<number>(-1);
  const timeRef = useRef<number>(0);

  const [dims, setDims] = useState({ w: 1200, h: 800 });

  const physics = useClothPhysics();

  const {
    gravity,
    stiffness,
    damping,
    windX,
    windY,
    gridCols,
    gridRows,
    pinMode,
    sceneMode,
    iterationCount,
  } = usePhysicsStore();

  const computeLayout = useCallback(
    (w: number, h: number) => {
      const padding = 120;
      const clothW = Math.min(w - padding * 2, 720);
      const clothH = Math.min(h - padding * 2, 520);
      const offsetX = (w - clothW) / 2;
      let offsetY = padding;
      if (pinMode === "corners" || pinMode === "none") {
        offsetY = (h - clothH) / 2;
      } else if (pinMode === "left") {
        offsetY = (h - clothH) / 2;
      }
      return { clothW, clothH, offsetX, offsetY };
    },
    [pinMode],
  );

  const doInit = useCallback(() => {
    const layout = computeLayout(dims.w, dims.h);
    physics.initCloth({
      cols: gridCols,
      rows: gridRows,
      width: layout.clothW,
      height: layout.clothH,
      offsetX: layout.offsetX,
      offsetY: layout.offsetY,
      gravity,
      stiffness,
      damping,
      windX,
      windY,
      pinMode,
      iterationCount,
    });
  }, [
    physics,
    gridCols,
    gridRows,
    gravity,
    stiffness,
    damping,
    windX,
    windY,
    pinMode,
    iterationCount,
    dims,
    computeLayout,
  ]);

  useEffect(() => {
    doInit();
  }, [
    resetSignal,
    doInit,
    gridCols,
    gridRows,
    pinMode,
    sceneMode,
    dims.w,
    dims.h,
  ]);

  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setDims({ w: Math.floor(rect.width), h: Math.floor(rect.height) });
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const render = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      timeRef.current += 1;
      const t = timeRef.current;

      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, "#071020");
      bgGrad.addColorStop(0.5, "#0a1628");
      bgGrad.addColorStop(1, "#0f1e38");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalAlpha = 0.06;
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 1;
      const gridStep = 40;
      for (let x = 0; x <= w; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      const particles = physics.getParticles();
      const constraints = physics.getConstraints();
      const { cols, rows } = physics.getGridDims();
      if (particles.length === 0 || cols === 0) return;

      ctx.save();
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const i1 = r * cols + c;
          const i2 = i1 + 1;
          const i3 = i1 + cols;
          const i4 = i3 + 1;
          const p1 = particles[i1];
          const p2 = particles[i2];
          const p3 = particles[i3];
          const p4 = particles[i4];

          const avgY = (p1.y + p2.y + p3.y + p4.y) / 4;
          const baseY = Math.min(...particles.map((p) => p.y));
          const maxY = Math.max(...particles.map((p) => p.y));
          const norm = maxY - baseY > 1 ? (avgY - baseY) / (maxY - baseY) : 0.5;

          const hue = 185 + norm * 20;
          const sat = 80;
          const light = 52 + (1 - norm) * 12;
          const alpha = 0.55 + Math.sin(t * 0.02 + r * 0.3 + c * 0.2) * 0.05;

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p4.x, p4.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.closePath();
          ctx.fillStyle = `hsla(${hue}, ${sat}%, ${light}%, ${alpha})`;
          ctx.fill();
        }
      }
      ctx.restore();

      ctx.save();
      ctx.lineWidth = 1;
      ctx.shadowColor = "rgba(34, 211, 238, 0.6)";
      ctx.shadowBlur = 8;
      for (let i = 0; i < constraints.length; i++) {
        const con = constraints[i];
        const p1 = particles[con.p1];
        const p2 = particles[con.p2];
        const isStructural =
          Math.abs(con.p1 - con.p2) === 1 || Math.abs(con.p1 - con.p2) === cols;
        ctx.globalAlpha = isStructural ? 0.55 : 0.15;
        ctx.strokeStyle = isStructural
          ? "rgba(125, 211, 252, 0.9)"
          : "rgba(125, 211, 252, 0.4)";
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.pinned) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
          ctx.fillStyle = "#f97316";
          ctx.shadowColor = "#f97316";
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = "#fef3c7";
          ctx.fill();
        }
      }
      ctx.restore();

      const hoverIdx = hoverIdxRef.current;
      if (
        hoverIdx >= 0 &&
        hoverIdx < particles.length &&
        dragIdxRef.current < 0
      ) {
        const hp = particles[hoverIdx];
        ctx.save();
        const pulse = 4 + Math.sin(t * 0.1) * 2;
        ctx.beginPath();
        ctx.arc(hp.x, hp.y, pulse + 8, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(251, 146, 60, 0.5)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(hp.x, hp.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#fb923c";
        ctx.shadowColor = "#fb923c";
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.restore();
      }

      const dragIdx = dragIdxRef.current;
      if (dragIdx >= 0 && dragIdx < particles.length) {
        const dp = particles[dragIdx];
        ctx.save();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(249, 115, 22, 0.9)";
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(dp.x, dp.y);
        ctx.lineTo(mousePosRef.current.x, mousePosRef.current.y);
        ctx.stroke();
        ctx.setLineDash([]);

        const r1 = 10 + Math.sin(t * 0.15) * 3;
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, r1, 0, Math.PI * 2);
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#f97316";
        ctx.shadowBlur = 20;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = "#fb923c";
        ctx.fill();
        ctx.restore();
      }
    },
    [physics],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const loop = () => {
      physics.updatePhysics({
        cols: gridCols,
        rows: gridRows,
        width: 0,
        height: 0,
        offsetX: 0,
        offsetY: 0,
        gravity,
        stiffness,
        damping,
        windX,
        windY,
        pinMode,
        iterationCount,
      });
      render(ctx, dims.w, dims.h);
      animFrameRef.current = requestAnimationFrame(loop);
    };
    animFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [
    physics,
    render,
    dims.w,
    dims.h,
    gravity,
    stiffness,
    damping,
    windX,
    windY,
    pinMode,
    iterationCount,
    gridCols,
    gridRows,
  ]);

  const toCanvasCoords = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const { x, y } = toCanvasCoords(e.clientX, e.clientY);
      mousePosRef.current = { x, y };
      const idx = physics.findNearestParticle(x, y, 50);
      if (idx >= 0) {
        dragIdxRef.current = idx;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }
    },
    [toCanvasCoords, physics],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const { x, y } = toCanvasCoords(e.clientX, e.clientY);
      mousePosRef.current = { x, y };
      if (dragIdxRef.current >= 0) {
        physics.setParticlePosition(dragIdxRef.current, x, y, true);
      } else {
        hoverIdxRef.current = physics.findNearestParticle(x, y, 40);
      }
    },
    [toCanvasCoords, physics],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      dragIdxRef.current = -1;
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        /* empty */
      }
    },
    [],
  );

  const handlePointerLeave = useCallback(() => {
    hoverIdxRef.current = -1;
    dragIdxRef.current = -1;
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        width={dims.w}
        height={dims.h}
        className="block w-full h-full touch-none cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
      />
    </div>
  );
}
