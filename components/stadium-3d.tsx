"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, Grid } from "@react-three/drei";
import * as THREE from "three";
import { densityHex } from "@/components/priority-pill";
import type { Zone } from "@/lib/mock-data";

// Elliptical bowl — stands hug a properly proportioned pitch.
const IN = { x: 3.45, y: 2.5 }; // inner edge of stands
const OUT = { x: 5.75, y: 4.35 }; // outer edge of stands
const PITCH = { w: 5.0, h: 3.15 };
const GAP = 0.05; // radians between segments
const BASE_H = 0.55;
const MAX_H = 2.3;

// Compass angles (radians); N at the far side (−z).
const ZONE_ANGLE: Record<string, number> = {
  N: Math.PI / 2,
  NE: Math.PI / 4,
  E: 0,
  SE: -Math.PI / 4,
  S: -Math.PI / 2,
  SW: (-3 * Math.PI) / 4,
  W: Math.PI,
  NW: (3 * Math.PI) / 4,
};

function ringSegmentGeometry(a0: number, a1: number, height: number) {
  const s = new THREE.Shape();
  s.moveTo(Math.cos(a0) * OUT.x, Math.sin(a0) * OUT.y);
  s.absellipse(0, 0, OUT.x, OUT.y, a0, a1, false, 0);
  s.lineTo(Math.cos(a1) * IN.x, Math.sin(a1) * IN.y);
  s.absellipse(0, 0, IN.x, IN.y, a1, a0, true, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 1,
    curveSegments: 28,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

interface SegProps {
  zone: Zone;
  selected: boolean;
  highlighted: boolean;
  onSelect?: (id: string) => void;
}

function ZoneSegment({ zone, selected, highlighted, onSelect }: SegProps) {
  const [hover, setHover] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  const angle = ZONE_ANGLE[zone.id] ?? 0;
  const half = Math.PI / 8 - GAP;
  const height = BASE_H + (zone.value / 100) * MAX_H;
  const color = densityHex[zone.density];

  const geo = useMemo(
    () => ringSegmentGeometry(angle - half, angle + half, height),
    [angle, half, height]
  );

  const targetY = selected ? 0.3 : hover ? 0.12 : 0;
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.position.y +=
        (targetY - meshRef.current.position.y) * 0.18;
    }
  });

  const midX = (IN.x + OUT.x) / 2;
  const midY = (IN.y + OUT.y) / 2;
  const labelPos: [number, number, number] = [
    Math.cos(angle) * midX,
    height + 0.5,
    -Math.sin(angle) * midY,
  ];

  const emphasize = selected || highlighted;

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={geo}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (onSelect) {
            setHover(true);
            document.body.style.cursor = "pointer";
          }
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.(zone.id);
        }}
      >
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={emphasize ? 0.55 : hover ? 0.3 : 0.12}
          roughness={0.55}
          metalness={0.1}
          transparent
          opacity={emphasize || hover ? 1 : 0.9}
        />
      </mesh>

      <Html
        position={labelPos}
        center
        distanceFactor={13}
        style={{ pointerEvents: "none", userSelect: "none" }}
      >
        <div
          className="flex flex-col items-center"
          style={{ transform: emphasize ? "scale(1.08)" : "scale(1)" }}
        >
          <span
            className="font-data text-[13px] font-semibold tabular-nums"
            style={{ color }}
          >
            {zone.value}%
          </span>
          <span
            className="text-[9px] font-medium uppercase tracking-[0.1em]"
            style={{ color: emphasize ? color : "#9AA5B8" }}
          >
            {zone.id}
          </span>
        </div>
      </Html>
    </group>
  );
}

/** Outer structural wall around the bowl. */
function OuterWall() {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.absellipse(0, 0, OUT.x + 0.42, OUT.y + 0.42, 0, Math.PI * 2, false, 0);
    const hole = new THREE.Path();
    hole.absellipse(0, 0, OUT.x + 0.14, OUT.y + 0.14, 0, Math.PI * 2, true, 0);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.34,
      bevelEnabled: false,
      curveSegments: 48,
    });
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#1A2236" roughness={0.85} />
    </mesh>
  );
}

