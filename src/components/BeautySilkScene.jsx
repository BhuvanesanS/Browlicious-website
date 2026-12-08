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

    float wave1 = sin(pos.x * 0.48 + uTime * 0.44 + uPointer.x * 0.85) * 0.46;
    float wave2 = cos(pos.y * 0.58 - uTime * 0.36 + uPointer.y * 0.65) * 0.38;
    float wave3 = sin((pos.x * 0.35 - pos.y * 0.44) + uTime * 0.3 + uScroll * 1.5) * 0.32;
    float drape = sin(pos.x * 1.05 + pos.y * 0.55 + uTime * 0.24) * 0.14;

    float elevation = wave1 + wave2 + wave3 + drape;
    pos.z += elevation;
    vElevation = elevation;

    float dx = cos(pos.x * 0.48 + uTime * 0.44 + uPointer.x * 0.85) * 0.22
             + cos((pos.x * 0.35 - pos.y * 0.44) + uTime * 0.3 + uScroll * 1.5) * 0.11;
    float dy = -sin(pos.y * 0.58 - uTime * 0.36 + uPointer.y * 0.65) * 0.22
             - cos((pos.x * 0.35 - pos.y * 0.44) + uTime * 0.3 + uScroll * 1.5) * 0.14;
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
    float spec = pow(clamp(dot(vNormalDir, normalize(lightDir + vec3(0.0, 0.0, 1.0))), 0.0, 1.0), 12.0);
    float rim = pow(clamp(dot(vNormalDir, rimDir), 0.0, 1.0), 2.8);

    float mixA = smoothstep(-0.8, 0.85, vElevation + (vUv.x - 0.45) * 0.32);
    vec3 col = mix(uColorBase, uColorMid, mixA);
    col = mix(col, uColorAccent, smoothstep(0.32, 0.94, diff) * 0.42 + rim * 0.26);
    col += uColorSheen * spec * 0.42;

    gl_FragColor = vec4(col, uOpacity);
  }
`;

/**
 * BeautySilkScene
 * Pure haute-couture liquid silk & translucent pearl 3D WebGL backdrop:
 * - Billowing GLSL liquid pearl-blush / velvet-plum satin waves reacting to cursor & scroll
 * - Soft luminous peripheral translucent pearls & rose-quartz glass orbs (never crossing copy)
 * - Zero dark reflections, zero tech rings, zero text interference on desktop or mobile
 */
export function BeautySilkScene({ theme = "pearl", className = "" }) {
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
    renderer.toneMappingExposure = theme === "velvet" ? 1.15 : 1.06;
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

    const isVelvet = theme === "velvet";

    // High-key beauty studio lighting (soft warm blush everywhere, zero black undersides)
    const hemi = new THREE.HemisphereLight(
      0xffffff,
      isVelvet ? 0x4b1a39 : 0xfce0ec,
      isVelvet ? 1.25 : 2.1,
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff9fc, isVelvet ? 2.2 : 2.1);
    keyLight.position.set(3.5, 5.5, 9.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffe0ee, isVelvet ? 1.4 : 1.6);
    fillLight.position.set(-5.0, -2.5, 6.0);
    scene.add(fillLight);

    // 1. Billowing GLSL Satin Silk Cloth
    const silkUniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uColorBase: {
        value: new THREE.Color(isVelvet ? 0x240b1b : 0xfff9fc),
      },
      uColorMid: {
        value: new THREE.Color(isVelvet ? 0x3b132b : 0xfdecf3),
      },
      uColorAccent: {
        value: new THREE.Color(isVelvet ? 0x8f2d58 : 0xf6cde0),
      },
      uColorSheen: {
        value: new THREE.Color(isVelvet ? 0xf5b8d0 : 0xffffff),
      },
      uOpacity: { value: isVelvet ? 0.94 : 0.98 },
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

    // 2. Ethereal Peripheral Translucent Pearls (low metalness + soft blush emissive so they stay luminous, never dark)
    const pearlGroup = new THREE.Group();

    const satinPearlMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: isVelvet ? 0xfadce8 : 0xfff7fa,
        emissive: isVelvet ? 0x3d142b : 0xffedf4,
        emissiveIntensity: isVelvet ? 0.25 : 0.42,
        roughness: 0.24,
        metalness: 0.02,
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
        transparent: true,
        opacity: isVelvet ? 0.55 : 0.72,
      }),
    );

    const blushQuartzMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf4b2cb,
        emissive: isVelvet ? 0x541835 : 0xfad3e3,
        emissiveIntensity: isVelvet ? 0.3 : 0.36,
        roughness: 0.22,
        metalness: 0.04,
        clearcoat: 0.95,
        clearcoatRoughness: 0.12,
        transparent: true,
        opacity: isVelvet ? 0.52 : 0.62,
      }),
    );

    const champagnePearlMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf5dfbe,
        emissive: isVelvet ? 0x452d10 : 0xfdf0dc,
        emissiveIntensity: isVelvet ? 0.22 : 0.38,
        roughness: 0.22,
        metalness: 0.08,
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
        transparent: true,
        opacity: isVelvet ? 0.48 : 0.65,
      }),
    );

    const sphereGeo = trackGeo(new THREE.SphereGeometry(1, 44, 44));

    // Strictly framed at far outer margins around the hero portrait so center & left typography stay 100% clear
    const orbConfigs = [
      { pos: [5.25, 2.35, -1.0], r: 0.54, mat: satinPearlMat, speed: 0.48, amp: 0.24 },
      { pos: [5.45, -1.85, -0.6], r: 0.36, mat: blushQuartzMat, speed: 0.62, amp: 0.22 },
      { pos: [0.55, 2.75, -1.4], r: 0.22, mat: champagnePearlMat, speed: 0.72, amp: 0.18 },
      { pos: [-5.55, 2.5, -1.1], r: 0.46, mat: blushQuartzMat, speed: 0.52, amp: 0.22 },
      { pos: [-5.35, -2.35, -0.9], r: 0.32, mat: satinPearlMat, speed: 0.65, amp: 0.2 },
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
        phase: idx * 1.45,
      };
      pearlGroup.add(mesh);
      return mesh;
    });

    scene.add(pearlGroup);

    const updateResponsiveVisibility = (w) => {
      // On narrow mobile viewports let the silky GLSL waves shine cleanly with zero orb overlap on copy
      pearlGroup.visible = w >= 900;
      if (w >= 900 && w < 1200) {
        pearlGroup.scale.setScalar(0.85);
      } else {
        pearlGroup.scale.setScalar(1.0);
      }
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
          orb.position.y = baseY + Math.sin(elapsed * speed + phase) * amp + scrollNorm * 0.35;
          orb.position.x = baseX + Math.cos(elapsed * speed * 0.7 + phase) * (amp * 0.45);
          orb.position.z = baseZ + Math.sin(elapsed * speed * 0.5 + phase) * 0.16;
        });
        pearlGroup.rotation.y = pointer.x * 0.08;
        pearlGroup.rotation.x = pointer.y * 0.05;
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
