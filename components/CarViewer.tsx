"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type AnchorKey = "engine" | "power" | "drivetrain" | "chassis" | "year" | "mileage";
export type Hotspot = { n: number; key: AnchorKey; label: string; value: string };

/** Where each numbered balloon sits on the stock model (x = length, y = height, z = width). */
const ANCHORS: Record<AnchorKey, [number, number, number]> = {
  engine: [1.5, 0.95, 0],
  power: [0.2, 1.5, 0],
  drivetrain: [-1.35, 0.5, 0.95],
  chassis: [-0.1, 0.75, 0.92],
  year: [-1.95, 1.05, 0],
  mileage: [0.8, 0.62, 0.92],
};

function buildCar(): THREE.Group {
  const car = new THREE.Group();

  const paint = new THREE.MeshPhysicalMaterial({ color: 0xd60b1e, metalness: 0.5, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0a0f18, metalness: 0.3, roughness: 0.05, clearcoat: 1 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0d0f14, roughness: 0.7, metalness: 0.2 });
  const tire = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.95 });
  const alloy = new THREE.MeshStandardMaterial({ color: 0xc9ced8, metalness: 0.9, roughness: 0.25 });
  const lamp = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.4 });
  const tail = new THREE.MeshStandardMaterial({ color: 0xff2030, emissive: 0xff1020, emissiveIntensity: 1.6 });

  // body: side silhouette extruded across the width
  const p = new THREE.Shape();
  p.moveTo(-2.2, 0.45);
  p.lineTo(-2.2, 0.92);
  p.lineTo(-1.7, 1.0);
  p.quadraticCurveTo(-1.25, 1.05, -0.8, 1.34);
  p.quadraticCurveTo(-0.55, 1.42, -0.1, 1.42);
  p.lineTo(0.15, 1.42);
  p.quadraticCurveTo(0.6, 1.4, 0.95, 1.04);
  p.lineTo(1.95, 0.8);
  p.quadraticCurveTo(2.25, 0.74, 2.25, 0.58);
  p.lineTo(2.22, 0.45);
  p.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(p, {
    depth: 1.6, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 18,
  });
  bodyGeo.translate(0, 0, -0.8);
  car.add(new THREE.Mesh(bodyGeo, paint));

  // side windows
  const g = new THREE.Shape();
  g.moveTo(-1.05, 1.06);
  g.quadraticCurveTo(-0.85, 1.28, -0.5, 1.33);
  g.lineTo(0.2, 1.33);
  g.quadraticCurveTo(0.5, 1.3, 0.78, 1.06);
  g.closePath();
  const glassGeo = new THREE.ExtrudeGeometry(g, { depth: 1.84, bevelEnabled: false });
  glassGeo.translate(0, 0, -0.92);
  car.add(new THREE.Mesh(glassGeo, glass));

  // splitter, lights, exhaust, spoiler, mirrors
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    car.add(mesh);
  };
  box(0.25, 0.05, 1.75, dark, 2.22, 0.45, 0);
  for (const z of [-0.55, 0.55]) {
    box(0.06, 0.09, 0.32, lamp, 2.26, 0.66, z);
    box(0.06, 0.09, 0.4, tail, -2.26, 0.8, z);
    const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 20), alloy);
    ex.rotation.z = Math.PI / 2;
    ex.position.set(-2.3, 0.5, z * 0.65);
    car.add(ex);
    box(0.12, 0.08, 0.16, paint, 0.85, 1.05, z * 1.55);
  }
  box(0.4, 0.05, 1.55, paint, -2.05, 1.1, 0);
  box(0.06, 0.16, 0.06, dark, -2.0, 1.02, 0.5);
  box(0.06, 0.16, 0.06, dark, -2.0, 1.02, -0.5);

  // wheels
  const wheel = (x: number, z: number) => {
    const w = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 40), tire);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.32, 28), alloy);
    t.rotation.x = r.rotation.x = Math.PI / 2;
    w.add(t, r);
    const side = z > 0 ? 1 : -1;
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.03), dark);
      s.position.z = side * 0.165;
      s.rotation.z = (i * Math.PI) / 5;
      w.add(s);
    }
    w.position.set(x, 0.42, z);
    car.add(w);
  };
  for (const x of [1.35, -1.35]) for (const z of [0.78, -0.78]) wheel(x, z);

  return car;
}

