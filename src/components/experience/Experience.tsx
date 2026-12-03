"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useMemo, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { chapterTargets, chapters } from "@/lib/constants";

// Shared scroll ref — updated by animation loop, read by CameraController
const scrollRef = { current: 0 };

// Switch scroll controllers without reloading the page or losing its session.
const desktopQuery = "(min-width: 768px)";
function subscribeViewport(onChange: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const desktopSnapshot = () => window.matchMedia(desktopQuery).matches;
const serverDesktopSnapshot = () => true;

// Stable decorative positions also keep viewport transitions visually continuous.
function particleNoise(index: number, seed: number) {
  const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

// Silver floating particles (optimized: 250 count, 4-segment spheres)
function Particles({ count = 250 }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    return Array.from({ length: count }, (_, index) => ({
      x: (particleNoise(index, 1) - 0.5) * 30,
      y: (particleNoise(index, 2) - 0.5) * 100,
      z: (particleNoise(index, 3) - 0.5) * 15,
      speed: 0.05 + particleNoise(index, 4) * 0.3,
      offset: particleNoise(index, 5) * Math.PI * 2,
      scale: 0.015 + particleNoise(index, 6) * 0.04,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.getElapsedTime();
    data.forEach((p, i) => {
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.offset) * 1.5,
        p.y + Math.cos(t * p.speed * 0.7 + p.offset) * 0.8,
        p.z + Math.sin(t * p.speed * 0.4 + p.offset) * 0.5
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial color="#aaaaaa" transparent opacity={0.4} />
    </instancedMesh>
  );
}

// Wireframe icosahedron
function FloatingGeo() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.x = t * 0.08;
    ref.current.rotation.y = t * 0.12;
    ref.current.rotation.z = t * 0.05;
  });
  return (
    <mesh ref={ref} position={[5, -8, -4]}>
      <icosahedronGeometry args={[3, 1]} />
      <meshBasicMaterial color="#888888" wireframe transparent opacity={0.06} />
    </mesh>
  );
}

// Second wireframe geometry
function FloatingGeo2() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.x = -t * 0.06;
    ref.current.rotation.y = t * 0.1;
  });
  return (
    <mesh ref={ref} position={[-6, -35, -5]}>
      <octahedronGeometry args={[2.5, 0]} />
      <meshBasicMaterial color="#666666" wireframe transparent opacity={0.05} />
    </mesh>
  );
}

// DNA Helix in silver tones (optimized: 60 count, 4-segment spheres)
function DNAHelix() {
  const group = useRef<THREE.Group>(null);
  const count = 60;
  const meshA = useRef<THREE.InstancedMesh>(null);
  const meshB = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    if (!meshA.current || !meshB.current || !group.current) return;
    const t = clock.getElapsedTime();
    group.current.rotation.y = t * 0.04;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 6 + t * 0.25;
      const y = (i / count) * 20 - 10;
      const radius = 2;

      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      dummy.scale.setScalar(0.07 + Math.sin(t + i * 0.2) * 0.02);
      dummy.updateMatrix();
      meshA.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius);
      dummy.updateMatrix();
      meshB.current.setMatrixAt(i, dummy.matrix);
    }
    meshA.current.instanceMatrix.needsUpdate = true;
    meshB.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group} position={[-5, -55, -5]}>
      <instancedMesh ref={meshA} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 4, 4]} />
        <meshBasicMaterial color="#aaaaaa" transparent opacity={0.35} />
      </instancedMesh>
      <instancedMesh ref={meshB} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 4, 4]} />
        <meshBasicMaterial color="#666666" transparent opacity={0.25} />
      </instancedMesh>
    </group>
  );
}

