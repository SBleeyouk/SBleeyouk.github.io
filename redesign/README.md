# Portfolio redesign preview

The original website remains at the repository root. This separate React preview follows the six current Figma frames and does not publish anything.

## Open and run

From the repository root:

```sh
cd redesign
npm start
```

Open http://127.0.0.1:3001. The current setup reuses the dependencies already installed in the parent folder; no root package or source file was changed. Stop the preview with Control-C in its terminal.

Build and validate within `redesign/`:

```sh
npm run check
npm test
npm run build
```

The production output goes to `redesign/build/`, leaving the original `build/` untouched. There is no deploy command.

## Try the interactions

- Main preview: http://127.0.0.1:3001

Creative thumbnails open a new tab only when `externalDescriptionUrl` is provided. Cards without an external URL remain visible and retain their animation behavior, but do not link anywhere. Local project detail pages and the old interaction-demo route have been removed. The 3D details panel and in-panel related-work selection remain available.

Hover or keyboard-focus a Creative card: it lifts slightly and switches from its still image to `hoverGif`, if supplied. Leaving or blurring restores the still image. Reduced-motion users get the still image and no lift. Touch users can open the card directly without relying on hover.

The profile’s three underlined phrases filter Publications, Creative and Media. Click the same phrase or Home to clear the filter. The list/cube icons switch views. In 3D, drag to rotate, use the zoom buttons, or focus the scene and use the arrow keys, + / −, and Home. Control/Command + wheel also zooms. Selecting a project shows details and related works; on mobile this becomes a scrollable bottom sheet with Close/Escape and focus restoration. List remains available as the alternative.

The 3D axes are Science ↔ Creative horizontally (X), Interaction scale: Individual ↔ Collective vertically (Y; Collective at the top), and Digital ↔ Embodied in depth (Z; Digital farther away, Embodied nearer). The default view is slightly tilted to reveal the depth axis. Their lines rotate with the space. Project positions are now calculated from explicit axis scores in `src/data/spatial.json`; they are editorial assessments, not embeddings.

Typography uses rem throughout, without fixing the root font size: bio and publication titles are 1.125rem, authors/venues/media are 0.875rem, and section headings remain 1.5rem. Browser font preferences are respected. On shorter desktop windows, the persistent profile can scroll so its full bio and links remain reachable.

## Enter your project data

Edit **`src/data/portfolio.json`**. It contains `publications`, `creative`, and `media` arrays, with optional `sceneExtra`. The preview reloads when you save. Keep each `id` stable because it identifies the project in 3D and related-work data.

Put new images in **`public/media/`**. A file named `public/media/my-project.jpg` is referenced as `/media/my-project.jpg`; do not include `public` in the URL.

To populate one Creative slot, replace its fields using this example:

```json
{
  "id": "creative-1",
  "title": "Your project title",
  "format": "Art Installation",
  "year": "2026",
  "image": "/media/my-project.jpg",
  "hoverGif": "/media/my-project.gif",
  "externalDescriptionUrl": null,
  "legacyId": null,
  "description": "Your original introductory description.",
  "motivation": [
    { "label": "Your section heading", "description": "Your complete section text." }
  ],
  "approach": [
    { "label": "Your section heading", "description": "Your complete section text." }
  ],
  "motivationSrc": ["/media/my-project-detail.jpg"],
  "approachSrc": [],
  "roles": ["Your role"],
  "credits": ["Collaborator name"],
  "tags": ["art"],
  "position": [-20, -14, 0],
  "related": ["cry-for-ai"]
}
```

Replace example text with your wording. `\n` in a description creates a line break. `description` can supply a summary in the 3D panel. Legacy `motivation`, `approach`, media, roles and credits remain preserved as source data; local pages no longer render them.

