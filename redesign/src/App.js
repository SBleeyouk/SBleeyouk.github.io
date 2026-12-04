import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import authorDirectory from './data/authors.json';
import { portfolio, publications, creative, sceneProjects, filters, findProject, descriptionUrl } from './content';

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const update = () => setMatches(m.matches);
    m.addEventListener('change', update); update();
    return () => m.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export function Thumbnail({ project, className = '' }) {
  const [hovering, setHovering] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const animated = hovering && !reduced && project.hoverGif;
  const src = reduced && project.reducedMotionImage ? project.reducedMotionImage : animated || project.image;
  useEffect(() => setFailed(false), [src]);
  useEffect(() => {
    const host = ref.current.closest('a, button, [data-thumbnail-host]') || ref.current;
    const enter = () => setHovering(true), leave = () => setHovering(false);
    host.addEventListener('pointerenter', enter); host.addEventListener('pointerleave', leave);
    host.addEventListener('focus', enter); host.addEventListener('blur', leave);
    return () => { host.removeEventListener('pointerenter', enter); host.removeEventListener('pointerleave', leave); host.removeEventListener('focus', enter); host.removeEventListener('blur', leave); };
  }, []);
  return <span ref={ref} className={`thumbnail ${className}`}>
    {src && !failed ? <img className={/\.(gif|webp)(?:\?|$)/i.test(src) ? 'animation-image' : undefined} src={src} alt="" loading="lazy" onError={() => setFailed(true)} /> : null}
  </span>;
}

function ViewSwitch({ view, setView }) {
  return <div className="view-switch" role="group" aria-label="Portfolio view">
    <button aria-label="List view" aria-pressed={view === 'list'} onClick={() => setView('list')}><img src="/assets/list.svg" alt="" /></button>
    <button aria-label="3D view" aria-pressed={view === '3d'} onClick={() => setView('3d')}><img src="/assets/cube.svg" alt="" /></button>
  </div>;
}

function IconLabel({ topic, text, iconClass }) {
  const split = text.indexOf(' ');
  const firstWord = split < 0 ? text : text.slice(0, split);
  const rest = split < 0 ? '' : text.slice(split);
  return <><span className="icon-word"><img className={iconClass} src={`/assets/filter_icon_${({ethics:'01',systems:'02',art:'03'})[topic]}.png`} alt="" /><span className="icon-first-word">{firstWord}</span></span>{rest}</>;
}

function Profile({ filter, setFilter }) {
  const topic = (key, text) => <a href="#/" role="button" className="topic" aria-pressed={filter === key} onClick={event => {event.preventDefault();setFilter(filter === key ? null : key);}} onKeyDown={event => {if(event.key === ' ') {event.preventDefault();event.currentTarget.click();}}}><IconLabel topic={key} text={text} iconClass="bio-icon" /></a>;
  return <aside className="profile" aria-label="About Saetbyeol">
    <img className="portrait" src="/assets/profile.png" alt="Saetbyeol LeeYouk" />
    <h1>Saetbyeol LeeYouk</h1>
    <p className="affiliation">Researcher, MIT Media Lab</p>
    <div className="bio">
      <p>I’m a masters candidate in the MIT Media Lab’s Critical Matter Group, advised by Prof. Behnaz Farahi.</p>
      <p>My research explores trust and accountability in AI-mediated information environments. I research {topic('ethics', 'privacy & data rights')} and build {topic('systems', 'interactive systems for human agency')}, helping people understand and control how AI mediates their lives.<br />To engage broader publics, I work through {topic('art', 'art & design')}, making invisible algorithmic processes tangible and raising awareness of their societal implications.</p>
    </div>
    <nav className="profile-links" aria-label="Profile links">
      <a href="/saetbyeol-cv-mit.pdf" target="_blank" rel="noreferrer">CV<span className="sr-only"> (opens in a new tab)</span></a>
      <a href="https://scholar.google.com/citations?user=SwSfjQUAAAAJ" target="_blank" rel="noreferrer">Scholar</a>
      <a href="https://linkedin.com/in/sbleeyouk" target="_blank" rel="noreferrer">LinkedIn</a>
      <a href="mailto:sbleeyuk@mit.edu">Email</a>
    </nav>
  </aside>;
}

function Divider({ section = false }) {
  return <div className="divider" aria-hidden="true"><img src={section ? '/assets/section-divider.svg' : '/assets/divider.svg'} alt="" /></div>;
}

