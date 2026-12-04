import React from 'react';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import App, { CreativeCard, Authors } from './App';
import { examples, publications, descriptionUrl, sceneProjects } from './content';

let reduced = false;
let mobile = false;
beforeEach(() => {
  window.location.hash = '';
  window.scrollTo = jest.fn();
  Element.prototype.scrollIntoView = jest.fn();
  Element.prototype.animate = jest.fn(() => ({cancel:jest.fn(),onfinish:null}));
  window.matchMedia = jest.fn(query => ({ matches: query.includes('reduced-motion') ? reduced : mobile, addEventListener: jest.fn(), removeEventListener: jest.fn() }));
});
afterEach(() => { cleanup(); reduced = false; mobile = false; });

test('full citations render with confirmed authors and original venue information', () => {
  render(<App />);
  expect(document.querySelector('.authors')).toHaveTextContent(/Saetbyeol LeeYouk.*Karrie Karahalios/);
  publications.forEach(p => { const article=screen.getByText(p.title).closest('article'); expect(article.querySelector('.authors').textContent).toBe(p.authors);expect(within(article).getByText(p.venue)).toBeInTheDocument();expect(article.querySelector('.authors strong')).toBeInTheDocument();});
  expect(screen.queryByText('Author Name')).not.toBeInTheDocument();
});

test('author portfolios are keyboard accessible links and citation wording remains intact', () => {
  const text='LeeYouk, S.*, Shen, Y.*, & Farahi, B.';
  const directory=[
    {name:'Saetbyeol LeeYouk',aliases:['LeeYouk, S.'],isSelf:true,url:null},
    {name:'Shen, Y.',aliases:[],url:'https://example.com/portfolio'},
    {name:'Farahi, B.',aliases:[],url:null},
  ];
  const {container}=render(<p><Authors text={text} directory={directory} /></p>);
  expect(container.textContent).toBe(text);
  expect(container.querySelector('strong')).toHaveTextContent('LeeYouk, S.');
  const link=screen.getByRole('link',{name:'Shen, Y.'});
  expect(link).toHaveAttribute('href','https://example.com/portfolio');
  expect(link).toHaveAttribute('target','_blank');
  expect(screen.queryByRole('link',{name:'Farahi, B.'})).not.toBeInTheDocument();
});

test('profile filters and Home restore the full list', () => {
  render(<App />);
  const filter = screen.getByRole('button',{name:'privacy & data rights'});
  fireEvent.click(filter);
  expect(filter).toHaveAttribute('aria-pressed','true');
  expect(screen.queryByText(publications[0].title)).not.toBeInTheDocument();
  expect(screen.getByText(publications[1].title)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Home'}));
  expect(screen.getByText(publications[0].title)).toBeInTheDocument();
});

test.each(['list', '3d'])('mobile %s filters scroll the breadcrumb to the top', view => {
  mobile=true;
  render(<App />);
  if (view==='3d') fireEvent.click(screen.getByRole('button',{name:'3D view'}));
  fireEvent.click(screen.getByRole('button',{name:'privacy & data rights'}));
  expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({block:'start',behavior:'smooth'});
  expect(Element.prototype.scrollIntoView.mock.instances[0]).toBe(document.querySelector('[data-filter-heading]'));
});

test('Creative links open only supplied external URLs in a new tab', () => {
  const p=examples[0];
  const {unmount}=render(<CreativeCard project={p} />);
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  expect(screen.getByRole('article')).not.toHaveAttribute('href');
  unmount();
  render(<CreativeCard project={{...p, externalDescriptionUrl:'https://example.com/project'}} />);
  expect(screen.getByRole('link')).toHaveAttribute('href','https://example.com/project');
  expect(screen.getByRole('link')).toHaveAttribute('target','_blank');
  expect(descriptionUrl(p)).toBeNull();
});

test('hover and keyboard focus swap still image to GIF and restore the still image', () => {
  const p=examples[0];
  const {container}=render(<CreativeCard project={p} />);
  const link=screen.getByRole('article');
  const image=container.querySelector('.thumbnail img');
  expect(image).toHaveAttribute('src',p.image);
  fireEvent.pointerEnter(link); expect(image).toHaveAttribute('src',p.hoverGif);
  fireEvent.pointerLeave(link); expect(image).toHaveAttribute('src',p.image);
  fireEvent.focus(link); expect(image).toHaveAttribute('src',p.hoverGif);
  fireEvent.blur(link); expect(image).toHaveAttribute('src',p.image);
});

test('reduced-motion keeps the still image on hover', () => {
  reduced=true;
  const p=examples[0]; const {container}=render(<CreativeCard project={p} />);
  fireEvent.pointerEnter(screen.getByRole('article'));
  expect(container.querySelector('.thumbnail img')).toHaveAttribute('src',p.image);
});

test('default animation plays without hover and reduced-motion uses its poster', () => {
  const project={id:'animated',title:'Animated project',format:'Art Installation',image:'/media/optimized/ocean-of-dreams.webp',reducedMotionImage:'/media/optimized/ocean-of-dreams-still.png'};
  const first=render(<CreativeCard project={project} />);
  expect(first.container.querySelector('.thumbnail img')).toHaveAttribute('src',project.image);
  first.unmount(); reduced=true;
  const second=render(<CreativeCard project={project} />);
  expect(second.container.querySelector('.thumbnail img')).toHaveAttribute('src',project.reducedMotionImage);
});

test('3D selection has related thumbnails, Escape closes, and List remains available', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button',{name:'3D view'}));
  const select=screen.getByRole('button',{name:`Select ${publications[0].title}`});
  fireEvent.click(select);
  expect(screen.getByRole('region',{name:publications[0].title})).toBeInTheDocument();
  expect(document.querySelectorAll('.related-item .thumbnail')).toHaveLength(3);
  fireEvent.keyDown(document,{key:'Escape'});
  expect(screen.queryByRole('region',{name:publications[0].title})).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'List view'}));
  expect(screen.getByRole('heading',{name:'Publications'})).toBeInTheDocument();
});