// Matrix rain (optimized: 80 count)
function MatrixRain({ count = 80 }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    return Array.from({ length: count }, (_, index) => ({
      x: (particleNoise(index, 7) - 0.5) * 30,
      y: particleNoise(index, 8) * 100,
      z: -8 - particleNoise(index, 9) * 10,
      speed: 1 + particleNoise(index, 10) * 3,
      size: 0.02 + particleNoise(index, 11) * 0.04,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.getElapsedTime();
    data.forEach((p, i) => {
      let y = p.y - ((t * p.speed) % 100);
      if (y < -50) y += 100;
      dummy.position.set(p.x, y - 50, p.z);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 3, 0.1]} />
      <meshBasicMaterial color="#81d8d0" transparent opacity={0.06} />
    </instancedMesh>
  );
}

// Grid plane (Tron-style) — static, no useFrame needed
function GridPlane() {
  return (
    <group position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <gridHelper
        args={[200, 60, "#1a1a1a", "#141414"]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    </group>
  );
}

// Floating brackets (optimized: 20 count)
function FloatingBrackets() {
  const count = 20;
  const meshes = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const brackets = useMemo(() => {
    return Array.from({ length: count }, (_, index) => ({
      x: (particleNoise(index, 12) - 0.5) * 25,
      y: particleNoise(index, 13) * -80,
      z: (particleNoise(index, 14) - 0.5) * 12,
      rotSpeed: 0.1 + particleNoise(index, 15) * 0.3,
      scale: 0.08 + particleNoise(index, 16) * 0.15,
      offset: particleNoise(index, 17) * Math.PI * 2,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    if (!meshes.current) return;
    const t = clock.getElapsedTime();
    brackets.forEach((b, i) => {
      dummy.position.set(
        b.x + Math.sin(t * 0.2 + b.offset) * 0.5,
        b.y + Math.cos(t * 0.15 + b.offset) * 0.3,
        b.z
      );
      dummy.rotation.set(t * b.rotSpeed, t * b.rotSpeed * 0.7, 0);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      meshes.current!.setMatrixAt(i, dummy.matrix);
    });
    meshes.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshes} args={[undefined, undefined, count]}>
      <torusGeometry args={[1, 0.3, 4, 4]} />
      <meshBasicMaterial color="#555555" wireframe transparent opacity={0.08} />
    </instancedMesh>
  );
}

// Silver rain (optimized: 100 count, 4-segment spheres)
function SilverRain({ count = 100 }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    return Array.from({ length: count }, (_, index) => ({
      x: (particleNoise(index, 18) - 0.5) * 25,
      y: particleNoise(index, 19) * 20,
      z: (particleNoise(index, 20) - 0.5) * 10,
      speed: 0.5 + particleNoise(index, 21) * 1.5,
      size: 0.008 + particleNoise(index, 22) * 0.02,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.getElapsedTime();
    data.forEach((p, i) => {
      let y = p.y - ((t * p.speed) % 20);
      if (y < -5) y += 20;
      dummy.position.set(p.x, y - 75, p.z);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial color="#999999" transparent opacity={0.3} />
    </instancedMesh>
  );
}

// Camera reads from shared ref — no React re-renders
function CameraController() {
  useFrame(({ camera }) => {
    const p = scrollRef.current;
    const targetY = -p * 80;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.position.z = 10 + Math.sin(p * Math.PI) * 2;
  });
  return null;
}

interface ExperienceProps {
  onLoaded: () => void;
  onProgress: (progress: number) => void;
}

export default function Experience({ onLoaded, onProgress }: ExperienceProps) {
  const isDesktop = useSyncExternalStore(subscribeViewport, desktopSnapshot, serverDesktopSnapshot);
  const lastReported = useRef(0);
  const canvasReadyRef = useRef(false);

  // a11y: honor reduced-motion (freeze the scene). perf: lighter scene on small/low-memory devices.
  const [reduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [lowPower] = useState(
    () =>
      typeof window !== "undefined" &&
      (window.innerWidth < 768 || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) < 4)
  );

  useEffect(() => {
    // Loader exits as soon as the WebGL canvas is ready — with a short minimum so the
    // boot sequence still reads, and a hard cap so the hero is never blocked for long.
    let done = false;
    let poll: ReturnType<typeof setInterval> | undefined;
    const finish = () => {
      if (done) return;
      done = true;
      if (poll) clearInterval(poll);
      clearTimeout(cap);
      onLoaded();
    };
    const min = setTimeout(() => {
      if (canvasReadyRef.current) finish();
      else poll = setInterval(() => { if (canvasReadyRef.current) finish(); }, 120);
    }, 350);
    const cap = setTimeout(finish, 800);
    return () => {
      clearTimeout(min);
      clearTimeout(cap);
      if (poll) clearInterval(poll);
    };
  }, [onLoaded]);

  useEffect(() => {
    // ---------- MOBILE (<md): natural document scroll ----------
    // No scroll-jack at all — the page flows like any landing page. Progress is
    // DERIVED from the native scroll position (mapped through each chapter's range)
    // so the 3D camera, navbar, HUD and progress bar stay in sync.
    if (!isDesktop) {
      const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
      let raf2 = 0;
      const compute = () => {
        raf2 = 0;
        if (!sections.length) return;
        const mid = window.scrollY + window.innerHeight * 0.4;
        let idx = 0;
        for (let i = 0; i < sections.length; i++) {
          if (sections[i].offsetTop <= mid) idx = i;
        }
        const s = sections[idx];
        const frac = Math.min(1, Math.max(0, (mid - s.offsetTop) / Math.max(1, s.offsetHeight)));
        const [rs, re] = chapters[idx].range;
        const p = rs + frac * (re - rs);
        scrollRef.current = p;
        if (Math.abs(p - lastReported.current) > 0.002) {
          lastReported.current = p;
          onProgress(p);
        }
      };
      const onScroll = () => {
        if (!raf2) raf2 = requestAnimationFrame(compute);
      };
      const handleGotoMobile = (e: Event) => {
        const idx = (e as CustomEvent).detail.index;
        sections[idx]?.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("gotoChapter", handleGotoMobile);
      compute();
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("gotoChapter", handleGotoMobile);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }

    // ---------- DESKTOP (md+): cinematic chapter scroll ----------
    let target = scrollRef.current;
    let current = target;

    // Retorna a section ativa (opacity > 0.5) para decidir se deve delegar scroll.
    // NodeList é cacheado — as sections são estáticas após o mount (INP win).
    let cachedSections: HTMLElement[] | null = null;
    const getVisibleSection = (): HTMLElement | null => {
      if (!cachedSections || cachedSections.length === 0) {
        cachedSections = Array.from(document.querySelectorAll<HTMLElement>("section[id]"));
      }
      for (const s of cachedSections) {
        if (parseFloat(s.style.opacity || "0") > 0.5) return s;
      }
      return null;
    };

    // Timestamp + direction of the last user scroll input — drive the directional idle snap.
    let lastInput = 0;
    let lastDir = 0;

    // deltaMode: 0 = pixels (Chrome ~100/notch), 1 = lines (Firefox ~3/notch), 2 = pages.
    // Sem normalizar, um notch do Firefox rende 0.0018 — nunca vence a tolerância de
    // snap de 0.02 e o usuário fica preso em rubber-band no mesmo capítulo.
    const LINE_PX = 16;
    const normalizeWheel = (e: WheelEvent): number => {
      if (e.deltaMode === 1) return e.deltaY * LINE_PX;
      if (e.deltaMode === 2) return e.deltaY * window.innerHeight;
      return e.deltaY;
    };

    // Gesto acumulado desde o último settle: garante que Σ|dy| ≥ ADVANCE_PX sempre
    // avança pelo menos um capítulo, mesmo com wheels de delta minúsculo.
    const ADVANCE_PX = 30;
    let gestureAccum = 0;
    let gestureFrom = -1;
    const nearestIdx = (p: number) => {
      let idx = 0;
      let best = Infinity;
      chapterTargets.forEach((t, i) => {
        const d = Math.abs(p - t);
        if (d < best) { best = d; idx = i; }
      });
      return idx;
    };
    const trackGesture = (dy: number) => {
      if (lastInput === 0) {
        gestureFrom = nearestIdx(target);
        gestureAccum = 0;
      }
      gestureAccum += dy;
    };

    const handleWheel = (e: WheelEvent) => {
      if (document.documentElement.hasAttribute("data-modal-open")) return;
      const dy = normalizeWheel(e);
      const section = getVisibleSection();
      if (section) {
        const st = section.scrollTop;
        const max = section.scrollHeight - section.clientHeight;
        if (max > 4) {
          const wantsInnerScroll = (dy > 0 && st < max - 2) || (dy < 0 && st > 2);
          if (wantsInnerScroll) {
            // Cursor dentro da section → scroll nativo cuida. Fora dela (navbar,
            // dots, chrome fixo) não há ancestral rolável — roteia manualmente
            // para nunca deixar o wheel cair no vazio. e.target pode ser window
            // (eventos sintéticos) — window não é Node, daí o instanceof.
            if (e.target instanceof Node && section.contains(e.target)) return;
            e.preventDefault();
            section.scrollTop += dy;
            return;
          }
        }
      }
      e.preventDefault();
      if (guardNavLock(dy)) return;
      trackGesture(dy);
      target += dy * 0.0006;
      target = Math.max(0, Math.min(1, target));
      // Rolagem contínua e rápida acumulava avanço durante o crossfade (nenhuma
      // section "visível" ainda): o destino passava do alvo do capítulo seguinte e
      // o snap direcional levava ao capítulo depois dele. Em telas grandes a grade
      // de Projetos nem chegava a rolar. Um gesto vai, no máximo, até o capítulo
      // vizinho ao de onde ele começou.
      const base = gestureFrom >= 0 ? gestureFrom : nearestIdx(current);
      const lo = chapterTargets[Math.max(0, base - 1)];
      const hi = chapterTargets[Math.min(chapterTargets.length - 1, base + 1)];
      target = Math.max(lo, Math.min(hi, target));
      lastInput = performance.now();
      lastDir = Math.sign(dy) || lastDir;
    };

    let touchY = 0;
    const handleTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; };

    // PASSIVE listener: NUNCA chama preventDefault, deixa native scroll iOS rolar
    // Chapter advance só dispara quando section está NO LIMITE (top ou bottom)
    // ou quando section não tem overflow (max <= 4).
    const handleTouchMove = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      if (document.documentElement.hasAttribute("data-modal-open")) return;
      const section = getVisibleSection();
      const dy = touchY - e.touches[0].clientY; // dy>0: swipe up (quer scroll down)
      touchY = e.touches[0].clientY;

      if (!section) {
        if (guardNavLock(dy)) return;
        trackGesture(dy);
        target += dy * 0.0012;
        target = Math.max(0, Math.min(1, target));
        lastInput = performance.now();
        lastDir = Math.sign(dy) || lastDir;
        return;
      }

      const st = section.scrollTop;
      const max = section.scrollHeight - section.clientHeight;
      const noOverflow = max <= 4;
      const atBottom = st >= max - 2;
      const atTop = st <= 2;

      // Avança chapter quando: sem overflow OU (swipe up & no fundo) OU (swipe down & no topo)
      if (noOverflow || (dy > 0 && atBottom) || (dy < 0 && atTop)) {
        if (guardNavLock(dy)) return;
        trackGesture(dy);
        target += dy * 0.0012;
        target = Math.max(0, Math.min(1, target));
        lastInput = performance.now();
        lastDir = Math.sign(dy) || lastDir;
      }
      // Senão: deixa native scroll do iOS lidar (já está rolando porque listener é passive)
    };

    // Lock de navegação programática: um clique de menu/dots/teclado é dono da
    // viagem até assentar — um tick de wheel perdido não sobrescreve mais o destino.
    // Um gesto forte deliberado (≥ LOCK_CANCEL_PX) devolve o controle ao usuário;
    // o failsafe temporal garante que o lock nunca prende o funil.
    const LOCK_CANCEL_PX = 160;
    let navLock = false;
    let navLockUntil = 0;
    let lockAccum = 0;
    const guardNavLock = (dy: number): boolean => {
      if (!navLock) return false;
      lockAccum += dy;
      if (Math.abs(lockAccum) < LOCK_CANCEL_PX && performance.now() < navLockUntil) return true;
      navLock = false;
      return false;
    };

    const goToChapter = (idx: number) => {
      if (idx < 0 || idx >= chapterTargets.length) return;
      target = chapterTargets[idx];
      lastInput = 0;
      lastDir = 0;
      gestureAccum = 0;
      gestureFrom = -1;
      navLock = true;
      lockAccum = 0;
      navLockUntil = performance.now() + 1600;
    };
    const handleGoto = (e: Event) => goToChapter((e as CustomEvent).detail.index);

    // Keyboard navigation (a11y) — arrows / PageUp-Down / Home / End jump between chapters.
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.documentElement.hasAttribute("data-modal-open")) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;

      // Scroll the inner content of long sections first (parity with wheel/touch),
      // only jumping chapters once the section is at its boundary.
      const section = getVisibleSection();
      if (section) {
        const st = section.scrollTop;
        const max = section.scrollHeight - section.clientHeight;
        const step = e.key === "PageDown" || e.key === "PageUp" ? section.clientHeight * 0.85 : 140;
        if ((e.key === "ArrowDown" || e.key === "PageDown") && max > 4 && st < max - 2) {
          e.preventDefault();
          section.scrollBy({ top: step, behavior: "smooth" });
          return;
        }
        if ((e.key === "ArrowUp" || e.key === "PageUp") && max > 4 && st > 2) {
          e.preventDefault();
          section.scrollBy({ top: -step, behavior: "smooth" });
          return;
        }
      }

      let idx = 0;
      let best = Infinity;
      chapterTargets.forEach((t, i) => {
        const d = Math.abs(current - t);
        if (d < best) { best = d; idx = i; }
      });
      switch (e.key) {
        case "ArrowDown":
        case "PageDown":
          e.preventDefault(); goToChapter(Math.min(idx + 1, chapterTargets.length - 1)); break;
        case "ArrowUp":
        case "PageUp":
          e.preventDefault(); goToChapter(Math.max(idx - 1, 0)); break;
        case "Home":
          e.preventDefault(); goToChapter(0); break;
        case "End":
          e.preventDefault(); goToChapter(chapterTargets.length - 1); break;
        default:
          return;
      }
    };

    let raf: number;
    const animate = () => {
      // Libera o lock de navegação programática ao chegar (ou no failsafe temporal).
      if (navLock && (Math.abs(current - target) < 0.005 || performance.now() > navLockUntil)) {
        navLock = false;
      }

      // Idle snap — DIRECTIONAL: after the user stops scrolling, settle onto the next
      // chapter in the direction of the gesture (never bounce back). A first-time
      // mobile visitor's short swipe always advances instead of feeling "stuck".
      if (
        lastInput > 0 &&
        performance.now() - lastInput > 240 &&
        !document.documentElement.hasAttribute("data-modal-open")
      ) {
        let nearest: number;
        if (lastDir > 0) {
          // moving down: first chapter at/after where we are (0.02 = accidental-nudge tolerance)
          nearest =
            chapterTargets.find((t) => t >= target - 0.02) ??
            chapterTargets[chapterTargets.length - 1];
        } else if (lastDir < 0) {
          // moving up: last chapter at/before where we are
          nearest =
            [...chapterTargets].reverse().find((t) => t <= target + 0.02) ?? chapterTargets[0];
        } else {
          nearest = chapterTargets[0];
          for (const t of chapterTargets) {
            if (Math.abs(t - target) < Math.abs(nearest - target)) nearest = t;
          }
        }
        // Garantia de avanço: um gesto real (Σ|dy| ≥ ADVANCE_PX) nunca devolve o
        // usuário ao capítulo onde começou — dispositivos de delta minúsculo incluídos.
        if (
          gestureFrom >= 0 &&
          nearest === chapterTargets[gestureFrom] &&
          Math.abs(gestureAccum) >= ADVANCE_PX
        ) {
          const next = Math.min(
            Math.max(gestureFrom + Math.sign(gestureAccum), 0),
            chapterTargets.length - 1
          );
          nearest = chapterTargets[next];
        }
        target += (nearest - target) * 0.07;
        if (Math.abs(nearest - target) < 0.0004) {
          target = nearest;
          lastInput = 0;
          lastDir = 0;
          gestureAccum = 0;
          gestureFrom = -1;
        }
      }

      // Softer glide (silkier settle than the old 0.12)
      current += (target - current) * 0.095;
      if (Math.abs(target - current) < 0.0001) current = target;

      // Update shared ref (no re-render) — 3D reads this at 60fps
      scrollRef.current = current;

      // Finer throttle: fades/drifts get ~2x more steps → visibly smoother
      if (Math.abs(current - lastReported.current) > 0.0015) {
        lastReported.current = current;
        onProgress(current);
      }

      raf = requestAnimationFrame(animate);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("gotoChapter", handleGoto);
    raf = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("gotoChapter", handleGoto);
      cancelAnimationFrame(raf);
    };
  }, [onProgress, isDesktop]);

  return (
    <Canvas
      gl={{ antialias: !lowPower, alpha: false, powerPreference: "high-performance" }}
      dpr={lowPower ? [1, 1] : [1, 1.5]}
      frameloop={reduced ? "demand" : "always"}
      camera={{ position: [0, 0, 10], fov: 60, near: 0.1, far: 200 }}
      style={{ background: "#0a0a0a" }}
      onCreated={() => { canvasReadyRef.current = true; }}
    >
      <color attach="background" args={["#0a0a0a"]} />
      <CameraController />
      <Particles count={lowPower ? 140 : 250} />
      <FloatingGeo />
      <FloatingGeo2 />
      <DNAHelix />
      <MatrixRain count={lowPower ? 48 : 80} />
      <GridPlane />
      <FloatingBrackets />
      <SilverRain count={lowPower ? 50 : 100} />
    </Canvas>
  );
}
