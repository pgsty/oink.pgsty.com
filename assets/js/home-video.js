(function () {
  'use strict';

  var YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
  var YT_ORIGINS = {
    'https://www.youtube-nocookie.com': true,
    'https://www.youtube.com': true,
  };
  var reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function initWidget(root) {
    if (!root || root.dataset.homeVideoBound === 'true') return;
    var id = (root.dataset.youtubeId || '').trim();
    if (!YOUTUBE_ID.test(id)) return;
    root.dataset.homeVideoBound = 'true';

    var stage = root.querySelector('.td-home-video__stage');
    var frameHost = root.querySelector('[data-home-video-frame]');
    var trigger = root.querySelector('[data-home-video-trigger]');
    if (!stage || !frameHost) return;

    var state = {
      mounted: false,
      ready: false,
      inView: false,
      playing: false,
      userActivated: false,
      iframe: null,
      handshakeTimer: null,
    };

    function send(func, args) {
      if (!state.iframe || !state.iframe.contentWindow) return;
      try {
        state.iframe.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: func, args: args || [] }),
          'https://www.youtube-nocookie.com',
        );
      } catch (error) {
        /* ignore cross-origin postMessage errors */
      }
    }

    function sendListening() {
      if (!state.iframe || !state.iframe.contentWindow) return;
      try {
        state.iframe.contentWindow.postMessage(
          JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }),
          'https://www.youtube-nocookie.com',
        );
      } catch (error) {
        /* ignore */
      }
    }

    function revealPlayer() {
      if (state.ready) return;
      state.ready = true;
      if (state.handshakeTimer) {
        clearInterval(state.handshakeTimer);
        state.handshakeTimer = null;
      }
      root.classList.add('is-ready');
      frameHost.removeAttribute('aria-hidden');
      if (state.iframe) state.iframe.removeAttribute('tabindex');
      if (trigger) {
        trigger.setAttribute('aria-hidden', 'true');
        trigger.tabIndex = -1;
      }
    }

    function mount(muted) {
      if (state.mounted) return;
      state.mounted = true;
      state.playing = true;

      var params = [
        'autoplay=1',
        'mute=' + (muted ? '1' : '0'),
        'playsinline=1',
        'rel=0',
        'modestbranding=1',
        'enablejsapi=1',
      ];
      if (window.location && /^https?:$/.test(window.location.protocol)) {
        params.push('origin=' + encodeURIComponent(window.location.origin));
      }

      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?' + params.join('&');
      iframe.title = root.dataset.frameTitle || 'OINK overview video';
      iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.setAttribute('allowfullscreen', '');
      iframe.tabIndex = -1;
      iframe.loading = 'eager';

      iframe.addEventListener('load', function () {
        var tries = 0;
        sendListening();
        state.handshakeTimer = setInterval(function () {
          tries += 1;
          if (state.ready || tries >= 10) {
            clearInterval(state.handshakeTimer);
            state.handshakeTimer = null;
            return;
          }
          sendListening();
        }, 350);
        if (state.userActivated) {
          setTimeout(function () {
            if (!state.ready && state.userActivated) revealPlayer();
          }, 500);
        }
      });

      state.iframe = iframe;
      frameHost.appendChild(iframe);
    }

    window.addEventListener('message', function (event) {
      if (!state.iframe || event.source !== state.iframe.contentWindow) return;
      if (!YT_ORIGINS[event.origin]) return;
      var payload = event.data;
      if (typeof payload === 'string') {
        try {
          payload = JSON.parse(payload);
        } catch (error) {
          return;
        }
      }
      if (!payload || typeof payload !== 'object') return;
      if (payload.event === 'onReady' || payload.event === 'infoDelivery') {
        revealPlayer();
        if (payload.info && typeof payload.info.playerState === 'number') {
          state.playing = payload.info.playerState === 1 || payload.info.playerState === 3;
        }
      }
    });

    if (trigger) {
      trigger.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
          return;
        }
        event.preventDefault();
        state.userActivated = true;
        if (!state.mounted) {
          mount(false);
        } else {
          revealPlayer();
          send('unMute');
          send('setVolume', [100]);
          send('playVideo');
        }
      });
    }

    function evaluateVisibility() {
      var reduced = Boolean(reduceMotion && reduceMotion.matches);
      var visible = state.inView && document.visibilityState === 'visible';
      if (visible && !reduced) {
        if (!state.mounted) {
          mount(true);
        } else if (state.ready && !state.playing) {
          state.playing = true;
          send('playVideo');
        }
      } else if (!visible && state.ready && state.playing) {
        state.playing = false;
        send('pauseVideo');
      }
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          for (var i = 0; i < entries.length; i += 1) {
            if (entries[i].target === stage) {
              state.inView = entries[i].isIntersecting && entries[i].intersectionRatio >= 0.45;
              evaluateVisibility();
            }
          }
        },
        { threshold: [0, 0.45, 0.75] },
      );
      observer.observe(stage);
    }

    document.addEventListener('visibilitychange', evaluateVisibility);
    if (reduceMotion && reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', evaluateVisibility);
    }
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-home-video]');
    for (var i = 0; i < nodes.length; i += 1) {
      initWidget(nodes[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
