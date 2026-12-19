import { useEffect, useRef } from "react";
import * as THREE from "three";
import { CREATIVE_TOOLKIT, type ToolkitSoftware } from "@/data/toolkit";
import { prefersReducedMotion } from "@/lib/motion";

interface Props {
  activeId: ToolkitSoftware["id"] | null;
  onHover: (id: ToolkitSoftware["id"] | null) => void;
  onSelect: (id: ToolkitSoftware["id"]) => void;
  onUnsupported: () => void;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createLogoFaceTexture(tool: ToolkitSoftware, maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Background fill
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, tool.brandBg);
    grad.addColorStop(1, "#05051a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle specular corner sheen
    const sheen = ctx.createRadialGradient(130, 110, 10, 180, 160, 380);
    sheen.addColorStop(0, "rgba(255,255,255,0.14)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, size, size);

    // Rounded inner brand border
    const pad = 42;
    const r = 74;
    ctx.strokeStyle = tool.brandAccent;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, r);
    ctx.stroke();

    if (tool.id === "cc") {
      // Crisp CapCut double-chevron cinema ribbon emblem
      ctx.save();
      ctx.translate(size / 2, size / 2);
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 26;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Upper ribbon chevron
      ctx.beginPath();
      ctx.moveTo(-92, -64);
      ctx.lineTo(18, -64);
      ctx.lineTo(92, 0);
      ctx.lineTo(-18, 0);
      ctx.stroke();

      // Lower interlocking chevron
      ctx.beginPath();
      ctx.moveTo(-92, 64);
      ctx.lineTo(18, 64);
      ctx.lineTo(92, 0);
      ctx.stroke();

      // Vertical cut notch
      ctx.strokeStyle = "#D4D4D8";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(-92, -26);
      ctx.lineTo(-92, 26);
      ctx.stroke();
      ctx.restore();
    } else {
      // Adobe monogram typography (Ae / Pr)
      ctx.fillStyle = tool.brandAccent;
      ctx.font = "700 228px 'Barlow', 'Arial', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = tool.brandAccent;
      ctx.shadowBlur = 18;
      ctx.fillText(tool.shortCode, size / 2, size / 2 + 10);
      ctx.shadowBlur = 0;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createFloorGlowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 250);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.12)");
    grad.addColorStop(0.45, "rgba(180, 180, 210, 0.04)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function CreativeToolkitCanvas({ activeId, onHover, onSelect, onUnsupported }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef<ToolkitSoftware["id"] | null>(activeId);
  const callbacksRef = useRef({ onHover, onSelect, onUnsupported });

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    callbacksRef.current = { onHover, onSelect, onUnsupported };
  }, [onHover, onSelect, onUnsupported]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) {
      callbacksRef.current.onUnsupported();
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
      callbacksRef.current.onUnsupported();
      return;
    }

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 520;
    const isMobile = width < 640;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.25, isMobile ? 9.8 : 7.4);

    const disposables: Array<{ dispose: () => void }> = [];

    // Studio key & rim lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.45);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(5, 7, 6);
    const rimLight = new THREE.DirectionalLight(0xcbd5e1, 1.65);
    rimLight.position.set(-6, -3, -4);
    scene.add(ambient, keyLight, rimLight);

    // Chrome orbital rings
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.94,
      roughness: 0.16,
    });
    const darkChromeMat = new THREE.MeshStandardMaterial({
      color: 0x52525b,
      metalness: 0.9,
      roughness: 0.24,
    });
    disposables.push(chromeMat, darkChromeMat);

    const orbitSystem = new THREE.Group();
    scene.add(orbitSystem);

    const ringGeo1 = new THREE.TorusGeometry(3.25, 0.015, 16, 128);
    const ring1 = new THREE.Mesh(ringGeo1, chromeMat);
    ring1.rotation.set(1.22, -0.18, 0);

    const ringGeo2 = new THREE.TorusGeometry(2.25, 0.011, 16, 108);
    const ring2 = new THREE.Mesh(ringGeo2, darkChromeMat);
    ring2.rotation.set(1.38, 0.26, 0);

    const ringGeo3 = new THREE.TorusGeometry(2.75, 0.008, 12, 108);
    const ring3 = new THREE.Mesh(ringGeo3, darkChromeMat);
    ring3.rotation.set(0.35, 0.6, 0);

    orbitSystem.add(ring1, ring2, ring3);
    disposables.push(ringGeo1, ringGeo2, ringGeo3);

    // Soft studio reflection disc below orbital cluster
    const floorTex = createFloorGlowTexture();
    const floorGeo = new THREE.CircleGeometry(4.4, 48);
    const floorMat = new THREE.MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      depthWrite: false,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.25;
    scene.add(floor);
    disposables.push(floorTex, floorGeo, floorMat);

    // Orbiting metallic micro-nodes
    const nodeGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const nodes: Array<{ mesh: THREE.Mesh; radius: number; speed: number; offset: number }> = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(nodeGeo, chromeMat);
      orbitSystem.add(m);
      nodes.push({
        mesh: m,
        radius: i % 2 === 0 ? 3.25 : 2.25,
        speed: 0.28 + i * 0.05,
        offset: (i * Math.PI) / 3,
      });
    }
    disposables.push(nodeGeo);

    // Subtle metallic particles
    const particleCount = isMobile ? 60 : 150;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 11;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 0.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xe4e4e7,
      size: isMobile ? 0.04 : 0.03,
      transparent: true,
      opacity: 0.5,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);
    disposables.push(pGeo, pMat);

    // Build Extruded 3D Rounded-Bevel App Logos
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    interface LogoNode {
      tool: ToolkitSoftware;
      group: THREE.Group;
      hitMesh: THREE.Mesh;
      light: THREE.PointLight;
      bodyMat: THREE.MeshPhysicalMaterial;
      basePos: THREE.Vector3;
      baseScale: number;
      currentScale: number;
      phase: number;
      orbitAngle: number;
    }

    const logoNodes: LogoNode[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    // Shared face plane geometry for crisp icon artwork
    const primaryFaceGeo = new THREE.PlaneGeometry(1.58, 1.58);
    const orbitalFaceGeo = new THREE.PlaneGeometry(1.3, 1.3);
    disposables.push(primaryFaceGeo, orbitalFaceGeo);

    CREATIVE_TOOLKIT.forEach((tool, idx) => {
      const isPrimary = tool.tier === "primary";
      const size = isPrimary ? 1.66 : 1.36;
      const depth = isPrimary ? 0.24 : 0.2;

      const shape = createRoundedRectShape(size, size, isPrimary ? 0.34 : 0.28);
      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.075,
        bevelSize: 0.075,
        bevelSegments: 5,
        curveSegments: 16,
      });
      extrudeGeo.center();

      // Chrome outer rim slightly wider & shallower behind the tile
      const rimShape = createRoundedRectShape(size + 0.14, size + 0.14, isPrimary ? 0.38 : 0.32);
      const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
        depth: depth * 0.55,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 4,
        curveSegments: 16,
      });
      rimGeo.center();

      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(tool.brandBg),
        metalness: 0.38,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        emissive: new THREE.Color(tool.brandBg),
        emissiveIntensity: 0.22,
      });

      const bodyMesh = new THREE.Mesh(extrudeGeo, bodyMat);
      bodyMesh.userData["toolId"] = tool.id;

      const rimMesh = new THREE.Mesh(rimGeo, chromeMat);
      rimMesh.position.z = -0.02;

      const faceTex = createLogoFaceTexture(tool, maxAniso);
      const faceMat = new THREE.MeshPhysicalMaterial({
        map: faceTex,
        roughness: 0.12,
        metalness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transparent: true,
      });

      const faceGeo = isPrimary ? primaryFaceGeo : orbitalFaceGeo;
      const frontFace = new THREE.Mesh(faceGeo, faceMat);
      frontFace.position.z = depth / 2 + 0.078;
      frontFace.userData["toolId"] = tool.id;

      const backFace = new THREE.Mesh(faceGeo, faceMat);
      backFace.position.z = -(depth / 2 + 0.078);
      backFace.rotation.y = Math.PI;
      backFace.userData["toolId"] = tool.id;

      const group = new THREE.Group();
      group.add(rimMesh, bodyMesh, frontFace, backFace);

      // Individual brand-colored ambient point light
      const brandLight = new THREE.PointLight(tool.glowHex, 2.2, 6.5);
      brandLight.position.set(0, 0.35, 1.5);
      group.add(brandLight);

      const basePos =
        tool.id === "ae"
          ? new THREE.Vector3(-1.32, 0.22, 0.42)
          : tool.id === "pr"
            ? new THREE.Vector3(1.32, -0.14, 0.42)
            : new THREE.Vector3(0, 1.35, -1.2);

      group.position.copy(basePos);
      scene.add(group);

      disposables.push(extrudeGeo, rimGeo, bodyMat, faceTex, faceMat);
      hitMeshes.push(bodyMesh, frontFace, backFace);

      logoNodes.push({
        tool,
        group,
        hitMesh: bodyMesh,
        light: brandLight,
        bodyMat,
        basePos,
        baseScale: isPrimary ? 1.04 : 0.94,
        currentScale: 0.01, // starts small for entrance animation
        phase: idx * 2.1,
        orbitAngle: 0.85,
      });
    });

    // Raycasting & Pointer Parallax
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    const pointerParallax = { x: 0, y: 0, tx: 0, ty: 0 };
    let hoveredByCanvas: ToolkitSoftware["id"] | null = null;
    let isPointerInside = false;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      pointerNdc.set(nx, ny);
      pointerParallax.tx = nx;
      pointerParallax.ty = ny;
      isPointerInside = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const hitId =
        (hits[0]?.object.userData["toolId"] as ToolkitSoftware["id"] | undefined) ?? null;
      renderer.domElement.style.cursor = hitId ? "pointer" : "grab";
      if (hitId !== hoveredByCanvas) {
        hoveredByCanvas = hitId;
        callbacksRef.current.onHover(hitId);
      }
    };

    const onPointerLeave = () => {
      isPointerInside = false;
      pointerParallax.tx = 0;
      pointerParallax.ty = 0;
      renderer.domElement.style.cursor = "default";
      if (hoveredByCanvas !== null) {
        hoveredByCanvas = null;
        callbacksRef.current.onHover(null);
      }
    };

    const onClick = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const hitId = hits[0]?.object.userData["toolId"] as ToolkitSoftware["id"] | undefined;
      if (hitId) {
        callbacksRef.current.onSelect(hitId);
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove, { passive: true });
    renderer.domElement.addEventListener("pointerleave", onPointerLeave, { passive: true });
    renderer.domElement.addEventListener("click", onClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 9.8 : 7.4;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize, { passive: true });

    // Viewport visibility pause for 60fps efficiency
    let inView = true;
    let hasEntered = false;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) hasEntered = true;
      },
      { threshold: 0.08 },
    );
    io.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animateLoop = () => {
      rafId = requestAnimationFrame(animateLoop);
      if (!inView || document.hidden) return;

      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const focusedId = activeIdRef.current;

      // Smooth pointer parallax
      pointerParallax.x += (pointerParallax.tx - pointerParallax.x) * 0.06;
      pointerParallax.y += (pointerParallax.ty - pointerParallax.y) * 0.06;

      camera.position.x = pointerParallax.x * 0.55;
      camera.position.y = 0.25 + pointerParallax.y * 0.35;
      camera.lookAt(0, 0.05, 0);

      // Gentle orbital ring rotation
      orbitSystem.rotation.z = t * 0.05;
      ring1.rotation.z = t * 0.08;
      ring2.rotation.z = -t * 0.1;

      nodes.forEach((n) => {
        const a = t * n.speed + n.offset;
        n.mesh.position.set(
          Math.cos(a) * n.radius,
          Math.sin(a) * n.radius * 0.35,
          Math.sin(a) * 1.1,
        );
      });

      particles.rotation.y = t * 0.02;

      logoNodes.forEach((node) => {
        const isFocused = focusedId === node.tool.id;
        const isDimmed = focusedId !== null && !isFocused;

        // Orbit CapCut when not focused
        if (node.tool.tier === "orbital") {
          if (!isFocused) {
            node.orbitAngle += dt * 0.38;
          }
          const ox = Math.cos(node.orbitAngle) * 3.1;
          const oz = Math.sin(node.orbitAngle) * 1.35 - 0.35;
          const oy = Math.sin(node.orbitAngle * 1.2) * 0.65 + 0.15;
          node.basePos.set(ox, oy, oz);
        }

        const floatY = Math.sin(t * 1.35 + node.phase) * 0.12;
        const targetPos = new THREE.Vector3(
          node.basePos.x + (isPointerInside ? pointerParallax.x * 0.14 : 0),
          node.basePos.y + floatY + (isPointerInside ? pointerParallax.y * 0.1 : 0),
          isFocused ? node.basePos.z + 0.65 : node.basePos.z,
        );
        node.group.position.lerp(targetPos, 0.08);

        // Scale entrance + hover emphasis + subtle dimming
        const targetScale = !hasEntered
          ? 0.01
          : isFocused
            ? node.baseScale * 1.16
            : isDimmed
              ? node.baseScale * 0.9
              : node.baseScale;
        node.currentScale += (targetScale - node.currentScale) * 0.1;
        node.group.scale.setScalar(node.currentScale);

        // Rotation: face viewer smoothly when hovered/selected, otherwise slow continuous rotation
        if (isFocused) {
          const targetRx = -pointerParallax.y * 0.18;
          const targetRy = pointerParallax.x * 0.22;
          node.group.rotation.x += (targetRx - node.group.rotation.x) * 0.12;
          node.group.rotation.y += (targetRy - node.group.rotation.y) * 0.12;
          node.group.rotation.z += (0 - node.group.rotation.z) * 0.12;
        } else {
          const idleRx = Math.sin(t * 0.7 + node.phase) * 0.14;
          const idleRy = Math.sin(t * 0.55 + node.phase) * 0.36;
          node.group.rotation.x += (idleRx - node.group.rotation.x) * 0.05;
          node.group.rotation.y += (idleRy - node.group.rotation.y) * 0.05;
          node.group.rotation.z +=
            (Math.cos(t * 0.5 + node.phase) * 0.04 - node.group.rotation.z) * 0.05;
        }

        // Individual brand-colored ambient lighting intensity
        const targetIntensity = isFocused ? 5.2 : isDimmed ? 0.9 : 2.2;
        node.light.intensity += (targetIntensity - node.light.intensity) * 0.1;

        const targetEmissive = isFocused ? 0.48 : isDimmed ? 0.08 : 0.22;
        node.bodyMat.emissiveIntensity += (targetEmissive - node.bodyMat.emissiveIntensity) * 0.1;
      });

      renderer.render(scene, camera);
    };

    animateLoop();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Interactive 3D orbital showcase of Adobe After Effects, Adobe Premiere Pro, and CapCut logos"
      className="h-[340px] w-full touch-pan-y sm:h-[420px] lg:h-[480px]"
    />
  );
}
