"""Real idle / wake / audio-time choreography tests via Edge CDP."""
import argparse, json, os, subprocess, time, shutil, tempfile
from pathlib import Path
import verify_play_edition as v
from browser_test_support import render_scale_preload

CONTROLS_IDLE_MS = 10000
BACKDROP_IDLE_MS = 15000

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--site-dir', default=v.REPO_ROOT)
    p.add_argument('--out-dir', default=str(Path(v.REPO_ROOT) / 'artifacts/screensaver'))
    p.add_argument('--iris-only', action='store_true', help='Run the track 02 mobile backdrop checks')
    p.add_argument('--more-only', action='store_true', help='Run the track 01 backdrop checks on desktop and mobile')
    p.add_argument('--majesty-only', action='store_true', help='Run the track 03 desktop and mobile backdrop checks')
    p.add_argument('--crown-flight-only', action='store_true', help='Check camera-side crown close-ups and halo alignment')
    p.add_argument('--prism-framing-only', action='store_true', help='Check all manual backdrop viewports')
    p.add_argument('--seek-bar-only', action='store_true', help='Check pointer and keyboard seeking in the three player views')
    p.add_argument('--prism-interaction-only', action='store_true', help='Check backdrop persistence and Escape dismissal')
    p.add_argument('--playdead-audio-only', action='store_true', help='Check track 08 real audio, mute and silence')
    args = p.parse_args()
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    server, thread, port, stats, lock = v.start_local_http_server(args.site_dir)
    cp = v.find_free_port()
    profile = tempfile.mkdtemp(prefix='hue-saver-')
    c = None
    results = []
    proc = subprocess.Popen([v.find_browser_binary(), f'--remote-debugging-port={cp}', '--remote-allow-origins=*', f'--user-data-dir={profile}', '--headless=new', '--guest', '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    def state():
        return c.eval_js('window.__hueScreensaver.getState()')

    def wait_idle(label):
        c.eval_js('window.__hueScreensaver.activity()')
        time.sleep(CONTROLS_IDLE_MS / 1000 - 1)
        early = state()
        assert not early['controlsHidden'] or early['idleFor'] >= CONTROLS_IDLE_MS, (label, 'controls hid early', early)
        deadline = time.monotonic() + 6
        while not state()['controlsHidden']:
            assert time.monotonic() < deadline, (label, 'idle timeout', state())
            time.sleep(0.2)
        assert CONTROLS_IDLE_MS <= state()['idleFor'] < CONTROLS_IDLE_MS + 3000, (label, 'late or premature idle state', state())
        time.sleep(0.9)

    def click_play(mobile):
        xy = c.eval_js("(() => {const r=document.getElementById('btnPlayerPlayPause').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()")
        if mobile:
            c.call('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'id': 1, **xy}]})
            c.call('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        else:
            c.call('Input.dispatchMouseEvent', {'type': 'mousePressed', 'button': 'left', 'clickCount': 1, **xy})
            c.call('Input.dispatchMouseEvent', {'type': 'mouseReleased', 'button': 'left', 'clickCount': 1, **xy})
        time.sleep(0.4)

    def escape_prism():
        for action in ('keyDown', 'keyUp'):
            c.call('Input.dispatchKeyEvent', {'type':action, 'key':'Escape', 'code':'Escape',
                   'windowsVirtualKeyCode':27, 'nativeVirtualKeyCode':27})
        assert not state()['prismActive'] and not state()['controlsHidden'], state()
        assert c.eval_js("document.body.classList.contains('hue-prism-layer')")

    def wait_prism_track(track):
        deadline = time.monotonic() + 8
        while state()['prismTrack'] != track:
            assert time.monotonic() < deadline and state()['prismActive'], (track, state())
            time.sleep(.1)
        assert state()['prismActive'], state()

    def verify_prism(label, track='01'):
        while state()['idleFor'] < BACKDROP_IDLE_MS - 1000:
            time.sleep(0.25)
        early = state()
        assert early['controlsHidden'], early
        assert not early['prismActive'] or early['idleFor'] >= BACKDROP_IDLE_MS, early
        deadline = time.monotonic() + 8
        while not state()['prismActive']:
            assert time.monotonic() < deadline, state()
            time.sleep(0.1)
        assert BACKDROP_IDLE_MS <= state()['idleFor'] < BACKDROP_IDLE_MS + 4000 and state()['prismTrack'] == track, state()
        idle_before_move = state()['idleFor']
        for x, y in ((31, 195), (114, 270), (212, 318)):
            c.call('Input.dispatchMouseEvent', {'type': 'mouseMoved', 'x': x, 'y': y})
        time.sleep(.2)
        after_move = state()
        assert after_move['prismActive'] and after_move['controlsHidden'] and after_move['idleFor'] > idle_before_move, after_move
        layer = c.eval_js("""(() => {
            const backdrop = document.getElementById('huePrismVisual');
            const front = hueViewer.renderer.domElement;
            return { sameParent: backdrop.parentNode === front.parentNode,
                backdropZ: Number(getComputedStyle(backdrop).zIndex),
                frontZ: Number(getComputedStyle(front).zIndex),
                alpha: hueViewer.renderer.getContext().getContextAttributes().alpha,
                size: Math.max(backdrop.width, backdrop.height),
                fade: parseFloat(getComputedStyle(backdrop).transitionDuration) };
        })()""")
        assert layer['sameParent'] and layer['frontZ'] > layer['backdropZ'] and layer['alpha'], layer
        assert layer['size'] <= (960 if label.startswith('desktop') else 480) and layer['fade'] >= 5, layer
        audio_time = c.eval_js('audioPlayer.currentTime')
        frame_probe = ("hueViewer.scene.getObjectByName('hue-gem-caustics')?.material.map.version"
                       if track == '03' else 'huePrismVisual.toDataURL()')
        first_frame = c.eval_js(frame_probe)
        pose = '({spin:hueViewer.getCDSpinAngle(), radius:hueViewer.camSpherical.radius, theta:hueViewer.camSpherical.theta})'
        before = c.eval_js(pose)
        time.sleep(1.2)
        after = c.eval_js(pose)
        exceptions = [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown']
        assert not exceptions, exceptions
        assert abs(after['spin'] - before['spin']) > 0.02, (before, after)
        if label in ('desktop_more', 'mobile_lyrics', 'mobile_iris', 'desktop_majesty', 'mobile_majesty'):
            assert abs(after['radius'] - before['radius']) > 0.01 or abs(after['theta'] - before['theta']) > 0.001, (before, after)
        assert c.eval_js('audioPlayer.currentTime') > audio_time + 0.4
        assert first_frame != c.eval_js(frame_probe), 'Backdrop is stationary'
        floor_pixels = c.eval_js("""(() => {
            const canvas = document.getElementById('huePrismVisual');
            const ctx = canvas.getContext('2d');
            return [.12, .5, .88].map(x => [...ctx.getImageData(
                Math.floor(canvas.width * x), Math.floor(canvas.height * .92), 1, 1
            ).data]);
        })()""")
        assert all(pixel == [255, 255, 255, 255] for pixel in floor_pixels), floor_pixels
        deadline = time.monotonic() + 8
        while float(c.eval_js('getComputedStyle(huePrismVisual).opacity')) < .99:
            assert time.monotonic() < deadline
            time.sleep(.1)
        v.save_shot(c, str(out), label + f'_{track}_prism.png')
        if label in ('desktop_more', 'mobile_lyrics'):
            for position, cue in ((23, 'mist'), (44.8, 'light'), (54, 'wake'), (77, 'reach'), (111, 'void'),
                                  (121, 'ember'), (138, 'return'), (206, 'embrace'), (217, 'afterglow')):
                c.eval_js(f'window.__huePlayControls.seekToTime({position})')
                deadline = time.monotonic() + 8
                while state()['prismCue'] != cue or abs(c.eval_js('audioPlayer.currentTime') - position) > 2:
                    assert time.monotonic() < deadline, (cue, state())
                    time.sleep(.1)
                if cue in ('mist', 'wake', 'reach', 'ember', 'return'):
                    v.save_shot(c, str(out), label + '_' + cue + '.png')
            response = c.eval_js("""(() => {
                const canvas = document.createElement('canvas');
                canvas.width = 224; canvas.height = 380;
                const ctx = canvas.getContext('2d');
                const event = HUE_MORE_BASS_EVENTS.find(([at, strength]) => at > 7600 && at < 8000 && strength >= 80);
                if (!event) return [];
                const time = event[0] / 100 + .22;
                const drawImage = ctx.drawImage;
                let rays, glints, beatRays, cloudRays, angles;
                ctx.drawImage = function(img, x, y, width, height) {
                    if ([144, 160, 192, 256].includes(img.width)) {
                        const transform = this.getTransform();
                        angles.push(-transform.b / transform.a);
                    }
                    if (img.width === 256 && img.height === 96) {
                        const transform = this.getTransform();
                        rays.push({width: height, reach: width, alpha: this.globalAlpha, x: transform.e, y: transform.f,
                            dx: transform.a, dy: transform.b, viewport: canvas.width});
                    }
                    if (img.width === 160 && img.height === 64) beatRays.push(this.globalAlpha);
                    if (img.width === 144 && img.height === 56) {
                        const transform = this.getTransform();
                        cloudRays.push({x: (transform.e + transform.a * width * .35) / canvas.width,
                            opacity: this.globalAlpha});
                    }
                    if (img.width === 96 && img.height === 96 && width > 0 && this.globalAlpha > .12) {
                        const transform = this.getTransform();
                        glints.push(transform.e + transform.a * (x + width / 2));
                    }
                    return drawImage.call(this, img, x, y, width, height);
                };
                const draw = (at, reduced) => {
                    rays = [];
                    glints = [];
                    beatRays = [];
                    cloudRays = [];
                    angles = [];
                    __drawHueCaustic(ctx, canvas.width, canvas.height, at, 0, reduced);
                    return rays;
                };
                const middleLightCoverage = () => {
                    let mostLit = 0;
                    for (const sample of [21, 24, 27, 31, 34, 39, 55, 77, 139]) {
                        draw(sample, false);
                        const strip = ctx.getImageData(0, Math.floor(canvas.height * .45), canvas.width,
                            Math.max(1, Math.floor(canvas.height * .05))).data;
                        let lit = 0;
                        for (let i = 0; i < strip.length; i += 4) {
                            if (strip[i] >= 214 && strip[i] - strip[i + 2] >= 7) lit++;
                        }
                        mostLit = Math.max(mostLit, lit * 4 / strip.length);
                    }
                    return mostLit;
                };
                const portraitCoverage = middleLightCoverage();
                const normal = draw(time, false);
                const sampledSlopes = [...angles];
                const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
                let maxChroma = 0, darkest = 255;
                for (let i = 0; i < pixels.length; i += 4) {
                    maxChroma = Math.max(maxChroma,
                        Math.max(pixels[i], pixels[i+1], pixels[i+2]) - Math.min(pixels[i], pixels[i+1], pixels[i+2]));
                    darkest = Math.min(darkest, pixels[i]);
                }
                const reduced = draw(time, true);
                const intro = draw(0, false);
                const ember = draw(122, false);
                canvas.width = 480; canvas.height = 270;
                const desktop = draw(time, false);
                sampledSlopes.push(...angles);
                const landscapeCoverage = middleLightCoverage();
                canvas.width = 224; canvas.height = 380;
                const saved = HUE_MORE_BASS_EVENTS.splice(0);
                try {
                    const baseline = draw(time, false);
                    const reducedBaseline = draw(time, true);
                    // Isolate the continuous waveform in the intro by removing all bass events.
                    const introLevels = [], introGlints = [], introBeatRays = [], introCloudRays = [];
                    for (let centisecond = 2000; centisecond < 4000; centisecond += 25) {
                        introLevels.push(draw(centisecond / 100, false)[0]);
                        introGlints.push(...glints);
                        introBeatRays.push(Math.max(0, ...beatRays));
                        introCloudRays.push(...cloudRays);
                        sampledSlopes.push(...angles);
                    }
                    const entries = introLevels.map(ray => ray.x / canvas.width);
                    const clearRays = introLevels.filter(ray => ray.alpha > .35).length;
                    const coveredRays = introLevels.filter(ray => ray.alpha < .14).length;
                    const cloudRayXs = introCloudRays.filter(ray => ray.opacity >= .20).map(ray => ray.x);
                    const quietEntries = [];
                    for (let time = 218; time <= 221; time += .125)
                        quietEntries.push(draw(time, false)[0].x / canvas.width);
                    const accentsVisible = introBeatRays.filter(opacity => opacity > .35).length;
                    const accentsHidden = introBeatRays.filter(opacity => opacity === 0).length;
                    introLevels.sort((a, b) => a.width - b.width);
                    return [normal, reduced, baseline, reducedBaseline, intro, ember, desktop,
                        introLevels[0], introLevels.at(-1), {
                            frames: introGlints.length, left: Math.min(...introGlints) / canvas.width,
                            right: Math.max(...introGlints) / canvas.width, maxChroma, darkest,
                            entryTravel: Math.max(...entries) - Math.min(...entries),
                            quietTravel: Math.max(...quietEntries) - Math.min(...quietEntries), accentsVisible, accentsHidden,
                            coveredRays, clearRays, cloudBreaks: cloudRayXs.length,
                            cloudBreakTravel: Math.max(...cloudRayXs) - Math.min(...cloudRayXs),
                            slopes: [Math.min(...sampledSlopes), Math.max(...sampledSlopes)], portraitCoverage, landscapeCoverage
                        }];
                } finally {
                    HUE_MORE_BASS_EVENTS.push(...saved);
                }
            })()""")
            normal, reduced, baseline, reduced_baseline, intro, ember, desktop, quiet, loud, glints = response
            assert len(intro) == len(normal) == 3 and len(desktop) == 5 and len(ember) == 1, response
            for ray in intro + normal + desktop + ember:
                assert ray['y'] < 0 or ray['x'] > ray['viewport'], ray
                assert ray['dx'] < 0 and ray['dy'] > 0, ray
            for dimension in ('width', 'reach'):
                assert reduced[0][dimension] > reduced_baseline[0][dimension], response
                assert normal[0][dimension] - baseline[0][dimension] > reduced[0][dimension] - reduced_baseline[0][dimension], response
            assert normal[0]['width'] > baseline[0]['width'] * 1.27, response
            assert loud['width'] > quiet['width'] * 1.80 and loud['reach'] > quiet['reach'] * 1.35, (quiet, loud)
            assert normal[0]['alpha'] > baseline[0]['alpha'], response
            assert glints['coveredRays'] >= 5 and glints['clearRays'] >= 5, glints
            assert glints['cloudBreaks'] >= 5 and glints['cloudBreakTravel'] > .16, glints
            assert glints['frames'] >= 10 and .10 < glints['left'] < glints['right'] < .94, glints
            assert glints['right'] - glints['left'] >= .22, glints
            # Check visible separation between the subtle warm/cool rays and occasional atmospheric prism halo.
            assert 16 <= glints['maxChroma'] <= 125 and 190 <= glints['darkest'] < 230, glints
            assert glints['slopes'] and all(.12 < slope < .41 for slope in glints['slopes']), glints
            assert glints['portraitCoverage'] >= .06 and glints['landscapeCoverage'] >= .06, glints
            assert glints['entryTravel'] >= .32 and glints['quietTravel'] >= .13, glints
            assert glints['accentsVisible'] >= 4 and glints['accentsHidden'] >= 4, glints
            print('[MORE_MEASURED_BASS_AND_WAVEFORM]', {'beat': normal[0], 'without_beat': baseline[0],
                  'soft_intro': quiet, 'loud_intro': loud, 'traveling_intro_light': glints}, flush=True)
        if label == 'mobile_iris':
            for position, cue in ((53, 'distance'), (90, 'field'), (172, 'thorn'), (212, 'absence'), (343, 'garden')):
                c.eval_js(f'window.__huePlayControls.seekToTime({position})')
                deadline = time.monotonic() + 8
                while state()['prismCue'] != cue or abs(c.eval_js('audioPlayer.currentTime') - position) > 2:
                    assert time.monotonic() < deadline, (cue, state())
                    time.sleep(.1)
                v.save_shot(c, str(out), label + '_' + cue + '.png')
            reaction = c.eval_js("""(() => {
                const canvas=document.createElement('canvas'); canvas.width=224; canvas.height=380;
                const context=canvas.getContext('2d');
                function compare(events, offset, reduced) {
                    const event=events.find(([at,strength])=>at>=10140 && at<11300 && strength>=70);
                    if(!event) return -1;
                    const time=event[0]/100+offset;
                    __drawHueIris(context,canvas.width,canvas.height,time,0,reduced);
                    const before=context.getImageData(0,0,canvas.width,canvas.height).data;
                    const saved=events.splice(0);
                    try {
                        __drawHueIris(context,canvas.width,canvas.height,time,0,reduced);
                        const after=context.getImageData(0,0,canvas.width,canvas.height).data;
                        let maxDifference=0;
                        for(let i=0;i<before.length;i++) maxDifference=Math.max(maxDifference,Math.abs(before[i]-after[i]));
                        return maxDifference;
                    } finally { events.push(...saved); }
                }
                return [compare(HUE_IRIS_AUDIO_EVENTS.low,.33,false), compare(HUE_IRIS_AUDIO_EVENTS.high,.27,false),
                    compare(HUE_IRIS_AUDIO_EVENTS.low,.33,true), compare(HUE_IRIS_AUDIO_EVENTS.high,.55,true),
                    Math.min(HUE_IRIS_AUDIO_EVENTS.low.at(-1)[0],HUE_IRIS_AUDIO_EVENTS.high.at(-1)[0])];
            })()""")
            assert reaction[0] >= 10 and reaction[1] >= 10 and 3 <= reaction[2] < reaction[0] and reaction[3] >= 8 and reaction[4] > 35000, reaction
            print('[IRIS_REACTION_LUMINANCE_AND_GEOMETRY]', reaction, flush=True)
            if args.iris_only:
                for kind in ('mousePressed', 'mouseReleased'):
                    c.call('Input.dispatchMouseEvent', {'type': kind, 'button': 'left', 'clickCount': 1, 'x': 24, 'y': 320})
                assert state()['prismActive'] and not state()['controlsHidden'] and c.eval_js('!audioPlayer.paused')
                print('[IRIS_POINTER_WAKE_PASSED] canvas click wakes controls while keeping backdrop active', flush=True)
            else:
                c.eval_js('window.loadTrack(3,true)')
                wait_prism_track('04')
        if track == '03':
            for position, cue in ((31, 'longing'), (74, 'majesty'), (137, 'cloud'),
                                  (209, 'constraint'), (251, 'finale')):
                c.eval_js(f'window.__huePlayControls.seekToTime({position})')
                deadline = time.monotonic() + 8
                while state()['prismCue'] != cue or abs(c.eval_js('audioPlayer.currentTime') - position) > 2:
                    assert time.monotonic() < deadline, (cue, state())
                    time.sleep(.1)
                v.save_shot(c, str(out), label + '_' + cue + '.png')
            reaction = c.eval_js("""(() => {
                const ctx = huePrismVisual.getContext('2d');
                const {scene, camera} = hueViewer;
                const gem = scene.getObjectByName('hue-cut-gem');
                const receiver = scene.getObjectByName('hue-gem-caustics');
                if (!gem?.visible || !receiver?.visible) return [];
                const floor = receiver.position.y - 0.18;
                const peak = (source, minimum) => {
                    const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
                    for (let i = 70 * 8; i < 95 * 8; i++)
                        if (digits.indexOf(source[i]) >= minimum && digits.indexOf(source[i + 1]) > minimum * .62)
                            return i / 8 + .10;
                    return null;
                };
                const frame = (at, reduced) => {
                    __drawHueMajesty(ctx, huePrismVisual.width, huePrismVisual.height, at, 0, reduced);
                    __syncHueMajestyScene(THREE, scene, camera, floor, null, true, 1, innerWidth < 768);
                    return [receiver.material.opacity, gem.children[0].material.uniforms.glint.value];
                };
                const compare = (field, dimension, at, reduced) => {
                    if (at === null) return 0;
                    const before = frame(at, reduced)[dimension];
                    const saved = HUE_MAJESTY_AUDIO[field];
                    HUE_MAJESTY_AUDIO[field] = '0';
                    try {
                        const after = frame(at, reduced)[dimension];
                        return (before - after) / after;
                    } finally { HUE_MAJESTY_AUDIO[field] = saved; }
                };
                const low = peak(HUE_MAJESTY_AUDIO.low, 47);
                const high = peak(HUE_MAJESTY_AUDIO.glint, 49);
                try {
                    const foot = gem.position.clone().project(camera);
                    const tip = gem.position.clone().add(new THREE.Vector3(0, 1.32 * gem.scale.y, 0)).project(camera);
                    const rt = receiver.userData?.causticsRT;
                    let mapWidth = 0, brightCoverage = 0;
                    if (rt) {
                        mapWidth = rt.width;
                        const buf = new Uint8Array(rt.width * rt.height * 4);
                        hueViewer.renderer.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, buf);
                        for (let i = 3; i < buf.length; i += 4)
                            if (buf[i] > 55) brightCoverage++;
                        brightCoverage /= (rt.width * rt.height);
                    } else {
                        const canvas = receiver.material.map.image;
                        mapWidth = canvas.width;
                        const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
                        for (let i = 3; i < pixels.length; i += 4)
                            if (pixels[i] > 89) brightCoverage++;
                        brightCoverage /= (canvas.width * canvas.height);
                    }
                    const albumDepth = new THREE.Vector3(0, 0, 0).project(camera).z;
                    const aspectRatio = gem.scale.x / Math.max(1e-5, gem.scale.y);
                    return [compare('low', 0, low, false), compare('glint', 1, high, false),
                        compare('low', 0, low, true), compare('glint', 1, high, true),
                        receiver.position.y - floor, foot.x, (tip.y - foot.y) / 2, mapWidth,
                        brightCoverage, foot.z - albumDepth, aspectRatio];
                } finally { frame(audioPlayer.currentTime, false); }
            })()""")
            assert reaction[0] >= .40 and reaction[1] >= 1, reaction
            assert 0 < reaction[2] < reaction[0] and 0 < reaction[3] < reaction[1], reaction
            assert 0 < reaction[4] < .5 and 0 < reaction[5] < .90 and .015 <= reaction[6] <= .75, reaction
            assert reaction[7] <= 512 and .002 < reaction[8] < .65 and reaction[9] > 0, reaction
            assert abs(reaction[10] - 1.0) < 0.02, ('gem scale distorted', reaction[10])
            print('[MAJESTY_AUDIO_RESPONSE]', reaction, flush=True)
        print('[PRISM_PROFILE_PASSED]', label, layer, flush=True)
    def verify_prism_framing():
        floor_pass = '''(() => {
            const {scene, renderer} = hueViewer;
            const list = renderer.renderLists.get(scene, 0);
            const entries = [...list.opaque, ...list.transparent];
            return {
                cd: entries.some(item => item.material.uniforms === window.__causticFloorUniforms),
                trackCaustics: entries.some(item => item.object.name === 'hue-gem-caustics')
            };
        })()'''
        tracks = [(1, None, 77), (2, None, 65), (3, 'hue-gem-scatter', 74),
                  (4, 'hue-fishtank-wall', 55), (5, 'hue-conquest-wall', 95),
                  (5, 'hue-conquest-wall', 246), (6, 'hue-weight-wall', 70),
                  (7, 'hue-hero-wall', 80), (8, 'hue-playdead-wall', 27),
                  (9, 'hue-devour-wall', 76)]
        for label, width, height, mobile in [('desktop', 1440, 900, False),
                                              ('compact', 768, 432, False),
                                              ('mobile', 390, 844, True),
                                              ('narrow', 320, 740, True)]:
            c.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height,
                   'deviceScaleFactor': 2 if mobile else 1, 'mobile': mobile})
            c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html'})
            v.wait_gate_interactive(c)
            v.wait_ready(c)
            v.type_gate_chars(c, 'RGB')
            v.wait_gate_hidden(c)
            c.eval_js("document.getElementById('btnEnterMusicPlayer').click();")
            for track, name, at in tracks:
                c.eval_js(f"setMobileMusicView('cd'); loadTrack({track - 1}, true);")
                deadline = time.monotonic() + 12
                while not c.eval_js(f"!audioPlayer.paused && audioPlayer.duration > {at} && audioPlayer.readyState >= 1"):
                    assert time.monotonic() < deadline, (label, track, 'audio not ready')
                    time.sleep(.1)
                c.eval_js(f"window.__huePlayControls.seekToTime({at}); setMobileMusicView('prism');")
                if not mobile:
                    c.call('Input.dispatchMouseEvent', {'type': 'mouseMoved', 'x': 1, 'y': 1})
                probe = """(() => {
                    const { scene, camera } = hueViewer;
                    if (window.__hueScreensaver.prismOpacity() < .98) return null;
                    if (document.body.style.getPropertyValue('--hue-prism-foreground').trim() !== '0') return null;
                    const name = WALL_NAME;
                    if (!name) {
                        const rect = huePrismVisual.getBoundingClientRect();
                        return {canvas: [rect.left, rect.top, innerWidth - rect.right, innerHeight - rect.bottom]};
                    }
                    const wall = scene.getObjectByName(name);
                    const offset = wall?.material?.uniforms?.uPrismOffsetY?.value;
                    if (!wall?.visible || (typeof offset === 'number' && !(offset > .15))) return null;
                    wall.updateMatrixWorld(true);
                    const ys = [-.5, .5].map(y => new THREE.Vector3(0, y, 0).applyMatrix4(wall.matrixWorld).project(camera).y);
                    const xs = [-.5, .5].map(x => new THREE.Vector3(x, 0, 0).applyMatrix4(wall.matrixWorld).project(camera).x);
                    if (name === 'hue-conquest-wall') {
                        const sparks = scene.getObjectByName('hue-conquest-sparks');
                        if (!sparks?.visible || offset < .176) return null;
                        sparks.updateMatrixWorld(true);
                        const {position, aVel, aSeed} = sparks.geometry.attributes;
                        let top = -Infinity;
                        for (let i = 0; i < position.count; i++) {
                            const velocity = Math.max(0, aVel.getY(i));
                            const maxRise = velocity * (aSeed.getY(i) < .5 ? 2.4 : 1.06);
                            top = Math.max(top, position.getY(i) + maxRise);
                        }
                        const sparkTop = new THREE.Vector3(0, top, 0).applyMatrix4(sparks.matrixWorld).project(camera).y;
                        return {xs, ys, offset, sparkTop};
                    }
                    const crown = scene.getObjectByName('hue-cut-gem-body');
                    if (name !== 'hue-gem-scatter' || !crown) return {xs, ys, offset};
                    const body = crown.geometry.attributes.position;
                    let crownTop = -Infinity;
                    const vertex = new THREE.Vector3();
                    crown.updateWorldMatrix(true, false);
                    for (let i = 0; i < body.count; i++) {
                        vertex.fromBufferAttribute(body, i).applyMatrix4(crown.matrixWorld).project(camera);
                        crownTop = Math.max(crownTop, vertex.y);
                    }
                    crown.geometry.computeBoundingBox();
                    const bounds = crown.geometry.boundingBox;
                    const crownCenter = vertex.set(0, (bounds.min.y + bounds.max.y) / 2, 0)
                        .applyMatrix4(crown.matrixWorld).project(camera);
                    const uv = wall.material.uniforms.uGemUv.value;
                    const lightCenter = new THREE.Vector3(uv.x - .5, uv.y - .5 - offset, 0)
                        .applyMatrix4(wall.matrixWorld).project(camera);
                    const lightGap = Math.hypot((lightCenter.x - crownCenter.x) * innerWidth / 2,
                        (lightCenter.y - crownCenter.y) * innerHeight / 2);
                    return {xs, ys, offset, crownTop, lightGap};
                })()""".replace('WALL_NAME', json.dumps(name))
                deadline = time.monotonic() + 12
                result = c.eval_js(probe)
                while result is None or c.eval_js(floor_pass)['cd']:
                    assert time.monotonic() < deadline, (label, track, 'no visible centered wall', state())
                    time.sleep(.1)
                    result = c.eval_js(probe)
                if name is None:
                    assert all(edge <= .5 for edge in result['canvas']), (label, track, result)
                else:
                    assert result['ys'][0] < -1 and result['ys'][1] > 1, (label, track, result)
                    assert result['xs'][0] < -1 and result['xs'][1] > 1, (label, track, result)
                assert result.get('sparkTop', 0) < .985, (label, track, at, result)
                assert result.get('crownTop', 0) < .94, (label, track, result)
                assert c.eval_js("document.body.classList.contains('hue-prism-only') && !audioPlayer.paused")
                rendered_floor = c.eval_js(floor_pass)
                assert not rendered_floor['cd'], (label, track, rendered_floor)
                if track == 3:
                    assert rendered_floor['trackCaustics'], (label, track, rendered_floor)
                    assert result['lightGap'] < 2, (label, 'halo separated from crown', result)
                suffix = f'_{at}' if track == 5 else ''
                v.save_shot(c, str(out), f'{label}_{track:02d}{suffix}_prism.png')
                print('[PRISM_FRAMING]', label, track, at, result, rendered_floor, flush=True)
            c.eval_js("setMobileMusicView('cd')")
            deadline = time.monotonic() + 6
            while not c.eval_js(floor_pass)['cd']:
                assert time.monotonic() < deadline, (label, 'CD caustics did not return after leaving prism mode')
                time.sleep(.1)
            assert not [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown'], c.events
        print('[PRISM_FRAMING_ALL_PASSED]', flush=True)

    try:
        c = v.CDPClient(v.wait_for_cdp(cp))
        c.call('Page.enable')
        c.call('Runtime.enable')
        c.call('Page.addScriptToEvaluateOnNewDocument', {'source': render_scale_preload() + "\ntry{localStorage.removeItem('hue_play_unlocked_v1')}catch(e){}"})
        if args.crown_flight_only:
            sample_crown = """(() => {
                const { scene, camera } = hueViewer;
                const crown = scene.getObjectByName('hue-cut-gem-body');
                const halo = scene.getObjectByName('hue-gem-scatter');
                if (!crown?.parent?.visible || !halo?.visible) return null;
                const positions = crown.geometry.attributes.position;
                const point = new THREE.Vector3();
                const view = camera.matrixWorldInverse;
                let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, nearest = Infinity;
                for (let i = 0; i < positions.count; i++) {
                    point.fromBufferAttribute(positions, i).applyMatrix4(crown.matrixWorld);
                    nearest = Math.min(nearest, -point.clone().applyMatrix4(view).z);
                    point.project(camera);
                    minX = Math.min(minX, point.x); maxX = Math.max(maxX, point.x);
                    minY = Math.min(minY, point.y); maxY = Math.max(maxY, point.y);
                }
                crown.geometry.computeBoundingBox();
                const bound = crown.geometry.boundingBox;
                const crownCenter = point.set(0,(bound.min.y + bound.max.y) / 2,0).applyMatrix4(crown.matrixWorld).project(camera);
                const u = halo.material.uniforms;
                const light = new THREE.Vector3(u.uGemUv.value.x - .5, u.uGemUv.value.y - .5 - u.uPrismOffsetY.value, 0)
                    .applyMatrix4(halo.matrixWorld).project(camera);
                return { minX, maxX, minY, maxY, fraction: (maxX-minX) / 2, nearGap: nearest - camera.near,
                    gap: Math.hypot((light.x-crownCenter.x) * innerWidth / 2, (light.y-crownCenter.y) * innerHeight / 2),
                    approach: crown.parent.userData.closeUp, time: u.uTime.value };
            })()"""

            def seek_crown(at, in_flight):
                c.eval_js(f"__huePlayControls.seekToTime({at})")
                deadline = time.monotonic() + 8
                while True:
                    state_now = c.eval_js(sample_crown)
                    if state_now and abs(state_now['time'] - at) < .6 and (state_now['approach'] > .8 if in_flight else state_now['approach'] == 0):
                        return state_now
                    assert time.monotonic() < deadline, (at, state_now)
                    time.sleep(.075)

            for label, width, height, mobile, reduced in [
                ('desktop', 1440, 900, False, False), ('mobile', 390, 844, True, False),
                ('side_panel', 1063, 893, False, False), ('narrow', 320, 740, True, False),
                ('reduced', 390, 844, True, True),
            ]:
                c.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})
                c.call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce' if reduced else 'no-preference'}]})
                c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html'})
                c.call('Page.bringToFront')
                v.wait_gate_interactive(c)
                v.wait_ready(c)
                v.type_gate_chars(c, 'RGB')
                v.wait_gate_hidden(c)
                c.eval_js("document.getElementById('btnEnterMusicPlayer').click(); loadTrack(2,true); setMobileMusicView('prism');")
                deadline = time.monotonic() + 12
                while not c.eval_js("audioPlayer.currentSrc.includes('/03.mp3') && audioPlayer.readyState >= 2 && __hueScreensaver.prismOpacity() > .98"):
                    assert time.monotonic() < deadline, (label, 'track 03 not ready')
                    time.sleep(.1)
                distant = seek_crown(68, False)
                first = seek_crown(73.26, not reduced)
                v.save_shot(c, str(out), label + '_first.png')
                final = seek_crown(244.25, not reduced)
                v.save_shot(c, str(out), label + '_final.png')
                # Portrait lyrics sit below the crown; landscape lyrics sit to its left.
                min_y = -.18 if mobile else -.55
                assert distant['fraction'] < .15 and distant['gap'] < 2, (label, distant)
                if reduced:
                    assert final['fraction'] < distant['fraction'] * 1.25, (label, distant, final)
                else:
                    assert max(.145, distant['fraction'] * 2.4) < first['fraction'] < final['fraction'] <= .46, (label, distant, first, final)
                    assert seek_crown(245.6, True)['fraction'] > first['fraction'], label
                    for view in ('cd', 'pet'):
                        c.eval_js(f"setMobileMusicView('{view}')")
                        close = seek_crown(244.25, True)
                        assert close['gap'] < 2 and min_y < close['minY'] < close['maxY'] < .92, (label, view, close)
                for pose in (first, final):
                    assert -.94 < pose['minX'] < pose['maxX'] < .94 and min_y < pose['minY'] < pose['maxY'] < .94, (label, pose)
                    if not mobile:
                        assert pose['minX'] > 0, (label, 'crown entered the lyrics half', pose)
                    assert pose['nearGap'] > 0 and pose['gap'] < 2, (label, pose)
                assert seek_crown(70, False)['fraction'] < .16, label
                assert seek_crown(250, False)['fraction'] < .16, label
                assert not [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown'], label
                print('[CROWN_FLIGHT_PASSED]', label, first['fraction'], final['fraction'], flush=True)
            return
        if args.seek_bar_only:
            for mobile, width, height in [(False, 1440, 900), (True, 390, 844)]:
                c.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})
                c.call('Emulation.setTouchEmulationEnabled', {'enabled': mobile})
                c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html'})
                c.call('Page.bringToFront')
                v.wait_gate_interactive(c)
                v.wait_ready(c)
                v.type_gate_chars(c, 'RGB')
                v.wait_gate_hidden(c)
                c.eval_js("document.getElementById('btnEnterMusicPlayer').click(); loadTrack(4,true);")
                deadline = time.monotonic() + 12
                while not c.eval_js("audioPlayer.readyState >= 2 && audioPlayer.currentSrc.includes('/05.mp3')"):
                    assert time.monotonic() < deadline, 'track 05 not ready'
                    time.sleep(.1)
                for view, ratio, offset in [('cd', .68, 0), ('pet', .29, -7), ('prism', .336, 8)]:
                    c.eval_js(f"window.setMobileMusicView('{view}');")
                    point = c.eval_js("""(() => {
                        const r = document.getElementById('playerProgressSlider').parentElement.getBoundingClientRect();
                        const x = r.left + r.width * RATIO, y = r.top + r.height / 2 + OFFSET;
                        return {x, y, hit: document.elementFromPoint(x,y)?.id, duration: audioPlayer.duration};
                    })()""".replace('RATIO', str(ratio)).replace('OFFSET', str(offset)))
                    x, y = point['x'], point['y']
                    if mobile:
                        c.call('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
                        c.call('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
                    else:
                        for event in ('mousePressed', 'mouseReleased'):
                            c.call('Input.dispatchMouseEvent', {'type': event, 'button': 'left', 'x': x, 'y': y, 'clickCount': 1})
                    deadline = time.monotonic() + 4
                    while True:
                        when = c.eval_js('audioPlayer.currentTime')
                        if abs(when - ratio * point['duration']) <= 1.4:
                            break
                        assert time.monotonic() < deadline, (mobile, view, point, when)
                        time.sleep(.08)
                deadline = time.monotonic() + 8
                while not c.eval_js("__hueScreensaver.prismOpacity() > .98 && hueViewer.scene.getObjectByName('hue-conquest-wall')?.visible"):
                    assert time.monotonic() < deadline, (mobile, 'track 05 backdrop did not appear')
                    time.sleep(.1)
                c.eval_js("window.__testedConquestWall = hueViewer.scene.getObjectByName('hue-conquest-wall'); true")
                for view in ('prism', 'cd', 'pet'):
                    c.eval_js(f"setMobileMusicView('{view}')")
                    time.sleep(.25)
                    assert c.eval_js("""__hueScreensaver.getState().prismTrack === '05' &&
                        __testedConquestWall === hueViewer.scene.getObjectByName('hue-conquest-wall') &&
                        __testedConquestWall.visible &&
                        getComputedStyle(document.getElementById('playerLyricsScroll')).visibility === 'visible' &&
                        !document.getElementById('hueConquestCaption')"""), (mobile, view)
                    v.save_shot(c, str(out), ('mobile' if mobile else 'desktop') + f'_restored_{view}.png')
                c.eval_js("setMobileMusicView('cd'); __huePlayControls.setPlayingState(false); __hueScreensaver.activity();")
                rail = c.eval_js("""(() => {
                    const r = document.getElementById('playerProgressSlider').parentElement.getBoundingClientRect();
                    return {left:r.left, width:r.width, y:r.top + r.height / 2, duration:audioPlayer.duration};
                })()""")
                left, width_css, y = rail['left'], rail['width'], rail['y']
                if mobile:
                    for event, points in [
                        ('touchStart', [{'x': left + width_css * .46, 'y': y, 'id': 1}]),
                        ('touchMove', [{'x': left + width_css * .77, 'y': y - 23, 'id': 1}]),
                        ('touchEnd', []),
                    ]:
                        c.call('Input.dispatchTouchEvent', {'type': event, 'touchPoints': points})
                else:
                    for event, ratio, dy, buttons in [
                        ('mousePressed', .46, 0, 1), ('mouseMoved', .77, -23, 1), ('mouseReleased', .77, -23, 0),
                    ]:
                        c.call('Input.dispatchMouseEvent', {'type': event, 'button': 'left', 'buttons': buttons,
                               'clickCount': 1, 'x': left + width_css * ratio, 'y': y + dy})
                assert c.eval_js('audioPlayer.paused && Math.abs(audioPlayer.currentTime - audioPlayer.duration * .77) < 1.4')
                c.eval_js("document.getElementById('playerProgressSlider').focus()")
                for kind in ('keyDown', 'keyUp'):
                    c.call('Input.dispatchKeyEvent', {'type': kind, 'key': 'Home', 'code': 'Home', 'windowsVirtualKeyCode': 36})
                assert c.eval_js('audioPlayer.paused && audioPlayer.currentTime < .5')
                assert not [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown']
                print('[SEEK_BAR_PASSED]', 'mobile' if mobile else 'desktop', flush=True)
            return
        if args.playdead_audio_only:
            trace = """(() => {
                const wall = hueViewer.scene.getObjectByName('hue-playdead-wall');
                if (!wall || !wall.visible) return null;
                const u = wall.material.uniforms;
                const data = u.uEcgTex.value.image.data;
                let deviation = 0;
                const wave = [];
                for (let i = 0; i < data.length; i += 4) {
                    deviation = Math.max(deviation, Math.abs(data[i] - 128), Math.abs(data[i + 1] - 128));
                    wave.push(data[i]);
                }
                return {deviation, flatline:u.uFlatline.value, revive:u.uRevive.value, wave};
            })()"""

            def wait_for_trace(predicate, reason):
                deadline = time.monotonic() + 12
                while True:
                    sample = c.eval_js(trace)
                    if sample and predicate(sample):
                        return sample
                    assert time.monotonic() < deadline, (reason, sample)
                    time.sleep(.08)

            def flat(sample):
                return sample['deviation'] == 0 and sample['flatline'] == 1 and sample['revive'] == 0

            def check_foreground_transition(view, expected):
                c.eval_js(f"window.__foregroundSamples.length = 0; setMobileMusicView('{view}')")
                deadline = time.monotonic() + 8
                while True:
                    opacity, lyrics, samples = c.eval_js('''[
                        Number(document.body.style.getPropertyValue('--hue-prism-foreground') || 1),
                        getComputedStyle(document.getElementById('playerLyricsScroll')).visibility,
                        window.__foregroundSamples.slice()
                    ]''')
                    assert lyrics == 'visible', (view, lyrics)
                    if opacity == expected:
                        assert any(.05 < sample < .95 for sample in samples), (view, samples)
                        assert samples.count(expected) == 0, (view, samples)
                        assert c.eval_js("getComputedStyle(document.getElementById('playerLyricsWatermark')).filter") == f'opacity({expected})'
                        break
                    assert time.monotonic() < deadline, (view, opacity, samples)
                    time.sleep(.07)

            for label, width, height, mobile in [('desktop', 1440, 900, False), ('mobile', 390, 844, True)]:
                c.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})
                c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html'})
                c.call('Page.bringToFront')
                v.wait_gate_interactive(c)
                v.wait_ready(c)
                v.type_gate_chars(c, 'RGB')
                v.wait_gate_hidden(c)
                c.eval_js("document.getElementById('btnEnterMusicPlayer').click(); loadTrack(7,true);")
                deadline = time.monotonic() + 12
                while not c.eval_js("!audioPlayer.paused && audioPlayer.currentSrc.includes('/08.mp3') && audioPlayer.readyState >= 2"):
                    assert time.monotonic() < deadline, (label, 'track 08 audio not ready')
                    time.sleep(.1)
                assert c.eval_js("getComputedStyle(document.getElementById('playerLyricsWatermark')).filter") == 'opacity(1)'
                c.eval_js('''(() => {
                    const sync = window.__syncHueBackdropScene;
                    window.__foregroundSamples = [];
                    window.__syncHueBackdropScene = function (...args) {
                        const [THREE, scene, , , , , , , renderer] = args;
                        if (renderer && !renderer.__foregroundProbe) {
                            renderer.__foregroundProbe = true;
                            const render = renderer.render;
                            renderer.render = function (currentScene, camera) {
                                const uniforms = currentScene.children[0] && currentScene.children[0].material
                                    && currentScene.children[0].material.uniforms;
                                if (currentScene !== scene && uniforms && uniforms.uAlbum && uniforms.uBackdrop) {
                                    if (renderer.getRenderTarget() !== null || uniforms.uAlbum.value.format !== THREE.RGBAFormat)
                                        throw new Error('invalid foreground composite');
                                    window.__foregroundSamples.push(uniforms.uOpacity.value);
                                }
                                return render.call(renderer, currentScene, camera);
                            };
                        }
                        return sync.apply(this, args);
                    };
                    __huePlayControls.seekToTime(27);
                })()''')
                check_foreground_transition('prism', 0)
                deadline = time.monotonic() + 8
                while c.eval_js('__hueScreensaver.prismOpacity()') < .98:
                    assert time.monotonic() < deadline, (label, 'backdrop fade did not finish')
                    time.sleep(.1)
                wave = wait_for_trace(lambda s: s['deviation'] >= 6 and not s['flatline'], 'real recording did not move the line')
                wait_for_trace(lambda s: s['deviation'] >= 6 and s['wave'] != wave['wave'], 'line froze during music')
                v.save_shot(c, str(out), label + '_playing.png')
                c.eval_js("window.__hueSetVolume(0)")
                wait_for_trace(flat, 'player gain mute')
                assert c.eval_js('!audioPlayer.paused && audioPlayer.volume > 0')
                v.save_shot(c, str(out), label + '_muted.png')
                c.eval_js("window.__hueSetVolume(.7)")
                wait_for_trace(lambda s: s['deviation'] >= 6, 'unmute did not restore motion')
                c.eval_js("window.__originalPlaydeadAnalyser = window.__hueAudioAnalyser; window.__hueAudioAnalyser = {fftSize:128,frequencyBinCount:64,getFloatTimeDomainData: a=>a.fill(0),getByteFrequencyData:a=>a.fill(210)};")
                wait_for_trace(flat, 'silent audio with nonzero stale spectrum')
                c.eval_js("window.__hueAudioAnalyser = window.__originalPlaydeadAnalyser; delete window.__originalPlaydeadAnalyser;")
                wait_for_trace(lambda s: s['deviation'] >= 6, 'real analyser did not restore motion')
                c.eval_js("audioPlayer.muted = true")
                wait_for_trace(flat, 'native audio mute')
                c.eval_js("audioPlayer.muted = false; __huePlayControls.setPlayingState(false)")
                deadline = time.monotonic() + 5
                while state()['prismActive']:
                    assert time.monotonic() < deadline, (label, 'pause should exit', state())
                    time.sleep(.08)
                c.eval_js("setMobileMusicView('prism')")
                wait_for_trace(flat, 'manual backdrop while already paused')
                assert c.eval_js("audioPlayer.paused")
                deadline = time.monotonic() + 8
                while c.eval_js("Number(document.body.style.getPropertyValue('--hue-prism-foreground') || 1)") != 0:
                    assert time.monotonic() < deadline, (label, 'manual backdrop foreground still visible')
                    time.sleep(.07)
                check_foreground_transition('pet', 1)
                assert state()['prismActive'], (label, 'pet')
                check_foreground_transition('prism', 0)
                check_foreground_transition('cd', 1)
                assert state()['prismActive'], (label, 'cd')
                assert not [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown']
                print('[PLAYDEAD_AUDIO_PASSED]', label, flush=True)
            return
        if args.prism_interaction_only:
            def tap_blank(mobile, x, y):
                if mobile:
                    c.call('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
                    c.call('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
                else:
                    c.call('Input.dispatchMouseEvent', {'type': 'mouseMoved', 'x': x, 'y': y})
                    assert state()['prismActive'], state()
                    for event in ('mousePressed', 'mouseReleased'):
                        c.call('Input.dispatchMouseEvent', {'type': event, 'button': 'left', 'x': x, 'y': y, 'clickCount': 1})

            for mobile in (False, True):
                width, height = (390, 844) if mobile else (1440, 900)
                c.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})
                c.call('Emulation.setTouchEmulationEnabled', {'enabled': mobile})
                c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html'})
                c.call('Page.bringToFront')
                v.wait_gate_interactive(c)
                v.wait_ready(c)
                v.type_gate_chars(c, 'RGB')
                v.wait_gate_hidden(c)
                c.eval_js("document.getElementById('btnEnterMusicPlayer').click(); loadTrack(5,true)")
                deadline = time.monotonic() + 12
                while not c.eval_js('!audioPlayer.paused && audioPlayer.currentTime > .2'):
                    assert time.monotonic() < deadline, 'Track 06 did not start'
                    time.sleep(.15)
                c.eval_js("__huePlayControls.setPlayingState(false)")
                initial = c.eval_js('audioPlayer.currentTime')
                c.eval_js("document.getElementById('btnMusicViewHandle').click()")
                c.eval_js("document.getElementById('btnMusicViewHandle').click()" if mobile else
                          """document.querySelector('#mobileViewSwitcher [data-view=prism]').click()""")
                time.sleep(.7)
                manual = c.eval_js("audioPlayer.paused && document.body.classList.contains('hue-prism-only')")
                assert manual and abs(c.eval_js('audioPlayer.currentTime') - initial) < .05, (mobile, state())
                wait_idle('manual prism')
                assert state()['controlsHidden'] and state()['prismActive'], (mobile, state())
                assert c.eval_js("getComputedStyle(document.getElementById('btnPlayerPlayPause')).visibility === 'hidden'")
                tap_blank(mobile, width * .55, height * .36)
                assert not state()['controlsHidden'] and state()['prismActive'], (mobile, state())
                assert c.eval_js("audioPlayer.paused && document.body.classList.contains('hue-prism-only')")
                c.eval_js("document.getElementById('btnMusicViewHandle').click()")
                if not mobile:
                    c.eval_js('''document.querySelector('#mobileViewSwitcher [data-view=cd]').click()''')
                assert state()['prismActive'] and c.eval_js('audioPlayer.paused')
                assert c.eval_js("!document.body.classList.contains('hue-prism-only') && window.__mobileMusicView === 'cd'")
                escape_prism()
                assert c.eval_js('audioPlayer.paused')
                c.eval_js("__huePlayControls.setPlayingState(true); setMobileMusicView('prism'); loadTrack(6,true)")
                deadline = time.monotonic() + 12
                while not c.eval_js("!audioPlayer.paused && audioPlayer.currentTime > .15 && audioPlayer.currentSrc.includes('/07.mp3')"):
                    assert time.monotonic() < deadline, (mobile, state())
                    time.sleep(.15)
                assert state()['prismActive'] and c.eval_js("document.body.classList.contains('hue-prism-only')")
                c.eval_js('audioPlayer.pause()')
                deadline = time.monotonic() + 4
                while state()['prismActive']:
                    assert time.monotonic() < deadline, (mobile, 'native pause did not exit', state())
                    time.sleep(.1)
                assert c.eval_js("audioPlayer.paused && !document.body.classList.contains('hue-prism-only')")
                c.eval_js("__huePlayControls.setPlayingState(true); __hueScreensaver.activity()")
                deadline = time.monotonic() + 23
                while not state()['prismActive']:
                    assert time.monotonic() < deadline, (mobile, state())
                    time.sleep(.2)
                tap_blank(mobile, width * .55, height * .36)
                assert state()['prismActive'] and not state()['controlsHidden'], (mobile, state())
                assert c.eval_js('!audioPlayer.paused')
                c.eval_js("document.getElementById('btnPlayerPlayPause').click()")
                deadline = time.monotonic() + 4
                while state()['prismActive']:
                    assert time.monotonic() < deadline, (mobile, 'pause button did not exit', state())
                    time.sleep(.1)
                assert not state()['controlsHidden'] and c.eval_js('audioPlayer.paused'), (mobile, state())
                c.eval_js("document.getElementById('btnMusicViewHandle').click()")
                if not mobile:
                    c.eval_js('''document.querySelector('#mobileViewSwitcher [data-view=pet]').click()''')
                assert not state()['prismActive'] and c.eval_js("audioPlayer.paused && window.__mobileMusicView === 'pet'")
                print('[PRISM_INTERACTION_PASSED]', 'mobile' if mobile else 'desktop', flush=True)
            return
        if args.prism_framing_only:
            verify_prism_framing()
            return
        for label, mobile, reduced in [('desktop', False, False), ('mobile', True, False), ('mobile-pet', True, False), ('reduced', False, True)]:
            if (args.more_only or args.majesty_only) and label not in ('desktop', 'mobile'):
                continue
            if args.iris_only and label != 'mobile-pet':
                continue
            c.call('Emulation.setDeviceMetricsOverride', {'width': 390 if mobile else 1440, 'height': 844 if mobile else 900, 'deviceScaleFactor': 2 if mobile else 1, 'mobile': mobile})
            c.call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce' if reduced else 'no-preference'}]})
            c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html'})
            c.call('Page.bringToFront')
            v.wait_gate_interactive(c)
            v.wait_ready(c)
            v.type_gate_chars(c, 'RGB')
            v.wait_gate_hidden(c)
            c.eval_js("document.getElementById('btnEnterMusicPlayer').click();")
            time.sleep(0.5)
            if args.majesty_only:
                c.eval_js('window.loadTrack(2,true)')
            if label == 'mobile-pet':
                c.eval_js('window.loadTrack(1,true)')
                c.eval_js("window.setMobileMusicView('pet')")
            wait_idle(label)
            idle = state()
            assert idle['controlsHidden'] and idle['active'], (label, idle)
            visual = c.eval_js("(() => {const b=document.getElementById('btnPlayerPlayPause'),l=document.getElementById('playerLyricsScroll');return {opacity:getComputedStyle(b).opacity,visibility:getComputedStyle(b).visibility,inert:b.closest('[inert]')!==null,lyrics:getComputedStyle(l).visibility,pixelRatio:window.hueViewer.renderer.getPixelRatio()};})()")
            assert visual['opacity'] == '0' and visual['visibility'] == 'hidden' and visual['inert'] and (visual['lyrics'] == 'visible'), (label, visual)
            if mobile:
                assert abs(visual['pixelRatio'] - 1.5) < 0.001, visual
                shift = c.eval_js('window.__musicCamShiftTarget')
                assert abs(shift - (-134 if label == 'mobile-pet' else 0)) < 0.001, (label, shift)
            v.save_shot(c, str(out), label + '_idle.png')
            if args.more_only or args.majesty_only:
                if args.majesty_only:
                    verify_prism('mobile_majesty' if mobile else 'desktop_majesty', '03')
                else:
                    verify_prism('mobile_lyrics' if mobile else 'desktop_more')
                click_play(mobile)
                assert state()['prismActive'] and not state()['controlsHidden'] and c.eval_js('!audioPlayer.paused')
                escape_prism()
                assert not [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown']
                continue
            if idle['active']:
                c.eval_js('window.__huePlayControls.seekToTime(window.audioPlayer.duration*.70)')
                time.sleep(3)
                later = state()
                assert later['active'] and later['progress'] > 0.69 and (later['stage'] == 2), (label, later)
                assert abs(later['pose']['radius'] - idle['pose']['radius']) > (0.03 if reduced else 1), (label, idle, later)
                if reduced:
                    assert all(abs(later['pose'][k]-idle['pose'][k])<1e-6 for k in ['theta','phi','x','y']), (idle,later)
                    assert abs(later['pose']['radius']-idle['pose']['radius'])<idle['pose']['radius']*.02, (idle,later)
                v.save_shot(c, str(out), label + '_late.png')
                if label == 'desktop':
                    samples = []
                    for track in range(9):
                        c.eval_js(f'window.loadTrack({track},true)')
                        deadline = time.monotonic() + 20
                        while not c.eval_js(f"window.audioPlayer.readyState>=1 && window.audioPlayer.currentSrc.includes('{track + 1:02}.mp3')"):
                            assert time.monotonic() < deadline, ('metadata', track)
                            time.sleep(0.1)
                        for fraction in [0.05, 0.3, 0.55, 0.8, 0.95]:
                            c.eval_js(f'window.__huePlayControls.seekToTime(window.audioPlayer.duration*{fraction})')
                            deadline = time.monotonic() + 8
                            while abs(state()['progress'] - fraction) > 0.02:
                                assert time.monotonic() < deadline, ('seek choreography', track, fraction, state())
                                time.sleep(0.1)
                            sample = state()
                            assert sample['active'] and sample['controlsHidden'] and (sample['stage'] == min(3, int(fraction * 4))), (track, fraction, sample)
                            samples.append({'track': track + 1, 'fraction': fraction, 'progress': sample['progress'], 'stage': sample['stage']})
                    (out / 'all-track-stages.json').write_text(json.dumps(samples, indent=2), encoding='utf-8')
                    assert c.eval_js("Boolean(window.__hueBackdropDraw('09'))")
                if label == 'mobile':
                    verify_prism('mobile_lyrics')
                if label == 'mobile-pet':
                    verify_prism('mobile_iris', '02')
                    if args.iris_only:
                        print('[IRIS_BACKDROP_PASSED]', flush=True)
                        return
                shown_before_pause = state()['prismActive']
                c.eval_js('window.__huePlayControls.setPlayingState(false)')
                time.sleep(0.3)
                paused = state()
                assert not paused['active'] and not paused['prismActive'], paused
                assert paused['controlsHidden'] != shown_before_pause, paused
                t = c.eval_js('window.audioPlayer.currentTime')
                time.sleep(0.4)
                assert abs(c.eval_js('window.audioPlayer.currentTime') - t) < 0.05
                c.eval_js('window.__huePlayControls.setPlayingState(true)')
                time.sleep(0.4)
                if shown_before_pause:
                    wait_idle(label)
                assert state()['active']
            click_play(mobile)
            awake = state()
            assert not awake['controlsHidden'] and (not awake['active']) and c.eval_js('!window.audioPlayer.paused'), (label, awake, 'first wake toggled playback')
            assert c.eval_js("getComputedStyle(document.getElementById('btnPlayerPlayPause')).visibility==='visible' && !document.getElementById('btnPlayerPlayPause').closest('[inert]')"), (label, 'controls did not become operable')
            v.save_shot(c, str(out), label + '_awake.png')
            click_play(mobile)
            assert c.eval_js('window.audioPlayer.paused'), (label, 'second click did not reach button')
            c.eval_js("document.getElementById('btnTopShelfToggle').click();document.querySelector('#rgbLightboxBar [data-rgb=r]').click();")
            time.sleep(0.4)
            sleep = v.measure_true_sleep(c, 0.6)
            assert sleep['frameDelta'] == 0 and sleep['rafDelta'] == 0 and (not state()['controlsHidden']), (label, sleep, state())
            c.eval_js("document.getElementById('rgbLightboxOverlay').click();")
            time.sleep(0.4)
            results.append({'profile': label, 'idle': idle, 'visual': visual, 'awake': awake, 'rgbSleep': sleep})
            print('[SCREENSAVER_PROFILE_PASSED]', label, json.dumps(results[-1]), flush=True)
        if args.more_only or args.majesty_only:
            print('[MAJESTY_BACKDROP_ALL_PASSED]' if args.majesty_only else '[MORE_BACKDROP_ALL_PASSED]', flush=True)
            return
        if state()['prismActive']:
            escape_prism()
        c.eval_js("document.getElementById('btnBackToAlbumHome').click();window.__huePlayControls.setPlayingState(false);")
        wait_idle('home')
        assert state()['controlsHidden'] and (not state()['active'])
        v.save_shot(c, str(out), 'home_idle.png')
        c.call('Input.dispatchKeyEvent', {'type': 'keyDown', 'key': ' ', 'code': 'Space'})
        c.call('Input.dispatchKeyEvent', {'type': 'keyDown', 'key': ' ', 'code': 'Space', 'autoRepeat': True})
        assert c.eval_js('window.audioPlayer.paused'), 'Holding wake key toggled playback'
        c.call('Input.dispatchKeyEvent', {'type': 'keyUp', 'key': ' ', 'code': 'Space'})
        assert not state()['controlsHidden'] and c.eval_js('window.audioPlayer.paused')
        c.call('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': 2, 'mobile': True})
        c.call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'no-preference'}]})
        c.eval_js('window.loadTrack(1, true); window.__hueScreensaver.activity()')
        verify_prism('mobile_home', '02')
        c.eval_js('window.loadTrack(2,true)')
        wait_prism_track('03')
        escape_prism()
        verify_prism('home_majesty', '03')
        escape_prism()
        assert c.eval_js('!audioPlayer.paused')
        assert c.eval_js("getComputedStyle(huePrismVisual).visibility === 'visible' && parseFloat(getComputedStyle(huePrismVisual).transitionDuration) >= 5")
        c.eval_js('window.__huePlayControls.setPlayingState(false)')
        c.eval_js("document.getElementById('btnPlayerToggleTracks').click();")
        time.sleep(CONTROLS_IDLE_MS / 1000 + .4)
        assert not state()['controlsHidden']
        c.eval_js("document.getElementById('btnPlayerToggleTracks').click();")
        c.eval_js("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=> 'hidden'});document.dispatchEvent(new Event('visibilitychange'));")
        time.sleep(CONTROLS_IDLE_MS / 1000 + .4)
        sleep = v.measure_true_sleep(c, 0.6)
        assert sleep['frameDelta'] == 0 and sleep['rafDelta'] == 0, sleep
        errors = [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown']
        assert not errors, errors
        (out / 'screensaver-results.json').write_text(json.dumps({'profiles': results, 'backgroundSleep': sleep, 'testRenderScale': os.environ.get('HUE_TEST_RENDER_SCALE', '1')}, ensure_ascii=False, indent=2), encoding='utf-8')
        print('[SCREENSAVER_ALL_PASSED]', flush=True)
    finally:
        if c:
            c.close()
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
        server.shutdown()
        server.server_close()
        thread.join(timeout=5)
        shutil.rmtree(profile, ignore_errors=True)
if __name__ == '__main__':
    main()
