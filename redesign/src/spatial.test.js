import spatial from './data/spatial.json';
import { sceneProjects, publications, creative } from './content';
import { buildSpatialProjects, positionFor, scoresFor } from './spatial';

test('the scene includes every current project once, including the somatic wearable', () => {
  const ids = [...new Set([...publications, ...creative].map(project => project.id))];
  expect(sceneProjects.map(project => project.id).sort()).toEqual(ids.sort());
  expect(sceneProjects.filter(project => project.id === 'cry-for-ai')).toHaveLength(1);
  const cry = sceneProjects.find(project => project.id === 'cry-for-ai');
  expect(cry.authors).toBe(publications.find(project => project.id === cry.id).authors);
  expect(cry.image).toBe(creative.find(project => project.id === cry.id).image);
  expect(sceneProjects.some(project => project.id === 'portable-somatic-wearable')).toBe(true);
});

test('axis endpoints preserve Science/Creative, Individual/Collective and Digital/Embodied directions', () => {
  expect(positionFor([-1, -1, -1])).toEqual([-34, 34, -45]);
  expect(positionFor([1, 1, 1])).toEqual([34, -34, 45]);
  expect(positionFor([0, 0, 0])).toEqual([0, -0, 0]);
});

test('current positions are finite and inside all three axes', () => {
  sceneProjects.forEach(project => {
    const scores = scoresFor(project, spatial);
    scores.forEach(score => { expect(Number.isFinite(score)).toBe(true); expect(Math.abs(score)).toBeLessThanOrEqual(1); });
    expect(project.position).toEqual(positionFor(scores));
    expect(spatial[project.id].rationale).toBeTruthy();
  });
});

test('related work follows nearest spatial distance and excludes duplicates and itself', () => {
  const entries = ['origin', 'near', 'far'].map(id => ({id, title:id}));
  const directory = Object.fromEntries([['origin',0],['near',.1],['far',1]].map(([id,x]) => [id,{scienceCreative:x,individualCollective:0,digitalEmbodied:0}]));
  const projects = buildSpatialProjects([...entries,entries[1]],directory);
  expect(projects).toHaveLength(3);
  expect(projects[0].related).toEqual(['near','far']);
  sceneProjects.forEach(project => {
    expect(new Set(project.related).size).toBe(project.related.length);
    expect(project.related).not.toContain(project.id);
    expect(project.related).toHaveLength(3);
  });
});
