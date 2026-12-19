'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  FALLBACK_WEBGL_TEXTURES,
  getWebglFallbackUrl,
  resolveWebglTextureUrl,
} from '@/lib/webglTextureUrl';

// Vertex curvature computed strictly in group-local coordinates along track Y so all 3
// parallel strips per assembly bend concentrically without rectangular corners crossing gaps.
const VERTEX_SHADER = `
  uniform float uCurveStrength;
  uniform float uCurveFrequency;
  uniform float uScrollSpeed;
  uniform float uMeshY;
  uniform vec2 uPlaneSizes;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    float localTrackY = (position.y * uPlaneSizes.y) + uMeshY;
    float arcOffset = uCurveStrength * (cos(localTrackY * uCurveFrequency) - 1.0);
    float bowOffset = -sin(uv.x * 3.14159265) * uScrollSpeed;
    vec3 bentPos = vec3(
      position.x + (arcOffset + bowOffset) / uPlaneSizes.x,
      position.y,
      position.z
    );
    gl_Position = projectionMatrix * modelViewMatrix * vec4(bentPos, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform vec2 uPlaneSizes;
  uniform vec2 uImageSizes;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 ratio = vec2(
      min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
      min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
    );
    vec2 uv = vec2(
      vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
      vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );
    vec4 tex = texture2D(uTexture, uv);
    float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
    vec3 graded = mix(tex.rgb, vec3(lum), 0.24);
    gl_FragColor = vec4(graded, tex.a * uOpacity);
  }
`;

const TRACK_SPECS = [
  {
    id: 'left-outer-mini',
    side: 'left',
    x: -2.41,
    imageSize: [0.3, 0.44],
    gap: 0.04,
    curveStrength: 1.04,
    curveFrequency: 0.34,
    speedFactor: -2.05,
    bowScale: 0.08,
    opacity: 0.78,
    repeats: 16,
    offset: 1,
  },
  {
    id: 'left-main',
    side: 'left',
    x: -1.44,
    imageSize: [1.46, 0.9],
    gap: 0.06,
    curveStrength: 1.04,
    curveFrequency: 0.34,
    speedFactor: 1.0,
    bowScale: 0.16,
    opacity: 0.96,
    repeats: 8,
    offset: 0,
  },
  {
    id: 'left-inner-mini',
    side: 'left',
    x: -0.47,
    imageSize: [0.3, 0.44],
    gap: 0.04,
    curveStrength: 1.04,
    curveFrequency: 0.34,
    speedFactor: -2.05,
    bowScale: 0.08,
    opacity: 0.78,
    repeats: 16,
    offset: 3,
  },
  {
    id: 'right-inner-mini',
    side: 'right',
    x: 0.47,
    imageSize: [0.3, 0.44],
    gap: 0.04,
    curveStrength: -1.04,
    curveFrequency: 0.34,
    speedFactor: 2.05,
    bowScale: -0.08,
    opacity: 0.78,
    repeats: 16,
    offset: 2,
  },
  {
    id: 'right-main',
    side: 'right',
    x: 1.44,
    imageSize: [1.46, 0.9],
    gap: 0.06,
    curveStrength: -1.04,
    curveFrequency: 0.34,
    speedFactor: -1.0,
    bowScale: -0.16,
    opacity: 0.96,
    repeats: 8,
    offset: 3,
  },
  {
    id: 'right-outer-mini',
    side: 'right',
    x: 2.41,
    imageSize: [0.3, 0.44],
    gap: 0.04,
    curveStrength: -1.04,
    curveFrequency: 0.34,
    speedFactor: 2.05,
    bowScale: -0.08,
    opacity: 0.78,
    repeats: 16,
    offset: 4,
  },
];

function createFallbackDataTexture() {
  const data = new Uint8Array([14, 13, 12, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

function RibbonSlot({ geometry, texture, slotData, registerSlot, onSelectPhoto }) {
  const meshRef = useRef(null);
  const matRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uTexture: { value: null },
      uPlaneSizes: { value: new THREE.Vector2(slotData.width, slotData.height) },
      uImageSizes: { value: new THREE.Vector2(16, 10) },
      uCurveStrength: { value: slotData.curveStrength },
      uCurveFrequency: { value: slotData.curveFrequency },
      uScrollSpeed: { value: 0 },
      uMeshY: { value: slotData.baseY },
      uOpacity: { value: 0 },
    }),
    [slotData]
  );

  useEffect(() => {
    registerSlot(slotData.key, { mesh: meshRef.current, mat: matRef.current, slotData });
    return () => registerSlot(slotData.key, null);
  }, [slotData, registerSlot]);

  useEffect(() => {
    const mat = matRef.current;
    if (!mat || !texture) return;
    mat.uniforms.uTexture.value = texture;
    if (texture.image?.width && texture.image?.height) {
      mat.uniforms.uImageSizes.value.set(texture.image.width, texture.image.height);
    }
  }, [texture]);

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={[slotData.x, slotData.baseY, 0]}
      scale={[slotData.width, slotData.height, 1]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectPhoto?.(slotData.photoIndex);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        transparent
        uniforms={uniforms}
      />
    </mesh>
  );
}

