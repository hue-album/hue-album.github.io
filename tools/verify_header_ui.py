"""Header grouping, touch targets, native fullscreen and idle wake checks."""
import argparse, json, os, subprocess, time, tempfile, shutil
from contextlib import suppress
from pathlib import Path
import verify_play_edition as v
from browser_test_support import render_scale_preload

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site-dir', default=v.REPO_ROOT)
    ap.add_argument('--out-dir', default=str(Path(v.REPO_ROOT) / 'artifacts/header-ui'))
    ap.add_argument('--profile')
    args = ap.parse_args()
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    s, thread, port, stats, lock = v.start_local_http_server(args.site_dir)
    cp = v.find_free_port()
    profile = Path(tempfile.mkdtemp(prefix='hue-header-')).resolve()
    c = None
    results = []
    p = subprocess.Popen([v.find_browser_binary(), f'--remote-debugging-port={cp}', '--remote-allow-origins=*', f'--user-data-dir={profile}', '--headless=new', '--guest', '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--mute-audio', 'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    def click(sel):
        xy = c.eval_js(f'(() => {{const r=document.querySelector({json.dumps(sel)}).getBoundingClientRect();return {{x:r.x+r.width/2,y:r.y+r.height/2}};}})()')
        c.call('Input.dispatchMouseEvent', {'type': 'mousePressed', 'button': 'left', 'clickCount': 1, **xy})
        c.call('Input.dispatchMouseEvent', {'type': 'mouseReleased', 'button': 'left', 'clickCount': 1, **xy})

    def open_view_switcher():
        if c.eval_js("(() => { const h=document.getElementById('btnMusicViewHandle'); return h.getClientRects().length && h.getAttribute('aria-expanded')==='false'; })()"):
            click('#btnMusicViewHandle')
            wait_expr("!document.getElementById('mobileViewSwitcher').inert && getComputedStyle(document.getElementById('mobileViewSwitcher')).opacity==='1' && !document.getElementById('mobileViewSwitcher').getAnimations().some(a=>a.pending || a.playState==='running')")

    def assert_opaque_handles(selectors):
        c.eval_js("document.body.classList.add('mobile-touch-active')")
        for button, fill in selectors:
            style = c.eval_js(f"[getComputedStyle(document.querySelector({json.dumps(button)})).opacity, getComputedStyle(document.querySelector({json.dumps(fill)})).backgroundColor]")
            assert style == ['1', 'rgb(255, 255, 255)'], (button, style)
        c.eval_js("document.body.classList.remove('mobile-touch-active')")

    def check_ios_lightbox():
        click('#btnTopShelfToggle')
        wait_expr("document.body.classList.contains('top-bar-open') && getComputedStyle(document.getElementById('rgbLightboxBar')).opacity==='1'")
        for index, (key, rgb) in enumerate([('r', '255, 0, 0'), ('g', '0, 255, 0'), ('b', '0, 0, 255'), ('r', '255, 0, 0')]):
            group = '#rgbLightboxBar .rgb-lb-dot' if index == 0 else '#rgbLightboxOverlay .rgb-lb-switch-dot'
            click(f'{group}[data-rgb={key}]')
            state = c.eval_js("""(() => {
                const root = document.documentElement;
                const overlay = document.getElementById('rgbLightboxOverlay');
                return { color:getComputedStyle(overlay).backgroundColor, position:getComputedStyle(overlay).position,
                    root:getComputedStyle(root).backgroundColor, theme:document.querySelector('meta[name=theme-color]').content,
                    bands:['::before','::after'].map(p => getComputedStyle(root,p).backgroundColor) };
            })()""")
            assert state == {'color': f'rgb({rgb})', 'position': 'absolute', 'root': 'rgb(226, 229, 234)',
                             'theme': '#e2e5ea', 'bands': ['rgb(226, 229, 234)'] * 2}, state
        wait_expr("getComputedStyle(document.getElementById('rgbLightboxOverlay')).opacity==='1'")
        v.save_shot(c, str(out), 'iphone_rgb_red.png')
        click('#rgbLightboxOverlay')
        wait_expr("!document.documentElement.classList.contains('ios-lightbox-open') && getComputedStyle(document.getElementById('rgbLightboxOverlay')).visibility==='hidden'")
        print('[IOS_LIGHTBOX_NEUTRAL_THEME] red, green, blue, red', flush=True)

    def check_touch_swipes(width, height):
        c.call('Emulation.setTouchEmulationEnabled', {'enabled': True, 'maxTouchPoints': 2})

        def dispatch(kind, points):
            c.call('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': points})

        def point(x, y, finger=1):
            return {'x': x, 'y': y, 'id': finger}

        def swipe(x, y, dx, dy, *, pinch=False):
            assert c.eval_js(f'document.elementFromPoint({x},{y}) === window.hueViewer.renderer.domElement')
            dispatch('touchStart', [point(x, y)])
            if pinch:
                dispatch('touchStart', [point(x, y), point(x, y + 32, 2)])
            for step in (0.25, 0.5, 1):
                points = [point(x + dx * step, y + dy * step)]
                if pinch:
                    points.append(point(x + dx * step, y + dy * step + 45, 2))
                dispatch('touchMove', points)
            dispatch('touchEnd', [])

        y = round(height * 0.39)
        x = width // 2
        for dx, dy, pinch, view in [(108, 0, False, 'cd'), (-19, 0, False, 'cd'), (0, 85, False, 'cd'),
                                     (-108, 0, True, 'cd'), (-108, 0, False, 'pet'), (-108, 0, False, 'pet'),
                                     (108, 0, False, 'cd')]:
            swipe(x, y, dx, dy, pinch=pinch)
            state = c.eval_js("[window.__mobileMusicView, audioPlayer.paused, window.__entryPlayCalls]")
            assert state == [view, True, 0], (dx, dy, pinch, state)
        for theta in (0.35, 3.0):
            c.eval_js(f"""(() => {{
                const {{camera, targetSpherical, camSpherical, updateCameraFromSpherical}} = window.hueViewer;
                window.applyResponsiveMusicCamera(true);
                for (const cam of [targetSpherical, camSpherical]) {{
                    cam.theta = {theta}; cam.phi = 1.4; cam.radius = 500; cam.target.set(0, 0, 0);
                }}
                updateCameraFromSpherical();
                camera.updateMatrixWorld();
                window.__panTestAnchor = camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(500).add(camera.position);
            }})()""")
            project = """(() => {
                const camera = window.hueViewer.camera;
                camera.updateMatrixWorld();
                const screen = window.__panTestAnchor.clone().project(camera);
                return [screen.x * innerWidth / 2, -screen.y * innerHeight / 2];
            })()"""
            for dx in (70, -70):
                before = c.eval_js(project)
                fingers = [point(x, y), point(x, y + 34, 2)]
                dispatch('touchStart', fingers)
                for step in (0.25, 0.5, 1):
                    dispatch('touchMove', [point(x + dx * step, y), point(x + dx * step, y + 34, 2)])
                dispatch('touchEnd', [])
                c.eval_js("for(let i=0;i<45;i++) window.hueViewer.updateCameraFromSpherical()")
                after = c.eval_js(project)
                assert abs(after[0] - before[0] - dx) < 9 and abs(after[1] - before[1]) < 5, (
                    theta, dx, before, after,
                    c.eval_js("(() => {const {targetSpherical:s,renderer:r}=hueViewer;return {theta:s.theta,radius:s.radius,target:s.target.toArray(),canvas:r.domElement.clientHeight,height:document.getElementById('canvasContainer').clientHeight};})()"))
        c.eval_js('delete window.__panTestAnchor; window.applyResponsiveMusicCamera(true)')
        c.call('Emulation.setTouchEmulationEnabled', {'enabled': False})
        print('[MUSIC_TOUCH_SWIPES] left to lyrics, right to CD, vertical drag, pinch and paused audio', flush=True)
        print('[MUSIC_TWO_FINGER_PAN] Object follows the fingers at both camera angles', flush=True)

    def check_volume_layout(label):
        volume = c.eval_js("""(() => {
            const box = id => document.getElementById(id).getBoundingClientRect();
            const speaker = box('btnPlayerVolume'), seek = box('playerTimeTotal'), play = box('btnPlayerPlayPause');
            return {afterTime:speaker.left >= seek.right, aligned:Math.abs((speaker.top+speaker.bottom-seek.top-seek.bottom)/2)<1,
                    centered:Math.abs((play.left+play.right-innerWidth)/2)<1, target:speaker.width};
        })()""")
        assert volume == {'afterTime': True, 'aligned': True, 'centered': True, 'target': 44}, volume
        glass_bounds = """(() => {const r=hueVolumeControl.querySelector('.hue-volume-glass').getBoundingClientRect();
            return {width:r.width,height:r.height,bottom:r.bottom,left:r.left};})()"""
        closed = c.eval_js(glass_bounds)
        assert closed['width'] == closed['height'] == 28, closed
        if label == 'mobile':
            v.save_shot(c, str(out), label + '_volume_collapsed.png')
            c.call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'no-preference'}]})
            c.eval_js(f"""window.__volumeFrames=[];
                hueVolumeControl.querySelector('.hue-volume-glass').addEventListener('transitionrun', e => {{
                    if (e.propertyName !== 'height') return;
                    let frames=0;
                    function sample() {{ window.__volumeFrames.push({glass_bounds}); if (++frames<24) requestAnimationFrame(sample); }}
                    sample();
                }});""")
        click('#btnPlayerVolume')
        wait_expr("!hueVolumePanel.hidden && document.activeElement === playerVolumeSlider && !hueVolumeControl.getAnimations({subtree:true}).some(a => a.playState==='running')")
        assert c.eval_js("""(() => {
            const panel=hueVolumePanel.getBoundingClientRect();
            const glass=hueVolumeControl.querySelector('.hue-volume-glass').getBoundingClientRect();
            const speaker=btnPlayerVolume.getBoundingClientRect();
            return panel.left>=0 && panel.top>=0 && panel.right<=innerWidth && Math.abs(panel.bottom-speaker.top)<1
                && panel.width===44 && glass.width===28 && Math.abs(glass.bottom-14-(speaker.top+speaker.bottom)/2)<1
                && Math.abs((glass.left+glass.right-speaker.left-speaker.right)/2)<1
                && hueVolumeControl.querySelectorAll('svg').length===1 && hueVolumeControl.textContent.trim()==='';
        })()""")
        opened = c.eval_js(glass_bounds)
        assert opened['height'] > 100 and opened['bottom'] == closed['bottom'] and opened['left'] == closed['left'], (closed, opened)
        if label == 'mobile':
            frames = c.eval_js('window.__volumeFrames')
            assert any(29 < row['height'] < opened['height'] - 1 for row in frames), frames
            assert all(row['bottom'] == closed['bottom'] and row['left'] == closed['left'] for row in frames), frames
        x, top, height = c.eval_js("(() => {const b=hueVolumePanel.getBoundingClientRect();return [b.left+b.width/2,b.top,b.height];})()")
        levels = []
        touch = label in ('mobile', 'small')
        if touch:
            x -= 17  # Drag within the 44px hit area outside the visible glass.
            c.call('Emulation.setTouchEmulationEnabled', {'enabled': True})
            for kind, fraction in (('touchStart', 0.77), ('touchMove', 0.57), ('touchMove', 0.23)):
                c.call('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': top + height * fraction, 'id': 1}]})
                levels.append(c.eval_js('Number(playerVolumeSlider.value)'))
            c.call('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            c.call('Emulation.setTouchEmulationEnabled', {'enabled': False})
        else:
            for fraction in (0.77, 0.23):
                for kind in ('mousePressed', 'mouseReleased'):
                    c.call('Input.dispatchMouseEvent', {'type': kind, 'button': 'left', 'clickCount': 1, 'x': x, 'y': top + height * fraction})
                levels.append(c.eval_js('Number(playerVolumeSlider.value)'))
        assert levels[0] < 40 and levels[-1] > 60, (label, levels)
        c.eval_js("playerVolumeSlider.value=42; playerVolumeSlider.dispatchEvent(new Event('input',{bubbles:true}))")
        assert c.eval_js("playerVolumeSlider.getAttribute('aria-valuetext')==='42%' && audioPlayer.paused")
        wait_expr("""(() => {
            const glass=hueVolumeControl.querySelector('.hue-volume-glass');
            const fill=glass.querySelector('.hue-volume-fill');
            return Math.abs(fill.getBoundingClientRect().height - (35 + (glass.clientHeight-35)*.42))<1
                && getComputedStyle(fill).animationName==='none';
        })()""")
        if label == 'mobile':
            colors = c.eval_js("""(() => {
                const original = window.__hueCurrentTrackIdx;
                const colors = [];
                for (let track=0; track<9; track++) {
                    window.loadTrack(track, false);
                    colors.push([window.__hueCurrentTrack.num, window.__hueCurrentTrack.color, hueVolumeControl.style.getPropertyValue('--volume-color')]);
                }
                window.loadTrack(original, false);
                return colors;
            })()""")
            assert [num for num, _, _ in colors] == [f'{i:02}' for i in range(1, 10)] and all(color == applied for _, color, applied in colors), colors
            assert len({color for _, color, _ in colors}) > 1, colors
            print('[TRACK_VOLUME_COLORS] 9/9 track colors follow the current song', flush=True)
        v.save_shot(c, str(out), label + '_volume.png')
        if label == 'mobile':
            original = c.eval_js('window.__hueCurrentTrackIdx')
            seen = {colors[original][1]}
            for index, (num, color, _) in enumerate(colors):
                if color in seen:
                    continue
                seen.add(color)
                c.eval_js(f'window.loadTrack({index}, false)')
                time.sleep(0.48)
                assert c.eval_js("playerVolumeSlider.value==='42' && audioPlayer.paused")
                v.save_shot(c, str(out), f'{label}_volume_track_{num}.png')
            c.eval_js(f'window.loadTrack({original}, false)')
        if label == 'mobile':
            c.eval_js('window.__volumeFrames=[]')
        c.eval_js("""window.__volumeTestCalls=[];
            window.__originalVolumeSetter=window.__hueSetVolume;
            window.__hueSetVolume=level=>{window.__volumeTestCalls.push(level);window.__originalVolumeSetter(level);};""")
        click('#btnPlayerVolume')
        assert c.eval_js("!hueVolumePanel.hidden && playerVolumeSlider.value==='0' && btnPlayerVolume.getAttribute('aria-label')==='恢復音量' && !btnPlayerVolume.querySelector('[data-mute]').hasAttribute('hidden') && audioPlayer.paused")
        if label == 'mobile':
            wait_expr("getComputedStyle(hueVolumeControl.querySelector('.hue-volume-fill')).opacity==='0'")
            v.save_shot(c, str(out), label + '_volume_muted.png')
        click('#btnPlayerVolume')
        assert c.eval_js("!hueVolumePanel.hidden && playerVolumeSlider.value==='42' && btnPlayerVolume.getAttribute('aria-label')==='靜音' && audioPlayer.paused")
        assert c.eval_js('window.__volumeTestCalls') == [0, 0.42]
        c.eval_js('window.__hueSetVolume=window.__originalVolumeSetter')
        for kind in ('keyDown', 'keyUp'):
            c.call('Input.dispatchKeyEvent', {'type': kind, 'key': 'Escape', 'code': 'Escape', 'windowsVirtualKeyCode': 27})
        wait_expr(f'hueVolumePanel.hidden && {glass_bounds}.height===28')
        assert c.eval_js(glass_bounds) == closed
        if label == 'mobile':
            frames = c.eval_js('window.__volumeFrames')
            assert any(29 < row['height'] < opened['height'] - 1 for row in frames), frames
            assert all(row['bottom'] == closed['bottom'] and row['left'] == closed['left'] for row in frames), frames
            c.call('Emulation.setEmulatedMedia', {'features': []})
        c.eval_js("playerVolumeSlider.value=100; playerVolumeSlider.dispatchEvent(new Event('input',{bubbles:true}))")

    def check_progress_pair(view_button):
        pair = c.eval_js(f"""(() => {{
            const left=document.getElementById('{view_button}'), right=document.getElementById('btnPlayerVolume');
            const a=left.getBoundingClientRect(), b=right.getBoundingClientRect();
            const play=document.getElementById('btnPlayerPlayPause').getBoundingClientRect();
            const time=document.getElementById('playerTimeCurrent').getBoundingClientRect();
            const material=button=>getComputedStyle(button.parentElement.querySelector('.hue-progress-glass')).backgroundImage;
            const icon=button=>button.querySelector('svg').getBoundingClientRect().width;
            return {{mirrored:Math.abs(a.left+a.right+b.left+b.right-2*(play.left+play.right))<1,
                level:Math.abs(a.top-b.top)<1 && Math.abs(a.top+a.bottom-time.top-time.bottom)<1,
                targets:[a.width,a.height,b.width,b.height], icons:[icon(left),icon(right)],
                sameMaterial:material(left)===material(right), ordered:a.right<=time.left && a.left>=0 && b.right<=innerWidth}};
        }})()""")
        assert pair == {'mirrored': True, 'level': True, 'targets': [44]*4, 'icons': [16,16],
                        'sameMaterial': True, 'ordered': True}, (view_button, pair)

    def wait_expr(expr):
        deadline = time.monotonic() + 5
        while not c.eval_js(expr):
            if time.monotonic() >= deadline:
                diagnostic = c.eval_js('({capable:document.fullscreenEnabled,focus:document.hasFocus(),activation:navigator.userActivation.isActive,error:window.__hueFullscreenLastError,full:!!document.fullscreenElement,hidden:window.__hueScreensaver.getState().controlsHidden})')
                raise AssertionError((expr, diagnostic))
            time.sleep(0.1)

    def check_gate_keyboard(label):
        c.eval_js("""(() => {
            const viewport = window.visualViewport;
            let height = innerHeight, top = 0;
            Object.defineProperties(viewport, {
                height: {get: () => height},
                offsetTop: {get: () => top}
            });
            window.__setTestKeyboard = (nextHeight, nextTop = 0, event = 'resize') => {
                height = nextHeight;
                top = nextTop;
                viewport.dispatchEvent(new Event(event));
            };
        })()""")
        bounds = """(() => {
            const r = id => {
                const box = document.getElementById(id).getBoundingClientRect();
                return {top:box.top, bottom:box.bottom, width:box.width, height:box.height};
            };
            return {logo:r('rgbGateLogo'), input:r('rgbPassInput'), code:rgbPassInput.value};
        })()"""
        # The gate is interactive while its entrance still transforms these bounds.
        gate_settled = """(() => {
            const gate = document.getElementById('hueRgbGate');
            const card = gate.querySelector('.rgb-gate-card');
            const slots = gate.querySelector('.rgb-slots-wrap');
            return gate.classList.contains('is-entered')
                && !gate.classList.contains('is-keyboard-open')
                && [card, slots].every(el => {
                    const style = getComputedStyle(el);
                    return style.transform === 'none' && style.opacity === '1';
                });
        })()"""
        wait_expr(gate_settled)
        normal = c.eval_js(bounds)
        v.type_gate_chars(c, 'r')
        c.eval_js('window.__setTestKeyboard(300, 40)')
        wait_expr("document.getElementById('hueRgbGate').classList.contains('is-keyboard-open')")
        compact = c.eval_js(bounds)
        assert compact['logo']['width'] < normal['logo']['width'], compact
        assert compact['logo']['top'] >= 52 and compact['input']['bottom'] <= 328, compact
        c.eval_js("window.__setTestKeyboard(300, 75, 'scroll')")
        wait_expr("getComputedStyle(document.getElementById('hueRgbGate')).getPropertyValue('--gate-view-top').trim()==='75px'")
        shifted = c.eval_js(bounds)
        assert abs(shifted['logo']['top'] - compact['logo']['top'] - 35) < 1, shifted
        v.save_shot(c, str(out), label + '_gate_keyboard.png')
        c.eval_js('window.__setTestKeyboard(96, 72)')
        wait_expr("document.getElementById('rgbGateLogo').getBoundingClientRect().width===0")
        short = c.eval_js(bounds)
        assert short['input']['top'] >= 72 and short['input']['bottom'] <= 168 and short['input']['height'] >= 44, short
        # Android can dismiss the keyboard without blurring the text field.
        c.eval_js('window.__setTestKeyboard(innerHeight)')
        wait_expr(gate_settled)
        restored = c.eval_js(bounds)
        assert restored == {**normal, 'code': 'r'}, {'before': normal, 'after': restored}
        c.eval_js('window.__setTestKeyboard(300, 40)')
        wait_expr("document.getElementById('hueRgbGate').classList.contains('is-keyboard-open')")
        v.type_gate_chars(c, 'GB')

    def layout():
        return c.eval_js("(() => {const r=id=>{let e=document.getElementById(id),x=e.getBoundingClientRect();return {x:x.x,y:x.y,right:x.right,bottom:x.bottom,w:x.width,h:x.height};};const h=r('albumTrackHeader'),sw=r('mobileViewSwitcher'),title=r('btnPlayerToggleTracks'),play=r('btnPlayerPlayPause'),right=r('musicTopRightControls'),rgb=r('btnTopShelfToggle');const buttons=[...document.querySelectorAll('#mobileViewSwitcher button,#musicTopRightControls button')].filter(x=>getComputedStyle(x).display!=='none');const homeButtonSize=parseFloat(getComputedStyle(document.querySelector('#floatingDock .mode-btn')).width),active=document.querySelector('.mobile-view-btn.is-active'),activeInset=parseFloat(getComputedStyle(active,'::before').left);return {h,sw,title,play,right,rgb,homeButtonSize,activeDiscSize:active.getBoundingClientRect().width-2*activeInset,homeIconSize:['width','height'].map(key=>getComputedStyle(document.querySelector('#floatingDock .mode-btn svg'))[key]),viewIconSizes:[...document.querySelectorAll('#mobileViewSwitcher svg')].map(svg=>[getComputedStyle(svg).width,getComputedStyle(svg).height]),parent:document.getElementById('mobileViewSwitcher').parentElement.id,buttons:buttons.map(x=>({id:x.id||x.dataset.view,w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height})),scrollW:document.documentElement.scrollWidth,windowW:innerWidth};})()")
    try:
        c = v.CDPClient(v.wait_for_cdp(cp))
        c.call('Page.enable')
        c.call('Runtime.enable')
        c.call('Page.addScriptToEvaluateOnNewDocument', {'source': render_scale_preload() + "\ntry{localStorage.removeItem('hue_play_unlocked_v1')}catch(e){}"})
        for label, width, height, mob in [('desktop', 1440, 900, False), ('tablet', 768, 1024, False), ('mobile', 390, 844, True), ('small', 320, 568, True)]:
            if args.profile and args.profile != label:
                continue
            c.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 2 if mob else 1, 'mobile': mob})
            c.call('Emulation.setTouchEmulationEnabled', {'enabled': mob})
            if mob:
                c.call('Emulation.setUserAgentOverride', {'userAgent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 Version/26.1 Mobile/15E148 Safari/604.1'})
            c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html'})
            c.call('Page.bringToFront')
            v.wait_gate_interactive(c)
            v.wait_ready(c)
            if mob:
                check_gate_keyboard(label)
            else:
                v.type_gate_chars(c, 'RGB')
            v.wait_gate_hidden(c)
            home_zoom = 0.86 if label == 'small' else 0.9 if mob else 1
            assert c.eval_js('window.hueViewer.camera.zoom') == home_zoom
            if mob:
                c.call('Emulation.setTouchEmulationEnabled', {'enabled': False})
                assert_opaque_handles([('#btnTopShelfToggle', '#btnTopShelfToggle'), ('#btnBottomShelfToggle', '#btnBottomShelfToggle')])
                check_ios_lightbox()
            home_handle_center = c.eval_js("(() => { const r=document.getElementById('btnBottomShelfToggle').getBoundingClientRect(); return r.top+r.height/2; })()")
            if not mob:
                click('#btnBottomShelfToggle')
                wait_expr("document.body.classList.contains('bottom-bar-open') && !document.getElementById('playBottomControls').getAnimations().some(a=>a.pending || a.playState==='running')")
                home_shelf = c.eval_js("(() => { const r=document.getElementById('floatingDock').getBoundingClientRect(); return {center:r.top+r.height/2,height:r.height}; })()")
                paths = c.eval_js("[...document.querySelectorAll('#floatingDock [data-mode=unfold] path,#floatingDock [data-mode=petfold] path')].map(path=>path.getAttribute('d'))")
                assert len(paths) == 2 and paths[0] != paths[1], paths
            check_progress_pair('btnEnterMusicPlayer')
            v.save_shot(c, str(out), label + '_home.png')
            wait_expr('!audioPlayer.paused && audioPlayer.readyState >= 1')
            click('#btnEnterMusicPlayer')
            wait_expr("document.body.classList.contains('music-mode') && !audioPlayer.paused")
            check_progress_pair('btnBackToAlbumHome')
            assert c.eval_js('window.hueViewer.camera.zoom') == 1
            click('#btnPlayerPlayPause')
            wait_expr('audioPlayer.paused && !window.__hueIsMusicPlaying')
            c.eval_js("window.__entryPlayCalls=0;const originalPlay=audioPlayer.play;audioPlayer.play=function(){window.__entryPlayCalls++;return originalPlay.apply(this,arguments)}")
            for position in (0, 10):
                c.eval_js(f'window.__huePlayControls.seekToTime({position})')
                click('#btnBackToAlbumHome')
                wait_expr("!document.body.classList.contains('music-mode') && !audioPlayer.seeking")
                assert c.eval_js('window.hueViewer.camera.zoom') == home_zoom
                click('#btnEnterMusicPlayer')
                wait_expr("document.body.classList.contains('music-mode')")
                assert c.eval_js(f'audioPlayer.paused && !window.__hueIsMusicPlaying && window.__entryPlayCalls===0 && Math.abs(audioPlayer.currentTime-{position})<0.05'), (label, position)
            if mob:
                assert_opaque_handles([('#btnTopShelfToggle', '#btnTopShelfToggle'), ('#btnMusicViewHandle', '#btnMusicViewHandle .shelf-bar-pill')])
                check_touch_swipes(width, height)
            check_volume_layout(label)
            click('#btnPlayerPlayPause')
            wait_expr('!audioPlayer.paused && window.__hueIsMusicPlaying')
            c.eval_js('audioPlayer.play=originalPlay')
            print('[MUSIC_ENTRY_PRESERVES_PLAYBACK]', label, flush=True)
            time.sleep(0.4)
            v.pump_frames(c, 20)
            handle = c.eval_js("(() => { const h=document.getElementById('btnMusicViewHandle'), b=h.getBoundingClientRect(), p=document.getElementById('btnPlayerPlayPause').getBoundingClientRect(); return {width:b.width,height:b.height,bottom:b.bottom,playTop:p.top,centerDelta:(b.left+b.right-p.left-p.right)/2,expanded:h.getAttribute('aria-expanded'),visible:getComputedStyle(document.getElementById('mobileViewSwitcher')).opacity!=='0'}; })()")
            assert handle['width'] >= 44 and handle['height'] >= 44 and abs(handle['centerDelta']) < 1 and handle['bottom'] <= handle['playTop'] + 1, handle
            handle_center = handle['bottom'] - handle['height'] / 2
            assert abs(handle_center - home_handle_center) < 1 and 22 <= handle['playTop'] - handle_center <= 25, handle
            assert handle['expanded'] == 'false' and not handle['visible'], handle
            v.save_shot(c, str(out), label + '_view_handle.png')
            c.eval_js("""window.__viewShelfMotion = [];
                for (const id of ['btnMusicViewHandle', 'mobileViewSwitcher']) {
                    const el = document.getElementById(id);
                    el.addEventListener('transitionrun', event => {
                        if (event.target === el) window.__viewShelfMotion.push([id, event.propertyName]);
                    });
                }
            """)
            open_view_switcher()
            if mob:
                lyric_gap = c.eval_js("""(() => {
                    const scroll = document.getElementById('playerLyricsScroll').getBoundingClientRect();
                    const shelf = document.getElementById('mobileViewSwitcher').getBoundingClientRect();
                    return shelf.top - scroll.bottom;
                })()""")
                assert lyric_gap >= 11.5, (label, lyric_gap)
            shelf_motion = {(target, prop) for target in ['btnMusicViewHandle', 'mobileViewSwitcher'] for prop in ['opacity', 'transform']}
            assert shelf_motion <= {tuple(event) for event in c.eval_js('window.__viewShelfMotion')}
            motion = c.eval_js("""(() => {
                const home = getComputedStyle(document.querySelector('#floatingDock .mode-btn'));
                const view = document.querySelector('.mobile-view-btn');
                return [home, getComputedStyle(view), getComputedStyle(view, '::before')]
                    .map(style => [style.transitionDuration.split(',')[0], style.transitionTimingFunction]);
            })()""")
            assert motion[0] == motion[1] and motion[2][0] == motion[0][0] and motion[2][1] == ', '.join([motion[0][1]] * 2), motion
            wait_expr("document.getElementById('btnMusicViewHandle').inert && getComputedStyle(document.getElementById('btnMusicViewHandle')).opacity==='0'")
            shelf_comparison = c.eval_js("""(() => {
                const transitions = [['btnBottomShelfToggle','btnMusicViewHandle'], ['playBottomControls','mobileViewSwitcher']].map(ids =>
                    ids.map(id => {
                        const style=getComputedStyle(document.getElementById(id));
                        return ['transitionProperty','transitionDuration','transitionTimingFunction'].map(key=>style[key]);
                    })
                );
                const source = document.querySelector('#floatingDock [data-mode=back_cd] svg');
                const cd = document.querySelector('#mobileViewSwitcher [data-view=cd] svg');
                const cdIcon = source.innerHTML === cd.innerHTML &&
                    ['viewBox','stroke','stroke-width','fill'].every(key => source.getAttribute(key) === cd.getAttribute(key));
                return {transitions, cdIcon};
            })()""")
            for home, player in shelf_comparison['transitions']:
                assert all(a == b or a.startswith(b + ',') for a, b in zip(home, player)), shelf_comparison
            assert shelf_comparison['cdIcon'], shelf_comparison
            c.eval_js('window.__viewShelfMotion = []')
            click('#btnPlayerPlayPause')
            wait_expr("audioPlayer.paused && document.getElementById('mobileViewSwitcher').inert && getComputedStyle(document.getElementById('mobileViewSwitcher')).opacity==='0'")
            assert shelf_motion <= {tuple(event) for event in c.eval_js('window.__viewShelfMotion')}
            click('#btnPlayerPlayPause')
            wait_expr('!audioPlayer.paused')
            c.eval_js("document.getElementById('btnMusicViewHandle').focus()")
            c.call('Input.dispatchKeyEvent', {'type': 'keyDown', 'key': 'Enter', 'code': 'Enter', 'windowsVirtualKeyCode': 13, 'text': '\r'})
            c.call('Input.dispatchKeyEvent', {'type': 'keyUp', 'key': 'Enter', 'code': 'Enter', 'windowsVirtualKeyCode': 13})
            wait_expr("document.activeElement.classList.contains('mobile-view-btn')")
            c.call('Input.dispatchKeyEvent', {'type': 'keyDown', 'key': 'Escape', 'code': 'Escape'})
            c.call('Input.dispatchKeyEvent', {'type': 'keyUp', 'key': 'Escape', 'code': 'Escape'})
            assert c.eval_js("document.activeElement.id==='btnMusicViewHandle' && document.activeElement.getAttribute('aria-expanded')==='false'")
            open_view_switcher()
            samples = []
            for track in range(9):
                c.eval_js(f'window.loadTrack({track},false);window.__hueScreensaver.activity();window.applyResponsiveMusicCamera(true)')
                st = layout()
                assert st['parent'] == 'musicModeBottomBar' and st['sw']['bottom'] <= st['play']['y'] - 2, st
                shelf_center = st['sw']['y'] + st['sw']['h'] / 2
                assert shelf_center < handle_center, st
                assert st['activeDiscSize'] == st['homeButtonSize'], st
                if not mob:
                    assert abs(st['sw']['h'] - home_shelf['height']) < 1 and abs(shelf_center - home_shelf['center']) < 1, st
                assert abs((st['sw']['x'] + st['sw']['right']) - (st['play']['x'] + st['play']['right'])) < 2, st
                assert st['homeIconSize'] == ['16px', '16px'] and st['viewIconSizes'] == [st['homeIconSize']] * 2, st
                assert st['h']['right'] < st['right']['x'] - 3 and st['title']['y'] >= st['rgb']['bottom'] + 3 if mob else st['h']['right'] < st['right']['x'] - 3, st
                assert st['scrollW'] <= width and all((x['w'] >= 44 and x['h'] >= 44 for x in st['buttons'])), st
                samples.append({'track': track + 1, **st})
            c.eval_js('window.loadTrack(0,true);window.__hueScreensaver.activity()')
            time.sleep(0.25)
            v.pump_frames(c, 20)
            c.eval_js("""window.__viewMotionEvents=[];
                document.getElementById('mobileViewSwitcher').addEventListener('transitionrun', e => {
                    if (e.target.dataset.view === 'pet') window.__viewMotionEvents.push(e.propertyName);
                });""")
            for view in ['cd', 'pet']:
                click(f'#mobileViewSwitcher [data-view={view}]')
                time.sleep(0.25)
                v.pump_frames(c, 20)
                assert c.eval_js('window.__mobileMusicView') == view
                assert c.eval_js(f"document.querySelector('#mobileViewSwitcher [data-view={view}]').getAttribute('aria-pressed')==='true'")
                if view == 'pet':
                    assert {'color', 'box-shadow'} <= set(c.eval_js('window.__viewMotionEvents'))
                    assert abs(c.eval_js('window.__musicCamShiftTarget') + 134) < 0.001
                v.save_shot(c, str(out), label + '_' + view + '.png')
                if mob:
                    box = c.eval_js("(() => {let v=window.hueViewer;window.applyResponsiveMusicCamera(true);v.updateCameraFromSpherical();v.scene.updateMatrixWorld(true);v.camera.updateMatrixWorld(true);let m=window.__mobileMusicView==='cd'?v.cdDiscGroup:v.lyricMeshes[window.__bookletOpticState.activeSheetIdx];let b=new THREE.Box3().setFromObject(m),top=Infinity;if(window.__mobileMusicView==='cd'){for(let i=0;i<64;i++){let a=i*Math.PI/32,p=new THREE.Vector3(63*Math.cos(a),63*Math.sin(a),0).applyMatrix4(m.matrixWorld).project(v.camera);top=Math.min(top,(1-p.y)*innerHeight/2);}}else{for(let x of [b.min.x,b.max.x])for(let y of [b.min.y,b.max.y])for(let z of [b.min.z,b.max.z]){let p=new THREE.Vector3(x,y,z).project(v.camera);top=Math.min(top,(1-p.y)*innerHeight/2);}}return {top,header:document.getElementById('albumTrackHeader').getBoundingClientRect().bottom,dpr:v.renderer.getPixelRatio(),y:window.__musicCamShiftYTarget,fov:v.camera.fov,radius:v.targetSpherical.radius,phi:v.camSpherical.phi,camera:v.camera.position.toArray(),min:b.min.toArray(),max:b.max.toArray()};})()")
                    assert box['top'] >= box['header'] - 3 and abs(box['dpr'] - 1.5) < 0.001, (label, view, box)
            # 視角按鈕不得改變播放意圖、曲目或進度；使用原生輸入事件。
            audio_checks = []
            c.eval_js("window.__viewPlayCalls=0;window.__viewOrigPlay=audioPlayer.play;audioPlayer.play=function(){window.__viewPlayCalls++;return window.__viewOrigPlay.apply(this,arguments)}")
            for method in (['mouse', 'touch', 'space', 'enter'] if mob else ['mouse', 'space', 'enter']):
                for playing in [False, True]:
                    c.eval_js('window.__hueScreensaver.activity();window.__huePlayControls.setPlayingState(true)')
                    time.sleep(0.2)
                    if not playing:
                        click('#btnPlayerPlayPause')
                    assert c.eval_js('!audioPlayer.paused') == playing
                    open_view_switcher()
                    for view in ['cd', 'pet', 'cd']:
                        sel = f'#mobileViewSwitcher [data-view={view}]'
                        before = c.eval_js('({time:audioPlayer.currentTime,track:window.__hueCurrentTrackIdx,calls:window.__viewPlayCalls})')
                        if method == 'mouse':
                            click(sel)
                        elif method == 'touch':
                            xy = c.eval_js(f'(()=>{{let r=document.querySelector({json.dumps(sel)}).getBoundingClientRect();return {{x:r.x+r.width/2,y:r.y+r.height/2}}}})()')
                            c.call('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'id':1,**xy}]})
                            c.call('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
                        else:
                            c.eval_js(f'document.querySelector({json.dumps(sel)}).focus()')
                            key, code, vk = (' ', 'Space', 32) if method == 'space' else ('Enter', 'Enter', 13)
                            for kind in ['keyDown', 'keyUp']:
                                ev = {'type':kind,'key':key,'code':code,'windowsVirtualKeyCode':vk}
                                if kind == 'keyDown':
                                    ev['text'] = ' ' if method == 'space' else '\r'
                                c.call('Input.dispatchKeyEvent', ev)
                        time.sleep(0.15)
                        after = c.eval_js('({paused:audioPlayer.paused,playing:window.__hueIsMusicPlaying,time:audioPlayer.currentTime,track:window.__hueCurrentTrackIdx,calls:window.__viewPlayCalls,view:window.__mobileMusicView})')
                        assert after['paused'] == (not playing) and after['playing'] == playing and after['view'] == view, (label,method,after)
                        assert after['track'] == before['track'] and after['calls'] == before['calls'], (label,method,before,after)
                        assert abs(after['time']-before['time']) < (2 if playing else 0.05), (label,method,before,after)
                        audio_checks.append({'method':method,**after})
            lyric_checks = []
            for playing in [False, True]:
                c.eval_js('window.__huePlayControls.setPlayingState(true);window.__huePlayControls.seekToTime(25)')
                time.sleep(0.25)
                if not playing:
                    click('#btnPlayerPlayPause')
                target = c.eval_js("(()=>{let a=[...document.querySelectorAll('#playerLyricsScroll .ig-lyric-line')],el=a.find(e=>e.classList.contains('active'));el=el.nextElementSibling||el;el.id='viewSeekTarget';return {time:window.__hueCurrentTrack.lyricTimes[a.indexOf(el)],calls:window.__viewPlayCalls}})()")
                click('#viewSeekTarget')
                time.sleep(0.2)
                st = c.eval_js('({paused:audioPlayer.paused,playing:window.__hueIsMusicPlaying,time:audioPlayer.currentTime,calls:window.__viewPlayCalls})')
                assert st['paused'] == (not playing) and st['playing'] == playing and st['calls'] == target['calls'], (label,'lyric',st)
                assert abs(st['time']-target['time']) < (2 if playing else 0.1), (label,target,st)
                c.eval_js("document.getElementById('viewSeekTarget').removeAttribute('id')")
                lyric_checks.append(st)
            print('[LYRIC_SEEK_STATE_PASSED]', label, flush=True)
            assert c.eval_js("""(() => {
                const lines = [...document.querySelectorAll('.ig-lyric-line')];
                const idx = lines.findIndex(line => line.classList.contains('active'));
                const near = lines[idx + 1] || lines[idx - 1];
                const far = lines[idx + 4] || lines[idx - 4];
                return idx >= 0 && near?.style.filter === 'blur(0.65px)' &&
                    far?.style.filter === 'blur(3.1px)' && Number(far.style.opacity) > 0;
            })()"""), label
            c.eval_js('audioPlayer.pause()')
            calls = c.eval_js('window.__viewPlayCalls')
            open_view_switcher()
            click('#mobileViewSwitcher [data-view=pet]')
            time.sleep(0.2)
            assert c.eval_js('audioPlayer.paused && !window.__hueIsMusicPlaying')
            assert c.eval_js('window.__viewPlayCalls') == calls
            c.eval_js('audioPlayer.play=window.__viewOrigPlay;delete window.__viewOrigPlay;window.__huePlayControls.setPlayingState(true)')
            print('[VIEW_AUDIO_STATE_PASSED]', label, len(audio_checks), flush=True)
            click('#btnPlayerToggleTracks')
            assert c.eval_js("!document.getElementById('playerTrackListDrawer').classList.contains('hidden')")
            assert c.eval_js("document.getElementById('playerTrackListDrawer').getBoundingClientRect().top>=document.getElementById('albumTrackHeader').getBoundingClientRect().bottom+7")
            click('#btnPlayerToggleTracks')
            supported = c.eval_js("!document.getElementById('btnHueFullscreen').hidden")
            if label == 'desktop' and supported:
                click('#btnHueFullscreen')
                wait_expr('!!document.fullscreenElement')
                wait_expr("document.getElementById('btnHueFullscreen').getAttribute('aria-pressed')==='true'")
                c.call('Input.dispatchKeyEvent', {'type': 'keyDown', 'key': 'Escape', 'code': 'Escape'})
                c.call('Input.dispatchKeyEvent', {'type': 'keyUp', 'key': 'Escape', 'code': 'Escape'})
                wait_expr('!document.fullscreenElement')
                assert c.eval_js("document.body.classList.contains('music-mode') && !window.audioPlayer.paused")
                c.eval_js('window.__hueScreensaver.activity()')
                time.sleep(11)
                assert c.eval_js('window.__hueScreensaver.getState().controlsHidden')
                click('#btnHueFullscreen')
                time.sleep(0.4)
                assert c.eval_js('!document.fullscreenElement && !window.audioPlayer.paused && !window.__hueScreensaver.getState().controlsHidden')
                click('#btnHueFullscreen')
                wait_expr('!!document.fullscreenElement')
                click('#btnHueFullscreen')
                wait_expr('!document.fullscreenElement')
            results.append({'profile': label, 'fullscreenSupported': supported, 'samples': samples, 'viewAudioChecks': audio_checks, 'lyricSeekChecks': lyric_checks})
            print('[HEADER_PROFILE_PASSED]', label, flush=True)
        c.call('Page.addScriptToEvaluateOnNewDocument', {'source': "Object.defineProperty(document,'fullscreenEnabled',{configurable:true,value:false});"})
        c.call('Page.navigate', {'url': f'http://127.0.0.1:{port}/index.html'})
        v.wait_gate_interactive(c)
        v.wait_ready(c)
        assert c.eval_js("document.getElementById('btnHueFullscreen').hidden")
        c.eval_js("document.getElementById('btnHueFullscreen').click()")
        assert c.eval_js('!document.fullscreenElement && !window.__hueFullscreenLastError')
        assert not [e for e in c.events if e.get('method') == 'Runtime.exceptionThrown']
        (out / 'header-results.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
        print('[HEADER_ALL_PASSED]', flush=True)
    finally:
        if c:
            # Give the browser a chance to exit before force-terminating the test profile.
            c.ws.settimeout(2)
            with suppress(Exception):
                c.call('Browser.close')
            c.close()
        try:
            try:
                p.wait(timeout=4)
            except subprocess.TimeoutExpired:
                p.terminate()
                p.wait(timeout=10)
        finally:
            s.shutdown()
            s.server_close()
            thread.join(timeout=5)
            assert profile.parent == Path(tempfile.gettempdir()).resolve() and profile.name.startswith('hue-header-'), profile
            shutil.rmtree(profile, ignore_errors=True)
if __name__ == '__main__':
    main()
