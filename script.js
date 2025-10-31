
/* Therese 1st Birthday — robust front-end script (no errors) */
(function () {
  'use strict';

  // Helpers
  const qs = (sel, ctx=document) => ctx.querySelector(sel);
  const qsa = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));
  const on = (el, evt, fn, opts) => el && el.addEventListener(evt, fn, opts);

  const entrance = qs('#entrance');
  const music = qs('#bg-music');
  const curtainWrap = qs('.curtain-wrap');
  const leftCurtain = qs('.curtain.left');
  const rightCurtain = qs('.curtain.right');
  const petalsLayer = qs('.petals');
  const burstLayer = qs('.burst-layer');

  let started = false;
  let audioUnlocked = false;

  // ===== MUSIC (with safe autoplay + fade-in) =====
  function fadeInAudio(audioEl, durationMs = 1800) {
    if (!audioEl) return;
    audioEl.volume = 0.0;
    const target = 0.5; // pleasant volume
    const steps = 30;
    const step = target / steps;
    const stepMs = durationMs / steps;
    const iv = setInterval(() => {
      try {
        audioEl.volume = Math.min(target, audioEl.volume + step);
        if (audioEl.volume >= target) clearInterval(iv);
      } catch (e) { clearInterval(iv); }
    }, stepMs);
  }

  async function playMusic() {
    if (!music) return;
    try {
      music.loop = true;
      music.muted = false;
      await music.play();
      fadeInAudio(music);
      audioUnlocked = true;
    } catch (err) {
      // Autoplay blocked — wait for first user gesture
      if (!audioUnlocked) {
        const unlock = async () => {
          try { await music.play(); fadeInAudio(music); audioUnlocked = true; } catch(e){}
          window.removeEventListener('pointerdown', unlock);
          window.removeEventListener('keydown', unlock);
        };
        window.addEventListener('pointerdown', unlock, { once: true });
        window.addEventListener('keydown', unlock, { once: true });
      }
    }
  }

  // ===== ENTRANCE & CURTAINS =====
  function openCurtains() {
    if (!curtainWrap) return;
    curtainWrap.classList.add('open');
  }

  function hideEntrance() {
    if (!entrance) return;
    entrance.classList.add('hide');
    setTimeout(() => { entrance.style.display = 'none'; }, 900);
  }

  function celebratoryBurst() {
    if (!burstLayer) return;
    const items = ['💖','🌸','✨','🌷','🧁','💫','🌟'];
    const count = 28;
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i=0;i<count;i++){
      const el = document.createElement('div');
      el.className = 'burst-item';
      el.textContent = items[Math.floor(Math.random()*items.length)];
      el.style.left = Math.random()*w + 'px';
      el.style.bottom = (-20 + Math.random()*40) + 'px';
      el.style.fontSize = (16 + Math.random()*16) + 'px';
      el.style.animationDelay = (Math.random()*0.6) + 's';
      burstLayer.appendChild(el);
      setTimeout(() => { if (el && el.parentNode) el.parentNode.removeChild(el); }, 3000);
    }
  }

  function startPetals() {
    if (!petalsLayer) return;
    const createPetal = () => {
      const p = document.createElement('div');
      p.className = 'petal';
      const x = Math.random() * window.innerWidth;
      const duration = 5000 + Math.random()*6000;
      const delay = Math.random()*1000;
      p.style.left = x + 'px';
      p.style.animationDuration = (duration/1000) + 's';
      p.style.animationDelay = (delay/1000) + 's';
      petalsLayer.appendChild(p);
      setTimeout(() => { if (p && p.parentNode) p.parentNode.removeChild(p); }, duration+1500);
    };
    // Create a gentle stream
    setInterval(createPetal, 260);
    for (let i=0;i<18;i++) createPetal();
  }

  function createEntranceSparkles() {
    const container = document.getElementById('entrance');
    if (!container) return;
    const count = 28;
    for (let i=0;i<count;i++){
      const s = document.createElement('div');
      s.className = 'spark';
      s.style.left = Math.random()*100 + '%';
      s.style.top = (10 + Math.random()*70) + '%';
      s.style.animationDelay = (Math.random()*1.2)+'s';
      container.appendChild(s);
      setTimeout(()=>{ if(s && s.parentNode) s.remove(); }, 4200);
    }
  }

  function beginExperience() {
    if (started) return;
    started = true;
    createEntranceSparkles();
    celebratoryBurst();
    playMusic();
    // Hide entrance and open curtains after 4s total entrance time
    setTimeout(() => {
      hideEntrance();
      // small delay to sync with fade out
      setTimeout(openCurtains, 200);
    }, 4000);
    startPetals();
  }

  // Start immediately after DOM is ready (shows entrance for 4s)
  document.addEventListener('DOMContentLoaded', () => {
    // Safety: ensure curtains are initially closed
    if (curtainWrap) curtainWrap.classList.remove('open');
    // Kick off sequence
    beginExperience();
  });

  // Extra safety: if user interacts before 4s, ensure sequence is running
  window.addEventListener('pointerdown', beginExperience, { passive: true });
  window.addEventListener('keydown', beginExperience);

  // ===== COUNTDOWN =====
  (function countdown(){
    const target = new Date('2025-11-08T13:00:00+08:00').getTime();
    const elD = qs('.cd-days'), elH = qs('.cd-hours'), elM = qs('.cd-mins'), elS = qs('.cd-secs');
    if (!elD || !elH || !elM || !elS) return;
    function pad(n){ return String(n).padStart(2,'0'); }
    const tick = () => {
      const now = Date.now();
      let diff = Math.max(0, target - now);
      const d = Math.floor(diff / (24*60*60*1000)); diff -= d*24*60*60*1000;
      const h = Math.floor(diff / (60*60*1000)); diff -= h*60*60*1000;
      const m = Math.floor(diff / (60*1000)); diff -= m*60*1000;
      const s = Math.floor(diff / 1000);
      elD.textContent = pad(d); elH.textContent = pad(h); elM.textContent = pad(m); elS.textContent = pad(s);
    };
    tick();
    setInterval(tick, 1000);
  })();

})();
