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

    float wave1 = sin(pos.x * 0.48 + uTime * 0.45 + uPointer.x * 0.85) * 0.46;
    float wave2 = cos(pos.y * 0.56 - uTime * 0.36 + uPointer.y * 0.65) * 0.38;
    float wave3 = sin((pos.x * 0.34 - pos.y * 0.42) + uTime * 0.32 + uScroll * 1.5) * 0.32;
    float drape = sin(pos.x * 1.05 + pos.y * 0.52 + uTime * 0.25) * 0.14;

    float elevation = wave1 + wave2 + wave3 + drape;
    pos.z += elevation;
    vElevation = elevation;

    float dx = cos(pos.x * 0.48 + uTime * 0.45 + uPointer.x * 0.85) * 0.22
             + cos((pos.x * 0.34 - pos.y * 0.42) + uTime * 0.32 + uScroll * 1.5) * 0.11;
    float dy = -sin(pos.y * 0.56 - uTime * 0.36 + uPointer.y * 0.65) * 0.22
             - cos((pos.x * 0.34 - pos.y * 0.42) + uTime * 0.32 + uScroll * 1.5) * 0.14;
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
    vec3 lightDir = normalize(vec3(0.45, 0.68, 0.85));
    vec3 rimDir = normalize(vec3(-0.55, -0.28, 0.72));

    float diff = clamp(dot(vNormalDir, lightDir) * 0.5 + 0.5, 0.0, 1.0);
    float spec = pow(clamp(dot(vNormalDir, normalize(lightDir + vec3(0.0, 0.0, 1.0))), 0.0, 1.0), 14.0);
    float rim = pow(clamp(dot(vNormalDir, rimDir), 0.0, 1.0), 2.8);

    float mixA = smoothstep(-0.8, 0.85, vElevation + (vUv.x - 0.45) * 0.34);
    vec3 col = mix(uColorBase, uColorMid, mixA);
    col = mix(col, uColorAccent, smoothstep(0.32, 0.94, diff) * 0.48 + rim * 0.28);
    col += uColorSheen * spec * 0.42;

    gl_FragColor = vec4(col, uOpacity);
  }
`;

/**
 * BeautySilkScene
 * Real-time Three.js GLSL Liquid Dark-Pink / Crimson-Velvet & Pearl Satin Silk WebGL backdrop.
 * - Zero tech rings, zero text-overlapping shapes
 * - Supports "crimson" (deep dark-pink luxury stage) and "pearl" (rich rose-blush light stage)
 * - Automatic offscreen/hidden GPU pause & complete disposal on unmount
 */
export function BeautySilkScene({ theme = "crimson", className = "" }) {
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
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / Math.max(height, 1), 0.1, 60);
    camera.position.set(0, 0, 9.4);

    const geometries = [];
    const materials = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      materials.push(m);
      return m;
    };

    const isDark = theme === "crimson" || theme === "velvet";

    const hemi = new THREE.HemisphereLight(
      0xffe8f1,
      isDark ? 0x2a0818 : 0xf4c4d8,
      isDark ? 1.35 : 1.9,
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5f9, 2.1);
    keyLight.position.set(3.5, 5.5, 9.0);
    scene.add(keyLight);

    const silkUniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uColorBase: {
        value: new THREE.Color(isDark ? 0x160714 : 0xfaf2f6),
      },
      uColorMid: {
        value: new THREE.Color(isDark ? 0x450b27 : 0xf6dce8),
      },
      uColorAccent: {
        value: new THREE.Color(isDark ? 0x9b1147 : 0xe498b8),
      },
      uColorSheen: {
        value: new THREE.Color(isDark ? 0xf270a3 : 0xffffff),
      },
      uOpacity: { value: isDark ? 0.96 : 0.94 },
    };

    const silkGeo = trackGeo(new THREE.PlaneGeometry(26, 16, 96, 64));
    const silkMat = trackMat(
      new THREE.ShaderMaterial({
        vertexShader: SILK_VERTEX_SHADER,
        fragmentShader: SILK_FRAGMENT_SHADER,
        uniforms: silkUniforms,
        transparent: true,
        depthWrite: false,
      }),
    );
    const silkMesh = new THREE.Mesh(silkGeo, silkMat);
    silkMesh.position.set(0, 0, -3.4);
    scene.add(silkMesh);

    // Subtle luminous crimson-pearl orbs tucked strictly at desktop outer edges
    const pearlGroup = new THREE.Group();
    const rosePearlMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: isDark ? 0xd83372 : 0xf5b8d0,
        emissive: isDark ? 0x6b0b32 : 0xf7d0e0,
        emissiveIntensity: 0.42,
        roughness: 0.22,
        metalness: 0.04,
        clearcoat: 0.95,
        clearcoatRoughness: 0.12,
        transparent: true,
        opacity: isDark ? 0.45 : 0.56,
      }),
    );
    const ivoryPearlMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xffeef5,
        emissive: isDark ? 0x4a0e29 : 0xfff5f9,
        emissiveIntensity: 0.36,
        roughness: 0.24,
        metalness: 0.02,
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
        transparent: true,
        opacity: isDark ? 0.42 : 0.65,
      }),
    );

    const sphereGeo = trackGeo(new THREE.SphereGeometry(1, 40, 40));
    const orbConfigs = [
      { pos: [5.55, 2.45, -1.1], r: 0.5, mat: rosePearlMat, speed: 0.48, amp: 0.22 },
      { pos: [5.7, -2.05, -0.8], r: 0.34, mat: ivoryPearlMat, speed: 0.62, amp: 0.2 },
      { pos: [-5.95, 2.55, -1.2], r: 0.42, mat: rosePearlMat, speed: 0.52, amp: 0.2 },
      { pos: [-6.15, -2.55, -1.2], r: 0.28, mat: ivoryPearlMat, speed: 0.64, amp: 0.16 },
    ];

    const orbs = orbConfigs.map((cfg, idx) => {
      const mesh = new THREE.Mesh(sphereGeo, cfg.mat);
      mesh.scale.setScalar(cfg.r);
      mesh.position.set(...cfg.pos);
      mesh.userData = {
        baseX: cfg.pos[0],
        baseY: cfg.pos[1],
        baseZ: cfg.pos[2],
        speed: cfg.speed,
        amp: cfg.amp,
        phase: idx * 1.5,
      };
      pearlGroup.add(mesh);
      return mesh;
    });
    scene.add(pearlGroup);

    const updateResponsiveVisibility = (w) => {
      pearlGroup.visible = w >= 980;
    };
    updateResponsiveVisibility(width);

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
      updateResponsiveVisibility(nextW);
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

      if (pearlGroup.visible) {
        orbs.forEach((orb) => {
          const { baseX, baseY, baseZ, speed, amp, phase } = orb.userData;
          orb.position.y = baseY + Math.sin(elapsed * speed + phase) * amp + scrollNorm * 0.32;
          orb.position.x = baseX + Math.cos(elapsed * speed * 0.7 + phase) * (amp * 0.42);
          orb.position.z = baseZ + Math.sin(elapsed * speed * 0.5 + phase) * 0.16;
        });
      }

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
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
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
