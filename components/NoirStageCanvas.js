'use client';

import { Component, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';

const NoirStageScene = dynamic(() => import('./NoirStageScene'), {
  ssr: false,
});

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticNoirBackdrop() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background:
          'radial-gradient(ellipse 65% 55% at 62% 28%, rgba(224, 221, 215, 0.06), transparent 65%), radial-gradient(circle at 25% 75%, rgba(115, 38, 38, 0.08), transparent 55%), #0e0d0b',
      }}
    />
  );
}

/**
 * NoirStageCanvas — Fixed ambient 3D darkroom stage behind the archive.
 * Lazy-loads R3F on the client and falls back cleanly for reduced motion or missing WebGL.
 */
export default function NoirStageCanvas() {
  const pathname = usePathname();
  const [canRender3D, setCanRender3D] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (gl) {
        setCanRender3D(true);
      }
    } catch {
      setCanRender3D(false);
    }
  }, []);

  return (
    <div
      data-testid="noir-stage"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      {canRender3D ? (
        <WebGLErrorBoundary fallback={<StaticNoirBackdrop />}>
          <NoirStageScene pathname={pathname} />
        </WebGLErrorBoundary>
      ) : (
        <StaticNoirBackdrop />
      )}
    </div>
  );
}
