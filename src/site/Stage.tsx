import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { C, SAMPLE_CHILD, SAMPLE_PLACE, type ObjectId } from './data';
import { finds, stage, type SceneId } from './store';
import { drawScreen } from './screen';

/* ------------------------------------------------------------------ */
/* Plush material: fleece sheen + a woven bump so light catches fabric */
/* ------------------------------------------------------------------ */

let fabricTex: THREE.CanvasTexture | null = null;
function fabric(): THREE.CanvasTexture {
  if (fabricTex) return fabricTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  // weave: alternating short over-under strokes
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const v = ((x / 4 + y / 4) % 2 === 0 ? 150 : 105) + Math.random() * 30;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 4, 2);
    }
  }
  // fuzz
  for (let i = 0; i < 2600; i++) {
    const v = 90 + Math.random() * 120;
    ctx.fillStyle = `rgba(${v},${v},${v},0.5)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5);
  }
  fabricTex = new THREE.CanvasTexture(c);
  fabricTex.wrapS = fabricTex.wrapT = THREE.RepeatWrapping;
  fabricTex.repeat.set(5, 5);
  return fabricTex;
}

function Plush({ color, sheen = '#ffffff' }: { color: string; sheen?: string }) {
  const bump = useMemo(fabric, []);
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.92}
      sheen={1}
      sheenRoughness={0.42}
      sheenColor={sheen}
      bumpMap={bump}
      bumpScale={0.9}
    />
  );
}

/** A ring of running stitches: the seam that makes it read as sewn, not moulded. */
function Stitches({
  rx,
  ry,
  count,
  color = C.ink,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = 1,
  power = 2,
}: {
  power?: number;
  rx: number;
  ry: number;
  count: number;
  color?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  size?: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const se = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 2 / power);
      o.position.set(se(Math.cos(a)) * rx, se(Math.sin(a)) * ry, 0);
      const b = a + 0.001;
      const tangent = Math.atan2(se(Math.sin(b)) * ry - se(Math.sin(a)) * ry, se(Math.cos(b)) * rx - se(Math.cos(a)) * rx);
      o.rotation.set(0, 0, tangent + Math.PI / 2);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [count, rx, ry, power]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} position={position} rotation={rotation}>
      <capsuleGeometry args={[0.014 * size, 0.045 * size, 3, 6]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ */
/* Scene layouts                                                        */
/* ------------------------------------------------------------------ */

type Pose = { p: [number, number, number]; s: number; ry?: number };
type Actor = 'peppa' | 'cam' | 'book' | 'heart' | 'shelf' | 'stand' | ObjectId;

const HIDE: Pose = { p: [0, -0.4, 0], s: 0 };
const TOY_ROW: Record<ObjectId, [number, number, number]> = {
  bottle: [-1.72, 1.05, -0.6],
  hibiscus: [-0.86, 1.05, -0.6],
  cat: [0, 1.05, -0.6],
  ball: [0.86, 1.05, -0.6],
  knife: [1.72, 1.0, -0.6],
};
const AROUND: [number, number, number][] = [
  [-1.6, -1.15, 0.3],
  [1.6, -1.15, 0.3],
  [-1.9, 0.2, -0.4],
  [1.9, 0.2, -0.4],
];

function layout(scene: SceneId, actor: Actor, found: string[]): Pose {
  const toyIdx = found.indexOf(actor);
  switch (scene) {
    case 'hello':
      return actor === 'peppa' ? { p: [0, -0.15, 0], s: 1.2 } : HIDE;
    case 'camera':
      return actor === 'cam' ? { p: [0, 0, 0], s: 1.5, ry: -0.35 } : HIDE;
    case 'teacher':
      if (actor === 'cam') return { p: [-1.3, 0.95, -0.4], s: 0.75, ry: -0.3 };
      if (actor === 'book') return { p: [0.25, -0.35, 0.2], s: 1.3, ry: 0.25 };
      return HIDE;
    case 'guardian':
      if (actor === 'cam') return { p: [-1.45, 0.85, -0.4], s: 0.7, ry: -0.3 };
      if (actor === 'book') return { p: [1.45, 0.85, -0.4], s: 0.75, ry: 0.3 };
      if (actor === 'heart') return { p: [0, -0.55, 0.3], s: 1.25 };
      return HIDE;
    case 'one':
      if (actor === 'peppa') return { p: [0, -0.15, 0], s: 1.2 };
      if (actor === 'cam' || actor === 'book' || actor === 'heart') return { p: [0, 0, 0], s: 0 };
      return HIDE;
    case 'snap':
      if (actor === 'peppa') return { p: [0, -1.0, 0.9], s: 0.78 };
      if (actor === 'shelf') return { p: [0, 0.66, -0.6], s: 1 };
      if (actor in TOY_ROW) return { p: TOY_ROW[actor as ObjectId], s: 0.92 };
      return HIDE;
    case 'finds':
    case 'adventure':
      if (actor === 'peppa') return { p: [0, -0.2, 0], s: 1.0 };
      if (toyIdx >= 0 && toyIdx < AROUND.length) return { p: AROUND[toyIdx], s: 0.85 };
      return HIDE;
    case 'careful':
      if (actor === 'peppa') return { p: [-1.1, -0.35, 0.2], s: 0.82, ry: 0.25 };
      if (actor === 'knife') return { p: [-0.2, -1.78, 1.1], s: 0.9 };
      if (actor === 'stand') return { p: [1.25, -0.75, -0.2], s: 1.05, ry: -0.3 };
      return HIDE;
    case 'close':
      return actor === 'peppa' ? { p: [0, -0.1, 0], s: 1.3 } : HIDE;
  }
}

/** Moves a group toward its pose for the current scene, then lets children animate inside it. */
function Actor({ id, children }: { id: Actor; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const st = stage.get();
    const pose = layout(st.scene, id, finds.get());
    const k = st.reducedMotion ? 1 : 1 - Math.exp(-dt * 6);
    g.position.x += (pose.p[0] - g.position.x) * k;
    g.position.y += (pose.p[1] - g.position.y) * k;
    g.position.z += (pose.p[2] - g.position.z) * k;
    const s = g.scale.x + (pose.s - g.scale.x) * k;
    g.scale.setScalar(Math.max(s, 0.0001));
    g.rotation.y += ((pose.ry ?? 0) - g.rotation.y) * k;
    g.visible = s > 0.01;
  });
  return (
    <group ref={ref} scale={0.0001}>
      {children}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Peppa: the ESP-Mosaico in a plush suit. The round screen is its face */
/* ------------------------------------------------------------------ */

function usePeppaScreen() {
  const { canvas, ctx, tex } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { canvas, ctx, tex };
  }, []);
  const last = useRef(0);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t - last.current < 1 / 30) return;
    last.current = t;
    const st = stage.get();
    drawScreen(ctx, {
      mode: st.screen,
      find: st.screenFind,
      selected: st.selected,
      t,
      sinceSnap: (performance.now() - st.snapAt) / 1000,
      look: st.pointer,
      viewfinder: st.scene === 'snap',
    });
    tex.needsUpdate = true;
  });
  void canvas;
  return tex;
}

function Peppa() {
  const body = useRef<THREE.Group>(null);
  const shutter = useRef<THREE.Mesh>(null);
  const screenTex = usePeppaScreen();
  const screenGeo = useMemo(() => {
    const w = 1.12;
    const r = 0.12;
    const h = w / 2;
    const sh = new THREE.Shape();
    sh.moveTo(-h + r, -h);
    sh.lineTo(h - r, -h);
    sh.quadraticCurveTo(h, -h, h, -h + r);
    sh.lineTo(h, h - r);
    sh.quadraticCurveTo(h, h, h - r, h);
    sh.lineTo(-h + r, h);
    sh.quadraticCurveTo(-h, h, -h, h - r);
    sh.lineTo(-h, -h + r);
    sh.quadraticCurveTo(-h, -h, -h + r, -h);
    const g = new THREE.ShapeGeometry(sh, 12);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / w + 0.5);
    return g;
  }, []);

  useFrame(({ clock }) => {
    const g = body.current;
    if (!g) return;
    const st = stage.get();
    const t = clock.elapsedTime;
    const since = (performance.now() - st.snapAt) / 1000;
    const calm = st.reducedMotion;

    // squash and stretch on every press of the orange button
    const squash = calm || since > 1.2 ? 0 : Math.exp(-since * 6) * Math.cos(since * 22) * 0.16;
    g.scale.set(1 + squash * 0.6, 1 - squash, 1 + squash * 0.6);
    g.position.y = calm ? 0 : Math.sin(t * 1.8) * 0.05;

    // aim: in the toybox the lens on the back points at the chosen toy
    let yaw = 0;
    let pitch = 0;
    if (st.scene === 'snap') {
      const target = TOY_ROW[st.selected];
      yaw = -Math.atan2(target[0], 2.2) * 0.55;
      pitch = -0.18;
    } else {
      yaw = st.pointer.x * 0.35;
      pitch = -st.pointer.y * 0.15;
    }
    const k = calm ? 1 : 0.08;
    g.rotation.y += (yaw - g.rotation.y) * k;
    g.rotation.x += (pitch - g.rotation.x) * k;
    g.rotation.z = calm ? 0 : Math.sin(t * 1.3) * 0.025;

    if (shutter.current) shutter.current.position.y = 0.92 - (since < 0.18 ? 0.07 : 0);
    if (shutter.current) {
      const m = shutter.current.material as THREE.MeshPhysicalMaterial;
      m.emissiveIntensity = st.screen === 'sos' ? 0.5 + Math.sin(t * 8) * 0.4 : 0;
    }
  });

  const yellow = C.yellow;
  return (
    <group ref={body}>
      {/* body: the square board inside a stuffed suit */}
      <RoundedBox args={[1.8, 1.72, 1.1]} radius={0.5} smoothness={6} castShadow>
        <Plush color={yellow} sheen="#FFF3B8" />
      </RoundedBox>
      <Stitches rx={0.905} ry={0.865} count={72} power={3.2} color="#B88A00" />

      {/* the real 480×480 touch screen, sewn into a cream bezel */}
      <RoundedBox args={[1.42, 1.42, 0.12]} radius={0.2} smoothness={5} position={[0, 0.06, 0.5]}>
        <Plush color={C.paper} />
      </RoundedBox>
      <Stitches rx={0.66} ry={0.66} count={52} power={6} position={[0, 0.06, 0.565]} color="#B9A98A" />
      <mesh position={[0, 0.06, 0.565]} geometry={screenGeo}>
        <meshBasicMaterial map={screenTex} toneMapped={false} />
      </mesh>

      {/* ears */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.66, 0.86, -0.05]} rotation={[0, 0, -s * 0.35]}>
          <mesh scale={[1, 1, 0.62]}>
            <sphereGeometry args={[0.3, 32, 24]} />
            <Plush color={yellow} sheen="#FFF3B8" />
          </mesh>
          <mesh position={[0, 0.02, 0.13]} scale={[1, 1, 0.35]}>
            <sphereGeometry args={[0.18, 24, 16]} />
            <Plush color={C.pink} />
          </mesh>
        </group>
      ))}

      {/* orange button on top: press to snap, hold three seconds for SOS */}
      <mesh ref={shutter} position={[0, 0.92, 0.12]} scale={[1.5, 0.62, 1.5]}>
        <sphereGeometry args={[0.16, 32, 24]} />
        <meshPhysicalMaterial color={C.orange} roughness={0.92} sheen={1} sheenRoughness={0.42} sheenColor="#FFD2B0" emissive={C.red} emissiveIntensity={0} />
      </mesh>

      {/* left Back button, right power button */}
      <mesh position={[-0.92, 0.25, 0.12]} scale={[0.5, 1, 1]}>
        <sphereGeometry args={[0.13, 24, 16]} />
        <Plush color={C.blue} />
      </mesh>
      <mesh position={[0.92, 0.25, 0.12]} scale={[0.5, 1, 1]}>
        <sphereGeometry args={[0.13, 24, 16]} />
        <Plush color={C.green} />
      </mesh>


      {/* camera lens on the back, where the real module sits */}
      <group position={[0, 0.4, -0.56]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.24, 0.26, 0.12, 32]} />
          <Plush color={C.paper} />
        </mesh>
        <mesh position={[0, -0.07, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.04, 32]} />
          <meshPhysicalMaterial color="#1B2430" roughness={0.1} clearcoat={1} />
        </mesh>
      </group>

      {/* stubby arms and feet */}
      {[-1, 1].map((s) => (
        <mesh key={`a${s}`} position={[s * 0.98, -0.32, 0.18]} rotation={[0, 0, s * 0.7]}>
          <capsuleGeometry args={[0.15, 0.22, 8, 16]} />
          <Plush color={yellow} sheen="#FFF3B8" />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`f${s}`} position={[s * 0.46, -0.9, 0.2]} scale={[1.2, 0.62, 1.35]}>
          <sphereGeometry args={[0.24, 24, 16]} />
          <Plush color="#F2B705" />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The three ideas: camera, teacher, guardian                          */
/* ------------------------------------------------------------------ */

function Bob({ children, speed = 1.4, amp = 0.06, phase = 0 }: { children: ReactNode; speed?: number; amp?: number; phase?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current || stage.get().reducedMotion) return;
    const t = clock.elapsedTime * speed + phase;
    ref.current.position.y = Math.sin(t) * amp;
    ref.current.rotation.z = Math.sin(t * 0.8) * 0.05;
  });
  return <group ref={ref}>{children}</group>;
}

function PlushCamera() {
  return (
    <Bob>
      <RoundedBox args={[1.2, 0.82, 0.55]} radius={0.24} smoothness={5}>
        <Plush color={C.blue} sheen="#BFD6FF" />
      </RoundedBox>
      <mesh position={[0, -0.02, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.27, 0.3, 0.18, 32]} />
        <Plush color={C.paper} />
      </mesh>
      <mesh position={[0, -0.02, 0.4]}>
        <circleGeometry args={[0.17, 32]} />
        <meshPhysicalMaterial color="#1B2430" roughness={0.1} clearcoat={1} />
      </mesh>
      <Stitches rx={0.36} ry={0.36} count={26} position={[0, -0.02, 0.395]} color={C.blue} />
      <mesh position={[0.36, 0.46, 0]} scale={[1.3, 0.6, 1.3]}>
        <sphereGeometry args={[0.11, 20, 14]} />
        <Plush color={C.orange} />
      </mesh>
    </Bob>
  );
}

function pageTexture(lines: { text: string; color: string; font: string }[]) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, 256, 320);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((l, i) => {
    ctx.font = l.font;
    ctx.fillStyle = l.color;
    ctx.fillText(l.text, 128, 90 + i * 110);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function PlushBook() {
  const [left, right] = useMemo(
    () => [
      pageTexture([
        { text: 'A', color: C.ink, font: "700 120px Fredoka, sans-serif" },
        { text: 'apa?', color: C.blue, font: "700 64px Fredoka, sans-serif" },
      ]),
      pageTexture([
        { text: '字', color: C.red, font: "700 110px 'Noto Sans SC','Microsoft YaHei',sans-serif" },
        { text: 'what?', color: C.green, font: "700 60px Fredoka, sans-serif" },
      ]),
    ],
    [],
  );
  return (
    <Bob phase={1}>
      <group rotation={[-0.35, 0, 0]}>
        {[-1, 1].map((s) => (
          <group key={s} rotation={[0, s * -0.32, 0]}>
            <RoundedBox args={[0.78, 1.0, 0.12]} radius={0.05} smoothness={4} position={[s * 0.4, 0, -0.04]}>
              <Plush color={C.green} />
            </RoundedBox>
            <mesh position={[s * 0.4, 0, 0.03]}>
              <planeGeometry args={[0.66, 0.86]} />
              <meshStandardMaterial map={s < 0 ? left : right} roughness={1} />
            </mesh>
          </group>
        ))}
      </group>
    </Bob>
  );
}

function PlushHeart() {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.55);
    s.bezierCurveTo(-0.15, -0.38, -0.62, -0.12, -0.62, 0.2);
    s.bezierCurveTo(-0.62, 0.48, -0.36, 0.62, -0.18, 0.62);
    s.bezierCurveTo(-0.06, 0.62, 0, 0.52, 0, 0.44);
    s.bezierCurveTo(0, 0.52, 0.06, 0.62, 0.18, 0.62);
    s.bezierCurveTo(0.36, 0.62, 0.62, 0.48, 0.62, 0.2);
    s.bezierCurveTo(0.62, -0.12, 0.15, -0.38, 0, -0.55);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.18,
      bevelSize: 0.14,
      bevelSegments: 10,
      curveSegments: 32,
    });
    g.center();
    return g;
  }, []);
  return (
    <Bob phase={2}>
      <mesh geometry={geo}>
        <Plush color={C.red} sheen="#FFC2BC" />
      </mesh>
    </Bob>
  );
}

/* ------------------------------------------------------------------ */
/* Toybox                                                               */
/* ------------------------------------------------------------------ */

function Toy({ id }: { id: ObjectId }) {
  switch (id) {
    case 'bottle':
      return (
        <group>
          <mesh>
            <capsuleGeometry args={[0.24, 0.42, 10, 24]} />
            <Plush color="#5FA2F5" sheen="#DDEBFF" />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.18, 32]} />
            <Plush color={C.paper} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.12, 0.13, 0.12, 24]} />
            <Plush color="#1F5FC4" />
          </mesh>
        </group>
      );
    case 'hibiscus':
      return (
        <group rotation={[0.5, 0, 0]}>
          {Array.from({ length: 5 }, (_, i) => {
            const a = (i / 5) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0]} rotation={[0, 0, a]} scale={[1.2, 0.85, 0.3]}>
                <sphereGeometry args={[0.2, 24, 16]} />
                <Plush color={i % 2 ? '#E0382E' : '#EE4A3D'} />
              </mesh>
            );
          })}
          <mesh position={[0, 0, 0.05]}>
            <sphereGeometry args={[0.09, 16, 12]} />
            <Plush color="#9C1E1A" />
          </mesh>
          <mesh position={[0.06, 0.08, 0.2]} rotation={[0.6, 0, -0.5]}>
            <capsuleGeometry args={[0.025, 0.22, 4, 8]} />
            <Plush color={C.yellow} />
          </mesh>
          <mesh position={[0, -0.32, -0.08]} rotation={[-0.5, 0, 0]}>
            <capsuleGeometry args={[0.035, 0.3, 4, 8]} />
            <Plush color={C.green} />
          </mesh>
        </group>
      );
    case 'cat':
      return (
        <group>
          <mesh position={[0, -0.22, 0]} scale={[1.1, 0.8, 1]}>
            <sphereGeometry args={[0.28, 24, 16]} />
            <Plush color="#F0A04B" />
          </mesh>
          <mesh position={[0, 0.16, 0.04]}>
            <sphereGeometry args={[0.3, 32, 24]} />
            <Plush color="#F0A04B" sheen="#FFE0B8" />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.17, 0.42, 0.02]} rotation={[0, 0, -s * 0.35]}>
              <coneGeometry args={[0.1, 0.18, 16]} />
              <Plush color="#F0A04B" />
            </mesh>
          ))}
          {[-1, 1].map((s) => (
            <mesh key={`e${s}`} position={[s * 0.1, 0.2, 0.31]}>
              <sphereGeometry args={[0.035, 12, 8]} />
              <meshStandardMaterial color={C.ink} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 0.12, 0.33]}>
            <sphereGeometry args={[0.025, 12, 8]} />
            <Plush color={C.pink} />
          </mesh>
          <mesh position={[0.3, -0.2, -0.15]} rotation={[0, 0, -0.9]}>
            <capsuleGeometry args={[0.05, 0.3, 4, 8]} />
            <Plush color="#E08A35" />
          </mesh>
        </group>
      );
    case 'ball':
      return (
        <group rotation={[0.3, 0.4, 0.2]}>
          <mesh>
            <sphereGeometry args={[0.32, 32, 24]} />
            <Plush color={C.red} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.315, 0.05, 12, 48]} />
            <Plush color={C.yellow} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.315, 0.05, 12, 48]} />
            <Plush color={C.blue} />
          </mesh>
        </group>
      );
    case 'knife':
      return (
        <group rotation={[0, 0, 0.5]}>
          <RoundedBox args={[0.5, 0.15, 0.05]} radius={0.024} smoothness={3} position={[-0.12, 0, 0]}>
            <Plush color="#C7CDD3" sheen="#ffffff" />
          </RoundedBox>
          <mesh position={[0.26, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.06, 0.22, 6, 12]} />
            <Plush color="#6B4325" />
          </mesh>
        </group>
      );
  }
}

/** Lock-on ring with inward ticks; snaps onto whichever toy is chosen. */
function LockRing() {
  const ref = useRef<THREE.Group>(null);
  const flash = useRef<THREE.Mesh>(null);
  const lastSel = useRef<ObjectId | null>(null);
  const selAt = useRef(0);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const st = stage.get();
    const now = clock.elapsedTime;
    if (lastSel.current !== st.selected) {
      lastSel.current = st.selected;
      selAt.current = now;
    }
    const show = st.scene === 'snap';
    const target = TOY_ROW[st.selected];
    g.visible = show;
    const k = st.reducedMotion ? 1 : 0.22;
    g.position.x += (target[0] - g.position.x) * k;
    g.position.y += (target[1] - g.position.y) * k;
    g.position.z = target[2] + 0.42;
    const since = now - selAt.current;
    const s = st.reducedMotion ? 1 : 1 + Math.max(0, 0.5 - since * 2.4) + Math.sin(now * 3) * 0.02;
    g.scale.setScalar(s);
    g.rotation.z = st.reducedMotion ? 0 : now * 0.4;
    if (flash.current) {
      const fs = (performance.now() - st.snapAt) / 1000;
      flash.current.visible = show && fs < 0.5 && !st.reducedMotion;
      flash.current.scale.setScalar(1 + fs * 2.4);
      (flash.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 - fs * 1.6);
    }
  });
  return (
    <group ref={ref}>
      <mesh>
        <torusGeometry args={[0.48, 0.035, 12, 64]} />
        <meshStandardMaterial color={C.yellow} emissive={C.yellow} emissiveIntensity={0.35} roughness={0.6} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0]} rotation={[0, 0, a + Math.PI / 2]}>
            <capsuleGeometry args={[0.03, 0.1, 4, 8]} />
            <meshStandardMaterial color={C.ink} />
          </mesh>
        );
      })}
      <mesh ref={flash}>
        <ringGeometry args={[0.44, 0.52, 48]} />
        <meshBasicMaterial color={C.paper} transparent opacity={0} />
      </mesh>
    </group>
  );
}

function Shelf() {
  return (
    <RoundedBox args={[4.4, 0.18, 0.9]} radius={0.08} smoothness={4} receiveShadow>
      <Plush color="#D9A66B" sheen="#FFE3C0" />
    </RoundedBox>
  );
}

/* ------------------------------------------------------------------ */
/* The parent's phone on a nightstand                                   */
/* ------------------------------------------------------------------ */

function drawPhone(ctx: CanvasRenderingContext2D, mode: 'idle' | 'danger' | 'sos', t: number) {
  const W = 256;
  const H = 480;
  ctx.fillStyle = mode === 'sos' ? C.red : '#1E2A1B';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.paper;
  ctx.font = '600 56px Fredoka, sans-serif';
  ctx.fillText('9:41', W / 2, 92);
  if (mode === 'idle') {
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.globalAlpha = 0.7;
    ctx.fillText('No alerts', W / 2, 136);
    ctx.globalAlpha = 1;
    return;
  }
  const y = 170;
  ctx.fillStyle = C.paper;
  ctx.beginPath();
  ctx.roundRect(16, y, W - 32, 236, 22);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = mode === 'sos' ? C.red : C.orange;
  ctx.font = '700 22px Fredoka, sans-serif';
  ctx.fillText(mode === 'sos' ? 'PEPPA · SOS' : 'PEPPA · CAREFUL', 32, y + 36);
  ctx.fillStyle = C.ink;
  ctx.font = '700 26px Fredoka, sans-serif';
  const head = mode === 'sos' ? `${SAMPLE_CHILD} needs you` : `${SAMPLE_CHILD} found a knife`;
  ctx.fillText(head, 32, y + 76);
  ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
  const words = SAMPLE_PLACE.split(' ');
  const cut = Math.ceil(words.length / 2);
  ctx.fillText(words.slice(0, cut).join(' '), 32, y + 112);
  ctx.fillText(words.slice(cut).join(' '), 32, y + 136);
  ctx.fillStyle = C.blue;
  ctx.beginPath();
  ctx.roundRect(32, y + 160, W - 64, 52, 26);
  ctx.fill();
  ctx.fillStyle = C.paper;
  ctx.textAlign = 'center';
  ctx.font = '700 22px Fredoka, sans-serif';
  ctx.fillText(mode === 'sos' ? 'Call back' : 'See photo', W / 2, y + 194);
  if (mode === 'sos') {
    const p = 0.5 + 0.5 * Math.sin(t * 6);
    ctx.strokeStyle = `rgba(255,253,247,${p})`;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, W - 12, H - 12);
  }
}

function NightstandPhone() {
  const phone = useRef<THREE.Group>(null);
  const { ctx, tex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 480;
    const ctx = c.getContext('2d')!;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { ctx, tex };
  }, []);
  const last = useRef(0);
  useFrame(({ clock }) => {
    const st = stage.get();
    const t = clock.elapsedTime;
    if (t - last.current > 1 / 20) {
      last.current = t;
      drawPhone(ctx, st.phone, t);
      tex.needsUpdate = true;
    }
    const since = (performance.now() - st.phoneAt) / 1000;
    const buzzing = st.phone !== 'idle' && since < (st.phone === 'sos' ? 6 : 1.6) && !st.reducedMotion;
    if (phone.current) {
      phone.current.rotation.z = buzzing ? Math.sin(t * 70) * 0.05 : 0;
      phone.current.position.x = buzzing ? Math.sin(t * 55) * 0.015 : 0;
    }
  });
  return (
    <group>
      <RoundedBox args={[1.5, 0.95, 0.9]} radius={0.16} smoothness={4} position={[0, -0.52, 0]}>
        <Plush color="#D9A66B" sheen="#FFE3C0" />
      </RoundedBox>
      <RoundedBox args={[1.2, 0.34, 0.06]} radius={0.05} smoothness={3} position={[0, -0.5, 0.46]}>
        <Plush color="#C28A4E" />
      </RoundedBox>
      <mesh position={[0, -0.5, 0.5]}>
        <sphereGeometry args={[0.06, 16, 12]} />
        <Plush color={C.yellow} />
      </mesh>
      <group ref={phone} position={[0, 0.72, 0.05]} rotation={[-0.12, 0, 0]} scale={1.45}>
        <group>
          <RoundedBox args={[0.62, 1.1, 0.1]} radius={0.06} smoothness={4}>
            <meshPhysicalMaterial color="#2A3340" roughness={0.35} clearcoat={0.6} />
          </RoundedBox>
          <mesh position={[0, 0, 0.052]}>
            <planeGeometry args={[0.54, 1.0]} />
            <meshBasicMaterial map={tex} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Canvas                                                               */
/* ------------------------------------------------------------------ */

const FLOOR: Partial<Record<SceneId, number>> = { snap: -1.95, careful: -1.95, close: -1.55, hello: -1.5, one: -1.5 };

/** The soft shadow sits just under whatever is on stage, so nothing floats. */
function Floor() {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const st = stage.get();
    const y = FLOOR[st.scene] ?? -1.35;
    g.position.y += (y - g.position.y) * (st.reducedMotion ? 1 : 0.08);
  });
  return (
    <group ref={ref} position={[0, -1.5, 0]}>
      <ContactShadows opacity={0.28} scale={8} blur={2.8} far={3} color="#6B5634" />
    </group>
  );
}

function Fit({ children }: { children: ReactNode }) {
  const { viewport } = useThree();
  const s = Math.min(viewport.width / 5.0, viewport.height / 5.2);
  return <group scale={s}>{children}</group>;
}

export default function Stage() {
  return (
    <Canvas
      shadows={false}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.25, 8], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <hemisphereLight args={['#FFF7E6', '#C9B79C', 1.1]} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#FFF1DA" />
      <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#CFE3FF" />
      <Environment resolution={128}>
        <Lightformer intensity={1.6} position={[0, 4, 4]} scale={[6, 3, 1]} color="#FFF6E5" />
        <Lightformer intensity={0.8} position={[-5, 0, 2]} scale={[3, 6, 1]} color="#E8F1FF" />
        <Lightformer intensity={0.6} position={[5, 1, -2]} scale={[3, 6, 1]} color="#FFE6D6" />
      </Environment>
      <Fit>
        <Actor id="peppa">
          <Peppa />
        </Actor>
        <Actor id="cam">
          <PlushCamera />
        </Actor>
        <Actor id="book">
          <PlushBook />
        </Actor>
        <Actor id="heart">
          <PlushHeart />
        </Actor>
        <Actor id="shelf">
          <Shelf />
        </Actor>
        {(['bottle', 'hibiscus', 'cat', 'ball', 'knife'] as ObjectId[]).map((id, i) => (
          <Actor key={id} id={id}>
            <Bob phase={i * 1.3} amp={0.04} speed={1.8}>
              <Toy id={id} />
            </Bob>
          </Actor>
        ))}
        <LockRing />
        <Actor id="stand">
          <NightstandPhone />
        </Actor>
        <Floor />
      </Fit>
    </Canvas>
  );
}

