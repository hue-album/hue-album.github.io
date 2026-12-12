"""Real guide timing, bounded persistence, accessible controls and native keyboard checks."""
import argparse
import json
import time
from pathlib import Path
import verify_play_edition as v
from contextlib import ExitStack
from browser_test_process import browser_process, test_cdp, test_http_server, test_profile
from browser_test_support import render_scale_preload


def main():
    with ExitStack() as resources:
        run(resources)


def run(resources):
    ap = argparse.ArgumentParser()
    ap.add_argument('--site-dir', default=v.REPO_ROOT)
    ap.add_argument('--out-dir', default=str(Path(v.REPO_ROOT)/'artifacts/onboarding'))
    args = ap.parse_args()
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    server, thread, port, stats, lock = resources.enter_context(test_http_server(v.start_local_http_server, args.site_dir))
    cp = v.find_free_port()
    profile = Path(resources.enter_context(test_profile(prefix='hue-guides-'))).resolve()
    resources.enter_context(browser_process([v.find_browser_binary(),f'--remote-debugging-port={cp}','--remote-allow-origins=*',f'--user-data-dir={profile}','--headless=new','--guest','--no-first-run','--autoplay-policy=no-user-gesture-required','--mute-audio','about:blank']))
    report = {}
    def state():
        return c.eval_js('window.__hueGuides.getState()')
    def wait(expr, seconds=8):
        deadline = time.monotonic()+seconds
        while not c.eval_js(expr):
            assert time.monotonic()<deadline, (expr,state(),c.eval_js("({focus:document.hasFocus(),hidden:document.hidden,body:document.body.className,theta:window.hueViewer?.camSpherical.theta,auto:window.hueViewer?.state.autoRotate,input:window.__guideInput})"))
            time.sleep(.1)
    def click(sel):
        deadline = time.monotonic()+12
        previous = None
        while True:
            hit = c.eval_js(f'''(()=>{{
                const el=document.querySelector({json.dumps(sel)}),r=el.getBoundingClientRect();
                const x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y);
                let visible=r.width>0&&r.height>0;
                for(let n=el;n;n=n.parentElement){{const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||Number(s.opacity)<.99)visible=false;}}
                return {{x,y,visible,hit:!!hit&&(el===hit||el.contains(hit)),target:hit&&hit.tagName,body:document.body.className}};
            }})()''')
            stable = previous and abs(hit['x']-previous['x'])<.1 and abs(hit['y']-previous['y'])<.1
            if hit['visible'] and hit['hit'] and stable:
                break
            assert time.monotonic()<deadline, (sel,hit,state())
            previous=hit
            time.sleep(.1)
        xy={'x':hit['x'],'y':hit['y']}
        for kind in ['mousePressed','mouseReleased']:
            c.call('Input.dispatchMouseEvent',{'type':kind,'button':'left','clickCount':1,**xy})
    def key(name, code, vk, shift=False):
        for kind in ['keyDown','keyUp']:
            ev={'type':kind,'key':name,'code':code,'windowsVirtualKeyCode':vk,'modifiers':8 if shift else 0}
            if kind=='keyDown' and name in [' ','Enter']:
                ev['text']=' ' if name==' ' else '\r'
            c.call('Input.dispatchKeyEvent',ev)
    def navigate(mobile=False, record=None, hold=False):
        if record is not None:
            c.eval_js(f'localStorage.setItem("hue_guides_v2",{json.dumps(json.dumps(record))})')
        c.call('Emulation.setDeviceMetricsOverride',{'width':390 if mobile else 1440,'height':844 if mobile else 900,'deviceScaleFactor':2 if mobile else 1,'mobile':mobile})
        c.call('Page.navigate',{'url':f'http://127.0.0.1:{port}/index.html'})
        c.call('Page.bringToFront')
        v.wait_gate_interactive(c)
        v.wait_ready(c)
        wait('!!window.__hueGuides')
        if hold:
            c.call('Input.dispatchMouseEvent',{'type':'mousePressed','button':'left','clickCount':1,'x':2,'y':2})
        v.type_gate_chars(c,'RGB')
        v.wait_gate_hidden(c)
        # type_gate_chars uses synthetic input; model the fresh activity of a real unlock.
        c.eval_js('window.__hueScreensaver.activity()')
    def one():
        n=c.eval_js("Number(document.getElementById('btnTopShelfToggle').classList.contains('rgb-discover-visible'))+Number(document.getElementById('mobileCoverTiltHint').classList.contains('is-visible'))+Number(document.getElementById('rgbLightboxHint').classList.contains('is-visible'))")
        assert n<=1, state()
    with test_cdp(v.CDPClient, v.wait_for_cdp(cp)) as c:
        c.call('Page.enable'); c.call('Runtime.enable'); c.call('Network.enable')
        observe_guides = r"""
        addEventListener('DOMContentLoaded',()=>{
          const defs=[['rgb','btnTopShelfToggle','rgb-discover-visible'],['tilt','mobileCoverTiltHint','is-visible'],['align','rgbLightboxHint','is-visible']];
          let interrupt=sessionStorage.getItem('hue_test_interrupt_guide')==='1';
          sessionStorage.removeItem('hue_test_interrupt_guide');
          window.__guideObserved={rgb:[],tilt:[],align:[],maxVisible:0};
          window.__guideInput=[];
          for(const type of ['pointerdown','pointerup','pointercancel'])addEventListener(type,e=>{window.__guideInput.push({type,id:e.pointerId});window.__guideInput=window.__guideInput.slice(-8)},true);
          for(const [name,id,cls] of defs){
            const el=document.getElementById(id);let started=null;
            new MutationObserver(()=>{
              const now=performance.now(),visible=el.classList.contains(cls);
              if(visible&&started===null){
                started=now;
                if(interrupt&&name==='rgb'){
                  interrupt=false;
                  setTimeout(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))},50);
                }
                if(name==='tilt'&&window.__guideRotateOnTilt){
                  window.__guideRotateOnTilt=false;
                  setTimeout(()=>{const v=window.hueViewer;v.camSpherical.theta=Math.PI;v.targetSpherical.theta=Math.PI;window.__hueGuides.refresh();window.__guideObserved.rotatedDuringTilt=window.__hueGuides.getState().active==='tilt'},2000);
                }
              }
              if(!visible&&started!==null){window.__guideObserved[name].push({started,ended:now,duration:now-started});started=null;}
              const n=defs.filter(([,id,c])=>document.getElementById(id).classList.contains(c)).length;
              window.__guideObserved.maxVisible=Math.max(window.__guideObserved.maxVisible,n);
            }).observe(el,{attributes:true,attributeFilter:['class']});
          }
        },{once:true});
        """
        c.call('Page.addScriptToEvaluateOnNewDocument',{'source':render_scale_preload()+"\ntry{localStorage.removeItem('hue_play_unlocked_v1')}catch(e){}\n"+observe_guides})
        navigate()
        wait("window.__guideObserved.rgb.length>0",15)
        observed=c.eval_js('window.__guideObserved')
        assert observed['rgb'][0]['duration']>=7970 and observed['maxVisible']==1,observed
        assert state()['records']['rgb']=={'done':False,'shown':1},state()
        report['first_display']={**state(),'observed':observed}
        navigate()
        wait("window.__hueGuides.getState().active==='rgb'")
        click('#btnTopShelfToggle')
        wait("window.__hueGuides.getState().records.rgb.done")
        assert c.eval_js("document.getElementById('btnTopShelfToggle').getAttribute('aria-expanded')==='true'")
        time.sleep(.4)  # Let the color shelf finish its entrance before the native click.
        click('#rgbLightboxBar [data-rgb=r]')
        wait("window.__hueGuides.getState().active==='align'")
        time.sleep(.5)
        one(); v.save_shot(c,str(out),'rgb_align.png')
        assert c.eval_js("document.activeElement.closest('#rgbLightboxOverlay')!==null")
        key('Tab','Tab',9)
        assert c.eval_js("document.activeElement.closest('#rgbLightboxOverlay')!==null")
        old_color=c.eval_js("document.getElementById('rgbLightboxOverlay').getAttribute('data-color')")
        playing=c.eval_js('window.__hueIsMusicPlaying')
        key(' ','Space',32)
        assert c.eval_js("document.getElementById('rgbLightboxOverlay').getAttribute('data-color')")!=old_color
        assert c.eval_js('window.__hueIsMusicPlaying')==playing
        key('Escape','Escape',27)
        wait("!document.body.classList.contains('rgb-lightbox-open')")
        assert c.eval_js("document.activeElement.id==='btnTopShelfToggle'")
        navigate()
        time.sleep(2.3)
        assert state()['active'] is None and state()['records']['rgb']['done']
        navigate(record={'rgb':{'shown':3,'done':False}})
        time.sleep(2.3)
        assert state()['active'] is None and state()['records']['rgb']['shown']==3
        report['limit']=state()
        # A deliberate cover drag introduces the dock without covering the transport.
        for kind,x,buttons in [('mousePressed',320,1),('mouseMoved',390,1),('mouseReleased',390,0)]:
            c.call('Input.dispatchMouseEvent',{'type':kind,'button':'left','buttons':buttons,'x':x,'y':250,'clickCount':1})
        wait("window.__hueGuides.getState().active==='shelf'")
        time.sleep(.65)
        v.save_shot(c,str(out),'home_shelf_hint.png')
        click('#btnBottomShelfToggle')
        wait("window.__hueGuides.getState().records.shelf.done")
        assert state()['active'] is None
        # An interrupted guide is not marked learned or counted as a full reminder.
        c.eval_js("sessionStorage.setItem('hue_test_interrupt_guide','1')")
        navigate(record={})
        wait("window.__guideObserved.rgb.length>0")
        assert c.eval_js('window.__guideObserved.rgb[0].duration')<1000
        assert state()['active'] is None and state()['records']['rgb']=={'done':False,'shown':0},state()
        report['background_interruption']=state()
        navigate(mobile=True,record={'rgb':{'shown':1,'done':True}},hold=True)
        # A stationary front-cover fixture isolates gesture suppression from the
        # independently tested automatic rotation, which may already face away in CI.
        c.eval_js('window.hueViewer.state.autoRotate=false;window.hueViewer.camSpherical.theta=.6;window.hueViewer.targetSpherical.theta=.6;window.__hueGuides.refresh()')
        time.sleep(2.3)
        assert state()['active'] is None and not c.eval_js('window.__guideObserved.tilt.length')
        c.eval_js('window.hueViewer.camSpherical.theta=Math.PI;window.hueViewer.targetSpherical.theta=Math.PI')
        c.call('Input.dispatchMouseEvent',{'type':'mouseReleased','button':'left','clickCount':1,'x':2,'y':2})
        time.sleep(1.5)
        assert state()['active'] is None and not state()['offered']['tilt']
        c.eval_js('window.__guideRotateOnTilt=true;window.hueViewer.camSpherical.theta=.6;window.hueViewer.targetSpherical.theta=.6;window.__hueGuides.refresh()')
        wait("window.__hueGuides.getState().active==='tilt'||window.__guideObserved.tilt.length>0")
        v.save_shot(c,str(out),'mobile_tilt.png')
        wait("window.__guideObserved.tilt.length>0",15)
        observed=c.eval_js('window.__guideObserved')
        assert observed['tilt'][0]['duration']>=7970 and observed['maxVisible']==1,observed
        assert observed['rotatedDuringTilt'], observed
        assert not state()['records']['tilt']['done']
        c.eval_js('window.__hueGyroHasTilted=true;window.__hueGuides.refresh()')
        assert state()['records']['tilt']['done']
        report['tilt']={**state(),'observed':observed}
        navigate(mobile=True,record={'rgb':{'done':True}})
        c.eval_js('window.hueViewer.state.autoRotate=false;window.hueViewer.camSpherical.theta=.6;window.hueViewer.targetSpherical.theta=.6;window.toggleHueGyro=()=>{window.__tiltTapCalls=(window.__tiltTapCalls||0)+1};window.__hueGuides.refresh()')
        wait("window.__hueGuides.getState().active==='tilt'")
        click('#mobileCoverTiltHint')
        assert c.eval_js('window.__tiltTapCalls')==1
        assert state()['active'] is None and not state()['records']['tilt']['done']
        report['tilt_button_action']=state()
        click('#btnEnterMusicPlayer')
        wait("document.body.classList.contains('music-mode')")
        assert state()['active'] is None
        wait("window.__hueGuides.getState().active==='view'")
        time.sleep(.55)
        v.save_shot(c,str(out),'view_hint.png')
        assert c.eval_js("getComputedStyle(document.querySelector('.hue-action-guide.show')).pointerEvents==='none'")
        labels=c.eval_js("['btnPlayerShuffle','btnPlayerPrev','btnPlayerPlayPause','btnPlayerNext','btnPlayerRepeat','btnPlayerToggleTracks','playerProgressSlider'].map(id=>({id,label:document.getElementById(id).getAttribute('aria-label')}))")
        assert all(x['label'] for x in labels),labels
        report['accessible_names']=labels
        c.eval_js("document.getElementById('btnPlayerShuffle').focus()")
        before=c.eval_js("document.getElementById('btnPlayerShuffle').getAttribute('aria-pressed')")
        playing=c.eval_js('window.__hueIsMusicPlaying')
        key(' ','Space',32)
        after=c.eval_js("document.getElementById('btnPlayerShuffle').getAttribute('aria-pressed')")
        assert after!=before and c.eval_js('window.__hueIsMusicPlaying')==playing
        if after!='true': key(' ','Space',32)
        assert c.eval_js("getComputedStyle(document.getElementById('btnPlayerShuffle')).outlineWidth")=='2px'
        c.eval_js("document.getElementById('btnPlayerRepeat').focus()")
        repeat_state = """(() => {
            const button = document.getElementById('btnPlayerRepeat');
            return [button.getAttribute('aria-label'), button.getAttribute('aria-pressed'),
                !document.getElementById('repeatOneMark').classList.contains('hidden'), audioPlayer.loop];
        })()"""
        assert c.eval_js(repeat_state) == ['全專輯循環', 'true', False, False]
        was_playing = c.eval_js('window.__hueIsMusicPlaying')
        key(' ', 'Space', 32)
        assert c.eval_js(repeat_state) == ['單曲循環', 'true', True, True]
        assert c.eval_js('window.__hueIsMusicPlaying') == was_playing
        wait('!audioPlayer.paused && Number.isFinite(audioPlayer.duration)')
        track_idx = c.eval_js('window.__hueCurrentTrackIdx')
        c.eval_js('audioPlayer.currentTime = audioPlayer.duration - 0.35')
        wait(f'!audioPlayer.paused && !audioPlayer.seeking && audioPlayer.currentTime < 5 && window.__hueCurrentTrackIdx === {track_idx}')
        key(' ', 'Space', 32)
        assert c.eval_js(repeat_state) == ['關閉循環', 'false', False, False]
        key(' ', 'Space', 32)
        assert c.eval_js(repeat_state) == ['全專輯循環', 'true', False, False]
        assert c.eval_js("getComputedStyle(document.getElementById('btnPlayerRepeat')).outlineWidth") == '2px'
        click('#btnPlayerVolume')
        assert c.eval_js("!hueVolumePanel.hidden && document.activeElement === playerVolumeSlider")
        c.eval_js("playerVolumeSlider.value=35;playerVolumeSlider.dispatchEvent(new Event('input',{bubbles:true}))")
        assert c.eval_js("playerVolumeSlider.getAttribute('aria-valuetext')==='35%' && !audioPlayer.paused")
        click('#btnPlayerVolume')
        assert c.eval_js("!hueVolumePanel.hidden && playerVolumeSlider.value==='0' && !audioPlayer.paused")
        click('#btnPlayerVolume')
        assert c.eval_js("!hueVolumePanel.hidden && playerVolumeSlider.value==='35' && !audioPlayer.paused")
        key('Escape','Escape',27)
        assert c.eval_js("hueVolumePanel.hidden && document.activeElement === btnPlayerVolume")
        click('#btnPlayerPlayPause')
        assert c.eval_js("audioPlayer.paused && document.getElementById('btnPlayerPlayPause').getAttribute('aria-label')==='播放'")
        # Mobile cycles directly. Never click the hidden desktop menu.
        for expected in ('pet', 'prism', 'cd', 'pet'):
            click('#btnMusicViewHandle')
            wait(f"""(document.body.classList.contains('hue-prism-only') ? 'prism' :
                 window.__mobileMusicView) === '{expected}' && mobileViewSwitcher.inert""")
            assert c.eval_js('audioPlayer.paused && !window.__hueIsMusicPlaying'), expected
        time.sleep(1.5)
        key('Tab','Tab',9)
        c.eval_js("document.getElementById('btnPlayerRepeat').focus()")
        v.save_shot(c,str(out),'mobile_selected_focus.png')
        # Blocking persistent storage must still leave a functioning in-memory guide.
        c.call('Page.addScriptToEvaluateOnNewDocument',{'source':"for(const method of ['getItem','setItem']){const old=Storage.prototype[method];Storage.prototype[method]=function(k,...rest){if(k==='hue_guides_v2')throw new Error('test storage denied');return old.call(this,k,...rest)}}"})
        navigate()
        wait("window.__hueGuides.getState().active==='rgb'")
        click('#btnTopShelfToggle')
        wait("window.__hueGuides.getState().records.rgb.done")
        report['storage_fallback']=state()
        events=c.drain_events()
        errors=[e for e in events if e.get('method')=='Runtime.exceptionThrown']
        bad=[e for e in events if e.get('method')=='Network.responseReceived' and e['params']['response']['status']>=400]
        assert not errors and not bad,(errors,bad)
        (out/'onboarding-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
        print('[ONBOARDING_ALL_PASSED]',flush=True)

if __name__=='__main__':
    main()
