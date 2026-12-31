"""Real idle / wake / audio-time choreography tests via Edge CDP."""
import argparse, json, os, time
from pathlib import Path
import verify_play_edition as v
from contextlib import ExitStack
from browser_test_process import browser_process, test_cdp, test_http_server, test_profile
from browser_test_support import render_scale_preload

CONTROLS_IDLE_MS = 10000
BACKDROP_IDLE_MS = 15000

def main():
    with ExitStack() as resources:
        run(resources)


def run(resources):
    p = argparse.ArgumentParser()
    p.add_argument('--site-dir', default=v.REPO_ROOT)
    p.add_argument('--out-dir', default=str(Path(v.REPO_ROOT) / 'artifacts/screensaver'))
    p.add_argument('--iris-only', action='store_true', help='Run the track 02 mobile backdrop checks')
    p.add_argument('--more-only', action='store_true', help='Run the track 01 backdrop checks on desktop and mobile')
    p.add_argument('--majesty-only', action='store_true', help='Run the track 03 desktop and mobile backdrop checks')
    p.add_argument('--crown-flight-only', action='store_true', help='Check camera-side crown close-ups and halo alignment')
    p.add_argument('--shark-only', action='store_true', help='Check the three Fishtank shark passages')
    p.add_argument('--prism-framing-only', action='store_true', help='Check all manual backdrop viewports')
    p.add_argument('--seek-bar-only', action='store_true', help='Check pointer and keyboard seeking in the three player views')
    p.add_argument('--prism-interaction-only', action='store_true', help='Check backdrop persistence and Escape dismissal')
    p.add_argument('--playdead-audio-only', action='store_true', help='Check track 08 real audio, mute and silence')
    args = p.parse_args()
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    server, thread, port, stats, lock = resources.enter_context(test_http_server(v.start_local_http_server, args.site_dir))
    cp = v.find_free_port()
    profile = resources.enter_context(test_profile(prefix='hue-saver-'))
    results = []
    resources.enter_context(browser_process([v.find_browser_binary(), f'--remote-debugging-port={cp}', '--remote-allow-origins=*', f'--user-data-dir={profile}', '--headless=new', '--guest', '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank']))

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

    def verify_desktop_wake():
        # Test both layers of the real input handler. startPrism() hides the
        # controls immediately, without shortening the natural idle checks.
        def hide_with_fx():
            c.eval_js("window.__hueScreensaver.startPrism()")
            deadline = time.monotonic() + 8
            while not (state()['controlsHidden'] and state()['prismActive'] and c.eval_js('!audioPlayer.paused')):
                assert time.monotonic() < deadline, state()
                time.sleep(.1)

        def assert_awake():
            s = state()
            assert s['prismActive'] and not s['controlsHidden'] and not s['active'], s
            assert c.eval_js("!audioPlayer.paused && !btnPlayerPlayPause.closest('[inert]')"), s

        hide_with_fx()
        c.call('Input.dispatchMouseEvent', {'type': 'mouseMoved', 'x': 140, 'y': 450})
        assert_awake()
        c.eval_js("document.getElementById('btnEnterMusicPlayer').click()")
        time.sleep(.6)
        assert c.eval_js("document.body.classList.contains('music-mode')")
        for y in (866, 44):
            hide_with_fx()
            c.call('Input.dispatchMouseEvent', {'type': 'mouseMoved', 'x': 720, 'y': 390})
            assert state()['controlsHidden'] and state()['prismActive'], state()
            c.call('Input.dispatchMouseEvent', {'type': 'mouseMoved', 'x': 720, 'y': y})
            assert_awake()
        hide_with_fx()
        for action, repeat in (('keyDown', False), ('keyDown', True), ('keyUp', False)):
            c.call('Input.dispatchKeyEvent', {'type': action, 'key': ' ', 'code': 'Space',
                   'autoRepeat': repeat, 'windowsVirtualKeyCode': 32, 'nativeVirtualKeyCode': 32})
            assert_awake()
        escape_prism()
        c.eval_js("document.getElementById('btnBackToAlbumHome').click(); __huePlayControls.setPlayingState(false)")
        print('[DESKTOP_BACKDROP_CONTROLS_PASSED]', flush=True)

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
        frame_probe = ("hueViewer.scene.getObjectByName('hue-gem-scatter')?.material.uniforms.uTime.value"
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
            assert c.eval_js("""(() => {
                const {scene} = hueViewer;
                const stage = scene.getObjectByName('hue-more-prism-stage');
                const glass = scene.getObjectByName('hue-more-prism-glass');
                const beams = scene.getObjectByName('hue-more-prism-beams');
                const emission = scene.getObjectByName('hue-more-prism-emission');
                const shadow = scene.getObjectByName('hue-more-prism-shadow');
                if (!stage || !stage.visible || !glass || !beams || !emission || !shadow) return false;
                const position = beams.geometry.getAttribute('position');
                const colors = emission.geometry.getAttribute('lightColor');
                const red = 7, violet = position.count - 2;
                const onlySpectrum = emission.geometry.drawRange.start === 6 &&
                    emission.geometry.drawRange.count === colors.count - 6 &&
                    Array.from({length: colors.count - 6}, (_,i) => i + 6).every(i =>
                        Math.max(colors.getX(i), colors.getY(i), colors.getZ(i)) -
                        Math.min(colors.getX(i), colors.getY(i), colors.getZ(i)) > .05);
                return glass.geometry.type === 'ExtrudeGeometry' &&
                    onlySpectrum &&
                    violet > red &&
                    position.array.every(Number.isFinite) &&
                    // Equal-length rays swing with the beat. Compare their elevation
                    // and common exit point, not the horizontal reach of each tip.
                    position.getX(red) > .5 && position.getX(violet) > .5 &&
                    position.getY(red) > position.getY(violet) && position.getY(violet) > 0 &&
                    ['getX', 'getY', 'getZ'].every(axis =>
                        position[axis](red - 1) === position[axis](violet + 1)) &&
                    !scene.getObjectByName('hue-more-prism-receiver');
            })()"""), "Track 01 should render the WebGL prism and its airborne spectrum without a floor projection"
            response = c.eval_js("""(() => {
                const {scene, camera, renderer} = hueViewer;
                const beams = scene.getObjectByName('hue-more-prism-beams');
                const {power, cloudLight} = beams.material.uniforms;
                const effects = scene.getObjectByName('hue-more-concert-lights');
                const {light, form} = effects.geometry.attributes;
                function at(time) {
                    __syncHueMorePrismScene(THREE, scene, camera, false, 0, innerWidth < 768, renderer, time);
                    __syncHueMorePrismScene(THREE, scene, camera, true, 1, innerWidth < 768, renderer, time);
                    let side = 0, bundle = 0, solo = 0;
                    for (let i = 0; i < form.count; i += 6) {
                        if (light.getX(i) < .022) continue;
                        if (form.getX(i) === 0) side++;
                        if (form.getX(i) === -1) bundle++;
                        if (form.getX(i) === 6) solo++;
                    }
                    return {power: power.value, side, bundle, solo};
                }
                try {
                    return {bridge: at(115), interlude: [94, 97, 101].map(at), opening: at(1), riffs: [2.25, 48.58, 64.1, 115, 125, 207.6].map(at),
                        vocals: [176.7, 179.55, 182.2].map(at), soloPeak: [170.6, 174.48].map(at), soloEdges: [154.9, 156.68, 175.65].map(at),
                        peak: at(133.59), cleared: at(134.12), relay: at(136.24),
                        mainAccent: at(133.20).power, beforeReentry: at(183.40), edgeReentry: at(183.85), reentry: at(184.03),
                        cloud: [119.8, 132.28, 132.77, 133.2].map(time => {
                            at(time);
                            return cloudLight.value;
                        })};
                } finally {
                    at(audioPlayer.currentTime);
                }
            })()""")
            assert response["opening"]["side"] == 0 and response["bridge"]["side"] >= 1, response
            assert all(1 <= riff["side"] <= 2 and riff["bundle"] == 0 for riff in response["riffs"]), response
            assert all(voice["side"] <= 2 and voice["bundle"] == 0 for voice in response["vocals"]), response
            assert all(frame["side"] >= 1 for frame in response["interlude"]), response
            assert all(frame["solo"] in (10, 14) for frame in response["soloPeak"]), response
            before_solo, first_row, after_solo = response["soloEdges"]
            assert before_solo["solo"] == after_solo["solo"] == 0 and first_row["solo"] in (5, 7), response
            assert after_solo["side"] <= 2, response
            assert response["peak"]["side"] >= 10 and response["peak"]["bundle"] in (3, 4), response
            assert response["cleared"]["bundle"] == 0, response
            assert response["relay"]["bundle"] == response["peak"]["bundle"], response
            assert response["peak"]["power"] > response["bridge"]["power"] + .25, response
            assert response["mainAccent"] > .85, response
            assert response["beforeReentry"]["bundle"] == response["edgeReentry"]["bundle"] == 0, response
            assert response["reentry"]["bundle"] in (3, 4), response
            assert response["reentry"]["power"] > response["beforeReentry"]["power"] + .20, response
            shade, before_open, opening, bright = response["cloud"]
            assert shade < .4 and opening > before_open and bright >= opening and bright > .9, response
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
                // Also exercise the software rasterizer on GPU-equipped desktops.
                const ctx = canvas.getContext('2d', {willReadFrequently: true});
                const event = HUE_MORE_BASS_EVENTS.find(([at, strength]) => at > 7600 && at < 8000 && strength >= 80);
                const at = event[0] / 100 + .20;
                const draw = (time, reduced = false) => {
                    const cue = __drawHueCaustic(ctx, canvas.width, canvas.height, time, 0, reduced);
                    const image = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
                    const stats = { cue, light: 0, spectral: [0, 0, 0], bottomWhite: true };
                    for (let i = 0; i < image.length; i += 4) {
                        const [r,g,b] = [image[i], image[i+1], image[i+2]];
                        const chroma = Math.max(r,g,b) - Math.min(r,g,b);
                        if (chroma >= 18) {
                            if (r > b + 13 && r > g + 8) { stats.spectral[0]++; stats.light += chroma; }
                            if (g > r + 9 && g > b + 5) { stats.spectral[1]++; stats.light += chroma; }
                            if (b > r + 12 && b > g + 8) stats.spectral[2]++;
                        }
                        if (i / (4 * canvas.width) > canvas.height * .92) {
                            stats.bottomWhite = stats.bottomWhite && r === 255 && g === 255 && b === 255 && image[i+3] === 255;
                        }
                    }
                    return { image, stats };
                };
                const pixelDelta = (a,b) => a.reduce((sum,value,i) => sum + Math.abs(value - b[i]), 0);
                return [[480, 270], [224, 380]].map(([width,height]) => {
                    // CPU rasterization can blend a subpixel ray into its neighbour.
                    // Sample onset and sustain at native size, and the same instant at
                    // DPR 2 with the same minimum colour area in CSS pixels.
                    canvas.width = width * 2; canvas.height = height * 2;
                    const spectrum2x = draw(at).stats.spectral;
                    canvas.width = width; canvas.height = height;
                    const onset = draw(at - .10);
                    const onBeat = draw(at);
                    const reduced = draw(at, true);
                    const eclipse = draw(119.8);
                    const returned = draw(135.0);
                    const motion = pixelDelta(draw(at + .75).image, onBeat.image);
                    const saved = HUE_MORE_BASS_EVENTS.splice(0);
                    try {
                        const quietBeat = draw(at);
                        const quietReduced = draw(at, true);
                        return { viewport: [width,height], cue: onBeat.stats.cue,
                            spectrum: onBeat.stats.spectral, onset: onset.stats.spectral,
                            spectrum2x, motion,
                            normalBeat: pixelDelta(onBeat.image, quietBeat.image),
                            reducedBeat: pixelDelta(reduced.image, quietReduced.image),
                            eclipse: eclipse.stats.light, returned: returned.stats.light,
                            bottomWhite: onBeat.stats.bottomWhite && returned.stats.bottomWhite };
                    } finally {
                        HUE_MORE_BASS_EVENTS.push(...saved);
                    }
                });
            })()""")
            for probe in response:
                assert probe["cue"] == "reach" and probe["bottomWhite"], probe
                assert max(min(probe["onset"]), min(probe["spectrum"])) >= 12, probe
                assert min(probe["spectrum2x"]) >= 12 * 4, probe
                assert probe["motion"] > 6500 and probe["normalBeat"] > probe["reducedBeat"] > 800, probe
                assert probe["returned"] > probe["eclipse"] * 1.25, probe
            print('[MORE_GLASS_PRISM_WAVEFORM]', response, flush=True)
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
                if cue == 'constraint':
                    assert c.eval_js("""(() => {
                        const f=hueViewer.scene.getObjectByName('hue-crown-facets');
                        return f.visible && f.parent.visible && f.material.uniforms.uAlpha.value > 0 &&
                            f.matrixWorld.elements.every(Number.isFinite);
                    })()"""), 'Crown fragments missing or invalid'
                v.save_shot(c, str(out), label + '_' + cue + '.png')
            reaction = c.eval_js("""(() => {
                const ctx = huePrismVisual.getContext('2d');
                const {scene, camera} = hueViewer;
                const gem = scene.getObjectByName('hue-cut-gem');
                const wall = scene.getObjectByName('hue-gem-scatter');
                if (!gem?.visible || !wall?.visible || scene.getObjectByName('hue-gem-caustics')) return [];
                const peak = (source, minimum) => {
                    const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
                    for (let i = 70 * 8; i < 95 * 8; i++)
                        if (digits.indexOf(source[i]) >= minimum && digits.indexOf(source[i + 1]) > minimum * .62)
                            return i / 8 + .10;
                    return null;
                };
                const frame = (at, reduced) => {
                    __drawHueMajesty(ctx, huePrismVisual.width, huePrismVisual.height, at, 0, reduced);
                    __syncHueMajestyScene(THREE, scene, camera, 0, null, true, 1, innerWidth < 768);
                    return [wall.material.uniforms.uLow.value, gem.children[0].material.uniforms.glint.value];
                };
                const compare = (field, dimension, at, reduced) => {
                    if (at === null) return 0;
                    const before = frame(at, reduced)[dimension];
                    const saved = HUE_MAJESTY_AUDIO[field];
                    HUE_MAJESTY_AUDIO[field] = '0';
                    try {
                        const after = frame(at, reduced)[dimension];
                        return dimension === 0 ? before - after : (before - after) / after;
                    } finally { HUE_MAJESTY_AUDIO[field] = saved; }
                };
                const low = peak(HUE_MAJESTY_AUDIO.low, 47);
                const high = peak(HUE_MAJESTY_AUDIO.glint, 49);
                try {
                    const foot = gem.position.clone().project(camera);
                    const tip = gem.position.clone().add(new THREE.Vector3(0, 1.32 * gem.scale.y, 0)).project(camera);
                    const albumDepth = new THREE.Vector3(0, 0, 0).project(camera).z;
                    const aspectRatio = gem.scale.x / Math.max(1e-5, gem.scale.y);
                    return [compare('low', 0, low, false), compare('glint', 1, high, false),
                        compare('low', 0, low, true), compare('glint', 1, high, true),
                        foot.x, (tip.y - foot.y) / 2, foot.z - albumDepth, aspectRatio];
                } finally { frame(audioPlayer.currentTime, false); }
            })()""")
            assert reaction[0] >= .40 and reaction[1] >= 1, reaction
            assert 0 < reaction[2] < reaction[0] and 0 < reaction[3] < reaction[1], reaction
            assert 0 < reaction[4] < .90 and .015 <= reaction[5] <= .75, reaction
            assert reaction[6] < 0, reaction
            assert abs(reaction[7] - 1.0) < 0.02, ('gem scale distorted', reaction[7])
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
                  (4, 'hue-fishtank-wall', 55), (5, 'hue-conquest-wall', 90.5),
                  (5, 'hue-conquest-wall', 243.55), (6, 'hue-weight-wall', 70),
                  (7, 'hue-hero-wall', 80), (8, 'hue-playdead-wall', 27),
                  (9, 'hue-devour-wall', 76)]
        for label, width, height, mobile in [('desktop', 1440, 900, False),
                                              ('compact', 768, 432, False),
                                              ('mobile', 390, 844, True),
                                              ('narrow', 320, 740, True)]:
            c.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height,
                   'deviceScaleFactor': 2 if mobile else 1, 'mobile': mobile})
            c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html?lite=0'})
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
                if track == 5:
                    c.eval_js(f"Object.defineProperty(audioPlayer, 'currentTime', {{configurable:true, get:()=>{at}}})")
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
                    if (!wall?.visible) return null;
                    wall.updateMatrixWorld(true);
                    const ys = [-.5, .5].map(y => new THREE.Vector3(0, y, 0).applyMatrix4(wall.matrixWorld).project(camera).y);
                    const xs = [-.5, .5].map(x => new THREE.Vector3(x, 0, 0).applyMatrix4(wall.matrixWorld).project(camera).x);
                    // Measure displacement in viewport units. Portrait subtitles reserve
                    // extra room and the wall overscan changes its texture-space offset.
                    if (name !== 'hue-conquest-wall' && typeof offset === 'number') {
                        const portrait = innerWidth < 768 && innerWidth < innerHeight;
                        const captions = portrait && !document.body.classList.contains('hue-visual-only');
                        const captionShift = {'hue-weight-wall':.241, 'hue-playdead-wall':.246,
                                              'hue-devour-wall':.27, 'hue-hero-wall':.335};
                        if (captions && captionShift[name]) {
                            const shift = offset * (ys[1] - ys[0]);
                            if (!Number.isFinite(shift) || Math.abs(shift - captionShift[name]) > .04) return null;
                        } else if (!(offset > .15)) return null;
                    }
                    if (name === 'hue-conquest-wall') {
                        // The portrait stage frames its own camera. Wait for the
                        // three real meshes, not the removed firework emitter.
                        const stage = scene.getObjectByName('hue-conquest-orbit');
                        if (!stage || !stage.visible) return null;
                        const ready = new Set();
                        stage.traverseVisible(mesh => {
                            if (mesh.name.startsWith('hue-conquest-glass-body') &&
                                mesh.userData.portraitReady && mesh.geometry.attributes.position.count > 100)
                                ready.add(mesh.name);
                        });
                        return ready.size === 3 ? {xs, ys, portraits: ready.size} : null;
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
                deadline = time.monotonic() + (20 if track == 5 else 12)
                # The aquarium waits up to 45 s for parallel shader compilation,
                # then fades in. Keep that budget separate from audio readiness.
                deadline = time.monotonic() + (50 if track == 4 else 12)
                result = c.eval_js(probe)
                while result is None or c.eval_js(floor_pass)['cd']:
                    assert time.monotonic() < deadline, (label, track, 'no visible centered wall', state(), c.eval_js(f"(() => {{const w=hueViewer.scene.getObjectByName({json.dumps(name)});return [w?.visible,w?.material?.uniforms?.uPrismOffsetY?.value,document.body.className,window.__hueScreensaver.prismOpacity(),document.body.style.getPropertyValue('--hue-prism-foreground')]}})()"))
                    time.sleep(.1)
                    result = c.eval_js(probe)
                # Leave time for the incoming 740 ms dissolve before framing the shot.
                time.sleep(1.25)
                result = c.eval_js(probe)
                assert result is not None, (label, track, 'stage moved out of frame after dissolve')
                if name is None:
                    assert all(edge <= .5 for edge in result['canvas']), (label, track, result)
                else:
                    assert result['ys'][0] < -1 and result['ys'][1] > 1, (label, track, result)
                    assert result['xs'][0] < -1 and result['xs'][1] > 1, (label, track, result)
                if track == 5:
                    c.eval_js("delete audioPlayer.currentTime")
                    assert result['portraits'] == 3, (label, track, at, result)
                assert result.get('crownTop', 0) < .94, (label, track, result)
                assert c.eval_js("document.body.classList.contains('hue-prism-only') && !audioPlayer.paused")
                rendered_floor = c.eval_js(floor_pass)
                assert not rendered_floor['cd'], (label, track, rendered_floor)
                if track == 3:
                    assert not rendered_floor['trackCaustics'], (label, track, rendered_floor)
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

    with test_cdp(v.CDPClient, v.wait_for_cdp(cp)) as c:
        c.call('Page.enable')
        c.call('Runtime.enable')
        c.call('Page.addScriptToEvaluateOnNewDocument', {'source': render_scale_preload() + "\ntry{localStorage.removeItem('hue_play_unlocked_v1')}catch(e){}"})
        if args.shark_only:
            sample = """(() => {
                const { scene } = hueViewer;
                const wall = scene.getObjectByName('hue-fishtank-wall');
                if (!wall) return null;
                const u = wall.material.uniforms;
                const center = u.uSharkCenter.value, size = u.uSharkSize.value, style = u.uSharkStyle.value;
                return { time: audioPlayer.currentTime, renderTime: style.w, visible: wall.visible && style.x > .001,
                    opacity: style.x, feather: style.y * Math.max(size.x * innerWidth, size.y * innerHeight) / 2,
                    swim: u.uSharkMotion.value.w, reveal: style.z, jaw: u.uSharkJaw.value, x: center.x,
                    heading: u.uSharkMotion.value.x, wakeX: u.uWakeNdc.value.x, wakeY: u.uWakeNdc.value.y,
                    wakeDirection: u.uWakeDirection.value.length(), surge: u.uWakeSurge.value,
                    waveRadius: u.uWakeRadius.value, lightPhase: u.uSharkLightPhase.value,
                    left: center.x - size.x * 1.15, right: center.x + size.x * 1.15,
                    bottom: center.y - size.y * .64, top: center.y + size.y * .74,
                    width: size.x, wake: u.uWake.value };
            })()"""

            def seek_shark(at, visible, tolerance=.65):
                c.eval_js(f"__huePlayControls.seekToTime({at})")
                deadline = time.monotonic() + 8
                while True:
                    now = c.eval_js(sample)
                    if now and abs(now['time'] - at) < tolerance and now['visible'] == visible:
                        if not visible or abs(now['time'] - now['renderTime']) < min(.45, tolerance) and abs(now['renderTime'] - at) < tolerance:
                            return now
                    assert time.monotonic() < deadline, (at, now)
                    time.sleep(.08)

            for label, width, height, mobile, reduced in [
                ('desktop', 1440, 900, False, False), ('wide', 1920, 820, False, False),
                ('mobile', 390, 844, True, False),
                ('narrow', 320, 740, True, False), ('reduced', 390, 844, True, True),
            ]:
                c.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})
                c.call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce' if reduced else 'no-preference'}]})
                c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html?lite=0'})
                c.call('Page.bringToFront')
                v.wait_gate_interactive(c)
                v.wait_ready(c)
                v.type_gate_chars(c, 'RGB')
                v.wait_gate_hidden(c)
                c.eval_js("document.getElementById('btnEnterMusicPlayer').click(); loadTrack(3,true); setMobileMusicView('prism');")
                deadline = time.monotonic() + 14
                while not c.eval_js("audioPlayer.currentSrc.includes('/04.mp3') && audioPlayer.readyState >= 2 && __hueScreensaver.prismOpacity() > .98"):
                    assert time.monotonic() < deadline, (label, 'track 04 not ready')
                    time.sleep(.1)
                seek_shark(65, False)
                teaser = seek_shark(85, True)
                assert teaser['jaw'] == 0 and teaser['opacity'] > .25, (label, teaser)
                seek_shark(90, False)
                assert seek_shark(119, True)['jaw'] == 0, label
                shadow = seek_shark(125, True)
                assert .31 < shadow['opacity'] <= .34 and shadow['width'] > .24 and 12 < shadow['feather'] < 26 and shadow['reveal'] == shadow['jaw'] == 0, (label, shadow)
                if label == 'desktop':
                    v.save_shot(c, str(out), 'desktop_shadow.png')
                assert seek_shark(135, True)['jaw'] == 0, label
                seek_shark(141, False)
                for name, early, peak, late, gone in [
                    ('middle', 159, 163.8, 179, 185),
                    ('second', 211, 217.1, 237, 241),
                    ('final', 242.95, 246.37, 256, 260),
                ]:
                    start = seek_shark(early, True)
                    highlight = seek_shark(peak, True)
                    v.save_shot(c, str(out), label + '_' + name + '.png')
                    linger = seek_shark(peak + 2.6, True)
                    if label == 'desktop' and name == 'final':
                        v.save_shot(c, str(out), 'desktop_final_linger.png')
                    end = seek_shark(late, True)
                    assert start['jaw'] == end['jaw'] == 0, (label, name, start, end)
                    assert (highlight['jaw'] == 0 if reduced else highlight['jaw'] > .75), (label, name, highlight)
                    assert (linger['jaw'] == 0 if reduced else linger['jaw'] > .65), (label, name, linger)
                    if reduced:
                        assert highlight['surge'] == highlight['lightPhase'] == 0, (label, name, highlight)
                    else:
                        assert abs(highlight['wakeDirection'] - 1) < .001 and .1 < highlight['lightPhase'] < .6, (label, name, highlight)
                        if name == 'final':
                            assert highlight['surge'] > .7 and linger['waveRadius'] > highlight['waveRadius'] + .25, (label, highlight, linger)
                        else:
                            assert highlight['surge'] == linger['surge'] == 0, (label, name, highlight)
                    assert highlight['width'] > .20 and (.37 if reduced else .68) < highlight['opacity'] <= .74, (label, name, highlight)
                    if not reduced:
                        assert 8 < highlight['feather'] < 15 and highlight['feather'] < shadow['feather'], (label, name, highlight)
                    for pose in (start, highlight, end):
                        assert -1 < pose['left'] < pose['right'] < 1 and (-.07 if mobile else -.15) < pose['bottom'] < pose['top'] < .95, (label, name, pose)
                        if not mobile:
                            assert pose['left'] > -.25 or pose['bottom'] > .04, (label, name, pose)
                    if reduced:
                        assert all(p['swim'] == p['wake'] == p['reveal'] == 0 for p in (start, highlight, end)), (label, name)
                    else:
                        xs = [p['x'] for p in (start, highlight, end)]
                        assert highlight['wake'] > .14 and max(xs) - min(xs) > .09, (label, name, start, highlight, end)
                        start_area = start['width'] * (start['top'] - start['bottom'])
                        highlight_area = highlight['width'] * (highlight['top'] - highlight['bottom'])
                        assert highlight['reveal'] > .9 and highlight_area > start_area * 1.15, (label, name, start, highlight)
                        if name == 'final':
                            min_width = .66 if mobile else .54
                            assert highlight['width'] >= min_width, (label, name, highlight)
                    print('[FISHTANK_SHARK_PASS]', label, name, round(highlight['width'], 3), flush=True)
                    seek_shark(gone, False)
                for after in (271, 277.65, 299, 310):
                    seek_shark(after, False)
                if not reduced:
                    for view in ('cd', 'pet'):
                        c.eval_js(f"setMobileMusicView('{view}')")
                        assert seek_shark(246.37, True)['width'] > .20, (label, view)
                    c.eval_js("setMobileMusicView('prism'); __huePlayControls.setPlayingState(false)")
                    for start, duration in [(157.5, 26.5), (205, 35), (241.1, 18.65)]:
                        turn_at = start + duration * (.5 - .07) / .77
                        before = seek_shark(turn_at - .16, True, .045)
                        after = seek_shark(turn_at + .16, True, .045)
                        assert -.08 < before['heading'] < 0 < after['heading'] < .08, (label, before, after)
                        assert abs(after['wakeX'] - before['wakeX']) < .04 and abs(after['wakeY'] - before['wakeY']) < .02, (label, before, after)
                c.eval_js("loadTrack(4,true)")
                deadline = time.monotonic() + 5
                while c.eval_js(sample)['visible']:
                    assert time.monotonic() < deadline, (label, 'shark remained visible after changing tracks')
                    time.sleep(.1)
                errors = [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown'
                          or e.get('method') == 'Runtime.consoleAPICalled'
                          and any('VALIDATE_STATUS' in arg.get('value', '') for arg in e['params']['args'] if isinstance(arg.get('value'), str))]
                assert not errors, (label, errors)
                print('[FISHTANK_SHARK_PASSED]', label, flush=True)
            return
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
                    approach: crown.parent.userData.closeUp, time: u.uTime.value,
                    x: crownCenter.x, y: crownCenter.y, yaw: crown.rotation.y };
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
                c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html?lite=0'})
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
                distant = seek_crown(60, False)
                # Portrait lyrics sit below the crown; landscape lyrics sit to its left.
                min_y = -.18 if mobile else -.55
                assert distant['fraction'] < .15 and distant['gap'] < 2, (label, distant)
                for name, start, mid, finish in [('first', 66, 76, 86), ('second', 180, 190, 200), ('final', 244, 252, 260)]:
                    poses = [seek_crown(at, not reduced) for at in (start, mid, finish)]
                    v.save_shot(c, str(out), label + '_' + name + '.png')
                    for pose in poses:
                        assert -.94 < pose['minX'] < pose['maxX'] < .94 and min_y < pose['minY'] < pose['maxY'] < .94, (label, name, pose)
                        if not mobile:
                            assert pose['minX'] > 0, (label, name, 'crown entered the lyrics half', pose)
                        assert pose['nearGap'] > 0 and pose['gap'] < 2, (label, name, pose)
                    if reduced:
                        assert max(p['fraction'] for p in poses) < distant['fraction'] * 1.30, (label, name, poses)
                    else:
                        assert all(max(.12, distant['fraction'] * 1.65) < p['fraction'] <= .46 for p in poses), (label, name, poses)
                        for before, after, minimum in zip(poses, poses[1:], (.06, .04)):
                            motion = (after['x'] - before['x']) ** 2 + (after['y'] - before['y']) ** 2
                            assert motion > minimum ** 2, (label, name, poses)
                        assert poses[0]['yaw'] + .8 < poses[1]['yaw'] < poses[2]['yaw'] - .8, (label, name, poses)
                    print('[CROWN_FLIGHT_SEGMENT]', label, name, [round(p['fraction'], 3) for p in poses], flush=True)
                if not reduced:
                    for view in ('cd', 'pet'):
                        c.eval_js(f"setMobileMusicView('{view}')")
                        close = seek_crown(255, True)
                        assert close['gap'] < 2 and min_y < close['minY'] < close['maxY'] < .92, (label, view, close)
                # The original body and its glass pieces share a visible parent.
                # Check both render state and the media clock after each seek,
                # including the reduced-motion profile.
                sample_fracture = """(() => {
                    const scene = hueViewer.scene;
                    const crown = scene.getObjectByName('hue-cut-gem');
                    const body = crown && crown.getObjectByName('hue-cut-gem-body');
                    const fracture = crown && crown.getObjectByName('hue-crown-fracture');
                    const halo = scene.getObjectByName('hue-gem-scatter');
                    const state = window.__hueCrownState;
                    if (!crown || !body || !fracture || !halo || !state) return null;
                    const mesh = fracture.getObjectByName('hue-crown-facets');
                    if (!mesh) return null;
                    // Match the batched vertex shader to test actual shard bounds, not the hidden body.
                    let edge = 0, count = 0;
                    if (fracture.visible && mesh.visible) {
                        const {position, aSpin, aPivot, aId} = mesh.geometry.attributes;
                        const camera = hueViewer.camera;
                        const v = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Quaternion();
                        const projection = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,
                            camera.matrixWorldInverse).multiply(mesh.matrixWorld);
                        for (let i = 0; i < position.count; i++) {
                            if (!i || aId.getX(i) !== aId.getX(i-1)) {
                                q.fromArray(aSpin.array, 4*i);
                                p.fromBufferAttribute(aPivot, i);
                                count++;
                            }
                            v.fromBufferAttribute(position, i).applyQuaternion(q)
                                .multiplyScalar(aPivot.getW(i)).add(p).applyMatrix4(projection);
                            edge = Math.max(edge, Math.abs(v.x), Math.abs(v.y));
                        }
                    }
                    return { time: state.time, rendered: halo.material.uniforms.uTime.value, count, edge,
                        phase: state.phase, pieces: state.pieces, core: state.core,
                        container: crown.visible, body: body.visible, fracture: fracture.visible };
                })()"""
                for at, phase in [(204, 'suspend'), (218, 'gold'), (224, 'drift'),
                                  (230, 'heart'), (244, 'openwork'),
                                  (249.35, 'openwork'), (261.5, 'whole'), (269, 'release'), (273, 'jewel')]:
                    c.eval_js(f"__huePlayControls.seekToTime({at}); __wakeHue3D(3000)")
                    deadline = time.monotonic() + 8
                    while True:
                        shot = c.eval_js(sample_fracture)
                        if (shot and abs(shot['time'] - at) < .55 and abs(shot['rendered'] - at) < .55
                                and shot['phase'] == phase):
                            break
                        assert time.monotonic() < deadline, (label, at, phase, shot)
                        time.sleep(.075)
                    assert shot['container'] and 0 <= shot['core'] <= 1, (label, at, shot)
                    assert shot['pieces'] == shot['count'], (label, at, shot)
                    if phase in ('suspend', 'gold', 'drift', 'heart', 'openwork'):
                        assert 0 < shot['edge'] < 1, (label, at, 'shard out of frame', shot)
                    if phase in ('suspend', 'gold', 'drift'):
                        assert shot['core'] == 0, (label, at, shot)
                    if phase == 'heart':
                        assert shot['core'] > .9, (label, at, shot)
                    if phase == 'whole':
                        assert shot['body'] and shot['pieces'] == 0, (label, at, shot)
                    elif phase == 'jewel':
                        assert not shot['body'] and shot['core'] > 0 and shot['pieces'] == 0, (label, at, shot)
                    else:
                        assert not shot['body'] and shot['fracture'] and shot['pieces'] > 25, (label, at, shot)
                    print('[CROWN_FRACTURE_PHASE]', label, at, shot, flush=True)
                    v.save_shot(c, str(out), label + '_fracture_' + ('avenue' if at == 249.35 else phase) + '.png')
                assert seek_crown(60, False)['fraction'] < .16, label
                assert not [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown'], label
                print('[CROWN_FLIGHT_PASSED]', label, flush=True)
            return
        if args.seek_bar_only:
            for mobile, width, height in [(False, 1440, 900), (True, 390, 844)]:
                c.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})
                c.call('Emulation.setTouchEmulationEnabled', {'enabled': mobile})
                c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html?lite=0'})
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
                # A successful wall shader can mask an asynchronous GLB failure.
                deadline = time.monotonic() + 20
                while not c.eval_js("""(() => {
                    const stage = hueViewer.scene.getObjectByName('hue-conquest-orbit');
                    if (!stage || !stage.visible) return false;
                    let ready = 0;
                    stage.traverseVisible(mesh => {
                        if (mesh.name.startsWith('hue-conquest-glass-body') &&
                            mesh.userData.portraitReady && mesh.geometry.attributes.position.count > 100) ready++;
                    });
                    return ready === 3;
                })()"""):
                    assert time.monotonic() < deadline, (mobile, 'missing Conquest sculptures')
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
                c.eval_js("setMobileMusicView('prism')")
                time.sleep(.45)
                # Home may still be seeking. Count only the three subsequent pointer gestures.
                deadline = time.monotonic() + 5
                while c.eval_js('audioPlayer.seeking'):
                    assert time.monotonic() < deadline, (mobile, 'Home seek timed out')
                    time.sleep(.05)
                c.eval_js("window.__seekCount=0;audioPlayer.addEventListener('seeking',()=>window.__seekCount++)")
                for ratio in (.86, .56, .94):
                    x = left + ratio * width_css
                    if mobile:
                        c.call('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
                        c.call('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
                    else:
                        for kind in ('mousePressed','mouseReleased'):
                            c.call('Input.dispatchMouseEvent', {'type':kind,'button':'left','x':x,'y':y,'clickCount':1})
                    deadline = time.monotonic() + 5
                    while not c.eval_js(f'!audioPlayer.seeking && Math.abs(audioPlayer.currentTime-audioPlayer.duration*{ratio})<.6'):
                        assert time.monotonic() < deadline, (mobile, ratio)
                        time.sleep(.05)
                assert c.eval_js('audioPlayer.paused && window.__seekCount===3'), c.eval_js('window.__seekCount')
                c.eval_js('btnBackToAlbumHome.click()')
                assert c.eval_js("!document.body.matches('.music-mode,.hue-prism-only') && audioPlayer.paused")
                # A near-end seek during buffering must not start the next song
                # until the requested track actually plays through to ended.
                c.call('Network.enable')
                c.call('Network.setCacheDisabled', {'cacheDisabled': True})
                conditions = dict(offline=False, downloadThroughput=-1, uploadThroughput=-1)
                try:
                    c.call('Network.emulateNetworkConditions', dict(conditions, latency=1800))
                    c.eval_js('''window.__endedTracks=[];
                        audioPlayer.addEventListener('ended',()=>__endedTracks.push(true),{once:true});
                        loadTrack(6,true);
                        playerProgressSlider.value=999;
                        playerProgressSlider.dispatchEvent(new Event('input',{bubbles:true}))''')
                    time.sleep(.85)
                    assert c.eval_js("__hueCurrentTrackIdx===6 && playerProgressSlider.value==='999'"), mobile
                    deadline = time.monotonic() + 20
                    while not c.eval_js('__endedTracks.length && __hueCurrentTrackIdx===7 && !audioPlayer.paused && audioPlayer.readyState>=2'):
                        assert time.monotonic() < deadline, (mobile, 'buffered seek or natural end')
                        time.sleep(.1)
                finally:
                    c.call('Network.emulateNetworkConditions', dict(conditions, latency=0))
                    c.call('Network.setCacheDisabled', {'cacheDisabled': False})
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
                        # Full album opacity is also drawn during steady-state rack focus.
                        # At zero opacity the compositor bypasses the album entirely.
                        direction = 1 if expected else -1
                        assert all(0 <= x <= 1 for x in samples), (view, samples)
                        assert all((b - a) * direction >= -1e-6 for a, b in zip(samples, samples[1:])), (view, samples)
                        assert abs(samples[-1] - expected) < .1, (view, samples)
                        if not expected:
                            assert 0 not in samples, (view, samples)
                        assert c.eval_js("getComputedStyle(document.getElementById('playerLyricsWatermark')).filter") == f'opacity({expected})'
                        break
                    assert time.monotonic() < deadline, (view, opacity, samples)
                    time.sleep(.07)

            for label, width, height, mobile in [('desktop', 1440, 900, False), ('mobile', 390, 844, True)]:
                c.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': mobile})
                c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html?lite=0'})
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
                                    const album = uniforms.uAlbum.value;
                                    // Native opaque rendering bypasses the album target outside a focus cue.
                                    const native = uniforms.uOpacity.value === 1 && uniforms.uRack.value === 0 && uniforms.uGlass.value === 0;
                                    if (renderer.getRenderTarget() !== null || (album ? album.format !== THREE.RGBAFormat : !native))
                                        throw new Error('invalid foreground composite');
                                    window.__foregroundSamples.push(uniforms.uOpacity.value);
                                }
                                return render.call(renderer, currentScene, camera);
                            };
                        }
                        return sync.apply(this, args);
                    };
                    // Stay in the ECG verse for mute/restore checks. The trace yields to the cube at 30.7s.
                    __huePlayControls.seekToTime(10);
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
                c.eval_js("window.__hueSetVolume(.5)")
                wait_for_trace(lambda s: s['deviation'] >= 6, 'unmute did not restore motion')
                c.eval_js("window.__originalPlaydeadAnalyser = window.__hueAudioAnalyser; window.__hueAudioAnalyser = {fftSize:128,frequencyBinCount:64,getFloatTimeDomainData: a=>a.fill(0),getByteFrequencyData:a=>a.fill(210)};")
                wait_for_trace(flat, 'silent audio with nonzero stale spectrum')
                c.eval_js("window.__hueAudioAnalyser = window.__originalPlaydeadAnalyser; delete window.__originalPlaydeadAnalyser;")
                wait_for_trace(lambda s: s['deviation'] >= 6, 'real analyser did not restore motion')
                c.eval_js("audioPlayer.muted = true")
                wait_for_trace(flat, 'native audio mute')
                c.eval_js("audioPlayer.muted = false; __huePlayControls.setPlayingState(false)")
                wait_for_trace(flat, 'manual backdrop should stay and flatten on pause')
                assert state()['prismActive'] and c.eval_js("document.body.classList.contains('hue-prism-only')"), (label, state())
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
                errors = [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown']
                assert not errors, (label, errors)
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
                c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html?lite=0'})
                c.call('Page.bringToFront')
                v.wait_gate_interactive(c)
                v.wait_ready(c)
                v.type_gate_chars(c, 'RGB')
                v.wait_gate_hidden(c)
                default_volume = c.eval_js("[Number(document.getElementById('playerVolumeSlider').value), window.__hueGetVolume()]")
                assert default_volume == [50, .5], (mobile, default_volume)
                c.eval_js("document.getElementById('btnEnterMusicPlayer').click(); loadTrack(5,true)")
                deadline = time.monotonic() + 12
                while not c.eval_js('!audioPlayer.paused && audioPlayer.currentTime > .2'):
                    assert time.monotonic() < deadline, 'Track 06 did not start'
                    time.sleep(.15)
                c.eval_js("__huePlayControls.setPlayingState(false)")
                initial = c.eval_js('audioPlayer.currentTime')
                c.eval_js("document.querySelector('#btnMusicViewHandle').click()")
                time.sleep(.7)
                manual = c.eval_js("audioPlayer.paused && document.body.classList.contains('hue-prism-only')")
                assert manual and abs(c.eval_js('audioPlayer.currentTime') - initial) < .05, (mobile, state())
                wait_idle('manual prism')
                assert state()['controlsHidden'] and state()['prismActive'], (mobile, state())
                assert c.eval_js("getComputedStyle(document.getElementById('btnPlayerPlayPause')).visibility === 'hidden'")
                tap_blank(mobile, width * .55, height * .36)
                assert not state()['controlsHidden'] and state()['prismActive'], (mobile, state())
                assert c.eval_js("audioPlayer.paused && document.body.classList.contains('hue-prism-only')")
                c.eval_js("document.querySelector('.aux-caption').click()")
                assert c.eval_js("document.body.classList.contains('hue-visual-only') && audioPlayer.paused")
                c.eval_js("document.querySelector('.aux-fx').click()")
                assert not state()['prismActive'] and c.eval_js('audioPlayer.paused')
                assert c.eval_js("document.body.matches('.hue-prism-only.hue-visual-only') && window.__mobileMusicView === 'cd'")
                assert c.eval_js('audioPlayer.paused')
                c.eval_js("__huePlayControls.setPlayingState(true); document.querySelector('.aux-caption').click();document.querySelector('.aux-fx').click(); loadTrack(6,true)")
                deadline = time.monotonic() + 12
                while not c.eval_js("!audioPlayer.paused && audioPlayer.currentTime > .15 && audioPlayer.currentSrc.includes('/07.mp3')"):
                    assert time.monotonic() < deadline, (mobile, state())
                    time.sleep(.15)
                assert state()['prismActive'] and c.eval_js("document.body.classList.contains('hue-prism-only')")
                previous_time = c.eval_js("audioPlayer.pause(); audioPlayer.currentTime")
                time.sleep(.3)
                assert state()['prismActive'] and c.eval_js("audioPlayer.paused && document.body.classList.contains('hue-prism-only')"), (mobile, state())
                assert abs(c.eval_js('audioPlayer.currentTime') - previous_time) < .1, (mobile, previous_time)
                c.eval_js("__huePlayControls.setPlayingState(true)")
                deadline = time.monotonic() + 4
                while not c.eval_js(f"!audioPlayer.paused && audioPlayer.currentTime > {previous_time + .1}"):
                    assert time.monotonic() < deadline, (mobile, 'view-three playback did not resume')
                    time.sleep(.1)
                assert state()['prismActive'] and c.eval_js("document.body.classList.contains('hue-prism-only')"), (mobile, state())
                c.eval_js("document.getElementById('btnPlayerPlayPause').click()")
                time.sleep(.3)
                assert state()['prismActive'] and c.eval_js("audioPlayer.paused && document.body.classList.contains('hue-prism-only')"), (mobile, state())
                escape_prism()
                assert not state()['prismActive'] and c.eval_js("audioPlayer.paused && !document.body.classList.contains('hue-prism-only')"), (mobile, state())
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
                c.eval_js("document.querySelector('[data-option=pet]').click()")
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
            c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html?lite=0'})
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
                exceptions = [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown']
                assert not exceptions, (label, exceptions)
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
        verify_desktop_wake()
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

if __name__ == '__main__':
    main()
