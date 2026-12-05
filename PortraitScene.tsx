import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface SceneInput {
  p: number; // scroll progress 0→1
  mx: number; // pointer −1…1
  my: number;
  hx: number; // pointer in image uv
  hy: number;
  hover: number; // 0/1 pointer inside stage
}

const ASPECT = 1402 / 1122; // original photograph

const vertex = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uAmt;
  varying vec2 vUv;
  varying float vD;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vD = d;
    vec3 pos = position;
    pos.z += (d - 0.35) * uAmt;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

// The photograph is lit by a pool of light that opens around the face as you scroll.
// A thin red sweep and a pointer ripple are the only extras.
const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uP, uTime, uHoverAmt;
  uniform vec2 uMouse, uHover, uFace;
  varying vec2 vUv;
  varying float vD;
  void main() {
    vec2 uv = vUv;
    vec2 hv = (uv - uHover) * vec2(1.25, 1.0);
    float hd = length(hv);
    uv += normalize(hv + 1e-4) * sin(hd * 30.0 - uTime * 3.0) * 0.005 * (1.0 - smoothstep(0.0, 0.35, hd)) * uHoverAmt;
    uv += uMouse * (vD - 0.35) * 0.018;      // per-depth parallax inside the texture
    vec3 c = texture2D(uMap, uv).rgb;

    float r = mix(0.12, 1.15, smoothstep(0.0, 0.85, uP));
    float pool = 1.0 - smoothstep(r * 0.5, r, length((vUv - uFace) * vec2(1.25, 1.0)));
    float base = mix(0.03, 0.55, smoothstep(0.0, 1.0, uP));
    c *= clamp(base + pool * (1.0 - base), 0.0, 1.0);

    float sweep = exp(-pow((vUv.x - (0.08 + 0.84 * uP)) / 0.035, 2.0));
    c += vec3(0.63, 0.0, 0.09) * sweep * 0.45 * (0.25 + vD) * (1.0 - smoothstep(0.7, 1.0, uP));

    c *= 1.0 - 0.55 * smoothstep(0.55, 1.05, length((vUv - 0.5) * vec2(1.15, 1.0)));
    gl_FragColor = vec4(c, 1.0);
  }
`;

function Photo({ input, onReady }: { input: MutableRefObject<SceneInput>; onReady: () => void }) {
  const mesh = useRef<THREE.Mesh>(null);
  const [tex, setTex] = useState<{ map: THREE.Texture; depth: THREE.Texture } | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let dead = false;
    const small = window.innerWidth < 900;
    Promise.all([
      loader.loadAsync(small ? '/media/portrait-sm.webp' : '/media/portrait.webp'),
      loader.loadAsync('/media/depth.webp'),
    ]).then(([map, depth]) => {
      if (dead) return;
      map.anisotropy = 8;
      setTex({ map, depth });
      onReady();
    });
    return () => { dead = true; };
  }, [onReady]);

  const material = useMemo(() => {
    if (!tex) return null;
    return new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        uMap: { value: tex.map },
        uDepth: { value: tex.depth },
        uAmt: { value: 0.1 },
        uP: { value: 0 },
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2() },
        uHover: { value: new THREE.Vector2(0.5, 0.5) },
        uHoverAmt: { value: 0 },
        uFace: { value: new THREE.Vector2(0.45, 0.62) },
      },
    });
  }, [tex]);

  const smooth = useRef({ p: 0, mx: 0, my: 0, hx: 0.5, hy: 0.5, hv: 0 });
  useFrame((state, dt) => {
    if (!mesh.current || !material) return;
    const s = smooth.current, i = input.current;
    const k = 1 - Math.pow(0.001, dt); // frame-rate independent damping
    s.p += (i.p - s.p) * k * 0.6;
    s.mx += (i.mx - s.mx) * k * 0.5;
    s.my += (i.my - s.my) * k * 0.5;
    s.hx += (i.hx - s.hx) * k;
    s.hy += (i.hy - s.hy) * k;
    s.hv += (i.hover - s.hv) * k * 0.5;

    const u = material.uniforms;
    u.uP.value = s.p;
    u.uTime.value = state.clock.elapsedTime;
    u.uAmt.value = 0.12 + 0.5 * s.p;   // the photo extrudes forward as it emerges
    u.uMouse.value.set(s.mx, s.my);
    u.uHover.value.set(s.hx, s.hy);
    u.uHoverAmt.value = s.hv;

    // Cover the stage at the base camera distance; the dolly then genuinely moves in.
    const cam = state.camera as THREE.PerspectiveCamera;
    const baseZ = 3.4;
    const visH = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * baseZ;
    const visW = visH * (state.size.width / state.size.height);
    const scale = Math.max(visW / ASPECT, visH) * 1.14;
    mesh.current.scale.set(scale * ASPECT, scale, 1);
    mesh.current.rotation.y = s.mx * 0.1 + (s.p - 0.5) * 0.08;
    mesh.current.rotation.x = -s.my * 0.05;

    cam.position.set((s.p - 0.5) * 0.12, 0.02 - s.p * 0.04, baseZ - 0.7 * s.p);
    cam.lookAt(0, 0, 0);
  });

  if (!material) return null;
  return (
    <mesh ref={mesh} material={material}>
      <planeGeometry args={[1, 1, 180, 144]} />
    </mesh>
  );
}

export default function PortraitScene({ input, active, onReady }: {
  input: MutableRefObject<SceneInput>;
  active: boolean;
  onReady: () => void;
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      flat
      camera={{ fov: 32, position: [0, 0, 3.4], near: 0.1, far: 20 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#050505']} />
      <Photo input={input} onReady={onReady} />
    </Canvas>
  );
}
