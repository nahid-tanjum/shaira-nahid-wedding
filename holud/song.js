/* Gaye Holud: each host's invitation link (?h=uncle | nahid | oyshee) can carry its own song.
   The song is chosen on the family dashboard and played through a hidden YouTube player. */
(function(){
  var API = "https://script.google.com/macros/s/AKfycbyw-d5IgHYmxcZ5Voofxdw5srXDqrDX-n1YqdfFKSX4T-SetxDlSe9Mi-pR-dygiS0B/exec";
  var host = (new URLSearchParams(location.search).get("h") || "").toLowerCase().replace(/[^a-z]/g, "").slice(0, 12);
  window.HOLUD_HOST = host;
  if (!host) return;
  var intro = document.getElementById("intro"), yt = null, ready = false, want = false, btn = null, tries = 0;
  function opened(){ return !intro || intro.classList.contains("open") || intro.classList.contains("gone"); }
  function ui(){ if (!btn) return; var on = ready && yt.getPlayerState && yt.getPlayerState() === 1;
    btn.setAttribute("aria-pressed", on ? "true" : "false"); btn.setAttribute("aria-label", on ? "Turn music off" : "Turn music on");
    btn.lastChild.textContent = on ? "Music on" : "Music off"; btn.style.opacity = on ? "1" : ".8"; }
  function play(){ want = true; if (btn) btn.hidden = false; if (ready){ try { yt.unMute(); yt.setVolume(70); yt.playVideo(); } catch(e){} } }
  function stop(){ want = false; if (ready){ try { yt.pauseVideo(); } catch(e){} } }
  function start(id){
    var wrap = document.createElement("div"); wrap.setAttribute("aria-hidden", "true");
    wrap.style.cssText = "position:fixed;left:-420px;bottom:0;width:200px;height:200px;opacity:0;pointer-events:none;overflow:hidden";
    wrap.innerHTML = '<div id="holudYt"></div>'; document.body.appendChild(wrap);
    btn = document.createElement("button"); btn.type = "button"; btn.hidden = true;
    btn.style.cssText = "position:fixed;top:12px;right:12px;z-index:60;min-height:40px;padding:8px 14px;border:0;border-radius:999px;background:rgba(255,255,255,.92);color:#5a1230;font:600 13px/1 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.18);cursor:pointer";
    btn.appendChild(document.createTextNode("♪ ")); btn.appendChild(document.createTextNode("Music off"));
    btn.addEventListener("click", function(){ (ready && yt.getPlayerState() === 1) ? stop() : play(); });
    document.body.appendChild(btn);
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function(){
      if (prev) try { prev(); } catch(e){}
      yt = new YT.Player("holudYt", { width: 200, height: 200, videoId: id,
        playerVars: { playsinline: 1, controls: 0, disablekb: 1, rel: 0, fs: 0, iv_load_policy: 3 },
        events: { onReady: function(){ ready = true; if (want) play(); ui(); },
          onStateChange: function(e){ if (e.data === 0){ yt.seekTo(0); yt.playVideo(); } ui(); },
          onError: function(){ btn.hidden = true; } } });
    };
    var t = document.createElement("script"); t.src = "https://www.youtube.com/iframe_api"; t.async = true; document.head.appendChild(t);
    if (opened()) play();
    else new MutationObserver(function(){ if (opened()) play(); }).observe(intro, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", function(){ if (!ready) return; if (document.hidden){ try { yt.pauseVideo(); } catch(e){} } else if (want) play(); });
  }
  (function load(){
    fetch(API + "?action=song&event=holud&h=" + host).then(function(r){ return r.json(); }).then(function(d){
      if (d && typeof d.song === "string"){ if (d.song) start(d.song); }
      else if (++tries < 3) setTimeout(load, 800);
    }).catch(function(){ if (++tries < 3) setTimeout(load, 800); });
  })();
})();
