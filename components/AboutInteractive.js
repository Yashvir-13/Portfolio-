'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import BioGlyphPortrait from './BioGlyphPortrait';
import { optimizeMediaUrl } from '@/lib/contentHydration';
import aboutStyles from '@/app/about/about.module.css';
import styles from './AboutInteractive.module.css';

const KEYWORD_PRINTS = {
  cs: {
    label: 'computer science',
    deckLabel: 'SYSTEMS / COMPUTATION',
    cards: [
      { src: '/images/fathom.png', caption: 'FATHOM / SYSTEM', rotate: -6 },
      { src: '/images/asteria.jpg', caption: 'ASTERIA / ARCHIVE', rotate: 7 },
    ],
  },
  camera: {
    label: 'camera',
    deckLabel: 'STILL PHOTOGRAPHY',
    cards: [
      { src: '/images/sky.jpg', caption: '02:17 AM / SKY', rotate: -7 },
      { src: '/images/tree.jpg', caption: 'CANOPY STUDY', rotate: 6 },
    ],
  },
  film: {
    label: 'films',
    deckLabel: 'MOVING IMAGE',
    cards: [
      { src: '/images/where-nothing-happens-thumbnail.png', caption: 'WHERE NOTHING HAPPENS', rotate: -5 },
      { src: '/images/frame-interpolation.jpg', caption: '35MM MOTION', rotate: 8 },
    ],
  },
  late: {
    label: '2 AM',
    deckLabel: 'NOCTURNAL NOTES',
    cards: [
      { src: '/images/flames.jpg', caption: 'OBSERVATORY / 02:17', rotate: -6 },
      { src: '/images/sky.jpg', caption: 'LATE NIGHT', rotate: 6 },
    ],
  },
};

export default function AboutInteractive({
  timeString,
  profilePicUrl,
  aboutText,
  cvUrl,
  email,
}) {
  const [activeKey, setActiveKey] = useState(null);
  const [copied, setCopied] = useState(false);
  const activePrint = activeKey ? KEYWORD_PRINTS[activeKey] : null;
  const resolvedEmail = email || 'yashvir.126@gmail.com';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(resolvedEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={aboutStyles.container}>
      <div className={aboutStyles.topMeta}>
        <span className="text-mono fade-in">ARCHIVE / ABOUT</span>
        <span className="text-mono fade-in">{timeString}</span>
      </div>

      <div className={aboutStyles.content}>
        <div className={aboutStyles.portraitWrapper} data-cursor="PORTRAIT">
          <BioGlyphPortrait
            src={profilePicUrl}
            bioText={aboutText}
            portraitClassName={`${aboutStyles.portrait} cinematic-image`}
            activeKeyword={activeKey}
            onHoverKeyword={setActiveKey}
          />
        </div>

        <div className={styles.keywordStrip} aria-label="Portrait keyword indices">
          {Object.entries(KEYWORD_PRINTS).map(([key, item]) => (
            <button
              key={key}
              type="button"
              data-testid="about-keyword"
              className={`${styles.keywordBtn} ${activeKey === key ? styles.keywordActive : ''}`}
              onMouseEnter={() => setActiveKey(key)}
              onMouseLeave={() => setActiveKey(null)}
              onFocus={() => setActiveKey(key)}
              onBlur={() => setActiveKey(null)}
              onClick={() => setActiveKey((prev) => (prev === key ? null : key))}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={`${aboutStyles.links} fade-in`} style={{ animationDelay: '0.25s' }}>
          {cvUrl ? (
            <a href={cvUrl} target="_blank" rel="noopener noreferrer" className="text-mono">
              Download CV
            </a>
          ) : (
            <a href="#" className="text-mono">
              Download CV
            </a>
          )}

          <div className={styles.emailRow}>
            <a href={`mailto:${resolvedEmail}`} className="text-mono">
              {resolvedEmail}
            </a>
            <button
              type="button"
              className={styles.copyBtn}
              onClick={handleCopyEmail}
            >
              {copied ? '[COPIED]' : '[COPY]'}
            </button>
          </div>

          <a
            href="https://github.com/Yashvir-13"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mono"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/yashvir-s-71281228a"
            target="_blank"
            rel="noopener noreferrer"
            className="text-mono"
          >
            LinkedIn
          </a>
        </div>
      </div>

      {/* Tilted darkroom contact prints popped when hovering keywords inside the bio-glyph portrait */}
      <AnimatePresence>
        {activePrint ? (
          <motion.div
            className={styles.contactDeck}
            aria-hidden="true"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {activePrint.cards.map((card, idx) => (
              <motion.div
                key={card.caption}
                className={styles.contactCard}
                initial={{ opacity: 0, scale: 0.92, rotate: card.rotate * 1.4 }}
                animate={{ opacity: 1, scale: 1, rotate: card.rotate }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{
                  duration: 0.32,
                  delay: idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <img
                  src={optimizeMediaUrl(card.src, 420)}
                  alt=""
                  className={styles.contactImg}
                />
                <span className={styles.contactLabel}>{card.caption}</span>
              </motion.div>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
