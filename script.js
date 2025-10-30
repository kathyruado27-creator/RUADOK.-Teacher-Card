// script.js
// Controls the open/close, music, and a lightweight confetti effect.
// Customize the teacher/student names by editing the variables below.

(() => {
  // ====== Customize these ======
  const TEACHER_NAME = "Sir Randy Bello";    // change teacher name
  const STUDENT_NAME = "Kathy Ruado";        // change your name
  const PROFILE_IMG = "c:\Users\Rhea\OneDrive\Documents\Pictures\1761802621572.jpg"; // replace with your image filename
  // =============================

  // DOM
  const card = document.getElementById('card');
  const openBtn = document.getElementById('openBtn');
  const closeBtn = document.getElementById('closeBtn');
  const playBtn = document.getElementById('playBtn');
  const bgMusic = document.getElementById('bgMusic');
  const profileImg = document.querySelector('.profile');
  const teacherNameEls = document.querySelectorAll('#teacherName, #teacherNameInside');
  const studentNameEl = document.getElementById('studentName');

  // Apply custom text & image
  teacherNameEls.forEach(el => el.textContent = TEACHER_NAME);
  studentNameEl.textContent = STUDENT_NAME;
  if (PROFILE_IMG) profileImg.src = PROFILE_IMG;

  // Accessibility: allow Enter key on the "open" button
  openBtn.addEventListener('click', openCard);
  closeBtn.addEventListener('click', closeCard);

  // Play/pause music
  let musicPlaying = false;
  playBtn.addEventListener('click', () => {
    if (!bgMusic.src) {
      // no music file found
      playBtn.textContent = "No music";
      playBtn.disabled = true;
      return;
    }
    if (!musicPlaying) {
      bgMusic.play().catch(()=>{/* user gesture required in some browsers */});
      playBtn.textContent = "Pause Music";
    } else {
      bgMusic.pause();
      playBtn.textContent = "Play Music";
    }
    musicPlaying = !musicPlaying;
  });

  // Open card
  function openCard() {
    card.classList.add('open');
    document.getElementById('inside').setAttribute('aria-hidden', 'false');
    // trigger confetti
    confettiBurst();
    // autoplay music where allowed
    if (bgMusic.src && !musicPlaying) {
      bgMusic.play().then(()=>{ musicPlaying = true; playBtn.textContent = "Pause Music"; }).catch(()=>{/* ignore */});
    }
  }

  // Close card
  function closeCard() {
    card.classList.remove('open');
    document.getElementById('inside').setAttribute('aria-hidden', 'true');
    if (musicPlaying) {
      bgMusic.pause();
      musicPlaying = false;
      playBtn.textContent = "Play Music";
    }
  }

  // ---- Lightweight confetti (canvas) ----
  // Simple particle system — no external libs.
  function confettiBurst() {
    const cvs = document.getElementById('confettiCanvas');
    const ctx = cvs.getContext('2d');
    let w = cvs.width = cvs.clientWidth;
    let h = cvs.height = cvs.clientHeight;

    // adapt on resize
    const onResize = () => { w = cvs.width = cvs.clientWidth; h = cvs.height = cvs.clientHeight; };
    window.addEventListener('resize', onResize);

    // create particles
    const colors = [
      "#7C83FF", "#00FFD1", "#FFD46A", "#B6FFEF", "#FF93C6"
    ];
    const pieces = [];
    const count = Math.min(140, Math.floor((w*h) / 7000) + 40);

    for (let i=0;i<count;i++){
      pieces.push({
        x: w/2 + (Math.random()-0.5)*160,
        y: h/2 + (Math.random()-0.5)*80,
        vx: (Math.random()-0.5)*6,
        vy: -Math.random()*6 - 2,
        size: 6 + Math.random()*8,
        rot: Math.random()*360,
        swing: Math.random()*0.08 + 0.02,
        color: colors[Math.floor(Math.random()*colors.length)],
        t: Math.random()*100
      });
    }

    let raf;
    let life = 240; // frames

    function step() {
      ctx.clearRect(0,0,w,h);
      for (let p of pieces) {
        // physics
        p.vy += 0.12; // gravity
        p.vx *= 0.995;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.swing*8;
        p.t += 1;

        // fade
        const alpha = Math.max(0, 1 - (p.t / life));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI / 180);
        // draw rectangle confetti
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.6);
        ctx.restore();
      }
      life--;
      if (life > 0) raf = requestAnimationFrame(step);
      else {
        cancelAnimationFrame(raf);
        ctx.clearRect(0,0,w,h);
        window.removeEventListener('resize', onResize);
      }
    }
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(step);

    // small additional burst of floating sparkles using DOM
    sparkleBurst();
  }

  function sparkleBurst() {
    const frag = document.createDocumentFragment();
    for (let i=0;i<12;i++){
      const el = document.createElement('div');
      el.className = 'sparkle';
      Object.assign(el.style, {
        position:'absolute', left:`${20 + Math.random()*60}%`, top:`${10+Math.random()*70}%`,
        width:'6px', height:'6px', borderRadius:'50%', background:'#fff',
        opacity: '0.9', transform: `translate(-50%,-50%) scale(${0.6+Math.random()*1.2})`,
        filter: 'blur(0.8px)', pointerEvents:'none'
      });
      document.getElementById('inside').appendChild(el);
      setTimeout(()=> el.animate([
        { transform:el.style.transform, opacity:1 },
        { transform:`translate(-50%,-120%) scale(0.2)`, opacity:0 }
      ], { duration: 800 + Math.random()*700, easing:'cubic-bezier(.2,.9,.3,1)' }).onfinish = () => el.remove(), 10);
    }
  }

  // helpful keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !card.classList.contains('open')) openCard();
    if (e.key === 'Escape' && card.classList.contains('open')) closeCard();
  });

  // small progressive enhancement: focus styles
  document.addEventListener('focusin', (e) => {
    if (e.target.matches('.btn')) e.target.style.boxShadow = '0 8px 28px rgba(0,0,0,0.5)';
  });
  document.addEventListener('focusout', (e) => {
    if (e.target.matches('.btn')) e.target.style.boxShadow = '';
  });
})();
