'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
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
    float fresnel = pow(abs(dot(normalize(vNormal), viewDir)), 1.75);
    float vertical = smoothstep(0.0, 0.82, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
    float alpha = fresnel * vertical * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function VolumetricBeam({ intensityRef }) {
  const matRef = useRef(null);
  const uniforms = useMemo(
    () => ({
      uOpacity: { value: 0.095 },
      uColor: { value: new THREE.Color('#e0ddd7') },
    }),
    []
  );

  useFrame(() => {
    if (matRef.current) {
      matRef.current.uniforms.uOpacity.value = 0.095 * intensityRef.current;
    }
  });

  return (
    <mesh position={[1.55, 1.35, -0.9]} rotation={[0.16, 0, 0.44]}>
      <coneGeometry args={[3.4, 8.2, 48, 1, true]} />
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

function DarkroomDust({ count = 75 }) {
  const pointsRef = useRef(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.346) * 43758.5453;
      arr[i * 3] = ((s1 - Math.floor(s1)) - 0.5) * 11;
      arr[i * 3 + 1] = ((s2 - Math.floor(s2)) - 0.5) * 7;
      arr[i * 3 + 2] = ((s3 - Math.floor(s3)) - 0.5) * 5 - 0.6;
    }
    return arr;
  }, [count]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.015;
    pointsRef.current.position.y = Math.sin(t * 0.28) * 0.14;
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
        size={0.032}
        sizeAttenuation
        transparent
        opacity={0.32}
        depthWrite={false}
      />
    </points>
  );
}

function NoirCenterpiece({ pathname }) {
  const groupRef = useRef(null);
  const prismRef = useRef(null);
  const ringRef = useRef(null);
  const outerRingRef = useRef(null);
  const keyLightRef = useRef(null);
  const rimLightRef = useRef(null);
  const intensityRef = useRef(pathname === '/' ? 1 : 0.24);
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
      ? Math.max(0.22, 1 - Math.min(1, window.scrollY / (window.innerHeight * 0.95)) * 0.78)
      : 0.22;
    const endFade = 1 - Math.max(0, (scrollProgress - 0.84) / 0.16) * 0.65;
    const targetIntensity = heroFade * endFade;

    intensityRef.current = THREE.MathUtils.lerp(
      intensityRef.current,
      targetIntensity,
      dt * 3.5
    );

    if (keyLightRef.current) {
      keyLightRef.current.intensity = 4.2 * intensityRef.current;
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = 3.2 * intensityRef.current;
    }

    const targetCamX = pointer.x * 0.3;
    const targetCamY = pointer.y * 0.2 - scrollProgress * 0.3;
    const targetCamZ = 4.9 + (1 - heroFade) * 1.4;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, dt * 2.2);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, dt * 2.2);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, dt * 2.2);
    camera.lookAt(0, 0, -0.6);

    if (groupRef.current) {
      groupRef.current.visible = intensityRef.current > 0.04;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.24 + scrollProgress * 0.75,
        dt * 2.5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.15,
        dt * 2.5
      );
      groupRef.current.position.y = Math.sin(t * 0.45) * 0.08 - (1 - heroFade) * 0.5;
    }

    if (prismRef.current) {
      prismRef.current.rotation.y = t * 0.22;
      prismRef.current.rotation.z = Math.sin(t * 0.32) * 0.14;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.12;
      ringRef.current.rotation.x = 0.52 + Math.cos(t * 0.25) * 0.08;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y = t * 0.08;
      outerRingRef.current.rotation.x = -0.38;
    }
  });

  return (
    <>
      <color attach="background" args={['#0e0d0b']} />
      <fog attach="fog" args={['#0e0d0b', 6.5, 18]} />

      {/* Procedural darkroom studio reflections so metallic monolith & glass prism gleam without external HDRIs */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#e0ddd7"
          scale={[6, 1.5, 1]}
          position={[3.5, 3.8, 2.5]}
          target={[0, 0, -0.6]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#8c2d2d"
          scale={[5, 2, 1]}
          position={[-4, -2.5, 1.5]}
          target={[0, 0, -0.6]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          color="#cfc9be"
          scale={3}
          position={[0, 0, 4.5]}
          target={[0, 0, -0.6]}
        />
      </Environment>

      <ambientLight intensity={0.28} color="#e0ddd7" />
      <spotLight
        ref={keyLightRef}
        position={[4.0, 4.5, 3.8]}
        angle={0.55}
        penumbra={0.85}
        intensity={4.2}
        color="#e0ddd7"
      />
      <pointLight
        ref={rimLightRef}
        position={[-3.2, -1.8, 1.8]}
        intensity={3.2}
        color="#8a2c2c"
      />

      <group ref={groupRef} position={[0, 0.04, -0.65]}>
        {/* Brushed obsidian-graphite monolith */}
        <RoundedBox
          args={[2.1, 3.4, 0.44]}
          radius={0.05}
          smoothness={4}
          position={[0.68, -0.04, -0.95]}
          rotation={[0.09, -0.36, 0.04]}
        >
          <meshStandardMaterial
            color="#22201d"
            metalness={0.78}
            roughness={0.22}
          />
        </RoundedBox>

        {/* Suspended refractive optical prism */}
        <mesh ref={prismRef} position={[-0.22, 0.1, 0.35]}>
          <octahedronGeometry args={[0.92, 0]} />
          <meshPhysicalMaterial
            color="#e8e4dc"
            emissive="#1c1916"
            emissiveIntensity={0.28}
            metalness={0.12}
            roughness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.08}
            transmission={0.58}
            thickness={1.1}
            ior={1.52}
            transparent
            opacity={0.94}
          />
        </mesh>

        {/* Inner crimson-bronze optical ring */}
        <mesh ref={ringRef} position={[-0.22, 0.1, 0.35]}>
          <torusGeometry args={[1.48, 0.018, 16, 112]} />
          <meshStandardMaterial
            color="#8a3030"
            emissive="#3b1212"
            emissiveIntensity={0.35}
            metalness={0.85}
            roughness={0.28}
          />
        </mesh>

        {/* Outer hairline silver-halide gimbal ring */}
        <mesh ref={outerRingRef} position={[0.12, 0.02, -0.15]}>
          <torusGeometry args={[2.15, 0.01, 12, 128]} />
          <meshStandardMaterial
            color="#9e9a92"
            metalness={0.88}
            roughness={0.25}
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
      camera={{ position: [0, 0, 4.9], fov: 42, near: 0.1, far: 40 }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <NoirCenterpiece pathname={pathname} />
    </Canvas>
  );
}
