'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getWebglFallbackUrl, resolveWebglTextureUrl } from '@/lib/webglTextureUrl';

const VERTEX_SHADER = `
  uniform float uCurveStrength;
  uniform float uCurveFrequency;
  uniform float uScrollSpeed;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    worldPosition.x += uCurveStrength * cos(worldPosition.y * uCurveFrequency) - uCurveStrength;
    worldPosition.x -= sin(uv.x * 3.14159265) * uScrollSpeed;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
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
    vec3 graded = mix(tex.rgb, vec3(lum), 0.28);
    gl_FragColor = vec4(graded, tex.a * uOpacity);
  }
`;

const TRACK_SPECS = [
  // Left +45deg assembly: 1 central large curved strip + 2 counter-scrolling mini-strips
  {
    id: 'left-outer-mini',
    x: -2.38,
    imageSize: [0.3, 0.38],
    gap: 0.02,
    curveStrength: 6.4,
    curveFrequency: 0.42,
    speedFactor: -2.15,
    bowScale: 0.16,
    opacity: 0.72,
    repeats: 12,
    offset: 1,
  },
  {
    id: 'left-main',
    x: -1.25,
    imageSize: [1.82, 1.04],
    gap: 0.06,
    curveStrength: 1.18,
    curveFrequency: 0.4,
    speedFactor: 1.0,
    bowScale: 0.24,
    opacity: 0.94,
    repeats: 6,
    offset: 0,
  },
  {
    id: 'left-inner-mini',
    x: -0.22,
    imageSize: [0.3, 0.38],
    gap: 0.02,
    curveStrength: 6.4,
    curveFrequency: 0.42,
    speedFactor: -2.15,
    bowScale: 0.16,
    opacity: 0.72,
    repeats: 12,
    offset: 3,
  },
  // Right +45deg assembly: mirrored opposing curves & scroll directions
  {
    id: 'right-inner-mini',
    x: 0.22,
    imageSize: [0.3, 0.38],
    gap: 0.02,
    curveStrength: -6.4,
    curveFrequency: 0.42,
    speedFactor: 2.15,
    bowScale: -0.16,
    opacity: 0.72,
    repeats: 12,
    offset: 2,
  },
  {
    id: 'right-main',
    x: 1.25,
    imageSize: [1.82, 1.04],
    gap: 0.06,
    curveStrength: -1.18,
    curveFrequency: 0.4,
    speedFactor: -1.0,
    bowScale: -0.24,
    opacity: 0.94,
    repeats: 6,
    offset: 3,
  },
  {
    id: 'right-outer-mini',
    x: 2.38,
    imageSize: [0.3, 0.38],
    gap: 0.02,
    curveStrength: -6.4,
    curveFrequency: 0.42,
    speedFactor: 2.15,
    bowScale: -0.16,
    opacity: 0.72,
    repeats: 12,
    offset: 4,
  },
];

