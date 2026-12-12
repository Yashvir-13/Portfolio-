import { Fragment } from 'react';
import { hasComplexScript, segmentGraphemes } from '@/lib/textSegmentation';

/**
 * Renders text split cleanly by whitespace into word-safe grapheme spans
 * so characters animate without breaking word wraps or complex Devanagari scripts.
 */
export default function KineticTokens({ text = '', charClassName = '' }) {
  const lines = String(text || '').split('\n');

  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\s+)/);
    return (
      <Fragment key={lineIdx}>
        {tokens.map((token, tokenIdx) => {
          if (!token) return null;
          if (/^\s+$/.test(token)) {
            return <Fragment key={`${lineIdx}-s-${tokenIdx}`}>{token}</Fragment>;
          }
          if (hasComplexScript(token)) {
            return (
              <span key={`${lineIdx}-w-${tokenIdx}`} className={charClassName} aria-hidden="true">
                {token}
              </span>
            );
          }
          return (
            <span
              key={`${lineIdx}-w-${tokenIdx}`}
              data-word="true"
              style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
            >
              {segmentGraphemes(token).map((ch, charIdx) => (
                <span
                  key={`${lineIdx}-${tokenIdx}-${charIdx}`}
                  className={charClassName}
                  aria-hidden="true"
                >
                  {ch}
                </span>
              ))}
            </span>
          );
        })}
        {lineIdx < lines.length - 1 ? <br /> : null}
      </Fragment>
    );
  });
}
