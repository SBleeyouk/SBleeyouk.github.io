// These are explicit editorial scores, not model-generated embeddings.
export const spatialAxes = ['scienceCreative', 'individualCollective', 'digitalEmbodied'];
const weights = [.35, .35, .3];

export function scoresFor(project, directory) {
  const saved = directory[project.id];
  if (saved) return spatialAxes.map(axis => Math.max(-1, Math.min(1, saved[axis])));
  const [x = 0, y = 0, z = 0] = project.position || [];
  return [x / 34, -y / 34, z / 45].map(value => Math.max(-1, Math.min(1, value)));
}

export function positionFor(scores) {
  // CSS Y grows downward; positive Collective scores must move upward.
  return [scores[0] * 34, -scores[1] * 34, scores[2] * 45].map(value => Math.round(value * 100) / 100);
}

export function buildSpatialProjects(entries, directory) {
  const projects = new Map();
  for (const entry of entries) {
    const previous = projects.get(entry.id);
    const supplied = Object.fromEntries(Object.entries(entry).filter(([, value]) => value != null));
    projects.set(entry.id, {
      ...previous, ...supplied,
      // A Creative representation can supply imagery without losing its paper citation.
      title: previous?.title || entry.title,
      tags: [...new Set([...(previous?.tags || []), ...(entry.tags || [])])],
    });
  }
  const unique = [...projects.values()].map(project => ({
    ...project, position: positionFor(scoresFor(project, directory)),
  }));
  const distance = (a, b) => {
    const left = scoresFor(a, directory), right = scoresFor(b, directory);
    return left.reduce((sum, score, axis) => sum + weights[axis] * (score - right[axis]) ** 2, 0);
  };
  return unique.map(project => ({
    ...project,
    related: unique.filter(other => other.id !== project.id)
      .sort((a, b) => distance(project, a) - distance(project, b) || a.id.localeCompare(b.id))
      .slice(0, 3).map(other => other.id),
  }));
}
