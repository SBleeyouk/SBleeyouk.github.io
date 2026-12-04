import content from './data/portfolio.json';
import legacy from './data/legacy.json';
import spatial from './data/spatial.json';
import { buildSpatialProjects } from './spatial';

export const filters = {
  ethics: 'privacy & data rights in AI',
  systems: 'Interactive systems for human agency',
  art: 'Art & Design',
};
export const portfolio = content;
export function hydrate(project) {
  const source = legacy.find(item => item.id === project.legacyId);
  if (!source) return project;
  const animated = source.thumbnail?.endsWith('.gif');
  return {
    ...source,
    ...project,
    title: project.title || source.title,
    image: project.image || (animated ? source.thumbnail.replace('.gif', '-still.png') : source.thumbnail),
    hoverGif: project.hoverGif || source.hoverGif || (animated ? source.thumbnail : null),
    description: project.description || source.shortDescription,
  };
}
export const publications = content.publications.map(hydrate);
export const creative = content.creative.map(hydrate);
export const allProjects = buildSpatialProjects([...publications, ...creative, ...(content.sceneExtra || [])], spatial);
export const sceneProjects = allProjects.filter(project => project.title);
export const examples = legacy.filter(p => [1,4,6].includes(p.id)).map(p => hydrate({
  id: `legacy-${p.id}`, legacyId: p.id, title: p.title, year: p.year,
  format: p.tag.includes('Media Art') ? 'Art Installation' : 'Interactive system',
  externalDescriptionUrl: null,
}));
export function findProject(id) {
  return [...allProjects, ...examples].find(project => project.id === id);
}
export function descriptionUrl(project) {
  return project.externalDescriptionUrl || null;
}
