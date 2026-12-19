import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/motion";

export function StudioScene() {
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

    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0, 12);

    // Studio rim lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(6, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcbd5e1, 1.6);
    rimLight.position.set(-7, -4, -3);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0xe4e4e7, 2.5, 22);
    accentPoint.position.set(2, 2, 4);
    scene.add(accentPoint);

    const disposables: Array<{ dispose: () => void }> = [];

    // Shared materials
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.92,
      roughness: 0.18,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x3f3f46,
      metalness: 0.88,
      roughness: 0.25,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f4f5,
      metalness: 0.1,
      roughness: 0.08,
      transparent: true,
      opacity: 0.32,
      reflectivity: 0.9,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    });
    const frameLineMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
    });
    disposables.push(silverMat, darkMetalMat, glassMat, frameLineMat);

    const group = new THREE.Group();
    scene.add(group);

    // Floating metallic torus rings
    const torusGeo1 = new THREE.TorusGeometry(2.3, 0.045, 24, 96);
    const torus1 = new THREE.Mesh(torusGeo1, silverMat);
    torus1.position.set(3.4, 0.8, -2.5);
    torus1.rotation.set(0.6, 0.4, 0);
    group.add(torus1);

    const torusGeo2 = new THREE.TorusGeometry(1.35, 0.035, 20, 72);
    const torus2 = new THREE.Mesh(torusGeo2, darkMetalMat);
    torus2.position.set(-4.2, -1.5, -3.2);
    torus2.rotation.set(-0.5, 0.7, 0.2);
    group.add(torus2);
    disposables.push(torusGeo1, torusGeo2);

    // Abstract glass geometries
    const icoGeo = new THREE.IcosahedronGeometry(0.95, 0);
    const ico = new THREE.Mesh(icoGeo, glassMat);
    ico.position.set(-3.8, 2.1, -2.2);
    group.add(ico);

    const octGeo = new THREE.OctahedronGeometry(0.7, 0);
    const oct = new THREE.Mesh(octGeo, glassMat);
    oct.position.set(4.1, -2.3, -2.0);
    group.add(oct);
    disposables.push(icoGeo, octGeo);

    // Decorative floating 16:9 film frames
    const filmFrames: THREE.LineSegments[] = [];
    const planeGeo = new THREE.PlaneGeometry(1.9, 1.07);
    const edgesGeo = new THREE.EdgesGeometry(planeGeo);
    disposables.push(planeGeo, edgesGeo);

    const framePositions: Array<[number, number, number, number]> = [
      [-4.8, 0.4, -4.5, 0.15],
      [4.9, 2.2, -5.0, -0.2],
      [0.6, -3.1, -4.2, 0.1],
    ];
    for (const [x, y, z, rz] of framePositions) {
      const frame = new THREE.LineSegments(edgesGeo, frameLineMat);
      frame.position.set(x, y, z);
      frame.rotation.z = rz;
      group.add(frame);
      filmFrames.push(frame);
    }

    // Subtle floating particles (reduced on mobile)
    const particleCount = isMobile ? 80 : 200;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xe4e4e7,
      size: isMobile ? 0.035 : 0.028,
      transparent: true,
      opacity: 0.42,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    disposables.push(particleGeo, particleMat);

    // Pointer & Scroll state
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;
    const clock = new THREE.Clock();

    const animateLoop = () => {
      rafId = requestAnimationFrame(animateLoop);
      if (document.hidden) return;

      const t = clock.getElapsedTime();
      const scrollRatio =
        window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      camera.position.x = pointer.x * 0.65;
      camera.position.y = -pointer.y * 0.45;
      camera.lookAt(0, 0, 0);

      // Scroll-controlled & idle rotation
      group.rotation.y = scrollRatio * Math.PI * 0.8 + t * 0.04;
      torus1.rotation.x = 0.6 + t * 0.14;
      torus1.rotation.y = 0.4 + t * 0.1;
      torus2.rotation.x = -0.5 - t * 0.12;
      torus2.rotation.z = 0.2 + t * 0.08;

      ico.rotation.x = t * 0.18;
      ico.rotation.y = t * 0.22;
      ico.position.y = 2.1 + Math.sin(t * 0.7) * 0.22;

      oct.rotation.x = -t * 0.16;
      oct.rotation.z = t * 0.2;
      oct.position.y = -2.3 + Math.cos(t * 0.65) * 0.2;

      filmFrames.forEach((f, idx) => {
        f.rotation.y = Math.sin(t * 0.35 + idx) * 0.22;
        f.position.y += Math.sin(t * 0.5 + idx * 1.4) * 0.0012;
      });

      particles.rotation.y = t * 0.015;
      accentPoint.position.x = Math.sin(t * 0.4) * 4;

      renderer.render(scene, camera);
    };

    animateLoop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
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
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_75%_20%,rgba(255,255,255,0.06),transparent_48%),radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.04),transparent_45%)]"
      />
    );
  }

  return (
    <div ref={containerRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />
  );
}