function Floodlight({ angle }: { angle: number }) {
  const x = Math.cos(angle) * (OUT.x + 1.0);
  const z = -Math.sin(angle) * (OUT.y + 1.0);
  // Yaw the pylon so the panel's face (+z) points at the stadium centre,
  // then pitch the head downward toward the pitch.
  const yaw = Math.atan2(-x, -z);
  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
      <mesh position={[0, 1.9, 0]}>
        <cylinderGeometry args={[0.045, 0.07, 3.8, 8]} />
        <meshStandardMaterial color="#2A3550" roughness={0.7} />
      </mesh>
      <mesh position={[0, 3.9, 0.1]} rotation={[0.55, 0, 0]}>
        <boxGeometry args={[0.62, 0.34, 0.08]} />
        <meshStandardMaterial
          color="#0d1526"
          emissive="#F5F7FA"
          emissiveIntensity={0.9}
        />
      </mesh>
    </group>
  );
}

function Pitch() {
  const LINE = "#2C7A4B";
  const stripes = 6;
  const sw = PITCH.w / stripes;
  return (
    <group>
      {/* apron */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <planeGeometry args={[PITCH.w + 0.9, PITCH.h + 0.7]} />
        <meshStandardMaterial color="#0d1524" roughness={0.95} />
      </mesh>
      {/* mowing stripes */}
      {Array.from({ length: stripes }, (_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[-PITCH.w / 2 + sw * (i + 0.5), 0.03, 0]}
        >
          <planeGeometry args={[sw, PITCH.h]} />
          <meshStandardMaterial
            color={i % 2 ? "#123822" : "#0F2E1C"}
            roughness={1}
            emissive={i % 2 ? "#0c2416" : "#0a1f13"}
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}
      {/* markings */}
      <group position={[0, 0.045, 0]}>
        {/* border */}
        <Line2D
          points={[
            [-PITCH.w / 2, -PITCH.h / 2],
            [PITCH.w / 2, -PITCH.h / 2],
            [PITCH.w / 2, PITCH.h / 2],
            [-PITCH.w / 2, PITCH.h / 2],
            [-PITCH.w / 2, -PITCH.h / 2],
          ]}
          color={LINE}
        />
        {/* halfway line */}
        <Line2D
          points={[
            [0, -PITCH.h / 2],
            [0, PITCH.h / 2],
          ]}
          color={LINE}
        />
        {/* centre circle */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.535, 40]} />
          <meshBasicMaterial color={LINE} />
        </mesh>
        {/* penalty boxes */}
        <Line2D
          points={[
            [-PITCH.w / 2, -0.85],
            [-PITCH.w / 2 + 0.75, -0.85],
            [-PITCH.w / 2 + 0.75, 0.85],
            [-PITCH.w / 2, 0.85],
          ]}
          color={LINE}
        />
        <Line2D
          points={[
            [PITCH.w / 2, -0.85],
            [PITCH.w / 2 - 0.75, -0.85],
            [PITCH.w / 2 - 0.75, 0.85],
            [PITCH.w / 2, 0.85],
          ]}
          color={LINE}
        />
      </group>
    </group>
  );
}

/** Flat polyline on the pitch plane. */
function Line2D({
  points,
  color,
}: {
  points: [number, number][];
  color: string;
}) {
  const line = useMemo(() => {
    const pts = points.map(([x, z]) => new THREE.Vector3(x, 0, z));
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    return new THREE.Line(geo, new THREE.LineBasicMaterial({ color }));
  }, [points, color]);
  return <primitive object={line} />;
}

interface Stadium3DProps {
  zones: Zone[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  highlightIds?: string[];
}

export default function Stadium3D({
  zones,
  selectedId,
  onSelect,
  highlightIds,
}: Stadium3DProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 9.5, 11.5], fov: 40 }}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
    >
      <color attach="background" args={["#0b0f1a"]} />
      <fog attach="fog" args={["#0b0f1a", 16, 30]} />

      <ambientLight intensity={0.6} />
      <directionalLight position={[6, 12, 5]} intensity={1.1} />
      <directionalLight position={[-6, 6, -6]} intensity={0.35} color="#3D8BFD" />

      <Grid
        args={[40, 40]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#1a2236"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#243049"
        fadeDistance={32}
        fadeStrength={1.5}
        position={[0, -0.01, 0]}
        infiniteGrid
      />

      <OuterWall />
      <Pitch />

      {[Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].map(
        (a) => (
          <Floodlight key={a} angle={a} />
        )
      )}

      {zones.map((z) => (
        <ZoneSegment
          key={z.id}
          zone={z}
          selected={z.id === selectedId}
          highlighted={!!highlightIds?.includes(z.id)}
          onSelect={onSelect}
        />
      ))}

      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom
        minDistance={8}
        maxDistance={20}
        minPolarAngle={0.25}
        maxPolarAngle={1.28}
        enableDamping
        dampingFactor={0.08}
        autoRotate
        autoRotateSpeed={0.3}
      />
    </Canvas>
  );
}