| Field | What it does |
| --- | --- |
| `image` | Default thumbnail. A PNG/JPG/still WebP stays still; an animated WebP or GIF loops without hover. For default animation, also supply `reducedMotionImage` as a still PNG/JPG/WebP. `null` retains the Figma placeholder. |
| `reducedMotionImage` | Still image shown instead of default animation when the visitor has reduced motion enabled. |
| `hoverGif` | Optional GIF loaded on hover or keyboard focus. `null` means only the card movement occurs. |
| `externalDescriptionUrl` | Your external project description URL, including `https://`. Clicking opens it in a new tab. |
| `externalDescriptionUrl: null` | The card has no outbound link. No local detail page is generated. |
| `legacyId` | Reuse a preserved old project’s original descriptions, media, roles and credits. See the ID table below. Explicit fields in this record override old data. |
| `tags` | Internal filter membership. Use `ethics`, `systems`, or `art`; tags do not appear on visitor-facing cards. |
| `position` | Fallback `[horizontal, vertical, depth]` for new records without an entry in `spatial.json`. Existing projects use the axis scores in that file instead. |
| `related` | The 3D view calculates the three nearest projects from the axis scores. The field is retained in source data for reference. |

Every titled current Publication or Creative project is available in 3D, including Portable Somatic Wearable. Shared IDs identify one project across sections: Cry for AI appears once in 3D, with its publication citation and Creative imagery. Lists retain their separate entries. Optional `sceneExtra` entries are supported but are not required.

### Reuse an existing project

To try an existing project in the first slot without copying its text:

```json
{
  "id": "creative-1",
  "title": null,
  "format": "Art Installation",
  "image": null,
  "hoverGif": null,
  "externalDescriptionUrl": null,
  "legacyId": 4,
  "description": null,
  "tags": ["art", "ethics"],
  "position": [-20, -14, 0],
  "related": ["deepfake-real-harm"]
}
```

This loads Testimony Continues, with a still thumbnail at rest and its original GIF on hover. Keep `externalDescriptionUrl` null for an unlinked card, or supply your external project-description URL to enable a new-tab link.

| `legacyId` | Project |
| --- | --- |
| 1 | Mujigae (Rainbow) |
| 2 | Franklin |
| 3 | Fake the Deepfake |
| 4 | Testimony Continues |
| 6 | Guardian of Makers |
| 8 | Video Digest: Personalizing Instructional Video Viewing |
| 9 | Nth Room and National Assembly |
| 10 | Barrier Free Music Composing App |
| 7 | the dOXr |
| 5 | Find Me |

The original snapshot is `legacy-projects.json`. Runtime copies are in `src/data/legacy.json`, with local asset paths rebased into this preview. The original root project records and images are unchanged. The GIF stills are first-frame derivatives stored alongside copied media. All legacy GIF references now use optimized animated WebP files, with still-image posters. Originals remain in the old site or the ignored source-media directory.

## Publication and media edits

### Author portfolio links

Edit **`src/data/authors.json`** to manage coauthor links in one place. Each coauthor already has an entry with `url: null`. Replace `null` with their actual portfolio URL, for example:

```json
{
  "name": "Karrie Karahalios",
  "aliases": [],
  "url": "https://example.com/portfolio"
}
```

The example URL is illustrative; enter the author's real website. A configured name is a clickable link, opens in a new tab, and becomes underlined on hover or keyboard focus. Hovering alone does not navigate. Without a URL, the name remains plain text.

`name` or one of its `aliases` must match the author text in `portfolio.json` exactly. For example, if a citation uses `Seering, J.`, keep that as the name or add it to aliases when you supply a full name. Citation wording, author order, punctuation and equal-contribution markers remain unchanged. Saetbyeol's entry uses `isSelf: true` and the alias `LeeYouk, S.` to bold both forms automatically, including in the 3D details panel. No author websites have been guessed.

All publication thumbnails have a uniform 4:3 width-to-height ratio, independent of citation length. Desktop thumbnails use a 10rem-wide column; mobile thumbnails below 40rem use a 6.5rem-wide column. Thumbnails align with the top of the citation and use cover cropping. The full citation wraps independently without truncation.

Publication records use `title`, `authors`, `venue`, `year`, `url`, `image`, `hoverGif`, and internal `tags`. Full title/author/venue strings wrap without truncation. Their list links open the CV-supplied publication URL; Creative cards use the description routing above. Unspectacular Feed uses the confirmed two authors and the CV’s review-status text pending your wording review.

Media records use `title`, `outlet`, `date`, `url`, and `tags`. `url: null` displays the complete citation without an invented link.

## Review limits

