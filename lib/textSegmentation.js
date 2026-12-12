const COMPLEX_SCRIPT_RE = /[\u0600-\u06FF\u0900-\u097F\u0980-\u09FF\u0A00-\u0D7F]/;

let graphemeSegmenter;
if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
  graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
}

/**
 * Returns true when text contains Indic or Arabic scripts where splitting into
 * isolated inline-block spans breaks ligatures and combining vowel signs.
 */
export function hasComplexScript(text = '') {
  return COMPLEX_SCRIPT_RE.test(String(text));
}

/**
 * Splits a token into user-perceived grapheme clusters so combining accents,
 * surrogate pairs, and ZWJ sequences remain intact.
 */
export function segmentGraphemes(token = '') {
  const value = String(token);
  if (!value) return [];
  if (graphemeSegmenter) {
    return Array.from(graphemeSegmenter.segment(value), (part) => part.segment);
  }
  return Array.from(value);
}
