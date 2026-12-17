import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeCanvasBackgroundProps {
  enabled: boolean;
  themeColor?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';
  darkMode: boolean;
}

const THEME_HEX: Record<string, { primary: number; accent: number; particle: number }> = {
  indigo: { primary: 0x6366f1, accent: 0x8b5cf6, particle: 0xa5b4fc },
  emerald: { primary: 0x10b981, accent: 0x14b8a6, particle: 0x6ee7b7 },
  amber: { primary: 0xf59e0b, accent: 0xf97316, particle: 0xfcd34d },
  rose: { primary: 0xf43f5e, accent: 0xec4899, particle: 0xfda4af },
  slate: { primary: 0x64748b, accent: 0x94a3b8, particle: 0xcbd5e1 },
};

export const ThreeCanvasBackground: React.FC<ThreeCanvasBackgroundProps> = ({
  enabled,
  themeColor = 'indigo',
  darkMode,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef({ themeColor, darkMode });
  themeRef.current = { themeColor, darkMode };

  useEffect(() => {
    if (!enabled || !mountRef.current) return;

    const container = mountRef.current;
    let width = window.innerWidth;
    let height = window.innerHeight;

    // Detect software WebGL to pace loop and prevent CPU starvation
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.z = 24;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const colors = THEME_HEX[themeColor] || THEME_HEX.indigo;

    // 1. Procedural 3D Atomic / Geometric Structure Group
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // Sacred Dodecahedron wireframe
    const geoIcosa = new THREE.IcosahedronGeometry(7, 1);
    const matIcosa = new THREE.MeshBasicMaterial({
      color: colors.primary,
      wireframe: true,
      transparent: true,
      opacity: darkMode ? 0.18 : 0.12,
    });
    const icosaMesh = new THREE.Mesh(geoIcosa, matIcosa);
    mainGroup.add(icosaMesh);

    // Inner Octahedron
    const geoOcta = new THREE.OctahedronGeometry(4, 0);
    const matOcta = new THREE.MeshBasicMaterial({
      color: colors.accent,
      wireframe: true,
      transparent: true,
      opacity: darkMode ? 0.22 : 0.15,
    });
    const octaMesh = new THREE.Mesh(geoOcta, matOcta);
    mainGroup.add(octaMesh);

    // Orbital Rings representing physics / Bohr model
    const ringGroup = new THREE.Group();
    mainGroup.add(ringGroup);

    const ringGeos: THREE.BufferGeometry[] = [];
    const ringMats: THREE.Material[] = [];
    const ringAngles = [
      { rx: 0.8, ry: 0.4, r: 10 },
      { rx: -0.6, ry: 1.1, r: 12 },
      { rx: 1.2, ry: -0.5, r: 14 },
    ];

    ringAngles.forEach((spec) => {
      const ringGeo = new THREE.RingGeometry(spec.r - 0.05, spec.r + 0.05, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: colors.primary,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: darkMode ? 0.14 : 0.08,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = spec.rx;
      ringMesh.rotation.y = spec.ry;
      ringGroup.add(ringMesh);
      ringGeos.push(ringGeo);
      ringMats.push(ringMat);
    });

    // Mathematical Floating Knowledge Particles
    const particleCount = isSoftwareGl ? 35 : 85;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 50;
      particlePositions[i + 1] = (Math.random() - 0.5) * 50;
      particlePositions[i + 2] = (Math.random() - 0.5) * 35;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: colors.particle,
      size: 0.22,
      transparent: true,
      opacity: darkMode ? 0.45 : 0.3,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pre-allocated math objects outside render loop (Zero GC)
    let targetRotX = 0;
    let targetRotY = 0;
    let targetScrollY = 0;
    let currentScrollY = 0;

    const handlePointerMove = (e: MouseEvent) => {
      const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
      const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
      targetRotY = ndcX * 0.4;
      targetRotX = -ndcY * 0.4;
    };

    const handleScroll = () => {
      targetScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let frameId = 0;
    let clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 75);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function tick() {
      const delta = Math.min(clock.getDelta(), 0.1);
      const time = clock.getElapsedTime();

      // Smooth scroll parallax damping
      currentScrollY = THREE.MathUtils.damp(currentScrollY, targetScrollY, 4, delta);

      // Smooth mouse interaction damping
      mainGroup.rotation.y = THREE.MathUtils.damp(mainGroup.rotation.y, targetRotY + time * 0.08, 3, delta);
      mainGroup.rotation.x = THREE.MathUtils.damp(mainGroup.rotation.x, targetRotX + Math.sin(time * 0.2) * 0.1, 3, delta);
      mainGroup.position.y = THREE.MathUtils.damp(mainGroup.position.y, -currentScrollY * 0.008, 4, delta);

      octaMesh.rotation.z = time * 0.15;
      ringGroup.rotation.z = -time * 0.05;
      particles.rotation.y = time * 0.02;

      // Update material color if theme changes dynamically
      const curTheme = THEME_HEX[themeRef.current.themeColor] || THEME_HEX.indigo;
      matIcosa.color.setHex(curTheme.primary);
      matOcta.color.setHex(curTheme.accent);
      particleMat.color.setHex(curTheme.particle);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      geoIcosa.dispose();
      matIcosa.dispose();
      geoOcta.dispose();
      matOcta.dispose();
      ringGeos.forEach((g) => g.dispose());
      ringMats.forEach((m) => m.dispose());
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled, themeColor, darkMode]);

  if (!enabled) return null;

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-80 transition-opacity duration-700"
    />
  );
};
