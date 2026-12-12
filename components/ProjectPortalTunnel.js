'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ArchiveMedia from './ArchiveMedia';
import { getActivePortalIndex, getPortalLayerSpecs } from '@/lib/portalTimeline';
import styles from './ProjectPortalTunnel.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ProjectPortalTunnel — Beat 2: Concentric "Doctor Strange" Z-axis zoom portal.
 * All 4 flagship projects sit nested concentrically in depth. Scrolling down zooms
 * straight through project `i` into project `i+1` glowing inside its core; scrolling
 * up reverses the entire tunnel cleanly. Zero clicks required.
 */
export default function ProjectPortalTunnel({ projects = [] }) {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const layerRefs = useRef([]);
  const copyRefs = useRef([]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !projects.length) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const specs = getPortalLayerSpecs(projects.length);

    const ctx = gsap.context(() => {
      // Initial concentric state: layer 0 sits in sharp focus, layer 1 glows inside its core.
      projects.forEach((_, idx) => {
        const layerEl = layerRefs.current[idx];
        const copyEl = copyRefs.current[idx];
        if (!layerEl) return;

        if (idx === 0) {
          gsap.set(layerEl, {
            scale: 1,
            opacity: 1,
            rotationZ: 0,
            filter: 'blur(0px) brightness(100%)',
          });
          if (copyEl) gsap.set(copyEl, { opacity: 1, y: 0 });
        } else {
          gsap.set(layerEl, {
            scale: 0.14,
            opacity: idx === 1 ? 0.42 : 0,
            rotationZ: idx % 2 === 0 ? -3.5 : 3.5,
            filter: 'blur(5px) brightness(38%)',
          });
          if (copyEl) gsap.set(copyEl, { opacity: 0, y: 26 });
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: `+=${Math.max(2600, projects.length * 900)}`,
          pin: true,
          scrub: 0.45,
          refreshPriority: 5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const next = getActivePortalIndex(self.progress, projects.length);
            setActiveIdx((prev) => (prev === next ? prev : next));
          },
        },
      });

      specs.forEach((spec, idx) => {
        const layerEl = layerRefs.current[idx];
        const copyEl = copyRefs.current[idx];
        if (!layerEl) return;

        // 1. Emerge into focal view from inside the preceding portal
        if (idx > 0) {
          const emergeDur = Math.max(0.05, spec.emergeEnd - spec.emergeStart);
          if (idx > 1) {
            // Pre-illuminate nested core slightly before its turn begins
            const preStart = Math.max(0, spec.emergeStart - 0.04);
            tl.to(
              layerEl,
              { opacity: 0.42, duration: 0.04, ease: 'none' },
              preStart
            );
          }
          tl.to(
            layerEl,
            {
              scale: 1,
              opacity: 1,
              rotationZ: 0,
              filter: 'blur(0px) brightness(100%)',
              ease: 'power2.inOut',
              duration: emergeDur,
            },
            spec.emergeStart
          );
          if (copyEl) {
            tl.to(
              copyEl,
              {
                opacity: 1,
                y: 0,
                ease: 'power2.out',
                duration: emergeDur * 0.48,
              },
              spec.emergeStart + emergeDur * 0.48
            );
          }
        }

        // 2. Zoom forward past the camera as the next project swells out of its center
        const passDur = Math.max(0.05, spec.passThroughEnd - spec.passThroughStart);
        const isLast = idx === specs.length - 1;
        if (copyEl) {
          tl.to(
            copyEl,
            {
              opacity: 0,
              y: -22,
              ease: 'power1.in',
              duration: passDur * 0.34,
            },
            spec.passThroughStart
          );
        }
        tl.to(
          layerEl,
          {
            scale: isLast ? 4.2 : 5.4,
            rotationZ: idx % 2 === 0 ? -3.5 : 3.5,
            filter: 'blur(7px) brightness(115%)',
            ease: 'power2.in',
            duration: passDur,
          },
          spec.passThroughStart
        );
        tl.to(
          layerEl,
          {
            opacity: 0,
            ease: 'power1.in',
            duration: passDur * 0.45,
          },
          spec.passThroughStart + passDur * 0.52
        );
      });
    }, wrapRef);

    return () => ctx.revert();
  }, [projects]);

  if (!projects.length) return null;
  const safeIdx = Math.min(activeIdx, projects.length - 1);
  const focal = projects[safeIdx];

  return (
    <section
      ref={wrapRef}
      data-shot="2"
      data-testid="project-portal-tunnel"
      className={styles.section}
      aria-label="Selected systems and artifacts portal sequence"
    >
      <div className={styles.hudBar}>
        <span className="text-mono">02 / PORTAL SEQUENCE</span>
        <div data-testid="portal-hud" className={styles.hudRight}>
          <span className="text-meta">
            {(safeIdx + 1).toString().padStart(2, '0')} /{' '}
            {projects.length.toString().padStart(2, '0')} · {focal.title.toUpperCase()}
          </span>
          <div className={styles.tickRow} aria-hidden="true">
            {projects.map((p, idx) => (
              <span
                key={p.slug}
                className={`${styles.tick} ${idx === safeIdx ? styles.tickActive : ''}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div ref={stageRef} className={styles.portalStage}>
        {projects.map((proj, idx) => {
          const isFocal = idx === safeIdx;
          return (
            <article
              key={proj.slug}
              ref={(el) => {
                layerRefs.current[idx] = el;
              }}
              data-testid="portal-layer"
              data-active={isFocal ? 'true' : 'false'}
              style={{
                zIndex: idx + 1,
                pointerEvents: isFocal ? 'auto' : 'none',
              }}
              className={styles.portalLayer}
            >
              <div className={styles.portalWindow}>
                <div className={styles.windowFrame}>
                  <ArchiveMedia
                    src={proj.image}
                    alt={proj.title}
                    className={`${styles.windowMedia} cinematic-image`}
                    sizes="(max-width: 768px) 88vw, 56vw"
                  />
                  {/* Darkened core so the next nested project reads like a doorway within */}
                  <div className={styles.portalCoreVignette} aria-hidden="true" />
                  <div className={styles.portalRing} aria-hidden="true" />
                </div>
              </div>

              <div
                ref={(el) => {
                  copyRefs.current[idx] = el;
                }}
                className={styles.layerCopy}
              >
                <span className="text-meta">
                  {(idx + 1).toString().padStart(2, '0')} / {proj.category} · {proj.year}
                </span>
                <h2 data-testid="portal-title" className={styles.layerTitle}>
                  {proj.title}
                </h2>
                {proj.excerpt ? <p className={styles.layerExcerpt}>{proj.excerpt}</p> : null}
                <Link
                  href={`/work/${proj.slug}`}
                  data-testid="portal-link"
                  tabIndex={isFocal ? 0 : -1}
                  className={styles.artifactLink}
                  data-cursor="OPEN"
                >
                  VIEW ARTIFACT →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