test('3D detail links its title and shows the full-width image before divided related work', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button',{name:'3D view'}));
  const project=sceneProjects.find(p=>p.id===publications[0].id);
  fireEvent.click(screen.getByRole('button',{name:`Select ${project.title}`}));
  const panel=screen.getByRole('region',{name:project.title});
  const titleLink=within(panel).getByRole('link',{name:project.title});
  expect(titleLink).toHaveAttribute('href',project.url);
  expect(titleLink).toHaveAttribute('target','_blank');
  expect(within(panel).queryByText('Selected project')).not.toBeInTheDocument();
  expect(within(panel).queryByText('Read publication')).not.toBeInTheDocument();
  expect(panel.querySelector('.selected-image img')).toHaveAttribute('src',project.image);
  const image=panel.querySelector('.selected-image');
  const divider=panel.querySelector('.selected-related-divider');
  expect(divider.querySelector('.divider')).toBeInTheDocument();
  expect(image.compareDocumentPosition(divider) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test('related work changes the 3D detail panel instead of navigating externally', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button',{name:'3D view'}));
  const project=sceneProjects.find(p=>p.id===publications[0].id);
  fireEvent.click(screen.getByRole('button',{name:`Select ${project.title}`}));
  const next=sceneProjects.find(p=>p.id===project.related[0]);
  const panel=screen.getByRole('region',{name:project.title});
  const related=within(panel).getByRole('button',{name:next.title});
  expect(related).not.toHaveAttribute('href');
  fireEvent.click(related);
  expect(screen.getByRole('region',{name:next.title})).toBeInTheDocument();
  expect(screen.getByRole('button',{name:`Select ${next.title}`})).toHaveAttribute('aria-pressed','true');
  const world=document.querySelector('.scene-world');
  expect(world).toHaveClass('camera-moving');
  expect(Element.prototype.animate).toHaveBeenCalledWith(
    [{transform:expect.any(String)},{transform:world.style.transform}],
    {duration:1100,easing:'cubic-bezier(.45,0,.15,1)'}
  );
  expect(world.style.transform).toContain('scale(1.35)');
  expect(world.style.transform).toContain(`translate3d(${-next.position[0]}%, ${-next.position[1]}%, ${-next.position[2]*.2}rem)`);
  expect(window.location.hash).toBe('');
  fireEvent.click(screen.getByRole('button',{name:'Reset view'}));
  expect(world.style.transform).toContain('scale(1)');
  expect(world.style.transform).toContain('translate3d(0%, 0%, 0rem)');
});

test('related-work camera focus is immediate for reduced motion', () => {
  reduced=true;
  render(<App />);
  fireEvent.click(screen.getByRole('button',{name:'3D view'}));
  const project=sceneProjects.find(p=>p.id===publications[0].id);
  fireEvent.click(screen.getByRole('button',{name:`Select ${project.title}`}));
  const next=sceneProjects.find(p=>p.id===project.related[0]);
  fireEvent.click(within(screen.getByRole('region',{name:project.title})).getByRole('button',{name:next.title}));
  expect(document.querySelector('.scene-world')).not.toHaveClass('camera-moving');
  expect(Element.prototype.animate).not.toHaveBeenCalled();
  expect(document.querySelector('.scene-world').style.transform).toContain('scale(1.35)');
});

test('mobile selection opens an accessible sheet, traps focus and restores scrolling', () => {
  mobile=true; render(<App />);
  fireEvent.click(screen.getByRole('button',{name:'3D view'}));
  const select=screen.getByRole('button',{name:`Select ${publications[0].title}`});
  fireEvent.click(select);
  const sheet=screen.getByRole('dialog',{name:publications[0].title});
  expect(sheet).toHaveAttribute('aria-modal','true');
  expect(document.body.style.overflow).toBe('hidden');
  const close=screen.getByRole('button',{name:'Close selection'});
  expect(close).toHaveFocus();
  fireEvent.keyDown(close,{key:'Tab',shiftKey:true});
  expect(screen.getByRole('button',{name:'Back to all projects'})).toHaveFocus();
  fireEvent.keyDown(document,{key:'Escape'});
  expect(document.body.style.overflow).toBe(''); expect(select).toHaveFocus();
});

test('old local detail URLs no longer render project detail pages', () => {
  window.location.hash=`#/project/${examples[0].id}`;
  render(<App />);
  expect(screen.getByRole('heading',{name:'Publications'})).toBeInTheDocument();
  expect(screen.queryByRole('heading',{name:'Approach'})).not.toBeInTheDocument();
  expect(document.querySelector('a[href^="#/project/"]')).toBeNull();
});
