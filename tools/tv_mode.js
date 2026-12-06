(function () {
  'use strict';

  // === #4 三端共用：全螢幕背景視覺特效中的極簡 3 秒曲目浮水印 ===
  var wmStyle = document.createElement('style');
  wmStyle.id = 'huePrismWatermarkStyles';
  wmStyle.textContent = [
    '#huePrismTrackWatermark{position:fixed;left:32px;bottom:32px;z-index:85;pointer-events:none;opacity:0;transform:translateY(6px);transition:opacity .45s ease,transform .45s ease;font-family:sans-serif;padding:8px 16px;border-radius:9999px;background:rgba(15,23,42,0.62);color:#ffffff;font-size:13px;letter-spacing:0.08em;white-space:nowrap;}',
    '#huePrismTrackWatermark.is-visible{opacity:1;transform:translateY(0);}',
    '@media (max-width:767px){#huePrismTrackWatermark{display:none !important;}}',
    'body.is-smart-tv #huePrismTrackWatermark{left:44px;bottom:146px;font-size:18px;padding:10px 22px;}'
  ].join('');
  document.head.appendChild(wmStyle);

  var wmEl = document.createElement('div');
  wmEl.id = 'huePrismTrackWatermark';
  wmEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(wmEl);

  var wmTimer = null;
  function showTrackWatermark(track) {
    if (window.__isHueMobileDevice || window.innerWidth < 768) return;
    if (!track || !document.body.classList.contains('hue-prism-active')) return;
    var num = track.num || '';
    var zh = track.zh || track.title || '';
    var en = track.en || track.sub || '';
    wmEl.textContent = (num ? num + ' ' : '') + zh + (en ? ' · ' + en : '');
    wmEl.classList.add('is-visible');
    if (wmTimer) clearTimeout(wmTimer);
    wmTimer = setTimeout(function () {
      wmEl.classList.remove('is-visible');
      wmTimer = null;
    }, 3000);
  }

  document.addEventListener('hue:trackchange', function (e) {
    showTrackWatermark(e.detail || window.__hueCurrentTrack);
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
  if (!isSmartTV) return;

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
  document.head.appendChild(tvStyle);

  // 依曲目背景深淺自動切換歌詞字色（03/05/07/08/09 為深色背景）
  var darkTracks = { '03': true, '05': true, '07': true, '08': true, '09': true };
  function syncTvTheme(track) {
    var num = track && track.num;
    document.body.classList.toggle('tv-dark-bg', !!(num && darkTracks[num]));
  }
  syncTvTheme(window.__hueCurrentTrack);
  document.addEventListener('hue:trackchange', function (e) {
    syncTvTheme(e.detail || window.__hueCurrentTrack);
    // 切歌後若背景特效未啟動，自動維持背景動態
    if (window.__hueScreensaver && typeof window.__hueScreensaver.startPrism === 'function') {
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
        if (typeof window.__hueScreensaver.startPrism === 'function') {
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
})();
