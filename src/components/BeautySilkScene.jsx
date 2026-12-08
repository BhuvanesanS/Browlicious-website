import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const SILK_VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScroll;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormalDir;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float wave1 = sin(pos.x * 0.44 + uTime * 0.38 + uPointer.x * 0.7) * 0.42;
    float wave2 = cos(pos.y * 0.52 - uTime * 0.3 + uPointer.y * 0.55) * 0.34;
    float wave3 = sin((pos.x * 0.32 - pos.y * 0.4) + uTime * 0.26 + uScroll * 1.2) * 0.28;
    float drape = sin(pos.x * 0.95 + pos.y * 0.48 + uTime * 0.2) * 0.12;

    float elevation = wave1 + wave2 + wave3 + drape;
    pos.z += elevation;
    vElevation = elevation;

    float dx = cos(pos.x * 0.44 + uTime * 0.38 + uPointer.x * 0.7) * 0.19
             + cos((pos.x * 0.32 - pos.y * 0.4) + uTime * 0.26 + uScroll * 1.2) * 0.09;
    float dy = -sin(pos.y * 0.52 - uTime * 0.3 + uPointer.y * 0.55) * 0.18
             - cos((pos.x * 0.32 - pos.y * 0.4) + uTime * 0.26 + uScroll * 1.2) * 0.11;
    vNormalDir = normalize(vec3(-dx, -dy, 1.0));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const SILK_FRAGMENT_SHADER = `
  uniform vec3 uColorBase;
  uniform vec3 uColorMid;
  uniform vec3 uColorAccent;
  uniform vec3 uColorSheen;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormalDir;

  void main() {
    vec3 lightDir = normalize(vec3(0.42, 0.68, 0.86));
    vec3 rimDir = normalize(vec3(-0.52, -0.25, 0.75));

    float diff = clamp(dot(vNormalDir, lightDir) * 0.5 + 0.5, 0.0, 1.0);
    float spec = pow(clamp(dot(vNormalDir, normalize(lightDir + vec3(0.0, 0.0, 1.0))), 0.0, 1.0), 16.0);
    float rim = pow(clamp(dot(vNormalDir, rimDir), 0.0, 1.0), 2.8);

    float mixA = smoothstep(-0.78, 0.82, vElevation + (vUv.x - 0.48) * 0.28);
    vec3 col = mix(uColorBase, uColorMid, mixA);
    col = mix(col, uColorAccent, smoothstep(0.36, 0.94, diff) * 0.38 + rim * 0.2);
    col += uColorSheen * spec * 0.36;

    gl_FragColor = vec4(col, uOpacity);
  }
`;

/**
 * BeautySilkScene
 * Pure flowing GLSL liquid satin silk WebGL backdrop (zero floating dot/ball orbs, zero clutter).
 * Smoothly adapts to "ivory" (warm couture ivory-blush silk) and "velvet" (deep luxury plum-rose silk).
 */
export function BeautySilkScene({ theme = "ivory", className = "" }) {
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
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / Math.max(height, 1), 0.1, 60);
    camera.position.set(0, 0, 9.4);

    const isDark = theme === "velvet" || theme === "crimson";

    const silkUniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uColorBase: {
        value: new THREE.Color(isDark ? 0x1b0a14 : 0xfdf9fa),
      },
      uColorMid: {
        value: new THREE.Color(isDark ? 0x351024 : 0xf8edf2),
      },
      uColorAccent: {
        value: new THREE.Color(isDark ? 0x7b143d : 0xf0d6e1),
      },
      uColorSheen: {
        value: new THREE.Color(isDark ? 0xe698b6 : 0xffffff),
      },
      uOpacity: { value: isDark ? 0.94 : 0.96 },
    };

    const silkGeo = new THREE.PlaneGeometry(26, 16, 96, 64);
    const silkMat = new THREE.ShaderMaterial({
      vertexShader: SILK_VERTEX_SHADER,
      fragmentShader: SILK_FRAGMENT_SHADER,
      uniforms: silkUniforms,
      transparent: true,
      depthWrite: false,
    });
    const silkMesh = new THREE.Mesh(silkGeo, silkMat);
    silkMesh.position.set(0, 0, -3.2);
    scene.add(silkMesh);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollNorm = 0;

    const onPointerMove = (e) => {
      pointer.tx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointer.ty = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };

    const onScroll = () => {
      scrollNorm = Math.min(Math.max(window.scrollY / Math.max(window.innerHeight, 1), 0), 2);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const handleResize = () => {
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      camera.aspect = nextW / Math.max(nextH, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      if (prefersReducedMotion) renderer.render(scene, camera);
    };

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
    } else {
      window.addEventListener("resize", handleResize);
    }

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

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      silkUniforms.uTime.value = elapsed;
      silkUniforms.uPointer.value.set(pointer.x, pointer.y);
      silkUniforms.uScroll.value = scrollNorm;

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
      if (resizeObserver) resizeObserver.disconnect();
      else window.removeEventListener("resize", handleResize);
      if (intersectionObserver) intersectionObserver.disconnect();
      silkGeo.dispose();
      silkMat.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [theme]);

  return (
    <div
      ref={containerRef}
      className={`beauty-silk-webgl is-${theme} ${webglFailed ? "webgl-fallback" : ""} ${className}`}
      aria-hidden="true"
    />
  );
}
