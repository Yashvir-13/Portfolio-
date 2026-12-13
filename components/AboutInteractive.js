'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import BioGlyphPortrait from './BioGlyphPortrait';
import { optimizeMediaUrl } from '@/lib/contentHydration';
import aboutStyles from '@/app/about/about.module.css';
import styles from './AboutInteractive.module.css';

const KEYWORD_PRINTS = {
  cs: {
    label: 'SYSTEMS / COMPUTATION',
    cards: [
      { src: '/images/fathom.png', caption: 'FATHOM / SYSTEM', rotate: -6 },
      { src: '/images/asteria.jpg', caption: 'ASTERIA / ARCHIVE', rotate: 7 },
    ],
  },
  camera: {
    label: 'STILL PHOTOGRAPHY',
    cards: [
      { src: '/images/sky.jpg', caption: '02:17 AM / SKY', rotate: -7 },
      { src: '/images/tree.jpg', caption: 'CANOPY STUDY', rotate: 6 },
    ],
  },
  film: {
    label: 'MOVING IMAGE',
    cards: [
      { src: '/images/where-nothing-happens-thumbnail.png', caption: 'WHERE NOTHING HAPPENS', rotate: -5 },
      { src: '/images/frame-interpolation.jpg', caption: '35MM MOTION', rotate: 8 },
    ],
  },
  late: {
    label: 'NOCTURNAL NOTES',
    cards: [
      { src: '/images/flames.jpg', caption: 'OBSERVATORY / 02:17', rotate: -6 },
      { src: '/images/sky.jpg', caption: 'LATE NIGHT', rotate: 6 },
    ],
  },
};

function AboutKeyword({ id, activeKey, onHover, onToggle, children }) {
  return (
    <button
      type="button"
      data-testid="about-keyword"
      className={`${styles.keywordBtn} ${activeKey === id ? styles.keywordActive : ''}`}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(id)}
      onBlur={() => onHover(null)}
      onClick={() => onToggle(id)}
    >
      {children}
    </button>
  );
}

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

  const toggleKeyword = (id) => {
    setActiveKey((prev) => (prev === id ? null : id));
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
          />
        </div>

        <div className={aboutStyles.textSection}>
          {aboutText ? (
            <>
              <div
                className={`${aboutStyles.richText} ${
                  activeKey ? styles.proseDimmed : styles.proseNormal
                }`}
                dangerouslySetInnerHTML={{ __html: aboutText }}
              />
              <div className={styles.keywordStrip}>
                {Object.entries(KEYWORD_PRINTS).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    data-testid="about-keyword"
                    className={styles.keywordPill}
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
            </>
          ) : (
            <div
              className={`${aboutStyles.richText} ${
                activeKey ? styles.proseDimmed : styles.proseNormal
              }`}
            >
              <p className={`${aboutStyles.intro} drift-up`} style={{ animationDelay: '0.35s' }}>
                I’m Yashvir Singh. I study{' '}
                <AboutKeyword
                  id="cs"
                  activeKey={activeKey}
                  onHover={setActiveKey}
                  onToggle={toggleKeyword}
                >
                  computer science
                </AboutKeyword>
                , make software, take photographs, write sometimes, and have been trying to make{' '}
                <AboutKeyword
                  id="film"
                  activeKey={activeKey}
                  onHover={setActiveKey}
                  onToggle={toggleKeyword}
                >
                  films
                </AboutKeyword>{' '}
                for longer than I’d like to admit.
              </p>
              <p className={`${aboutStyles.body} drift-up`} style={{ animationDelay: '0.45s' }}>
                I tend to jump between things. I’ll spend a week building something, get distracted
                by a{' '}
                <AboutKeyword
                  id="camera"
                  activeKey={activeKey}
                  onHover={setActiveKey}
                  onToggle={toggleKeyword}
                >
                  camera
                </AboutKeyword>
                , disappear into a film, and eventually
                come back with another idea I probably don’t have time for.
              </p>
              <p className={`${aboutStyles.body} drift-up`} style={{ animationDelay: '0.55s' }}>
                I’m interested in cinema, photography, technology, writing, time, memory, and
                whatever else happens to keep me awake at{' '}
                <AboutKeyword
                  id="late"
                  activeKey={activeKey}
                  onHover={setActiveKey}
                  onToggle={toggleKeyword}
                >
                  2 AM
                </AboutKeyword>
                . I like
                seeing what happens when I approach the same idea from a different direction.
              </p>
              <p className={`${aboutStyles.body} drift-up`} style={{ animationDelay: '0.65s' }}>
                Most of the time, I don’t really know where something is going when I start it.
                Sometimes it works. Sometimes it doesn’t. Sometimes it sits around unfinished for a
                while and becomes something else later.
              </p>
              <p className={`${aboutStyles.body} drift-up`} style={{ animationDelay: '0.75s' }}>
                These days, most of my nights are spent building software, reading, watching films,
                experimenting with whatever has caught my attention, or wandering around with a
                camera when the streets are quiet.
              </p>
              <p className={`${aboutStyles.body} drift-up`} style={{ animationDelay: '0.85s' }}>
                I don’t have a particularly grand plan for any of this. I’m mostly curious, and I
                like seeing where that takes me.
              </p>
              <p className={`${aboutStyles.body} drift-up`} style={{ animationDelay: '0.95s' }}>
                here’s who I am, what I do, and why I think I do it.
              </p>
              <p className={`${aboutStyles.body} drift-up`} style={{ animationDelay: '1.05s' }}>
                Anyway, here we are.
              </p>
            </div>
          )}

          <div className={`${aboutStyles.links} fade-in`} style={{ animationDelay: '1.15s' }}>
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
      </div>

      {/* Tilted darkroom contact prints popped on keyword hover */}
      <AnimatePresence>
        {activePrint && (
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
        )}
      </AnimatePresence>
    </div>
  );
}