export default function CarViewer({
  hotspots,
  active,
  onActive,
}: {
  hotspots: Hotspot[];
  active: number | null;
  onActive: (n: number | null) => void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const balloons = useRef<Record<number, HTMLButtonElement | null>>({});
  const live = useRef({ hotspots, active });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    live.current = { hotspots, active };
  }, [hotspots, active]);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      Promise.resolve().then(() => setFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(4, 6, 3);
    const fill = new THREE.DirectionalLight(0x4466ff, 1.1);
    fill.position.set(-5, 2, -4);
    scene.add(sun, fill);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(3.4, 64),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }),
    );
    floor.rotation.x = -Math.PI / 2;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(3.3, 3.34, 96),
      new THREE.MeshBasicMaterial({ color: 0xd60b1e, transparent: true, opacity: 0.8 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(floor, ring);

    const car = buildCar();
    scene.add(car);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    const target = new THREE.Vector3(0, 0.75, 0);
    let w = 1;
    let h = 1;
    let yaw = -0.6;
    let pitch = 0.22;
    let velocity = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const placeCamera = () => {
      const dist = 8.4 * Math.max(1, 1.35 / (w / h));
      camera.position.set(
        target.x + Math.cos(pitch) * 0.707 * dist,
        target.y + Math.sin(pitch) * dist,
        target.z + Math.cos(pitch) * 0.707 * dist,
      );
      camera.lookAt(target);
    };

    const resize = () => {
      w = el.clientWidth || 1;
      h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      placeCamera();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.classList.add("grabbing");
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velocity = dx * 0.01;
      yaw += velocity;
      pitch = Math.min(0.6, Math.max(0.05, pitch + dy * 0.004));
      placeCamera();
    };
    const up = () => {
      dragging = false;
      el.classList.remove("grabbing");
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    const center = new THREE.Vector3(0, 0.8, 0);
    const v = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const toCam = new THREE.Vector3();
    let raf = 0;

    const frame = () => {
      if (!dragging) {
        velocity *= 0.94;
        yaw += velocity;
        if (!reduceMotion && live.current.active === null) yaw += 0.003;
      }
      car.rotation.y = yaw;
      car.updateMatrixWorld(true);

      for (const hs of live.current.hotspots) {
        const b = balloons.current[hs.n];
        if (!b) continue;
        const [ax, ay, az] = ANCHORS[hs.key];
        v.set(ax, ay, az);
        car.localToWorld(v);
        normal.copy(v).sub(center).normalize();
        toCam.copy(camera.position).sub(v).normalize();
        const facing = normal.dot(toCam) > 0.05;
        v.project(camera);
        b.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px)`;
        b.dataset.hidden = String(!facing);
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material;
          (Array.isArray(m) ? m : [m]).forEach((mm) => mm.dispose());
        }
      });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (failed) {
    return (
      <div className="vd-viewer vd-viewer-fail">
        <p>The 3D view isn&apos;t supported on this device. Use the Photos tab instead.</p>
      </div>
    );
  }

  return (
    <div className="vd-viewer" ref={mount}>
      {hotspots.map((h) => (
        <button
          key={h.n}
          ref={(node) => { balloons.current[h.n] = node; }}
          className={active === h.n ? "bl on" : "bl"}
          onMouseEnter={() => onActive(h.n)}
          onMouseLeave={() => onActive(null)}
          onFocus={() => onActive(h.n)}
          onBlur={() => onActive(null)}
          onClick={() => onActive(active === h.n ? null : h.n)}
          aria-label={`${h.label}: ${h.value}`}
          data-hidden="true"
        >
          {h.n}
          <span>{h.label}: {h.value}</span>
        </button>
      ))}
    </div>
  );
}
