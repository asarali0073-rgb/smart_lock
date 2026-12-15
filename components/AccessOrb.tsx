'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const GOLD = 0xc9a05a;
const CHAMPAGNE = 0xe8c98e;

// A light, decorative 3D "secure core": a faceted inner solid inside a slowly
// counter-rotating wireframe shell, wrapped in a drifting halo of points.
// Pointer moves gently parallax the whole group. No image assets, cheap geometry.
export default function AccessOrb() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const host: HTMLDivElement = mount;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // no WebGL: the section still shows its copy and gradient
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    const keyLight = new THREE.DirectionalLight(0xffe2b0, 2.4);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);
    const rim = new THREE.PointLight(CHAMPAGNE, 40, 24);
    rim.position.set(-4, 1, -3);
    scene.add(rim);
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));

    const disposables: { dispose(): void }[] = [];
    const track = <T extends { dispose(): void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const group = new THREE.Group();
    scene.add(group);

    // inner faceted core
    const coreGeo = track(new THREE.IcosahedronGeometry(1.15, 0));
    const coreMat = track(
      new THREE.MeshStandardMaterial({ color: 0x14201a, metalness: 0.9, roughness: 0.3, flatShading: true }),
    );
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // gold edges on the core
    const edgeMat = track(new THREE.LineBasicMaterial({ color: GOLD }));
    const coreEdges = new THREE.LineSegments(track(new THREE.EdgesGeometry(coreGeo)), edgeMat);
    group.add(coreEdges);

    // outer wireframe shell
    const shellGeo = track(new THREE.IcosahedronGeometry(2, 1));
    const shellMat = track(new THREE.MeshBasicMaterial({ color: CHAMPAGNE, wireframe: true, transparent: true, opacity: 0.28 }));
    const shell = new THREE.Mesh(shellGeo, shellMat);
    group.add(shell);

    // drifting halo of points
    const COUNT = 320;
    const positions = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const r = 2.5 + Math.random() * 1.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pointsGeo = track(new THREE.BufferGeometry());
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pointsMat = track(new THREE.PointsMaterial({ color: CHAMPAGNE, size: 0.035, transparent: true, opacity: 0.7 }));
    const halo = new THREE.Points(pointsGeo, pointsMat);
    scene.add(halo);

    // ---------- sizing ----------
    function resize() {
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    let visible = true;
    const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    visibilityObserver.observe(host);

    // ---------- pointer parallax ----------
    let targetX = 0;
    let targetY = 0;
    let driftX = 0;
    let driftY = 0;
    const onPointerMove = (event: PointerEvent) => {
      if (reduceMotion || event.pointerType !== 'mouse') return;
      const rect = host.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.6;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.6;
    };
    const onPointerLeave = () => { targetX = 0; targetY = 0; };
    host.addEventListener('pointermove', onPointerMove);
    host.addEventListener('pointerleave', onPointerLeave);

    // ---------- render loop ----------
    const clock = new THREE.Clock();
    let frame = 0;

    function render() {
      frame = requestAnimationFrame(render);
      if (!visible) return;
      const t = clock.getElapsedTime();

      if (!reduceMotion) {
        group.rotation.y = t * 0.3;
        group.rotation.x = Math.sin(t * 0.4) * 0.15;
        shell.rotation.y = -t * 0.22;
        shell.rotation.z = t * 0.08;
        halo.rotation.y = t * 0.06;
        driftX += (targetY - driftX) * 0.05;
        driftY += (targetX - driftY) * 0.05;
        group.rotation.x += driftX;
        group.rotation.y += driftY;
        core.scale.setScalar(1 + Math.sin(t * 1.6) * 0.02);
      } else {
        group.rotation.set(0.2, 0.5, 0);
      }
      renderer.render(scene, camera);
    }
    render();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerleave', onPointerLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="orb-canvas" role="img" aria-label="Rotating 3D representation of the SecureLux secure core" />;
}
