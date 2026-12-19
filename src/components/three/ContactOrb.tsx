import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/motion";

export function ContactOrb() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) {
      setFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    const width = container.clientWidth || 260;
    const height = container.clientHeight || 260;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.z = 5.4;

    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 5, 5);
    const rimLight = new THREE.DirectionalLight(0xa1a1aa, 1.5);
    rimLight.position.set(-4, -3, -2);
    scene.add(ambient, keyLight, rimLight);

    const knotGeo = new THREE.TorusKnotGeometry(1.05, 0.28, 128, 24);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0xe4e4e7,
      metalness: 0.94,
      roughness: 0.16,
    });
    const knot = new THREE.Mesh(knotGeo, knotMat);

    const ringGeo = new THREE.TorusGeometry(1.85, 0.03, 16, 80);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x71717a,
      metalness: 0.9,
      roughness: 0.2,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = 1.1;

    scene.add(knot, ring);

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointer.y = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || 260;
      const h = container.clientHeight || 260;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;
    const clock = new THREE.Clock();

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (!inView || document.hidden) return;

      const t = clock.getElapsedTime();
      knot.rotation.x = t * 0.35 + pointer.y * 0.35;
      knot.rotation.y = t * 0.45 + pointer.x * 0.45;
      ring.rotation.y = -t * 0.25;
      ring.rotation.z = t * 0.15;

      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      knotGeo.dispose();
      knotMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="flex h-48 w-48 items-center justify-center rounded-full border border-white/15 bg-[radial-gradient(circle_at_35%_35%,rgba(255,255,255,0.22),rgba(255,255,255,0.02)_65%)]"
      >
        <div className="h-24 w-24 rounded-full border border-white/25" />
      </div>
    );
  }

  return <div ref={containerRef} aria-hidden="true" className="h-52 w-52 md:h-64 md:w-64" />;
}