The profile uses the user’s updated bio verbatim, without bold text. Its three underlined phrases remain filter controls. The three bio icons use `public/assets/filter_icon_01.png` (privacy), `filter_icon_02.png` (interactive systems), and `filter_icon_03.png` (art & design), following the supplied numbered order. Other author names retain CV abbreviations. Missing imagery stays as gray placeholders. Filter assignments remain editable. 3D placement is based on explicit editorial axis scores and has no generated embeddings; low-confidence scores are marked in the spatial data.

Fonts, portrait and UI icons are stored locally. Newsreader handles editorial text; Inter handles metadata and controls. The profile photo uses the same 0.5rem corner radius as the desktop thumbnails. The live clock uses `America/New_York` and shows EST/EDT as appropriate for Cambridge, MA.

Automated interaction tests and the production build are available. Browser automation was unavailable in this session, so actual rendered desktop/mobile geometry, clipping and pointer gestures still need visual review. Nothing has been published.


## Ocean of Dreams animation

The Creative card plays `/media/optimized/ocean-of-dreams.webp` automatically, without hover. This animated WebP is 640 × 360, 150 frames at 12.5 fps, and loops the complete 12-second sequence. It is approximately 4.8 MB instead of the original 1.47 GB. `hoverGif` stays null. `reducedMotionImage` points to the still PNG for visitors who prefer reduced motion.

The untouched 3840 × 2160 original is preserved at `source-media/creative-ofd-thumbnail.gif`, outside the public directory and ignored by Git. The card loads the optimized animated WebP; redundant generated GIF copies have been removed. Keep large originals out of `public/` so builds do not copy them into the website output.


## Testimony Continues animation

Use `/media/optimized/testimony-continues.webp` for the optimized animation (640 × 360, approximately 12.5 fps, complete original sequence). The legacy record uses it on hover with its existing still image at rest. Assign it to `image` instead if you want default playback, and set `reducedMotionImage` to `/media/legacy/thumbnail-03-still.png`. The untouched original is preserved at `source-media/thumbnail-03.gif`. The runtime data now points to the animated WebP; use that optimized URL for new entries.


## Regenerate all legacy animations

Run `python3 scripts/optimize-gifs.py` from `redesign/`. This uses the existing `ffmpeg`, `gif2webp`, and `webpmux` tools and preserves original GIFs. It outputs animations and stills under `public/media/optimized/`; exact sizes and source information are recorded in `media-optimization.json`. Animation timing is resampled to 12.5 fps while retaining the full sequence. Small sources are not upscaled, and Machine’s Gaze retains its 960 × 720 dimensions.


## Recalculated 3D placement

Edit `src/data/spatial.json` to adjust a project's three axis scores. Each runs from −1 to +1:

| Score | −1 | +1 |
| --- | --- | --- |
| `scienceCreative` | Science | Creative |
| `individualCollective` | Individual | Collective |
| `digitalEmbodied` | Digital | Embodied |

The preview recalculates position and the three nearest related works when this file changes. Positive Collective moves upward; positive Embodied moves toward the viewer. Coordinates use X ±34% of scene width, Y ±34% of scene height, and Z ±9rem. Related-work distance weights X and Y at 0.35 each and Z at 0.30. These scores describe approach, interaction scale and medium; relatedness here does not measure topic similarity.

The current map contains ten distinct projects. Scientific digital work sits primarily toward Science/Digital; wearables sit toward Individual/Embodied; the public installations sit toward Creative/Collective. Cry for AI bridges Science and Creative. Each entry includes a rationale and confidence level. Rock Talk and Affective City have low-confidence placements because detailed descriptions are not yet available. These are reviewable editorial placements, not empirical measurements or model-generated embeddings. Descriptions, titles, authors, publication links and existing filters are unchanged.

The initial camera tilt was selected to reduce projected overlap while showing depth. Thumbnails are smaller in the 3D scene to accommodate all ten projects; rotation can still cause occlusion. Browser visual verification remains pending.


## Related-work camera focus

Selecting a thumbnail directly or selecting related work in the 3D panel updates that panel and gently centers the new thumbnail, with a minimum zoom of 1.35 over 1.1 seconds, using an explicit browser camera animation. It preserves the current viewing angle. Reset view restores the overall map; closing the selection returns to the overview. Dragging disables the camera transition for immediate control. Reduced-motion users get the same focused position without animated movement.