export function Authors({ text, directory = authorDirectory }) {
  const names = new Map();
  directory.forEach(person => [person.name, ...(person.aliases || [])].forEach(name => names.set(name, person)));
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = [...names.keys()].sort((a,b) => b.length-a.length).map(escape).join('|');
  if (!pattern) return text;
  return text.split(new RegExp(`(${pattern})`, 'g')).map((part, index) => {
    const person = names.get(part);
    if (!person) return <React.Fragment key={index}>{part}</React.Fragment>;
    if (person.isSelf) return <strong key={index}>{part}</strong>;
    return person.url ? <a key={index} href={person.url} target="_blank" rel="noopener noreferrer" className="author-link" title={`${person.name} — portfolio (opens in a new tab)`}>{part}</a> : <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

function Publication({ project }) {
  return <article className="publication">
    <a className="publication-image" href={project.url} target="_blank" rel="noreferrer" aria-label={`${project.title} (opens in a new tab)`}><Thumbnail project={project} /></a>
    <div className="citation">
      <h3><a href={project.url} target="_blank" rel="noreferrer">{project.title}</a></h3>
      <p className="authors"><Authors text={project.authors} /></p>
      <p className="venue">{project.venue}</p>
    </div>
  </article>;
}

export function CreativeCard({ project }) {
  const label = project.title || `${project.format} project`;
  const url = descriptionUrl(project);
  const Card = url ? 'a' : 'article';
  return <Card className="creative-card" data-thumbnail-host="" href={url || undefined} target={url ? '_blank' : undefined} rel={url ? 'noopener noreferrer' : undefined} tabIndex={!url && project.hoverGif ? 0 : undefined} aria-label={url ? `${label} (opens in a new tab)` : label}>
    <Thumbnail project={project} />
    <span className="format"><img src="/assets/dot.svg" alt="" />{project.format}</span>
  </Card>;
}

function ListView({ filter, clearFilter }) {
  const included = item => !filter || item.tags?.includes(filter);
  const papers = publications.filter(included);
  const works = creative.filter(included);
  const media = portfolio.media.filter(included);
  return <div className="listing">
    <section aria-labelledby="publications-heading">
      <h2 id="publications-heading" data-filter-heading={filter ? '' : undefined}>{filter ? <><button className="home-crumb" onClick={clearFilter}>Home</button><span className="crumb-separator"> &gt; </span><IconLabel topic={filter} text={filters[filter]} iconClass="breadcrumb-icon" /></> : 'Publications'}</h2>
      <p className="equal-note">* denotes equal contribution</p>
      {[...new Set(papers.map(p => p.year))].map(year => <div className="year-group" key={year}>
        <Divider />
        <h3 className="year">{year}</h3>
        {papers.filter(p => p.year === year).map(project => <Publication key={project.id} project={project} />)}
      </div>)}
      {!papers.length && <p>No publications in this selection.</p>}
    </section>
    <section className="creative-section" aria-labelledby="creative-heading">
      <h2 id="creative-heading">Creative</h2><Divider section />
      <div className="creative-grid">{works.map(project => <CreativeCard key={project.id} project={project} />)}</div>
    </section>
    <section className="media-section" aria-labelledby="media-heading">
      <h2 id="media-heading">Media &amp; Talks</h2><Divider section />
      <div className="media-list">{media.map(item => <article className="media-item" key={item.id}>
        <div>{item.url ? <a href={item.url} target="_blank" rel="noreferrer"><img className="external-arrow" src="/assets/arrow.svg" alt="" />{item.title}</a> : <span>{item.title}</span>}<span className="outlet">{item.outlet}</span></div>
        <span className="media-date">{item.date}</span>
      </article>)}</div>
    </section>
  </div>;
}

function SelectedDetails({ project, close, mobile, trigger, selectRelated }) {
  const ref = useRef(null);
  const titleId = 'selected-project-title';
  useEffect(() => {
    const previous = trigger.current;
    if (ref.current) ref.current.scrollTop = 0;
    ref.current?.querySelector('button')?.focus();
    const escape = event => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', escape);
    if (mobile) { const old = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = old; document.removeEventListener('keydown', escape); previous?.focus(); }; }
    return () => { document.removeEventListener('keydown', escape); previous?.focus(); };
  }, [project.id, mobile, close, trigger]);
  const trap = event => {
    if (!mobile || event.key !== 'Tab') return;
    const items = [...ref.current.querySelectorAll('a,button')];
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };
  const related = (project.related || []).map(findProject).filter(Boolean);
  const externalUrl = project.url || descriptionUrl(project);
  return <>
    {mobile && <div className="sheet-scrim" onClick={close} aria-hidden="true" />}
    <section className="selected-details" ref={ref} role={mobile ? 'dialog' : 'region'} aria-modal={mobile || undefined} aria-labelledby={titleId} onKeyDown={trap}>
      <button className="close-selection" onClick={close} aria-label="Close selection">×</button>
      <header className="selected-summary">
        <h2 id={titleId}>{externalUrl ? <a className="selected-title-link" href={externalUrl} target="_blank" rel="noopener noreferrer">{project.title}<span className="title-link-arrow" aria-hidden="true"> ↗</span></a> : project.title}</h2>
        {project.authors && <p className="selected-authors"><Authors text={project.authors} /></p>}
        {project.venue && <p className="selected-venue">{project.venue}</p>}
        {project.description && <p className="selected-description">{project.description}</p>}
      </header>
      {project.image && <div className="selected-image"><Thumbnail project={project} /></div>}
      {related.length > 0 && <><div className="selected-related-divider"><Divider /></div><p className="eyebrow related-heading">Related work</p><div className="related-list">{related.map(item => <button key={item.id} type="button" onClick={() => selectRelated(item)} className="related-item"><Thumbnail project={item} /><span>{item.title}</span></button>)}</div></>}
      <button className="back-to-projects" onClick={close}>Back to all projects</button>
    </section>
  </>;
}

const initialSceneRotation = { x: 12, y: 15 };

function Scene({ filter, clearFilter }) {
  const mobile = useMedia('(max-width: 55.99rem)');
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const [rotation, setRotation] = useState(initialSceneRotation);
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState(null);
  const [focusTarget, setFocusTarget] = useState(null);
  const [cameraMoving, setCameraMoving] = useState(false);
  const trigger = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);
  const surface = useRef(null);
  const worldRef = useRef(null);
  const cameraAnimation = useRef(null);
  const cameraFrom = useRef(null);
  const startCamera = React.useCallback(() => {
    const world = worldRef.current;
    cameraFrom.current = world ? window.getComputedStyle(world).transform : null;
    cameraAnimation.current?.cancel();
    cameraAnimation.current = null;
    setCameraMoving(true);
  }, []);
  const stopCamera = React.useCallback(() => {
    cameraAnimation.current?.cancel(); cameraAnimation.current = null;
    cameraFrom.current = null; setCameraMoving(false);
  }, []);
  useLayoutEffect(() => {
    const world = worldRef.current;
    const from = cameraFrom.current;
    cameraFrom.current = null;
    if (!world || !from || reducedMotion || !world.animate) return;
    const animation = world.animate([{ transform: from }, { transform: world.style.transform }], {
      duration: 1100, easing: 'cubic-bezier(.45,0,.15,1)',
    });
    cameraAnimation.current = animation;
    animation.onfinish = () => { cameraAnimation.current = null; setCameraMoving(false); };
  }, [focusTarget, rotation, zoom, cameraMoving, reducedMotion]);
  useEffect(() => () => cameraAnimation.current?.cancel(), []);
  const visible = sceneProjects.filter(p => !filter || p.tags?.includes(filter) || p.id === selected?.id);
  const close = React.useCallback(() => {
    startCamera(); setSelected(null); setFocusTarget(null); setZoom(1);
  }, [startCamera]);
  const selectProject = project => {
    startCamera(); setFocusTarget(project.position);
    setZoom(value => Math.max(1.35, value)); setSelected(project);
  };
  const resetView = () => {
    startCamera(); setFocusTarget(null); setRotation(initialSceneRotation); setZoom(1);
  };
  useEffect(() => { stopCamera(); setSelected(null); setFocusTarget(null); setZoom(1); }, [filter, stopCamera]);
  useEffect(() => {
    const el = surface.current;
    const wheel = event => {
      // Zoom deliberately, without trapping ordinary page scrolling.
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault(); stopCamera(); setZoom(z => Math.max(.65, Math.min(1.6, z - event.deltaY * .001)));
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [stopCamera]);
  const keys = event => {
    if (event.target !== event.currentTarget) return;
    stopCamera();
    if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      setRotation(r => ({x: Math.max(-45, Math.min(45, r.x + (event.key === 'ArrowDown' ? -5 : event.key === 'ArrowUp' ? 5 : 0))), y:r.y + (event.key === 'ArrowRight' ? 5 : event.key === 'ArrowLeft' ? -5 : 0)}));
    }
    if (['+','=','-'].includes(event.key)) { event.preventDefault(); setZoom(z => Math.max(.65,Math.min(1.6,z+(event.key==='-'?-.1:.1)))); }
    if (event.key === 'Home') resetView();
  };
  return <div className={`scene-layout ${selected ? 'has-selection' : ''}`}>
    <div className="scene-column">
      {filter && <p className="scene-filter" data-filter-heading=""><button className="home-crumb" onClick={clearFilter}>Home</button><span className="crumb-separator"> &gt; </span><IconLabel topic={filter} text={filters[filter]} iconClass="breadcrumb-icon" /></p>}
      <div className="scene" ref={surface} tabIndex="0" role="group" aria-label="3D project space" aria-describedby="scene-help" onKeyDown={keys}
        onPointerDown={event => { if (event.button !== 0) return; stopCamera(); moved.current = false; drag.current = {x:event.clientX,y:event.clientY,rotation}; if (event.target === event.currentTarget) event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={event => { if (!drag.current) return; const dx=event.clientX-drag.current.x, dy=event.clientY-drag.current.y; if (Math.abs(dx)+Math.abs(dy)>6) moved.current=true; if(moved.current) setRotation({x:Math.max(-45,Math.min(45,drag.current.rotation.x-dy*.16)),y:drag.current.rotation.y+dx*.2}); }}
        onPointerUp={() => { drag.current=null; }} onPointerCancel={() => { drag.current=null; }} onPointerLeave={() => { drag.current=null; }}>
        <div ref={worldRef} className={`scene-world${cameraMoving && !reducedMotion ? ' camera-moving' : ''}`} style={{transform:`scale(${zoom}) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) translate3d(${focusTarget ? -focusTarget[0] : 0}%, ${focusTarget ? -focusTarget[1] : 0}%, ${focusTarget ? -focusTarget[2] * .2 : 0}rem)`}}>
          <div className="scene-axes" role="img" aria-label="X axis: Science to Creative. Y axis: Interaction scale, Individual to Collective. Z axis: Digital to Embodied.">
            <span className="axis-line axis-x" />
            <span className="axis-line axis-y" />
            <span className="axis-line axis-z" />
            <span className="axis-label axis-academic">Science</span>
            <span className="axis-label axis-creative">Creative</span>
            <span className="axis-label axis-collective"><span className="axis-name">Interaction scale</span>Collective</span>
            <span className="axis-label axis-individual">Individual</span>
            <span className="axis-label axis-digital">Digital</span>
            <span className="axis-label axis-embodied">Embodied</span>
          </div>
          {visible.map(p => <button key={p.id} className={`scene-project ${selected && selected.id !== p.id && !selected.related?.includes(p.id) ? 'recede' : ''}`} style={{left:`${50+p.position[0]}%`,top:`${50+p.position[1]}%`,transform:`translate(-50%,-50%) translateZ(${p.position[2]*.2}rem) rotateY(${-rotation.y}deg) rotateX(${-rotation.x}deg)`}} aria-label={`Select ${p.title}`} aria-pressed={selected?.id===p.id} onClick={event => { if(moved.current) return; trigger.current=event.currentTarget; selectProject(p); }}>
            <Thumbnail project={p} />
          </button>)}
        </div>
      </div>
      <p className="scene-help" id="scene-help">Drag to rotate · Select a project<br /><span>Arrow keys to rotate · + / − to zoom · Home to reset</span></p>
      <div className="scene-controls" role="group" aria-label="3D space controls">
        <button aria-label="Zoom out" onClick={() => {stopCamera();setZoom(z=>Math.max(.65,z-.1));}}>−</button>
        <button onClick={resetView}>Reset view</button>
        <button aria-label="Zoom in" onClick={() => {stopCamera();setZoom(z=>Math.min(1.6,z+.1));}}>+</button>
      </div>
    </div>
    {selected && <SelectedDetails project={selected} mobile={mobile} close={close} trigger={trigger} selectRelated={selectProject} />}
  </div>;
}

function Footer() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id=setInterval(()=>setNow(new Date()),1000*30);return()=>clearInterval(id); }, []);
  return <footer className="footer"><span>© {now.getFullYear()} Saetbyeol LeeYouk</span><span><time dateTime={now.toISOString()}>{new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/New_York',timeZoneName:'short'}).format(now)}</time><span className="footer-location">Cambridge, MA</span></span></footer>;
}

export default function App() {
  const [view,setView]=useState('list');
  const [filter,setFilter]=useState(null);
  useEffect(() => {
    if (!filter || !window.matchMedia('(max-width: 55.99rem)').matches) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    document.querySelector('[data-filter-heading]')?.scrollIntoView({ block: 'start', behavior });
  }, [filter]);
  return <><a className="skip-link" href="#work" onClick={event => {event.preventDefault();const work=document.getElementById('work');work.focus();work.scrollIntoView();}}>Skip to work</a><div className={`portfolio-shell view-${view}`}>
    <Profile filter={filter} setFilter={setFilter} />
    <main className="work" id="work" tabIndex="-1">
      <ViewSwitch view={view} setView={setView} />
      <div className="sr-only" role="status">{filter?`Filtered by ${filters[filter]}`:'Showing all work'}. {view==='3d'?'3D view':'List view'}.</div>
      {view==='list'?<ListView filter={filter} clearFilter={()=>setFilter(null)} />:<Scene filter={filter} clearFilter={()=>setFilter(null)} />}
    </main>
  </div><Footer /></>;
}
