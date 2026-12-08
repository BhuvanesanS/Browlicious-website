import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * GoldenRatioScene
 * Real-time Three.js sculptural Golden Ratio (Phi = 1.618) metallic rings,
 * logarithmic spiral, faceted bronze core, and floating champagne light-dust.
 *
 * Designed for high-luxury editorial calm:
 * - Graceful CSS fallback when WebGL is unavailable
 * - Respects prefers-reduced-motion
 * - Automatically pauses RAF when offscreen or tab hidden
 * - Full geometry/material/texture/renderer disposal on unmount
 */
export function GoldenRatioScene({ variant = "hero", className = "" }) {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / Math.max(height, 1), 0.1, 100);
    camera.position.set(0, 0, variant === "compact" ? 7.8 : 8.4);

    // Collect disposable resources for strict unmount cleanup
    const geometries = [];
    const materials = [];
    const textures = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      materials.push(m);
      return m;
    };

    // Studio Lighting (soft rose-blush key + luminous pink rim + deep plum fill)
    const ambient = new THREE.HemisphereLight(0xffe6f0, 0x280d1e, 1.0);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff0f6, 3.2);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xed8eae, 5.0, 24);
    rimLight.position.set(-5.5, 3.2, 4.5);
    scene.add(rimLight);

    const underLight = new THREE.PointLight(0xd85687, 3.4, 22);
    underLight.position.set(3.5, -4.5, 3.0);
    scene.add(underLight);

    // Sculptural Metallic Materials (Signature Browlicious Rose-Pink, Dusty Pink & Logo Gold)
    const brushedGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xed8eae,
        metalness: 0.88,
        roughness: 0.22,
        emissive: 0x4a142d,
        emissiveIntensity: 0.34,
      }),
    );

    const warmBronzeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd85687,
        metalness: 0.86,
        roughness: 0.26,
        emissive: 0x3b0f24,
        emissiveIntensity: 0.3,
      }),
    );

    const hairlineGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf7d0df,
        metalness: 0.92,
        roughness: 0.16,
        emissive: 0x5c1d3a,
        emissiveIntensity: 0.38,
      }),
    );

    const sparkleGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6c367,
        metalness: 0.94,
        roughness: 0.18,
        emissive: 0x453109,
        emissiveIntensity: 0.36,
      }),
    );

    const wireCoreMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf2a9c4,
        wireframe: true,
        transparent: true,
        opacity: 0.32,
      }),
    );

    // Root sculpture assembly (offset slightly right on wide desktop hero to frame portrait/copy)
    const assembly = new THREE.Group();
    const PHI = 1.61803398875;

    // Outer Golden Ratio Torus
    const outerRadius = 2.45;
    const outerRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(outerRadius, 0.022, 32, 160)),
      brushedGoldMat,
    );
    outerRing.rotation.x = Math.PI * 0.34;
    outerRing.rotation.y = Math.PI * 0.12;
    assembly.add(outerRing);

    // Mid Phi-Proportioned Torus (radius = outer / PHI)
    const midRadius = outerRadius / PHI;
    const midRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(midRadius, 0.018, 28, 128)),
      warmBronzeMat,
    );
    midRing.rotation.x = -Math.PI * 0.28;
    midRing.rotation.y = Math.PI * 0.36;
    assembly.add(midRing);

    // Inner Meridian Ring (radius = mid / PHI)
    const innerRadius = midRadius / PHI;
    const innerRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(innerRadius, 0.012, 24, 96)),
      hairlineGoldMat,
    );
    innerRing.rotation.x = Math.PI * 0.5;
    innerRing.rotation.z = Math.PI * 0.22;
    assembly.add(innerRing);

    // Architectural Halo Arc (subtle wide orbital hairline)
    const haloRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(outerRadius * 1.24, 0.006, 16, 180)),
      hairlineGoldMat,
    );
    haloRing.rotation.x = Math.PI * 0.42;
    haloRing.rotation.y = -Math.PI * 0.22;
    assembly.add(haloRing);

    // 3D Golden Ratio Logarithmic Spiral Ribbon
    const spiralPoints = [];
    const spiralSteps = 110;
    for (let i = 0; i <= spiralSteps; i += 1) {
      const t = (i / spiralSteps) * Math.PI * 3.1;
      const r = 0.22 * Math.exp(0.24 * t);
      const x = r * Math.cos(t);
      const y = r * Math.sin(t);
      const z = Math.sin(t * 1.15) * 0.38;
      spiralPoints.push(new THREE.Vector3(x, y, z));
    }
    const spiralCurve = new THREE.CatmullRomCurve3(spiralPoints);
    const spiralMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(spiralCurve, 140, 0.014, 12, false)),
      brushedGoldMat,
    );
    spiralMesh.rotation.z = -0.35;
    spiralMesh.rotation.x = 0.25;
    assembly.add(spiralMesh);

    // Subtle Faceted Geometric Core (precision aesthetic prism)
    const coreWire = new THREE.Mesh(
      trackGeo(new THREE.IcosahedronGeometry(0.58, 0)),
      wireCoreMat,
    );
    assembly.add(coreWire);

    const coreSolid = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.24, 0)),
      sparkleGoldMat,
    );
    assembly.add(coreSolid);

    // Orbital calibration beads along outer ring (subtle gold sparkle accents matching logo)
    const beadGeo = trackGeo(new THREE.SphereGeometry(0.052, 20, 20));
    const beadAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
    beadAngles.forEach((angle) => {
      const bead = new THREE.Mesh(beadGeo, sparkleGoldMat);
      bead.position.set(
        Math.cos(angle) * outerRadius,
        Math.sin(angle) * outerRadius,
        0,
      );
      outerRing.add(bead);
    });

    scene.add(assembly);

    // Soft radial sprite texture for blush-pink & rose-pearl stardust particles
    const spriteCanvas = document.createElement("canvas");
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const ctx = spriteCanvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(255, 224, 236, 0.95)");
      grad.addColorStop(0.35, "rgba(237, 142, 174, 0.52)");
      grad.addColorStop(1, "rgba(216, 86, 135, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const particleTexture = new THREE.CanvasTexture(spriteCanvas);
    textures.push(particleTexture);

    const particleCount = variant === "compact" ? 90 : 165;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const radius = 1.8 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const phiAngle = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phiAngle) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phiAngle) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
    }

    const particlesGeo = trackGeo(new THREE.BufferGeometry());
    particlesGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );
    const particlesMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.105,
        map: particleTexture,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Position assembly responsively
    const updateLayoutOffset = (w) => {
      if (variant === "hero") {
        if (w >= 1024) {
          assembly.position.set(1.9, 0.05, -0.35);
          assembly.scale.setScalar(1.06);
        } else {
          assembly.position.set(0, 0.35, -1.2);
          assembly.scale.setScalar(0.84);
        }
      } else {
        assembly.position.set(0, 0, -0.6);
        assembly.scale.setScalar(0.95);
      }
    };
    updateLayoutOffset(width);

    // Pointer & scroll state
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollRatio = 0;

    const onPointerMove = (e) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointer.targetX = nx;
      pointer.targetY = ny;
    };

    const onScroll = () => {
      const maxH = Math.max(window.innerHeight, 1);
      scrollRatio = Math.min(Math.max(window.scrollY / maxH, 0), 1.5);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    // Resize handling
    const handleResize = () => {
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      camera.aspect = nextW / Math.max(nextH, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      updateLayoutOffset(nextW);
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    };

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener("resize", handleResize);
    }

    // Visibility gating to keep GPU idle when scrolled out of view
    let isVisible = true;
    let intersectionObserver = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.01 },
      );
      intersectionObserver.observe(container);
    }

    // Render loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();

      pointer.x += (pointer.targetX - pointer.x) * 0.045;
      pointer.y += (pointer.targetY - pointer.y) * 0.045;

      // Graceful architectural rotation
      outerRing.rotation.z = elapsed * 0.14;
      midRing.rotation.z = -elapsed * 0.21;
      midRing.rotation.x = -Math.PI * 0.28 + Math.sin(elapsed * 0.35) * 0.12;
      innerRing.rotation.y = elapsed * 0.32;
      haloRing.rotation.z = -elapsed * 0.07;
      spiralMesh.rotation.z = -0.35 + elapsed * 0.09;
      coreWire.rotation.y = elapsed * 0.24;
      coreWire.rotation.x = elapsed * 0.16;
      coreSolid.rotation.y = -elapsed * 0.4;
      coreSolid.rotation.z = elapsed * 0.25;

      // Pointer & scroll reactivity
      assembly.rotation.y = pointer.x * 0.32 + scrollRatio * 0.45;
      assembly.rotation.x = pointer.y * 0.22 + scrollRatio * 0.2;

      particles.rotation.y = elapsed * 0.03 + pointer.x * 0.08;
      particles.rotation.x = pointer.y * 0.06;

      rimLight.position.x = -5.5 + Math.sin(elapsed * 0.5) * 2.2;
      rimLight.position.y = 3.2 + Math.cos(elapsed * 0.4) * 1.4;

      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else {
      const tick = () => {
        rafId = window.requestAnimationFrame(tick);
        if (!isVisible || document.hidden) return;
        renderFrame();
      };
      tick();
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener("resize", handleResize);
      }
      if (intersectionObserver) {
        intersectionObserver.disconnect();
      }
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      className={`golden-ratio-webgl ${webglFailed ? "webgl-fallback" : ""} ${className}`}
      aria-hidden="true"
    />
  );
}
