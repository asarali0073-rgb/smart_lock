'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type Phase = 'locked' | 'scanning' | 'unlocked';

const CHIP_TEXT: Record<Phase, string> = {
  locked: 'Touch the sensor to unlock',
  scanning: 'Scanning fingerprint…',
  unlocked: 'Unlocked · Welcome home',
};

const GOLD = 0xe8c98e;
const GREEN = 0x8fe9b0;

// ---------- procedural textures (no image files needed) ----------

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, g: canvas.getContext('2d')! };
}

function brushedMap() {
  const { canvas, g } = makeCanvas(512, 512);
  g.fillStyle = '#9a9a9a';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * 512;
    const v = 110 + Math.floor(Math.random() * 110);
    g.strokeStyle = `rgba(${v},${v},${v},0.22)`;
    g.lineWidth = Math.random() * 1.2 + 0.3;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + (Math.random() - 0.5) * 3, 512);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function digitMap(label: string) {
  const { canvas, g } = makeCanvas(128, 128);
  g.clearRect(0, 0, 128, 128);
  g.fillStyle = '#f4efe4';
  g.font = '500 78px "DM Sans", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(label, 64, label === '*' ? 78 : 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function fingerprintMap() {
  const { canvas, g } = makeCanvas(512, 512);
  g.clearRect(0, 0, 512, 512);
  g.lineCap = 'round';
  for (let r = 40; r < 252; r += 9) {
    g.strokeStyle = `rgba(240,212,154,${0.55 + 0.45 * Math.sin(r * 0.37)})`;
    g.lineWidth = 3.2;
    // each ridge is a few broken arcs so it reads as a fingerprint, not a target
    let a = Math.random() * Math.PI * 2;
    const end = a + Math.PI * 2;
    while (a < end) {
      const len = 0.5 + Math.random() * 1.6;
      g.beginPath();
      g.arc(256, 256, r + Math.sin(a * 3 + r) * 3, a, a + len);
      g.stroke();
      a += len + 0.12 + Math.random() * 0.25;
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// An interactive smart lock: drag to rotate, touch the sensor (or press 4 keys) to unlock it.
export default function Lock3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<() => void>(() => {});
  const [phase, setPhase] = useState<Phase>('locked');

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const host: HTMLDivElement = mount;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // no WebGL: hero still shows background and text
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.9;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

    const keyLight = new THREE.DirectionalLight(0xffe2b0, 2.6);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(GOLD, 46, 20);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);
    const fillLight = new THREE.PointLight(0x9fb7ff, 8, 18);
    fillLight.position.set(-3, -1, 5);
    scene.add(fillLight);
    scene.add(new THREE.AmbientLight(0xffffff, 0.2));

    // ---------- materials ----------
    const disposables: { dispose(): void }[] = [];
    const track = <T extends { dispose(): void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const brushed = track(brushedMap());
    const bodyMat = track(new THREE.MeshPhysicalMaterial({
      color: 0x16191c, metalness: 0.85, roughness: 0.5, roughnessMap: brushed,
      clearcoat: 0.6, clearcoatRoughness: 0.25,
    }));
    const gloss = track(new THREE.MeshPhysicalMaterial({ color: 0x0a0c0e, metalness: 0.4, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }));
    const glass = track(new THREE.MeshPhysicalMaterial({ color: 0x030405, metalness: 0.1, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03 }));
    const gold = track(new THREE.MeshStandardMaterial({ color: 0xc9a05a, metalness: 1, roughness: 0.22 }));
    const steel = track(new THREE.MeshStandardMaterial({ color: 0xaeb4b9, metalness: 1, roughness: 0.28, roughnessMap: brushed }));
    const ledMat = track(new THREE.MeshBasicMaterial({ color: GOLD }));
    const ringMat = track(new THREE.MeshBasicMaterial({ color: GOLD }));
    const pulseMat = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0 }));
    const fpTex = track(fingerprintMap());
    const fpMat = track(new THREE.MeshBasicMaterial({ map: fpTex, transparent: true, opacity: 0.6, depthWrite: false }));
    const scanBarMat = track(new THREE.MeshBasicMaterial({ color: 0xfff1cc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));

    // ---------- OLED display ----------
    const display = makeCanvas(320, 136);
    const displayTex = track(new THREE.CanvasTexture(display.canvas));
    displayTex.colorSpace = THREE.SRGBColorSpace;
    const displayMat = track(new THREE.MeshBasicMaterial({ map: displayTex, toneMapped: false }));

    function drawText(line1: string, line2: string, accent: string) {
      const g = display.g;
      g.fillStyle = '#04070a';
      g.fillRect(0, 0, 320, 136);
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.fillStyle = accent;
      g.font = '600 44px "Playfair Display", Georgia, serif';
      g.fillText(line1, 160, 66);
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.font = '500 24px "DM Sans", Arial, sans-serif';
      g.fillText(line2, 160, 106);
      displayTex.needsUpdate = true;
    }
    function drawCode(count: number) {
      const g = display.g;
      g.fillStyle = '#04070a';
      g.fillRect(0, 0, 320, 136);
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.arc(86 + i * 50, 68, 13, 0, Math.PI * 2);
        if (i < count) {
          g.fillStyle = '#e8c98e';
          g.fill();
        } else {
          g.strokeStyle = 'rgba(232,201,142,0.5)';
          g.lineWidth = 3;
          g.stroke();
        }
      }
      displayTex.needsUpdate = true;
    }
    const showIdle = () => drawText('SecureLux', 'Touch to unlock', '#e8c98e');
    showIdle();

    // ---------- build the lock ----------
    // pivot: the lock swings around this
    const pivot = new THREE.Group();
    scene.add(pivot);
    const lock = new THREE.Group();
    pivot.add(lock);
    const add = <T extends THREE.Object3D>(obj: T, x = 0, y = 0, z = 0, parent: THREE.Object3D = lock): T => {
      obj.position.set(x, y, z);
      parent.add(obj);
      return obj;
    };
    const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material) => new THREE.Mesh(track(geo), mat);

    // body plate + thin gold edge trim peeking out behind it
    add(mesh(new RoundedBoxGeometry(1.2, 3.9, 0.28, 6, 0.13), bodyMat));
    add(mesh(new RoundedBoxGeometry(1.225, 3.925, 0.05, 4, 0.14), gold), 0, 0, -0.08);

    // display window + screen + status LED
    add(mesh(new RoundedBoxGeometry(0.9, 0.42, 0.04, 3, 0.05), glass), 0, 1.62, 0.15);
    add(mesh(new THREE.PlaneGeometry(0.8, 0.34), displayMat), 0, 1.62, 0.172);
    add(mesh(new THREE.CircleGeometry(0.03, 24), ledMat), 0, 1.88, 0.142);

    // keypad panel and 12 keys with printed digits
    add(mesh(new RoundedBoxGeometry(1.0, 1.66, 0.03, 4, 0.06), glass), 0, 0.54, 0.15);
    const interactive: THREE.Mesh[] = [];
    const keys: THREE.Mesh[] = [];
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    const keyGeo = track(new RoundedBoxGeometry(0.24, 0.25, 0.06, 4, 0.045));
    const glyphGeo = track(new THREE.PlaneGeometry(0.15, 0.15));
    labels.forEach((label, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const key = new THREE.Mesh(keyGeo, gloss);
      const baseZ = 0.185;
      key.position.set((col - 1) * 0.29, 1.08 - row * 0.36, baseZ);
      key.userData = { kind: 'key', baseZ, press: 0 };
      const glyphMat = track(new THREE.MeshBasicMaterial({ map: track(digitMap(label)), transparent: true, depthWrite: false, toneMapped: false }));
      const glyph = new THREE.Mesh(glyphGeo, glyphMat);
      glyph.position.z = 0.032;
      key.add(glyph);
      lock.add(key);
      keys.push(key);
      interactive.push(key);
    });

    // gold divider
    add(mesh(new THREE.BoxGeometry(1.0, 0.025, 0.02), gold), 0, -0.36, 0.15);

    // handle rose with ring-shaped fingerprint sensor
    const ROSE_Y = -0.9;
    const rose = mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.14, 64), bodyMat);
    rose.rotation.x = Math.PI / 2;
    add(rose, 0, ROSE_Y, 0.21);
    add(mesh(new THREE.TorusGeometry(0.46, 0.026, 16, 80), gold), 0, ROSE_Y, 0.285);
    const sensorDisc = mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.05, 56), glass);
    sensorDisc.rotation.x = Math.PI / 2;
    sensorDisc.userData = { kind: 'sensor' };
    add(sensorDisc, 0, ROSE_Y, 0.3);
    interactive.push(sensorDisc);
    add(mesh(new THREE.RingGeometry(0.15, 0.275, 72), fpMat), 0, ROSE_Y, 0.328);
    add(mesh(new THREE.TorusGeometry(0.295, 0.016, 16, 80), ringMat), 0, ROSE_Y, 0.333);
    const pulse = mesh(new THREE.TorusGeometry(0.295, 0.011, 12, 80), pulseMat);
    add(pulse, 0, ROSE_Y, 0.333);
    const scanBar = mesh(new THREE.PlaneGeometry(0.56, 0.028), scanBarMat);
    add(scanBar, 0, ROSE_Y, 0.345);

    // lever handle: pivots around the rose
    const lever = new THREE.Group();
    add(lever, 0, ROSE_Y, 0.4);
    const collar = mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.2, 40), steel);
    collar.rotation.x = Math.PI / 2;
    add(collar, 0, 0, 0, lever);
    add(mesh(new RoundedBoxGeometry(2.05, 0.25, 0.23, 6, 0.11), bodyMat), 1.08, 0, 0.1, lever);
    add(mesh(new THREE.SphereGeometry(0.125, 28, 20), bodyMat), 2.08, 0, 0.1, lever);
    const leverDot = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 24), ringMat);
    leverDot.rotation.x = Math.PI / 2;
    add(leverDot, 0.78, 0, 0.225, lever);
    add(mesh(new THREE.BoxGeometry(1.8, 0.012, 0.012), gold), 1.1, 0, 0.226, lever);

    // mechanical key cylinder
    add(mesh(new THREE.TorusGeometry(0.105, 0.022, 14, 48), gold), 0, -1.62, 0.15);
    const keyHole = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 32), steel);
    keyHole.rotation.x = Math.PI / 2;
    add(keyHole, 0, -1.62, 0.15);
    add(mesh(new THREE.BoxGeometry(0.02, 0.07, 0.03), glass), 0, -1.62, 0.17);

    // display podium (does not rotate)
    const podium = new THREE.Group();
    podium.add(mesh(new THREE.CylinderGeometry(1.95, 2.05, 0.18, 80), gloss));
    const podiumRing = mesh(new THREE.TorusGeometry(1.97, 0.025, 12, 100), ringMat);
    podiumRing.rotation.x = Math.PI / 2;
    podiumRing.position.y = 0.1;
    podium.add(podiumRing);
    podium.position.y = -2.25;
    scene.add(podium);

    // ---------- sizing ----------
    function resize() {
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const distance = Math.max(10, 2.5 / (Math.tan(THREE.MathUtils.degToRad(15)) * camera.aspect));
      camera.position.set(0, 1.0 + distance * 0.04, distance);
      camera.lookAt(0, -0.25, 0);
      camera.updateProjectionMatrix();
    }
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    let visible = true;
    const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    visibilityObserver.observe(host);

    // ---------- state machine ----------
    const clock = new THREE.Clock();
    let phaseNow: Phase = 'locked';
    let phaseStart = 0;
    let code = 0;
    let lastKeyAt = 0;

    function changePhase(next: Phase) {
      phaseNow = next;
      phaseStart = clock.getElapsedTime();
      setPhase(next);
      if (next === 'locked') { code = 0; showIdle(); }
      if (next === 'scanning') drawText('Scanning', 'Hold still…', '#f0d49a');
      if (next === 'unlocked') drawText('Welcome home', 'Unlocked', '#8fe9b0');
    }
    function startScan() {
      if (phaseNow !== 'locked') return;
      code = 0;
      changePhase('scanning');
    }
    scanRef.current = startScan;

    function pressKey(key: THREE.Mesh) {
      if (phaseNow !== 'locked') return;
      key.userData.press = 1;
      code += 1;
      lastKeyAt = clock.getElapsedTime();
      drawCode(code);
    }

    // fonts may arrive after the first paint: redraw the idle screen once they are ready
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => { if (phaseNow === 'locked' && code === 0) showIdle(); });
    }

    // ---------- pointer: drag to rotate, tap to use ----------
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    function pick(event: PointerEvent): THREE.Object3D | null {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObjects(interactive, false)[0]?.object ?? null;
    }

    let dragging = false;
    let startX = 0;
    let startYaw = 0;
    let moved = 0;
    let userYaw = 0;
    let hoverYaw = 0;
    let hoverTarget = 0;

    const el = renderer.domElement;
    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      moved = 0;
      startX = event.clientX;
      startYaw = userYaw;
      el.setPointerCapture(event.pointerId);
      el.style.cursor = 'grabbing';
    };
    const onPointerMove = (event: PointerEvent) => {
      if (dragging) {
        const dx = event.clientX - startX;
        moved = Math.max(moved, Math.abs(dx));
        userYaw = THREE.MathUtils.clamp(startYaw + dx * 0.009, -1.15, 1.15);
        return;
      }
      if (event.pointerType !== 'mouse') return;
      el.style.cursor = pick(event) ? 'pointer' : 'grab';
      if (!reduceMotion) {
        const rect = host.getBoundingClientRect();
        hoverTarget = ((event.clientX - rect.left) / rect.width - 0.5) * 0.5;
      }
    };
    const onPointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      el.style.cursor = 'grab';
      if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
      if (moved < 6) {
        const hit = pick(event);
        if (hit?.userData.kind === 'sensor') startScan();
        else if (hit?.userData.kind === 'key') pressKey(hit as THREE.Mesh);
      }
    };
    const onPointerLeave = () => { hoverTarget = 0; };
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);
    el.addEventListener('pointerleave', onPointerLeave);

    // ---------- render loop ----------
    const goldColor = new THREE.Color(GOLD);
    const greenColor = new THREE.Color(GREEN);
    const whiteColor = new THREE.Color(0xffffff);
    let frame = 0;
    let prevT = 0;

    function render() {
      frame = requestAnimationFrame(render);
      if (!visible) return;
      const t = clock.getElapsedTime();
      const dt = Math.min(t - prevT, 0.05);
      prevT = t;
      const ease = 1 - Math.exp(-dt * 9);

      // phase transitions
      if (phaseNow === 'locked') {
        if (code >= 4 && t - lastKeyAt > 0.35) changePhase('unlocked');
        else if (code > 0 && t - lastKeyAt > 4) { code = 0; showIdle(); }
      } else if (phaseNow === 'scanning' && t - phaseStart > 1.3) {
        changePhase('unlocked');
      } else if (phaseNow === 'unlocked' && t - phaseStart > 3.6) {
        changePhase('locked');
      }
      const age = t - phaseStart;
      const unlocked = phaseNow === 'unlocked';

      // lever turns down while unlocked
      const leverTarget = unlocked && age > 0.2 && age < 3.0 ? -0.58 : 0;
      lever.rotation.z += (leverTarget - lever.rotation.z) * ease;

      // colours follow the state
      const tint = unlocked ? greenColor : goldColor;
      ledMat.color.lerp(tint, ease);
      ringMat.color.lerp(tint, ease);
      fpMat.color.lerp(unlocked ? greenColor : whiteColor, ease);
      fpMat.opacity = phaseNow === 'scanning' ? 1 : unlocked ? 0.95 : 0.55 + (reduceMotion ? 0 : Math.sin(t * 2) * 0.12);

      // scanner sweep
      if (phaseNow === 'scanning') {
        scanBar.position.y = ROSE_Y + Math.sin((age / 1.3) * Math.PI * 2) * 0.23;
        scanBarMat.opacity = 0.9;
      } else {
        scanBarMat.opacity = 0;
      }

      // key presses spring back
      keys.forEach((k) => {
        k.userData.press = Math.max(0, k.userData.press - dt * 5);
        k.position.z = k.userData.baseZ - k.userData.press * 0.035;
      });

      // motion
      hoverYaw += (hoverTarget - hoverYaw) * 0.06;
      if (!dragging) userYaw += (0 - userYaw) * 0.012;
      if (reduceMotion) {
        pivot.rotation.y = -0.4 + userYaw;
      } else {
        pivot.rotation.y = -0.42 + Math.sin(t * 0.45) * 0.2 + hoverYaw + userYaw;
        pivot.position.y = Math.sin(t * 1.1) * 0.04;
        if (phaseNow === 'locked') {
          const p = (t % 3.4) / 3.4; // idle sensor pulse
          pulse.scale.setScalar(1 + p * 0.9);
          pulseMat.opacity = Math.max(0, 0.8 * (1 - p));
        } else {
          pulseMat.opacity = 0;
        }
      }
      renderer.render(scene, camera);
    }
    render();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerUp);
      el.removeEventListener('pointerleave', onPointerLeave);
      disposables.forEach((d) => d.dispose());
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div className="lock3d" role="group" aria-label="Interactive 3D model of a SecureLux smart fingerprint door lock">
      <div ref={mountRef} className="lock3d-canvas" />
      <button type="button" className={`lock3d-chip ${phase}`} onClick={() => scanRef.current()} aria-live="polite">
        <i aria-hidden="true" />
        {CHIP_TEXT[phase]}
      </button>
    </div>
  );
}
