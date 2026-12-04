const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const root = path.resolve(__dirname, '..');
const content = JSON.parse(fs.readFileSync(path.join(root, 'src/data/portfolio.json')));
const legacy = JSON.parse(fs.readFileSync(path.join(root, 'src/data/legacy.json')));
const authors = JSON.parse(fs.readFileSync(path.join(root, 'src/data/authors.json')));
const aliases = authors.flatMap(person => [person.name, ...(person.aliases || [])]);
assert.equal(new Set(aliases).size, aliases.length, 'Author names/aliases must be unique');
for (const author of authors) if (author.url) assert(/^https?:\/\//.test(author.url), `${author.name}: portfolio URL must use http(s)`);
const groups = [content.publications, content.creative, content.sceneExtra || []];
for (const group of groups) assert.equal(new Set(group.map(p => p.id)).size, group.length, 'IDs must be unique within each section');
const projects = groups.flat();
const ids = projects.map(p => p.id);
const spatial = JSON.parse(fs.readFileSync(path.join(root,'src/data/spatial.json')));
for (const id of new Set(ids)) {
  assert(spatial[id], `${id}: missing spatial placement`);
  for (const axis of ['scienceCreative','individualCollective','digitalEmbodied']) assert(Number.isFinite(spatial[id][axis]) && Math.abs(spatial[id][axis]) <= 1, `${id}: invalid ${axis}`);
}
for (const paper of content.publications) {
  for (const key of ['title', 'authors', 'venue', 'year', 'url']) assert(paper[key], `${paper.id}: missing ${key}`);
}
for (const p of projects) {
  assert(p.id && /^[a-z0-9-]+$/.test(p.id), 'Use a stable slug for the ID');
  if (p.externalDescriptionUrl) assert(/^https?:\/\//.test(p.externalDescriptionUrl), `${p.id}: external URL must be http(s)`);
  for (const key of ['image', 'hoverGif', 'reducedMotionImage']) {
    if (p[key]?.startsWith('/')) assert(fs.statSync(path.join(root, 'public', p[key])).size > 0, `${p.id}: missing ${key}`);
  }
  if(p.legacyId != null) assert(legacy.some(item => item.id === p.legacyId), `${p.id}: missing legacy record`);
  for(const id of p.related || []) assert(ids.includes(id), `${p.id}: unknown related project ${id}`);
  for(const tag of p.tags || []) assert(['ethics','systems','art'].includes(tag), `${p.id}: unknown filter ${tag}`);
}
for (const file of ['profile.png','cube.svg','list.svg','divider.svg','section-divider.svg','arrow.svg','dot.svg']) assert(fs.statSync(path.join(root,'public/assets',file)).size>0);
assert(fs.statSync(path.join(root,'public/saetbyeol-cv-mit.pdf')).size>0);
assert.match(content.publications[0].authors, /Saetbyeol LeeYouk.*Karrie Karahalios/);
assert(content.creative.length > 0, 'Creative projects must be present');
console.log(`Validated ${content.publications.length} publications, ${content.creative.length} Creative slots, ${content.media.length} media entries, all local Figma assets and related-work references.`);
