'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

const BEAM_VERTEX = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BEAM_FRAGMENT = `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(abs(dot(normalize(vNormal), viewDir)), 1.9);
    float vertical = smoothstep(0.0, 0.85, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));
    float alpha = fresnel * vertical * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function VolumetricBeam({ intensityRef }) {
  const matRef = useRef(null);
  const uniforms = useMemo(
    () => ({
      uOpacity: { value: 0.055 },
      uColor: { value: new THREE.Color('#e0ddd7') },
    }),
    []
  );

  useFrame(() => {
    if (matRef.current) {
      matRef.current.uniforms.uOpacity.value = 0.055 * intensityRef.current;
    }
  });

  return (
    <mesh position={[1.4, 1.3, -1.6]} rotation={[0.18, 0, 0.42]}>
      <coneGeometry args={[3.1, 7.5, 48, 1, true]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={BEAM_VERTEX}
        fragmentShader={BEAM_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function DarkroomDust({ count = 55 }) {
  const pointsRef = useRef(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random spread for SSR/hydration stability
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.346) * 43758.5453;
      arr[i * 3] = ((s1 - Math.floor(s1)) - 0.5) * 11;
      arr[i * 3 + 1] = ((s2 - Math.floor(s2)) - 0.5) * 7;
      arr[i * 3 + 2] = ((s3 - Math.floor(s3)) - 0.5) * 6 - 1;
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.014;
    pointsRef.current.position.y = Math.sin(t * 0.25) * 0.12;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#e0ddd7"
        size={0.028}
        sizeAttenuation
        transparent
        opacity={0.22}
        depthWrite={false}
      />
    </points>
  );
}

function NoirCenterpiece({ pathname }) {
  const groupRef = useRef(null);
  const prismRef = useRef(null);
  const ringRef = useRef(null);
  const keyLightRef = useRef(null);
  const rimLightRef = useRef(null);
  const intensityRef = useRef(pathname === '/' ? 1 : 0.22);
  const { camera, pointer } = useThree();

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const isHome = pathname === '/';

    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const heroFade = isHome
      ? Math.max(0.18, 1 - Math.min(1, window.scrollY / (window.innerHeight * 0.95)) * 0.82)
      : 0.2;
    const endFade = 1 - Math.max(0, (scrollProgress - 0.84) / 0.16) * 0.65;
    const targetIntensity = heroFade * endFade;

    intensityRef.current = THREE.MathUtils.lerp(
      intensityRef.current,
      targetIntensity,
      dt * 3.5
    );

    if (keyLightRef.current) {
      keyLightRef.current.intensity = 2.6 * intensityRef.current;
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = 1.9 * intensityRef.current;
    }

    // Subtle pointer & scroll camera drift
    const targetCamX = pointer.x * 0.28;
    const targetCamY = pointer.y * 0.18 - scrollProgress * 0.35;
    const targetCamZ = 5.4 + (1 - heroFade) * 1.4;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, dt * 2.2);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, dt * 2.2);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, dt * 2.2);
    camera.lookAt(0, 0, -1.2);

    if (groupRef.current) {
      groupRef.current.visible = intensityRef.current > 0.04;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.22 + scrollProgress * 0.8,
        dt * 2.5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.14,
        dt * 2.5
      );
      groupRef.current.position.y = Math.sin(t * 0.45) * 0.08 - (1 - heroFade) * 0.55;
    }

    if (prismRef.current) {
      prismRef.current.rotation.y = t * 0.18;
      prismRef.current.rotation.z = Math.sin(t * 0.3) * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.11;
      ringRef.current.rotation.x = 0.45 + Math.cos(t * 0.25) * 0.08;
    }
  });

  return (
    <>
      <color attach="background" args={['#0e0d0b']} />
      <fog attach="fog" args={['#0e0d0b', 4.5, 14]} />

      <ambientLight intensity={0.18} color="#e0ddd7" />
      <spotLight
        ref={keyLightRef}
        position={[4.2, 4.8, 3.5]}
        angle={0.48}
        penumbra={0.9}
        intensity={2.6}
        color="#e0ddd7"
      />
      <pointLight
        ref={rimLightRef}
        position={[-3.5, -2.2, 1.5]}
        intensity={1.9}
        color="#732626"
      />

      <group ref={groupRef} position={[0, 0.05, -1.3]}>
        {/* Obsidian darkroom monolith */}
        <RoundedBox
          args={[1.85, 3.1, 0.42]}
          radius={0.04}
          smoothness={4}
          position={[0.55, -0.05, -0.85]}
          rotation={[0.08, -0.32, 0.04]}
        >
          <meshStandardMaterial
            color="#151412"
            metalness={0.82}
            roughness={0.28}
          />
        </RoundedBox>

        {/* Suspended optical glass prism */}
        <mesh ref={prismRef} position={[-0.25, 0.12, 0.35]}>
          <octahedronGeometry args={[0.78, 0]} />
          <meshPhysicalMaterial
            color="#d8d4cc"
            metalness={0.08}
            roughness={0.14}
            transmission={0.62}
            thickness={0.9}
            ior={1.48}
            transparent
            opacity={0.88}
          />
        </mesh>

        {/* Brushed bronze-crimson optical ring */}
        <mesh ref={ringRef} position={[-0.25, 0.12, 0.35]}>
          <torusGeometry args={[1.28, 0.014, 16, 96]} />
          <meshStandardMaterial
            color="#732626"
            metalness={0.85}
            roughness={0.35}
          />
        </mesh>
      </group>

      <VolumetricBeam intensityRef={intensityRef} />
      <DarkroomDust />
    </>
  );
}

export default function NoirStageScene({ pathname }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.4], fov: 42, near: 0.1, far: 40 }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <NoirCenterpiece pathname={pathname} />
    </Canvas>
  );
}
