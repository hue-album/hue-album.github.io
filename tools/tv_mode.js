(function () {
  'use strict';

  // === 精品級視覺微細節：美術館霧面玻璃曲目銘牌 + Hi-Fi 進度條主題微光 + 等寬數字 + 歌詞景深 ===
  var wmStyle = document.createElement('style');
  wmStyle.id = 'huePrismWatermarkStyles';
  wmStyle.textContent = [
    ':root{--hue-track-accent:#e40012;}',
    '#playerTimeCurrent,#playerTimeTotal{font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1;}',
    '#playerProgressFill{position:relative;transition:background-color .45s ease;}',
    '.spotify-progress-wrap .spotify-progress-track{overflow:visible;}',
    '.spotify-progress-track #playerProgressSlider{top:50%!important;right:auto!important;bottom:auto!important;left:0!important;height:28px!important;transform:translateY(-50%);touch-action:none;}',
    '#playerProgressFill::after{content:"";position:absolute;right:-3px;top:50%;width:6px;height:6px;margin-top:-3px;border-radius:50%;background:var(--hue-track-accent,#0f172a);box-shadow:0 0 8px var(--hue-track-accent,#0f172a),0 0 2px rgba(255,255,255,0.9);opacity:0.78;transition:background-color .45s ease,box-shadow .45s ease,transform .22s ease,opacity .22s ease;}',
    '.spotify-progress-track:hover #playerProgressFill::after{transform:scale(1.35);opacity:1;}',
    '.ig-lyric-line{transition:opacity .42s cubic-bezier(.22,1,.36,1),transform .42s cubic-bezier(.22,1,.36,1),color .35s ease !important;opacity:0.42;}',
    '.ig-lyric-line.active{opacity:1 !important;text-shadow:0 1px 14px rgba(15,23,42,0.07);}',
    'body.hue-prism-only.hue-more-prelude #playerLyricsScroll .ig-lyric-line{opacity:0 !important;}',
    'body.hue-prism-only.hue-more-instrumental #playerLyricsScroll .ig-lyric-line{opacity:.17 !important;}body.hue-prism-only.hue-more-instrumental #playerLyricsScroll .ig-lyric-line.active{opacity:.34 !important;}',
    '#huePrismTrackWatermark{position:fixed;left:32px;bottom:32px;z-index:85;pointer-events:none;opacity:0;transform:translateY(8px);transition:opacity .55s cubic-bezier(.22,1,.36,1),transform .55s cubic-bezier(.22,1,.36,1);font-family:sans-serif;display:inline-flex;align-items:center;padding:8px 16px 8px 13px;border-radius:9999px;background:rgba(255,255,255,0.78);-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);border:1px solid rgba(15,23,42,0.08);box-shadow:0 8px 24px -6px rgba(15,23,42,0.12),inset 0 1px 0 rgba(255,255,255,0.85);color:#0f172a;font-size:12.5px;font-weight:500;letter-spacing:0.12em;white-space:nowrap;}',
    '#huePrismTrackWatermark .hue-wm-dot{width:6px;height:6px;border-radius:50%;margin-right:9px;background:var(--hue-track-accent,#e40012);box-shadow:0 0 8px var(--hue-track-accent,#e40012);flex-shrink:0;transition:background-color .45s ease,box-shadow .45s ease;}',
    '#huePrismTrackWatermark.is-visible{opacity:1;transform:translateY(0);}',
    '@media (max-width:767px){#huePrismTrackWatermark{display:none !important;}}',
    'body.is-smart-tv #huePrismTrackWatermark{left:44px;bottom:146px;font-size:17px;padding:10px 22px 10px 18px;}'
  ].join('');
  wmStyle.textContent += `
    #albumTrackHeader #playerTrackTitleZh {letter-spacing:.01em}
    #albumTrackHeader #playerTrackTitleEn {
      color:#64748b;font-size:12px;letter-spacing:.09em;line-height:1.35;
    }
    #btnPlayerToggleTracks>div {min-width:0}
    #albumTrackHeader #btnPlayerToggleTracks {max-width:100%}
    #albumTrackHeader #playerTrackTitleEn {overflow-wrap:anywhere}
    html body #btnHueFullscreen {
      border-color:transparent;background:transparent;box-shadow:none;color:#475569;
      -webkit-backdrop-filter:none;backdrop-filter:none;transform:none;
    }
    #btnHueFullscreen svg {width:18px;height:18px;stroke-width:1.5}
    html body #btnHueFullscreen:active,html body #btnHueFullscreen:focus-visible {
      background:rgba(255,255,255,.79);box-shadow:0 2px 12px rgba(15,23,42,.09);
      -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#0f172a;
    }
    @media(hover:hover) {
      html body #btnHueFullscreen:hover {
        background:rgba(255,255,255,.79);box-shadow:0 2px 12px rgba(15,23,42,.09);
        -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#0f172a;
      }
    }
    body #btnTopShelfToggle {
      border-color:rgba(15,23,42,.065);box-shadow:0 2px 8px rgba(15,23,42,.055);
    }
    #btnTopShelfToggle .shelf-dot {
      box-shadow:inset 0 1px 1px rgba(255,255,255,.38),0 0 4px rgba(15,23,42,.05);
    }
    @media(min-width:768px) {
      body.music-mode:not(.hue-prism-only):not(.is-smart-tv) #musicModeLyricsFloat::before {
        content:"";pointer-events:none;position:absolute;z-index:0;
        top:50%;left:-22%;width:135%;height:clamp(210px,43vh,410px);transform:translateY(-50%);
        background:radial-gradient(ellipse closest-side at 50% 50%,rgba(255,255,255,.88),rgba(255,255,255,.70) 38%,rgba(255,255,255,.24) 71%,rgba(255,255,255,0));
      }
    }
    body #mobileViewSwitcher {
      box-shadow:inset 0 0 0 1px rgba(15,23,42,.065),0 3px 11px -4px rgba(15,23,42,.12);
    }
    #mobileViewSwitcher .mobile-view-btn {transition:color .16s ease}
    #btnHueFullscreen,#btnPlayerToggleTracks,#mobileViewSwitcher button svg,
    #musicModeBottomBar .hue-progress-button svg,#musicModeBottomBar .hue-transport button:not(#btnPlayerPlayPause) svg,
    #btnTopShelfToggle .shelf-dot {
      transition:transform .28s cubic-bezier(.22,1.45,.4,1),background-color .18s,color .18s,box-shadow .18s;
    }
    html body #btnHueFullscreen:active,#btnPlayerToggleTracks:active,#mobileViewSwitcher button:active svg,
    #musicModeBottomBar .hue-progress-button:active svg,#musicModeBottomBar .hue-transport button:not(#btnPlayerPlayPause):active svg,
    #btnTopShelfToggle:active .shelf-dot {transform:scale(.92);transition-duration:.09s}
    #btnPlayerToggleTracks {transform-origin:left center}
    @media(prefers-reduced-motion:reduce) {
      #mobileViewSwitcher::before,#mobileViewSwitcher .mobile-view-btn,#mobileViewSwitcher button svg,
      #btnHueFullscreen,#btnPlayerToggleTracks,#musicModeBottomBar .hue-progress-button svg,
      #musicModeBottomBar .hue-transport button svg,#btnTopShelfToggle .shelf-dot {transition:none!important}
      #btnHueFullscreen:active,#btnPlayerToggleTracks:active,#mobileViewSwitcher button:active svg,
      #musicModeBottomBar button:active svg,#btnTopShelfToggle:active .shelf-dot {transform:none!important}
    }
  `;
  document.head.appendChild(wmStyle);

  var progressSlider = document.getElementById('playerProgressSlider');
  if (progressSlider && window.PointerEvent) {
    var seekPointer = null;
    var seekTip = document.createElement('span');
    seekTip.className = 'hue-seek-time';
    seekTip.setAttribute('aria-hidden', 'true');
    seekTip.hidden = true;
    progressSlider.parentElement.appendChild(seekTip);

    // Leave the range input available to keyboard and assistive technology.
    // A separate hit surface prevents native touch scrubbing from seeking twice.
    var hit = document.createElement('span');
    hit.setAttribute('aria-hidden','true');
    hit.style.cssText='position:absolute;left:0;right:0;top:50%;height:32px;transform:translateY(-50%);touch-action:none;cursor:pointer;z-index:2';
    progressSlider.parentElement.appendChild(hit);
    progressSlider.style.pointerEvents = 'none';
    var seekTrack;
    var playerProgressFill = document.getElementById('playerProgressFill');
    function pointerRatio(event) {
      var rail = hit.getBoundingClientRect();
      if (!rail.width) return null;
      return Math.max(0,Math.min(1,(event.clientX-rail.left)/rail.width));
    }
    function previewSeek(event) {
      var ratio = pointerRatio(event);
      var duration = window.audioPlayer.duration || (seekTrack && seekTrack.duration);
      if (ratio === null || !isFinite(duration) || duration <= 0) return;
      var seconds = Math.floor(duration*ratio);
      seekTip.textContent = Math.floor(seconds/60)+':'+('0'+seconds%60).slice(-2);
      var width = hit.getBoundingClientRect().width;
      seekTip.style.left = Math.max(27,Math.min(width-27,width*ratio))+'px';
      seekTip.hidden = false;
      playerProgressFill.style.width = (100*ratio)+'%';
    }
    function clearSeekPointer(event) {
      if (seekPointer === null || (event.pointerId != null && event.pointerId !== seekPointer)) return;
      seekPointer = null;
      seekTip.hidden = true;
      progressSlider.parentElement.classList.remove('is-seeking');
      playerProgressFill.style.width = (100*progressSlider.value/progressSlider.max)+'%';
    }
    hit.addEventListener('pointerdown',function(event) {
      if (event.button !== 0 || seekPointer !== null) return;
      event.preventDefault();
      seekTrack = window.__hueCurrentTrack;
      seekPointer = event.pointerId;
      progressSlider.parentElement.classList.add('is-seeking');
      progressSlider.focus({preventScroll:true});
      hit.setPointerCapture(event.pointerId);
      previewSeek(event);
    });
    hit.addEventListener('pointermove',function(event) {
      if (event.pointerId === seekPointer) previewSeek(event);
    });
    hit.addEventListener('pointerup',function(event) {
      if (event.pointerId !== seekPointer) return;
      var ratio = pointerRatio(event);
      clearSeekPointer(event);
      if (ratio === null || seekTrack !== window.__hueCurrentTrack) return;
      progressSlider.value = String(Math.round(ratio*progressSlider.max));
      progressSlider.dispatchEvent(new Event('input',{bubbles:true}));
    });
    hit.addEventListener('pointercancel',clearSeekPointer);
    hit.addEventListener('lostpointercapture',clearSeekPointer);
    window.addEventListener('blur',clearSeekPointer);
  }

  var wmEl = document.createElement('div');
  wmEl.id = 'huePrismTrackWatermark';
  wmEl.setAttribute('aria-hidden', 'true');
  var wmDot = document.createElement('span');
  wmDot.className = 'hue-wm-dot';
  var wmLabel = document.createElement('span');
  wmEl.appendChild(wmDot);
  wmEl.appendChild(wmLabel);
  document.body.appendChild(wmEl);

  function syncTrackAccent(track) {
    if (track && track.color) {
      document.documentElement.style.setProperty('--hue-track-accent', track.color);
    }
  }
  syncTrackAccent(window.__hueCurrentTrack);

  var wmTimer = null;
  function showTrackWatermark(track) {
    syncTrackAccent(track);
    if (window.__isHueMobileDevice || window.innerWidth < 768) return;
    if (!track || !document.body.classList.contains('hue-prism-active')) return;
    var num = track.num || '';
    var zh = track.zh || track.title || '';
    var en = track.en || track.sub || '';
    wmLabel.textContent = (num ? num + ' ' : '') + zh + (en ? ' · ' + en : '');
    wmEl.classList.add('is-visible');
    if (wmTimer) clearTimeout(wmTimer);
    wmTimer = setTimeout(function () {
      wmEl.classList.remove('is-visible');
      wmTimer = null;
    }, 3000);
  }

  document.addEventListener('hue:trackchange', function (e) {
    var tr = e.detail || window.__hueCurrentTrack;
    syncTrackAccent(tr);
    showTrackWatermark(tr);
  });

  var lastPrismState = false;
  if (typeof MutationObserver === 'function' && document.body) {
    new MutationObserver(function () {
      var active = document.body.classList.contains('hue-prism-active');
      if (active && !lastPrismState) {
        showTrackWatermark(window.__hueCurrentTrack);
      } else if (!active && lastPrismState) {
        wmEl.classList.remove('is-visible');
      }
      lastPrismState = active;
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  // === 智慧電視專屬：純大字同步歌詞 ＋ 全螢幕背景動態（完全停用 3D 專輯） ===
  var isSmartTV = !!window.__isHueSmartTV
    || /[?&#]tv\b/i.test(location.search + location.hash)
    || /SMART-TV|SmartTV|Tizen|Web0S|WebOS|BRAVIA|AppleTV|Android TV|GoogleTV|HbbTV|NetCast|Viera|CrKey|Maple/i.test(navigator.userAgent)
    || typeof window.tizen !== 'undefined'
    || typeof window.webapis !== 'undefined';
  var liteStyle=document.createElement('style');
  liteStyle.textContent=
    'html.hue-lite body *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'+
    'html.hue-lite body #playerTrackListDrawer,html.hue-lite body .hue-angles{background:rgba(255,255,255,.97)!important}'+
    'html.hue-lyrics-only body .hue-view-orb,html.hue-lyrics-only body #btnMusicViewHandle,html.hue-lyrics-only body #mobileViewSwitcher,html.hue-lyrics-only body #btnEnterMusicPlayer,html.hue-lyrics-only body #btnBackToAlbumHome{display:none!important}';
  document.head.appendChild(liteStyle);
  window.__enableHueTV=function(){
  if(document.getElementById('hueTvLyricsOnlyStyles'))return;

  window.__isHueSmartTV = true;
  if (document.body) document.body.classList.add('is-smart-tv');

  // 註冊三星 Tizen 遙控器媒體鍵
  try {
    if (window.tizen && window.tizen.tvinputdevice && typeof window.tizen.tvinputdevice.registerKeyBatch === 'function') {
      window.tizen.tvinputdevice.registerKeyBatch([
        'MediaPlayPause', 'MediaPlay', 'MediaPause',
        'MediaTrackPrevious', 'MediaTrackNext', 'MediaRewind', 'MediaFastForward'
      ]);
    }
  } catch (e) {}

  // 電視純歌詞＋背景動態樣式（Chromium 63 全相容，居中大字易讀）
  var tvStyle = document.createElement('style');
  tvStyle.id = 'hueTvLyricsOnlyStyles';
  tvStyle.textContent = [
    'body.is-smart-tv #musicModeLyricsFloat{position:fixed !important;top:36px !important;left:0 !important;right:0 !important;bottom:148px !important;width:100% !important;max-width:none !important;height:auto !important;display:flex !important;flex-direction:column !important;align-items:center !important;z-index:48 !important;pointer-events:none !important;opacity:1 !important;visibility:visible !important;}',
    'body.is-smart-tv #musicModeLyricsFloat > div.relative.z-10{position:fixed !important;top:26px !important;left:36px !important;transform:scale(1.35);transform-origin:top left;pointer-events:auto !important;z-index:65 !important;}',
    'body.is-smart-tv #playerLyricsScroll{display:block !important;width:76vw !important;max-width:1100px !important;height:100% !important;margin:76px auto 0 auto !important;padding:22vh 24px 30vh 24px !important;text-align:center !important;pointer-events:none !important;overflow-y:auto !important;mask-image:linear-gradient(to bottom,transparent 0%,black 18%,black 82%,transparent 100%);-webkit-mask-image:linear-gradient(to bottom,transparent 0%,black 18%,black 82%,transparent 100%);}',
    'body.is-smart-tv #playerLyricsScroll p,body.is-smart-tv #playerLyricsScroll .lyric-line{font-size:26px !important;line-height:1.65 !important;text-align:center !important;margin:14px 0 !important;color:rgba(15,23,42,0.58) !important;text-shadow:0 2px 14px rgba(255,255,255,0.92),0 0 24px rgba(255,255,255,0.75) !important;transition:transform .3s ease,color .3s ease,opacity .3s ease;}',
    'body.is-smart-tv #playerLyricsScroll .lyric-line.active,body.is-smart-tv #playerLyricsScroll p.active,body.is-smart-tv #playerLyricsScroll [data-active="true"]{font-size:38px !important;font-weight:700 !important;color:#0f172a !important;opacity:1 !important;transform:scale(1.04) !important;}',
    'body.is-smart-tv.tv-dark-bg #playerLyricsScroll p,body.is-smart-tv.tv-dark-bg #playerLyricsScroll .lyric-line{color:rgba(248,250,252,0.62) !important;text-shadow:0 2px 18px rgba(0,0,0,0.9),0 0 26px rgba(0,0,0,0.7) !important;}',
    'body.is-smart-tv.tv-dark-bg #playerLyricsScroll .lyric-line.active,body.is-smart-tv.tv-dark-bg #playerLyricsScroll p.active,body.is-smart-tv.tv-dark-bg #playerLyricsScroll [data-active="true"]{color:#ffffff !important;}',
    'body.is-smart-tv.hue-idle-ui #musicModeLyricsFloat{opacity:1 !important;pointer-events:none !important;}',
    'body.is-smart-tv.hue-idle-ui #musicModeLyricsFloat > div.relative.z-10{opacity:0 !important;}'
  ].join('');
  if(window.__hueLite){
    tvStyle.textContent += [
      'body.is-smart-tv:not(.hue-prism-layer) #canvasContainer>canvas,body.is-smart-tv #playerLyricsWatermark{visibility:hidden!important}',
      'body.is-smart-tv #musicModeLyricsFloat #playerLyricsScroll{margin:0 auto!important;padding:35vh 2vw!important;width:88vw!important;max-width:none!important}',
      'body.is-smart-tv #playerLyricsScroll .ig-lyric-line{text-align:center!important;transform-origin:center!important;font-size:26px!important;font-size:clamp(20px,2vw,40px)!important;line-height:1.55!important;filter:none!important;transform:none!important;padding:8px 0!important}',
      'body.is-smart-tv #playerLyricsScroll .ig-lyric-line.active{font-size:36px!important;font-size:clamp(28px,3vw,66px)!important;color:#0f172a!important}'
    ].join('');
  }
  document.head.appendChild(tvStyle);

  // 依曲目背景深淺自動切換歌詞字色（03/05/07/08/09 為深色背景）
  var darkTracks = { '03': true, '05': true, '07': true, '08': true, '09': true };
  function syncTvTheme(track) {
    var num = track && track.num;
    document.body.classList.toggle('tv-dark-bg', !!(!window.__hueLite && num && darkTracks[num]));
  }
  syncTvTheme(window.__hueCurrentTrack);
  document.addEventListener('hue:trackchange', function (e) {
    syncTvTheme(e.detail || window.__hueCurrentTrack);
    // 切歌後若背景特效未啟動，自動維持背景動態
    if (!window.__hueLite && window.__hueScreensaver && typeof window.__hueScreensaver.startPrism === 'function') {
      setTimeout(function () {
        if (!document.body.classList.contains('hue-prism-active')) {
          window.__hueScreensaver.startPrism();
        }
      }, 150);
    }
  });

  // 解鎖後自動進入「純歌詞＋全螢幕背景動態」模式
  var bootTimer = setInterval(function () {
    if (!document.body.classList.contains('gate-locked') && window.__hueScreensaver) {
      clearInterval(bootTimer);
      document.body.classList.add('music-mode');
      syncTvTheme(window.__hueCurrentTrack);
      setTimeout(function () {
        if (!window.__hueLite && typeof window.__hueScreensaver.startPrism === 'function') {
          window.__hueScreensaver.startPrism();
        }
      }, 450);
    }
  }, 300);

  // 三星電視遙控器原生按鍵支援
  window.addEventListener('keydown', function (e) {
    if (document.body.classList.contains('gate-locked')) return;
    var kc = e.keyCode || e.which || 0;
    var key = e.key || '';

    if (kc === 10252 || kc === 415 || kc === 19 || kc === 179 || key === 'MediaPlayPause' || key === 'MediaPlay' || key === 'MediaPause') {
      e.preventDefault();
      var playBtn = document.getElementById('btnPlayerPlayPause');
      if (playBtn) playBtn.click();
      return;
    }
    if (kc === 412 || kc === 177 || key === 'MediaTrackPrevious') {
      e.preventDefault();
      var prevBtn = document.getElementById('btnPlayerPrev');
      if (prevBtn) prevBtn.click();
      return;
    }
    if (kc === 417 || kc === 176 || key === 'MediaTrackNext') {
      e.preventDefault();
      var nextBtn = document.getElementById('btnPlayerNext');
      if (nextBtn) nextBtn.click();
      return;
    }
    if (kc === 10009 || kc === 461 || key === 'BrowserBack') {
      var drawer = document.getElementById('playerTrackListDrawer');
      if (drawer && !drawer.classList.contains('hidden')) {
        e.preventDefault();
        drawer.classList.add('hidden');
        return;
      }
      if (typeof window.__hueDismissVolume === 'function' && window.__hueDismissVolume()) {
        e.preventDefault();
        return;
      }
    }
    if ((kc === 13 || key === 'Enter') && (!document.activeElement || document.activeElement === document.body || document.activeElement === document.documentElement)) {
      e.preventDefault();
      var pb = document.getElementById('btnPlayerPlayPause');
      if (pb) pb.click();
    }
  });
  };
  if(isSmartTV)window.__enableHueTV();
})();