function createFallbackDataTexture() {
  const data = new Uint8Array([14, 13, 12, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

function RibbonPlane({
  texture,
  photoIndex,
  baseY,
  totalLength,
  spec,
  scrollStateRef,
  onSelectPhoto,
}) {
  const meshRef = useRef(null);
  const matRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uTexture: { value: null },
      uPlaneSizes: { value: new THREE.Vector2(spec.imageSize[0], spec.imageSize[1]) },
      uImageSizes: { value: new THREE.Vector2(16, 10) },
      uCurveStrength: { value: spec.curveStrength },
      uCurveFrequency: { value: spec.curveFrequency },
      uScrollSpeed: { value: 0 },
      uOpacity: { value: spec.opacity },
    }),
    [spec]
  );

  useEffect(() => {
    const mat = matRef.current;
    if (!mat || !texture) return;
    mat.uniforms.uTexture.value = texture;
    if (texture.image?.width && texture.image?.height) {
      mat.uniforms.uImageSizes.value.set(texture.image.width, texture.image.height);
    }
  }, [texture]);

  useFrame(() => {
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;

    const { travel, smoothVelocity } = scrollStateRef.current;
    const shifted = baseY + travel * spec.speedFactor;
    const wrapped =
      ((((shifted + totalLength * 0.5) % totalLength) + totalLength) % totalLength) -
      totalLength * 0.5;
    mesh.position.y = wrapped;
    mat.uniforms.uScrollSpeed.value = smoothVelocity * spec.bowScale;
  });

  return (
    <mesh
      ref={meshRef}
      position={[spec.x, baseY, 0]}
      scale={[spec.imageSize[0], spec.imageSize[1], 1]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectPhoto?.(photoIndex);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      <planeGeometry args={[1, 1, 16, 16]} />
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
  const scrollStateRef = useRef({ travel: 0, smoothVelocity: 0, ambient: 0 });
  const placeholderTex = useMemo(() => createFallbackDataTexture(), []);
  const [loadedTextures, setLoadedTextures] = useState([]);

  const photoUrls = useMemo(() => {
    if (!photos.length) return [getWebglFallbackUrl(0)];
    return photos.map((p, idx) => resolveWebglTextureUrl(p.hero_image, idx));
  }, [photos]);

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

      loader.load(
        url,
        assignLoaded,
        undefined,
        () => {
          const fallback = getWebglFallbackUrl(idx);
          if (fallback !== url) {
            loader.load(fallback, assignLoaded, undefined, () => {});
          }
        }
      );
    });

    return () => {
      active = false;
      createdTextures.forEach((t) => t.dispose());
      document.body.style.cursor = '';
    };
  }, [photoUrls]);

  useEffect(() => {
    return () => {
      placeholderTex.dispose();
    };
  }, [placeholderTex]);

  useFrame((_, delta) => {
    const ext = externalScrollRef.current;
    const state = scrollStateRef.current;
    // Gentle weightless ambient flow combined directly with continuous scroll progression
    state.ambient += Math.min(delta, 0.05) * 0.14;
    const targetTravel = (ext?.progress || 0) * 6.5 + state.ambient;
    state.travel += (targetTravel - state.travel) * Math.min(1, Math.max(0.08, delta * 6));
    const targetVel = Math.max(-1.6, Math.min(1.6, (ext?.velocity || 0) * 0.00055));
    state.smoothVelocity += (targetVel - state.smoothVelocity) * Math.min(1, delta * 8);
  });

  // Scale cleanly on portrait viewports so both +45deg curved ribbons stay balanced inside bounds
  const responsiveScale = viewport.aspect < 0.85 ? 0.56 : viewport.aspect < 1.2 ? 0.78 : 0.96;

  return (
    <group rotation={[0, 0, Math.PI / 4]} scale={responsiveScale}>
      {TRACK_SPECS.map((spec) => {
        const stride = spec.imageSize[1] + spec.gap;
        const totalLength = spec.repeats * stride;
        return Array.from({ length: spec.repeats }).map((_, slotIdx) => {
          const photoIdx = (slotIdx + spec.offset) % Math.max(1, photos.length);
          const baseY = (slotIdx - (spec.repeats - 1) * 0.5) * stride;
          return (
            <RibbonPlane
              key={`${spec.id}-${slotIdx}`}
              texture={loadedTextures[photoIdx] || placeholderTex}
              photoIndex={photoIdx}
              baseY={baseY}
              totalLength={totalLength}
              spec={spec}
              scrollStateRef={scrollStateRef}
              onSelectPhoto={onSelectPhoto}
            />
          );
        });
      })}
    </group>
  );
}

/**
 * Renders the Experiment 6 dual diagonal curved photographic ribbons on solid #000000 black.
 * Driven smoothly by vertical runway progress + velocity without trapping page scroll.
 */
export default function PhotographyRibbonsCanvas({ photos = [], scrollRef, onSelectPhoto }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 3], fov: 50, near: 0.1, far: 25 }}
      dpr={[1, 2]}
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
