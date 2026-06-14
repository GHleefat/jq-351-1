import { useRef, useCallback, useEffect } from "react";
import type { Particle, Constraint, PinMode } from "@/types";

interface UseClothPhysicsOptions {
  cols: number;
  rows: number;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  gravity: number;
  stiffness: number;
  damping: number;
  windX: number;
  windY: number;
  pinMode: PinMode;
  iterationCount: number;
}

export function useClothPhysics() {
  const particlesRef = useRef<Particle[]>([]);
  const constraintsRef = useRef<Constraint[]>([]);
  const colsRef = useRef(0);
  const rowsRef = useRef(0);
  const pinnedIndicesRef = useRef<Set<number>>(new Set());

  const initCloth = useCallback((opts: UseClothPhysicsOptions) => {
    const { cols, rows, width, height, offsetX, offsetY, pinMode } = opts;
    colsRef.current = cols;
    rowsRef.current = rows;

    const spacingX = width / (cols - 1);
    const spacingY = height / (rows - 1);

    const particles: Particle[] = [];
    const constraints: Constraint[] = [];
    const pinned = new Set<number>();

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const x = offsetX + c * spacingX;
        const y = offsetY + r * spacingY;
        particles.push({
          x,
          y,
          oldX: x,
          oldY: y,
          pinned: false,
          mass: 1,
        });
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (c < cols - 1) {
          constraints.push({
            p1: idx,
            p2: idx + 1,
            restLength: spacingX,
          });
        }
        if (r < rows - 1) {
          constraints.push({
            p1: idx,
            p2: idx + cols,
            restLength: spacingY,
          });
        }
        if (c < cols - 1 && r < rows - 1) {
          const diagLen = Math.sqrt(spacingX * spacingX + spacingY * spacingY);
          constraints.push({
            p1: idx,
            p2: idx + cols + 1,
            restLength: diagLen,
          });
          constraints.push({
            p1: idx + 1,
            p2: idx + cols,
            restLength: diagLen,
          });
        }
      }
    }

    switch (pinMode) {
      case "top":
        for (let c = 0; c < cols; c++) {
          pinned.add(c);
          particles[c].pinned = true;
        }
        break;
      case "left":
        for (let r = 0; r < rows; r++) {
          const idx = r * cols;
          pinned.add(idx);
          particles[idx].pinned = true;
        }
        break;
      case "corners":
        const tl = 0;
        const tr = cols - 1;
        const bl = (rows - 1) * cols;
        const br = rows * cols - 1;
        [tl, tr, bl, br].forEach((i) => {
          pinned.add(i);
          particles[i].pinned = true;
        });
        break;
      case "none":
      case "custom":
      default:
        break;
    }

    particlesRef.current = particles;
    constraintsRef.current = constraints;
    pinnedIndicesRef.current = pinned;
  }, []);

  const updatePhysics = useCallback((opts: UseClothPhysicsOptions) => {
    const { gravity, stiffness, damping, windX, windY, iterationCount } = opts;
    const particles = particlesRef.current;
    const constraints = constraintsRef.current;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.pinned) continue;

      const vx = (p.x - p.oldX) * damping;
      const vy = (p.y - p.oldY) * damping;

      p.oldX = p.x;
      p.oldY = p.y;

      const row = Math.floor(i / colsRef.current);
      const col = i % colsRef.current;
      const colFactor = (col + 1) / colsRef.current;
      const rowFactor = (row + 1) / rowsRef.current;
      const windPerturbX = windX * (0.8 + 0.4 * Math.random()) * colFactor;
      const windPerturbY = windY * (0.8 + 0.4 * Math.random()) * rowFactor;

      p.x += vx + windPerturbX;
      p.y += vy + gravity + windPerturbY;
    }

    for (let iter = 0; iter < iterationCount; iter++) {
      for (let c = 0; c < constraints.length; c++) {
        const con = constraints[c];
        const p1 = particles[con.p1];
        const p2 = particles[con.p2];

        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        const diff = ((dist - con.restLength) / dist) * stiffness;

        const offsetX = dx * 0.5 * diff;
        const offsetY = dy * 0.5 * diff;

        if (!p1.pinned) {
          p1.x += offsetX;
          p1.y += offsetY;
        }
        if (!p2.pinned) {
          p2.x -= offsetX;
          p2.y -= offsetY;
        }
      }
    }
  }, []);

  const findNearestParticle = useCallback(
    (mx: number, my: number, threshold = 30): number => {
      const particles = particlesRef.current;
      let nearestIdx = -1;
      let minDist = threshold * threshold;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = mx - p.x;
        const dy = my - p.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist) {
          minDist = distSq;
          nearestIdx = i;
        }
      }
      return nearestIdx;
    },
    [],
  );

  const setParticlePosition = useCallback(
    (idx: number, x: number, y: number, isDragging = false) => {
      const particles = particlesRef.current;
      if (idx < 0 || idx >= particles.length) return;
      const p = particles[idx];
      if (isDragging) {
        p.x = x;
        p.y = y;
        p.oldX = x;
        p.oldY = y;
      } else {
        p.x = x;
        p.y = y;
      }
    },
    [],
  );

  const togglePinParticle = useCallback((idx: number) => {
    const particles = particlesRef.current;
    if (idx < 0 || idx >= particles.length) return;
    const p = particles[idx];
    p.pinned = !p.pinned;
    if (p.pinned) {
      pinnedIndicesRef.current.add(idx);
    } else {
      pinnedIndicesRef.current.delete(idx);
    }
  }, []);

  const getParticles = useCallback(() => particlesRef.current, []);
  const getConstraints = useCallback(() => constraintsRef.current, []);
  const getGridDims = useCallback(
    () => ({ cols: colsRef.current, rows: rowsRef.current }),
    [],
  );

  return {
    initCloth,
    updatePhysics,
    findNearestParticle,
    setParticlePosition,
    togglePinParticle,
    getParticles,
    getConstraints,
    getGridDims,
  };
}

export type UseClothPhysicsReturn = ReturnType<typeof useClothPhysics>;
