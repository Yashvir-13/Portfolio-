function matchesCategory(project, key) {
  const hay = `${project?.category || ''} ${project?.slug || ''}`.toLowerCase();
  if (key === 'RESEARCH') {
    return (
      hay.includes('ai') ||
      hay.includes('research') ||
      hay.includes('learning') ||
      hay.includes('cognitive') ||
      hay.includes('game') ||
      hay.includes('philosophy')
    );
  }
  if (key === 'SYSTEMS') {
    return (
      hay.includes('system') ||
      hay.includes('architecture') ||
      hay.includes('digital') ||
      hay.includes('audio')
    );
  }
  if (key === 'ACTIVE') {
    return Boolean(project?.isActive);
  }
  return true;
}

/**
 * Count projects across `/work` filter tabs.
 */
export function getWorkFilterCounts(projects = []) {
  return {
    ALL: projects.length,
    RESEARCH: projects.filter((p) => matchesCategory(p, 'RESEARCH')).length,
    SYSTEMS: projects.filter((p) => matchesCategory(p, 'SYSTEMS')).length,
    ACTIVE: projects.filter((p) => matchesCategory(p, 'ACTIVE')).length,
  };
}

/**
 * Filter projects by `/work` tab key.
 */
export function filterWorkProjects(projects = [], filterKey = 'ALL') {
  const normalized = String(filterKey || 'ALL').toUpperCase();
  if (normalized === 'ALL') return projects;
  return projects.filter((p) => matchesCategory(p, normalized));
}

/**
 * Compute Hemispherical Stacks depth-of-field attenuation for a ledger row.
 */
export function getDepthOfFieldStyle(distance = 0) {
  const abs = Math.abs(Number(distance) || 0);
  if (abs === 0) return { opacity: 1, scale: 1 };
  if (abs === 1) return { opacity: 0.56, scale: 0.985 };
  return { opacity: 0.32, scale: 0.97 };
}