function DualDiagonalScene({ photos, externalScrollRef, onSelectPhoto }) {
  const { viewport } = useThree();
  const groupRef = useRef(null);
  const leftGroupRef = useRef(null);
  const rightGroupRef = useRef(null);
  const scrollStateRef = useRef({
    travel: 0,
    smoothVelocity: 0,
    smoothEnter: 0.25,
    smoothZoom: 0,
    ambient: 0,
  });
  const slotMapRef = useRef(new Map());
  const sharedGeo = useMemo(() => new THREE.PlaneGeometry(1, 1, 14, 14), []);
  const placeholderTex = useMemo(() => createFallbackDataTexture(), []);
  const [seedTextures, setSeedTextures] = useState([]);
  const [loadedTextures, setLoadedTextures] = useState([]);

  useEffect(() => {
    return () => {
      sharedGeo.dispose();
      placeholderTex.dispose();
    };
  }, [sharedGeo, placeholderTex]);

  const photoUrls = useMemo(() => {
    if (!photos.length) return [getWebglFallbackUrl(0)];
    return photos.map((p, idx) => resolveWebglTextureUrl(p.hero_image, idx));
  }, [photos]);

  // Pre-seed immediately from fast local compressed 512px WebP thumbs (9-42KB each)
  // so slower remote proxy images never leave empty black slots on initial sweep-in.
  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    const createdSeeds = [];

    FALLBACK_WEBGL_TEXTURES.forEach((seedUrl, idx) => {
      loader.load(seedUrl, (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;
        createdSeeds.push(tex);
        setSeedTextures((prev) => {
          const next = [...prev];
          next[idx] = tex;
          return next;
        });
      });
    });

    return () => {
      active = false;
      createdSeeds.forEach((t) => t.dispose());
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    const createdTextures = [];

    photoUrls.forEach((url, idx) => {
      const assignLoaded = (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;
        createdTextures.push(tex);
        setLoadedTextures((prev) => {
          const next = [...prev];
          next[idx] = tex;
          return next;
        });
      };

      loader.load(url, assignLoaded, undefined, () => {});
    });

    return () => {
      active = false;
      createdTextures.forEach((t) => t.dispose());
      document.body.style.cursor = '';
    };
  }, [photoUrls]);

  const { leftSlots, rightSlots } = useMemo(() => {
    const left = [];
    const right = [];
    const safeLen = Math.max(1, photos.length);
    for (const spec of TRACK_SPECS) {
      const stride = spec.imageSize[1] + spec.gap;
      const totalLength = spec.repeats * stride;
      const target = spec.side === 'left' ? left : right;
      for (let i = 0; i < spec.repeats; i++) {
        target.push({
          key: `${spec.id}-${i}`,
          x: spec.x,
          width: spec.imageSize[0],
          height: spec.imageSize[1],
          curveStrength: spec.curveStrength,
          curveFrequency: spec.curveFrequency,
          speedFactor: spec.speedFactor,
          bowScale: spec.bowScale,
          opacity: spec.opacity,
          baseY: (i - (spec.repeats - 1) * 0.5) * stride,
          totalLength,
          photoIndex: (i + spec.offset) % safeLen,
        });
      }
    }
    return { leftSlots: left, rightSlots: right };
  }, [photos.length]);

  const registerSlot = useMemo(
    () => (key, entry) => {
      if (entry) {
        slotMapRef.current.set(key, entry);
      } else {
        slotMapRef.current.delete(key);
      }
    },
    []
  );

  // Single centralized useFrame loop: symmetrical Z-zoom out from behind camera -> ribbon travel -> +Z camera dive
  useFrame((_, delta) => {
    const ext = externalScrollRef.current;
    const state = scrollStateRef.current;
    const dt = Math.min(delta, 0.05);

    state.ambient += dt * 0.14;
    const targetTravel = (ext?.progress || 0) * 6.8 + state.ambient;
    state.travel += (targetTravel - state.travel) * Math.min(1, Math.max(0.08, dt * 6));

    const targetVel = Math.max(-1.6, Math.min(1.6, (ext?.velocity || 0) * 0.00055));
    state.smoothVelocity += (targetVel - state.smoothVelocity) * Math.min(1, dt * 8);

    const targetEnter = Math.max(0.25, Math.min(1, ext?.enter ?? 0.25));
    state.smoothEnter += (targetEnter - state.smoothEnter) * Math.min(1, dt * 11);

    const targetZoom = Math.max(0, Math.min(1, ext?.zoomIn || 0));
    state.smoothZoom += (targetZoom - state.smoothZoom) * Math.min(1, dt * 10);

    // Symmetrical Z-axis perspective choreography (camera at z=3):
    // 1. enter (0->1): ribbons emerge from behind viewer (+2.92 -> 0) and settle into centered Experiment 6 curves
    // 2. zoomIn (0->1): exact mirror dive forward (0 -> +2.92) rushing past shoulders into "Anyway, here we are."
    const enterTail = 1 - state.smoothEnter;
    const easeBackOut = Math.pow(enterTail, 2.2);
    const easeDiveIn = Math.pow(state.smoothZoom, 1.85);

    if (leftGroupRef.current) leftGroupRef.current.position.x = 0;
    if (rightGroupRef.current) rightGroupRef.current.position.x = 0;

    const responsiveScale = viewport.aspect < 0.85 ? 0.56 : viewport.aspect < 1.2 ? 0.8 : 0.96;

    if (groupRef.current) {
      const zTravel = (easeBackOut + easeDiveIn) * 2.92;
      groupRef.current.position.z = zTravel;
      const zoomScale = responsiveScale * (1 + (easeBackOut + easeDiveIn) * 0.78);
      groupRef.current.scale.set(zoomScale, zoomScale, 1);
    }

    const enterAlpha = Math.min(1, Math.max(0.45, (state.smoothEnter - 0.01) / 0.16));
    const diveFade = Math.max(0, 1 - Math.max(0, state.smoothZoom - 0.62) / 0.34);
    const masterOpacity = enterAlpha * diveFade;

    slotMapRef.current.forEach(({ mesh, mat, slotData }) => {
      if (!mesh || !mat) return;
      const shifted = slotData.baseY + state.travel * slotData.speedFactor;
      const wrapped =
        ((((shifted + slotData.totalLength * 0.5) % slotData.totalLength) + slotData.totalLength) %
          slotData.totalLength) -
        slotData.totalLength * 0.5;
      mesh.position.y = wrapped;
      mat.uniforms.uMeshY.value = wrapped;
      mat.uniforms.uScrollSpeed.value = state.smoothVelocity * slotData.bowScale;
      mat.uniforms.uOpacity.value = slotData.opacity * masterOpacity;
    });
  });

  const responsiveScale = viewport.aspect < 0.85 ? 0.56 : viewport.aspect < 1.2 ? 0.8 : 0.96;
  const pickTexture = (photoIdx) =>
    loadedTextures[photoIdx] ||
    seedTextures[photoIdx % Math.max(1, seedTextures.length)] ||
    placeholderTex;

  return (
    <group
      ref={groupRef}
      position={[0, 0, 1.55]}
      rotation={[0, 0, Math.PI / 4]}
      scale={responsiveScale * 1.41}
    >
      <group ref={leftGroupRef}>
        {leftSlots.map((slotData) => (
          <RibbonSlot
            key={slotData.key}
            geometry={sharedGeo}
            texture={pickTexture(slotData.photoIndex)}
            slotData={slotData}
            registerSlot={registerSlot}
            onSelectPhoto={onSelectPhoto}
          />
        ))}
      </group>
      <group ref={rightGroupRef}>
        {rightSlots.map((slotData) => (
          <RibbonSlot
            key={slotData.key}
            geometry={sharedGeo}
            texture={pickTexture(slotData.photoIndex)}
            slotData={slotData}
            registerSlot={registerSlot}
            onSelectPhoto={onSelectPhoto}
          />
        ))}
      </group>
    </group>
  );
}

/**
 * Renders Experiment 6 concentric dual diagonal curved ribbons with pre-seeded 512px WebP
 * textures, outer-border convergence, and Z-axis inward camera dive into darkness.
 */
export default function PhotographyRibbonsCanvas({
  photos = [],
  scrollRef,
  inView = true,
  onSelectPhoto,
}) {
  return (
    <Canvas
      frameloop={inView ? 'always' : 'demand'}
      camera={{ position: [0, 0, 3], fov: 50, near: 0.1, far: 25 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', display: 'block', background: '#000000' }}
    >
      <color attach="background" args={['#000000']} />
      <DualDiagonalScene
        photos={photos}
        externalScrollRef={scrollRef}
        onSelectPhoto={onSelectPhoto}
      />
    </Canvas>
  );
}
