"""Create lightweight looping thumbnails while preserving source GIFs."""
import json
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parent
OUTPUT = ROOT / 'public/media/optimized'
OUTPUT.mkdir(parents=True, exist_ok=True)
SOURCES = [
    ('thumbnail-01.gif', REPO / 'public/src/thumbnail-01.gif', 'mujigae', 640),
    ('thumbnail-05.gif', REPO / 'public/src/thumbnail-05.gif', 'guardian-of-makers', 640),
    ('thumbnail-10.gif', REPO / 'public/src/thumbnail-10.gif', 'barrier-free-music', 640),
    ('thumbnail-07.gif', REPO / 'public/src/thumbnail-07.gif', 'the-doxr', 640),
    ('thumbnail-03.gif', ROOT / 'source-media/thumbnail-03.gif', 'testimony-continues', 640),
    ('creative-ofd-thumbnail.gif', ROOT / 'source-media/creative-ofd-thumbnail.gif', 'ocean-of-dreams', 640),
    ('creative-machinegaze-thumbnail.gif', ROOT / 'public/media/legacy/creative-machinegaze-thumbnail.gif', 'machine-gaze', 960),
]

def run(args):
    subprocess.run([str(x) for x in args], check=True)

results = []
with tempfile.TemporaryDirectory(prefix='portfolio-gif-') as temporary:
    for old_name, original, slug, max_width in SOURCES:
        archive = ROOT / 'source-media' / old_name
        if not original.exists() and archive.exists():
            original = archive
        if not original.exists():
            raise FileNotFoundError(original)
        probe = json.loads(subprocess.check_output([
            'ffprobe', '-v', 'error', '-select_streams', 'v:0',
            '-show_entries', 'stream=width,height,duration,nb_frames', '-of', 'json', str(original)
        ]))['streams'][0]
        width = min(max_width, probe['width'])
        resized = Path(temporary) / f'{slug}.gif'
        webp = OUTPUT / f'{slug}.webp'
        poster = OUTPUT / f'{slug}-still.png'
        print(f'Optimizing {old_name}...', flush=True)
        filters = f'[0:v]fps=12.5,scale={width}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3'
        run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', original,
             '-filter_complex', filters, '-loop', '0', resized])
        run(['gif2webp', '-lossy', '-q', '70', '-m', '2', '-mt', '-quiet', resized, '-o', webp])
        run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', original,
             '-vf', f'scale={width}:-1:flags=lanczos', '-frames:v', '1', poster])
        info = subprocess.check_output(['webpmux', '-info', str(webp)], text=True)
        if 'Loop Count : 0' not in info:
            raise RuntimeError(f'{slug}: missing infinite loop')
        results.append({'originalName': old_name, 'animation': f'/media/optimized/{slug}.webp',
                        'poster': f'/media/optimized/{slug}-still.png',
                        'originalBytes': original.stat().st_size, 'optimizedBytes': webp.stat().st_size,
                        'sourceDimensions': [probe['width'], probe['height']], 'outputWidth': width,
                        'sourceDuration': probe.get('duration'), 'fps': 12.5})
        print(f'{old_name}: {original.stat().st_size:,} -> {webp.stat().st_size:,} bytes', flush=True)
(ROOT / 'media-optimization.json').write_text(json.dumps(results, indent=2) + '\n')
