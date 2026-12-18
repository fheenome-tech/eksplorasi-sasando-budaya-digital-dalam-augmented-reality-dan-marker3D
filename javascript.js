/* =========================================================
   SASANDO NTT — javascript.js (Bersih & Siap Pakai)
   - Beranda, Tentang Sasando (4 Bab + Kuis 15 Soal)
   - AR & VR -> Sasando XR (AR QR Scanner, VR 360° Sabana Rote, Stereo VR, 14 Senar SVG)
   - Marker 3D -> Portal Link (https://sites.google.com/view/marker-3d-360/full-page-embed) + Salin Link
   - Sasando Virtual (Web Audio API), Video Interaktif (10 Checkpoint), Asisten AI & UI Adaptif
   ========================================================= */
(() => {
  'use strict';

  const MARKER_3D_URL = 'https://sites.google.com/view/marker-3d-360/full-page-embed';
  const LAB_VIRTUAL_URL = 'https://sites.google.com/view/laboratorium-lab-virtual/full-page-embed';

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const on = (el, ev, fn) => el && el.addEventListener(ev, fn);

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch { return fallback; }
    },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
  };

  // =========================================================
  // 3B. PORTAL LAB VIRTUAL (SALIN LINK & MASUK KE LINK)
  // =========================================================
  const labShareInput = $('#lab-share-url');
  const labEnterLink = $('#btn-enter-lab-link');
  const labCopyBtn = $('#btn-copy-lab-link');

  if (labShareInput) labShareInput.value = LAB_VIRTUAL_URL;
  if (labEnterLink) labEnterLink.href = LAB_VIRTUAL_URL;

  on(labCopyBtn, 'click', async () => {
    try {
      await navigator.clipboard.writeText(LAB_VIRTUAL_URL);
    } catch {
      if (labShareInput) {
        labShareInput.select();
        document.execCommand('copy');
      }
    }
    const label = labCopyBtn.querySelector('span');
    if (label) {
      const oldText = label.textContent;
      label.textContent = 'Tersalin!';
      setTimeout(() => { label.textContent = oldText; }, 1800);
    }
    showToast('Link LAB Virtual berhasil disalin.');
  });

  // --- Toast Helper ---
  let toastTimer = null;
  function showToast(msg) {
    const el = $('#custom-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // --- Shared Audio Context (Web Audio API) ---
  let sharedAudioCtx = null;
  function ensureAudio() {
    if (!sharedAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) sharedAudioCtx = new AC();
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();
    return sharedAudioCtx;
  }

  function playSasandoPluck(freq, duration = 2.2, volume = 0.30) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, now);
      master.gain.linearRampToValueAtTime(volume, now + 0.012);
      master.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(freq * 6.0, now);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.4, now + duration * 0.75);
      filter.Q.value = 1.5;

      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.42, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.65);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(master);
      master.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration);
      osc2.stop(now + duration);
    } catch (e) {
      console.warn('Audio error:', e);
    }
  }

  const STRINGS_DATA = [
    { note: 'G3', key: '1', freq: 196.00 },
    { note: 'A3', key: '2', freq: 220.00 },
    { note: 'B3', key: '3', freq: 246.94 },
    { note: 'C4', key: '4', freq: 261.63 },
    { note: 'D4', key: '5', freq: 293.66 },
    { note: 'E4', key: '6', freq: 329.63 },
    { note: 'F4', key: '7', freq: 349.23 },
    { note: 'G4', key: '8', freq: 392.00 },
    { note: 'A4', key: '9', freq: 440.00 },
    { note: 'B4', key: '0', freq: 493.88 },
    { note: 'C5', key: 'Q', freq: 523.25 },
    { note: 'D5', key: 'W', freq: 587.33 },
    { note: 'E5', key: 'E', freq: 659.25 },
    { note: 'G5', key: 'R', freq: 783.99 }
  ];

  // =========================================================
  // 1. MATERI TENTANG SASANDO (4 BAB)
  // =========================================================
  const materiSasandoData = [
    {
      eyebrow: "MATERI 1 DARI 4",
      title: "Sejarah & Pengertian Sasando",
      image: "https://aimoli.id/wp-content/uploads/2025/12/6083a77b34ec2.jpg",
      alt: "Sasando tradisional dari Pulau Rote",
      source: "https://rotendaokab.go.id/alat-musik-sasando.php",
      html: `<p><strong>Sasando</strong> (dalam bahasa Rote disebut <em>sasandu</em>) adalah alat musik petik berdawai tradisional dari <strong>Pulau Rote, Kabupaten Rote Ndao, Nusa Tenggara Timur (NTT)</strong>. Kata <em>sasandu</em> berarti <em>bergetar</em> atau <em>berbunyi</em>.</p>
             <p>Menurut legenda, Sasando pertama kali diciptakan oleh pemuda penggembala bernama <strong>Sangguana</strong> yang merangkai bambu dan daun lontar setelah bermimpi memainkan alat musik merdu.</p>`
    },
    {
      eyebrow: "MATERI 2 DARI 4",
      title: "Bagian-Bagian & Cara Memainkan Sasando",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQLsEy74O-x1SpAijNRmPRKVs5yK8j-1E6R5LhvoXSbdg&s=10",
      alt: "Bagian-bagian Sasando",
      source: "https://edonsasando.wordpress.com/2011/12/03/bagian-bagian-sasando-elektrik/",
      html: `<ul><li><strong>Tabung Bambu:</strong> Tempat dawai direntangkan dan disetel.</li>
             <li><strong>Haik (Resonator Daun Lontar):</strong> Anyaman daun lontar kering berbentuk kipas yang memperkuat getaran suara.</li>
             <li><strong>Senar / Dawai:</strong> Berjumlah 28–58 dawai pada versi modern.</li></ul>
             <p><strong>Cara Memainkan:</strong> Tangan kanan memetik melodi utama, tangan kiri memetik nada bas dan ritme.</p>`
    },
    {
      eyebrow: "MATERI 3 DARI 4",
      title: "Jenis-Jenis Sasando & Fungsi Budaya",
      image: "https://media.suara.com/pictures/970x544/2022/02/27/97668-ilustrasi-pria-memainkan-sasando-asal-nusa-tenggara-timur.jpg",
      alt: "Jenis Sasando",
      source: "https://id.wikipedia.org/wiki/Sasando",
      html: `<ul><li><strong>Sasando Gong:</strong> Bertangga nada pentatonis (7 dawai) untuk ritual adat.</li>
             <li><strong>Sasando Biola:</strong> Bertangga nada diatonis (32–58 dawai) untuk lagu daerah & modern.</li>
             <li><strong>Sasando Elektrik:</strong> Dilengkapi <em>pickup</em> untuk panggung besar.</li></ul>`
    },
    {
      eyebrow: "MATERI 4 DARI 4",
      title: "Sasando di Era Modern & Pelestarian",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRuoEbM5f-dH4yAZBOGO5hlkKRztZQ9xa9cxkKm5YWR_1F2Cc8QiF-IlIQ&s=10",
      alt: "Pelestarian Sasando",
      source: "https://id.wikipedia.org/wiki/Sasando",
      html: `<p>Sasando diakui sebagai <strong>Warisan Budaya Takbenda Indonesia</strong> dan kini hadir dalam kolaborasi modern, website interaktif, model 3D, serta AR/VR.</p>`
    }
  ];

  let activeMateriIndex = 0;
  let showAllMateri = false;

  function renderMateri(index, shouldScroll = false) {
    const readerEl = $('#reader-inline');
    if (!readerEl) return;
    activeMateriIndex = ((index % materiSasandoData.length) + materiSasandoData.length) % materiSasandoData.length;
    showAllMateri = false;
    readerEl.hidden = false;
    $('#reader-single-view').hidden = false;
    $('#reader-all-view').hidden = true;
    $('#reader-show-all').textContent = 'Tampilkan Semua Bab';
    const item = materiSasandoData[activeMateriIndex];
    $('#reader-eyebrow').textContent = item.eyebrow;
    $('#reader-title').textContent = item.title;
    $('#reader-content').innerHTML = item.html;
    $('#reader-image').src = item.image;
    $('#reader-image').alt = item.alt;
    $('#reader-source').href = item.source;
    $('#reader-progress').textContent = `${activeMateriIndex + 1} / ${materiSasandoData.length}`;
    $$('#chain-scroll .chain-card').forEach((c, i) => c.classList.toggle('is-reading', i === activeMateriIndex));
    if (shouldScroll) readerEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderAllMateri() {
    showAllMateri = true;
    $('#reader-inline').hidden = false;
    $('#reader-single-view').hidden = true;
    const allView = $('#reader-all-view');
    allView.hidden = false;
    $('#reader-eyebrow').textContent = 'SELURUH MATERI (BAB 1–4)';
    $('#reader-progress').textContent = `Semua (${materiSasandoData.length} Bab)`;
    $('#reader-show-all').textContent = 'Mode Satu Bab';
    allView.innerHTML = materiSasandoData.map(m => `<article class="reader-chapter-block"><div class="reader-eyebrow">${m.eyebrow}</div><h3>${m.title}</h3>${m.html}</article>`).join('');
  }

  $$('#chain-scroll .chain-next').forEach(btn => on(btn, 'click', e => { e.stopPropagation(); renderMateri(parseInt(btn.dataset.open, 10) || 0, true); }));
  $$('#chain-scroll .chain-card').forEach(card => on(card, 'click', () => renderMateri(parseInt(card.dataset.index, 10) || 0, false)));
  on($('#reader-prev'), 'click', () => renderMateri(activeMateriIndex - 1, false));
  on($('#reader-next'), 'click', () => renderMateri(activeMateriIndex + 1, false));
  on($('#reader-close'), 'click', () => { $('#reader-inline').hidden = true; });
  on($('#reader-show-all'), 'click', () => { if (showAllMateri) renderMateri(activeMateriIndex, false); else renderAllMateri(); });

  // --- Kuis Bawah (15 Soal) ---
  const bottomQuizData = [
    { q: "Apa nama alat musik tradisional yang dibahas dalam materi ini?", opts: ["Angklung", "Sasando", "Gamelan", "Kolintang"], a: 1 },
    { q: "Dari pulau manakah Sasando berasal?", opts: ["Pulau Jawa", "Pulau Bali", "Pulau Rote", "Pulau Sumatra"], a: 2 },
    { q: "Bagian dari Sasando yang berfungsi sebagai resonator adalah...", opts: ["Senar", "Haik", "Rangka", "Bambu"], a: 1 },
    { q: "Bahan utama pembuatan Haik pada Sasando adalah...", opts: ["Daun lontar", "Kulit sapi", "Kain tenun", "Bambu"], a: 0 },
    { q: "Sasando tradisional (Gong) umumnya memiliki berapa dawai?", opts: ["3 dawai", "7 dawai", "12 dawai", "21 dawai"], a: 1 },
    { q: "Alat musik modern yang suaranya sering dibandingkan dengan Sasando adalah...", opts: ["Harpa", "Gitar", "Biola", "Piano"], a: 0 },
    { q: "Nama tokoh legenda pencipta Sasando menurut cerita rakyat adalah...", opts: ["Sangguana", "Jeremias", "Ronggeng", "Mpu Kuturan"], a: 0 },
    { q: "Sasando jenis biola memiliki rentang dawai sebanyak...", opts: ["7 dawai", "12 dawai", "32-58 dawai", "100 dawai"], a: 2 },
    { q: "Sasando elektrik dilengkapi dengan alat untuk memperkuat suara yaitu...", opts: ["Pickup & amplifier", "Baterai kering", "Sel surya", "Kipas angin"], a: 0 },
    { q: "Provinsi asal alat musik Sasando adalah...", opts: ["NTT", "NTB", "Maluku", "Papua"], a: 0 },
    { q: "Cara memainkan alat musik Sasando adalah dengan...", opts: ["Ditiup", "Dipetik", "Digesek", "Ditabuh"], a: 1 },
    { q: "Nilai filosofis dari bentuk Sasando melambangkan...", opts: ["Keterbukaan & kehangatan", "Kekuasaan", "Kekayaan", "Kesedihan"], a: 0 },
    { q: "Tangan kanan saat memainkan Sasando berfungsi untuk...", opts: ["Memegang alat", "Memetik melodi utama", "Memegang busur", "Menutup resonator"], a: 1 },
    { q: "Sasando diakui sebagai Warisan Budaya Takbenda oleh...", opts: ["UNESCO", "Pemerintah Indonesia", "PBB", "ASEAN"], a: 1 },
    { q: "Selain untuk pertunjukan, fungsi Sasando di masyarakat Rote adalah untuk...", opts: ["Alat upacara adat", "Alat tukar barang", "Senjata tradisional", "Alat memasak"], a: 0 }
  ];
  let currentBottomQuiz = 0, quizScore = 0, hasAnswered = false;
  function renderBottomQuiz() {
    const container = $('#bottom-quiz');
    if (!container) return;
    if (currentBottomQuiz >= bottomQuizData.length) {
      const finalScore = Math.round(quizScore * 6.67);
      container.innerHTML = `<div style="text-align:center;padding:24px;"><h3>Skor Akhir: ${finalScore} / 100</h3><button class="btn btn-primary" id="bottom-quiz-restart">Ulangi Kuis</button></div>`;
      on($('#bottom-quiz-restart'), 'click', () => { currentBottomQuiz = 0; quizScore = 0; renderBottomQuiz(); });
      return;
    }
    hasAnswered = false;
    const q = bottomQuizData[currentBottomQuiz];
    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;margin-bottom:12px;"><strong>Pertanyaan ${currentBottomQuiz + 1} / ${bottomQuizData.length}</strong><span>Skor: ${Math.round(quizScore * 6.67)}</span></div>
      <h3>${q.q}</h3>
      <div style="display:grid;gap:8px;margin:14px 0;">${q.opts.map((o, i) => `<button class="quiz-opt-btn" data-index="${i}"><b>${String.fromCharCode(65 + i)}.</b> ${o}</button>`).join('')}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;"><span id="quiz-feedback-bottom" style="font-weight:700;"></span><button id="btn-next-question" class="btn btn-primary btn-small" style="display:none;">Selanjutnya →</button></div>`;
    const btns = container.querySelectorAll('.quiz-opt-btn');
    const nextBtn = $('#btn-next-question');
    const fb = $('#quiz-feedback-bottom');
    btns.forEach(btn => on(btn, 'click', () => {
      if (hasAnswered) return;
      hasAnswered = true;
      const idx = parseInt(btn.dataset.index, 10);
      if (idx === q.a) { btn.style.background = '#e8f5e9'; btn.style.borderColor = '#4caf50'; fb.textContent = 'Benar!'; fb.style.color = '#2e7d32'; quizScore++; }
      else { btn.style.background = '#ffebee'; btn.style.borderColor = '#f44336'; fb.textContent = 'Kurang tepat.'; fb.style.color = '#c62828'; btns[q.a].style.background = '#e8f5e9'; }
      nextBtn.style.display = 'inline-flex';
    }));
    on(nextBtn, 'click', () => { currentBottomQuiz++; renderBottomQuiz(); });
  }

  // =========================================================
  // 2. SASANDO XR (HALAMAN #ar-vr)
  // =========================================================
  let xrMode = 'MENU';
  let xrInitialized = false;
  let xrScene, xrCamera, xrRenderer, xrControls, xrParticles, xrVrEnv;
  let xrCamStream = null, xrQrTimer = null, xrStereo = false, xrSongTimer = null;

  function initSasandoXR() {
    if (xrInitialized) { handleXRResize(); return; }
    xrInitialized = true;

    const container = $('#three-canvas-container');
    if (container && typeof THREE !== 'undefined') {
      xrScene = new THREE.Scene();
      xrCamera = new THREE.PerspectiveCamera(55, container.clientWidth / (container.clientHeight || 500), 0.1, 200);
      xrCamera.position.set(0, 1.5, 6);

      xrRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      xrRenderer.setSize(container.clientWidth || 800, container.clientHeight || 600);
      xrRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(xrRenderer.domElement);

      if (THREE.OrbitControls) {
        xrControls = new THREE.OrbitControls(xrCamera, xrRenderer.domElement);
        xrControls.enableDamping = true;
        xrControls.enablePan = false;
      }

      // Panggung Senja VR 360° Sabana Pulau Rote
      xrVrEnv = new THREE.Group();
      const skyGeo = new THREE.SphereGeometry(60, 32, 24);
      const skyMat = new THREE.MeshBasicMaterial({ color: 0x3b1f14, side: THREE.BackSide });
      xrVrEnv.add(new THREE.Mesh(skyGeo, skyMat));

      const groundGeo = new THREE.CircleGeometry(55, 48);
      const groundMat = new THREE.MeshBasicMaterial({ color: 0x1d120c });
      const ground = new THREE.Mesh(groundGeo, groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -2;
      xrVrEnv.add(ground);

      // Siluet Pohon Lontar Rote
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const r = 16 + (i % 3) * 4;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 7, 8), new THREE.MeshBasicMaterial({ color: 0x120a06 }));
        trunk.position.set(Math.cos(ang) * r, 1.5, Math.sin(ang) * r);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.4, 7), new THREE.MeshBasicMaterial({ color: 0x1a0e08 }));
        crown.position.set(Math.cos(ang) * r, 5.2, Math.sin(ang) * r);
        xrVrEnv.add(trunk, crown);
      }
      xrVrEnv.visible = false;
      xrScene.add(xrVrEnv);

      // Partikel Emas
      const pCount = 120;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 18;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      xrParticles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xF3C65F, size: 0.12, transparent: true, opacity: 0.8 }));
      xrScene.add(xrParticles);

      const animateXR = () => {
        requestAnimationFrame(animateXR);
        if (xrMode === 'MENU' && !isPageVisible('ar-vr')) return;
        if (xrParticles) xrParticles.rotation.y += 0.0015;
        if (xrControls) xrControls.update();
        if (xrStereo && xrMode === 'VR') {
          const w = xrRenderer.domElement.width, h = xrRenderer.domElement.height;
          xrRenderer.setScissorTest(true);
          xrRenderer.setScissor(0, 0, w / 2, h);
          xrRenderer.setViewport(0, 0, w / 2, h);
          xrRenderer.render(xrScene, xrCamera);
          xrRenderer.setScissor(w / 2, 0, w / 2, h);
          xrRenderer.setViewport(w / 2, 0, w / 2, h);
          xrRenderer.render(xrScene, xrCamera);
          xrRenderer.setScissorTest(false);
        } else {
          const w = container.clientWidth || 800, h = container.clientHeight || 600;
          xrRenderer.setViewport(0, 0, w, h);
          xrRenderer.render(xrScene, xrCamera);
        }
      };
      animateXR();
    }

    buildXRStringsSVG();
    buildXRStringButtons();
    drawXRQRCanvas();
  }

  function handleXRResize() {
    const container = $('#three-canvas-container');
    if (!container || !xrRenderer || !xrCamera) return;
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 600;
    xrCamera.aspect = w / h;
    xrCamera.updateProjectionMatrix();
    xrRenderer.setSize(w, h);
  }

  function buildXRStringsSVG() {
    const layer = $('#sasando-interactive-strings');
    if (!layer) return;
    layer.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';
    STRINGS_DATA.forEach((s, i) => {
      const t = i / (STRINGS_DATA.length - 1);
      const x1 = 148 + t * 72;
      const x2 = 136 + t * 72;
      const g = document.createElementNS(ns, 'g');
      g.style.cursor = 'pointer';

      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', x1); line.setAttribute('y1', 250);
      line.setAttribute('x2', x2); line.setAttribute('y2', 518);
      line.setAttribute('stroke', '#EFEAE2');
      line.setAttribute('stroke-width', '1.8');
      line.id = `xr-svg-str-${i}`;

      const hit = document.createElementNS(ns, 'line');
      hit.setAttribute('x1', x1); hit.setAttribute('y1', 250);
      hit.setAttribute('x2', x2); hit.setAttribute('y2', 518);
      hit.setAttribute('stroke', 'transparent');
      hit.setAttribute('stroke-width', '12');

      g.appendChild(line);
      g.appendChild(hit);
      g.addEventListener('pointerdown', (e) => { e.stopPropagation(); pluckXRString(i, e.clientX, e.clientY); });
      layer.appendChild(g);
    });
  }

  function buildXRStringButtons() {
    const bar = $('#quick-string-bar');
    if (!bar) return;
    bar.innerHTML = '';
    STRINGS_DATA.forEach((s, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'xr-string-btn';
      btn.id = `xr-btn-str-${i}`;
      btn.innerHTML = `${s.note}<span>${s.key}</span>`;
      btn.addEventListener('click', () => pluckXRString(i));
      bar.appendChild(btn);
    });
  }

  function pluckXRString(index, x, y) {
    const s = STRINGS_DATA[index];
    if (!s) return;
    playSasandoPluck(s.freq);
    const noteEl = $('#active-note-display');
    if (noteEl) noteEl.textContent = `Nada: ${s.note}`;

    const line = document.getElementById(`xr-svg-str-${index}`);
    if (line) {
      line.classList.remove('string-vibrating');
      void line.offsetWidth;
      line.classList.add('string-vibrating');
    }
    const btn = document.getElementById(`xr-btn-str-${index}`);
    if (btn) {
      btn.classList.add('active');
      setTimeout(() => btn.classList.remove('active'), 220);
    }
    if (x && y) {
      const badge = document.createElement('div');
      badge.className = 'floating-note-badge';
      badge.textContent = s.note;
      badge.style.left = `${x}px`;
      badge.style.top = `${y}px`;
      document.body.appendChild(badge);
      setTimeout(() => badge.remove(), 850);
    }
  }

  function stopXRCamera() {
    clearInterval(xrQrTimer);
    clearInterval(xrSongTimer);
    if (xrCamStream) {
      xrCamStream.getTracks().forEach(t => t.stop());
      xrCamStream = null;
    }
    const v = $('#ar-video-feed');
    if (v) { v.srcObject = null; v.style.display = 'none'; }
  }

  function showXRMenu() {
    stopXRCamera();
    xrMode = 'MENU';
    xrStereo = false;
    if (xrVrEnv) xrVrEnv.visible = false;
    $('#vr-divider').hidden = true;
    $('#reality-menu').hidden = false;
    $('#ar-scanner-overlay').hidden = true;
    $('#experience-hud').hidden = true;
    $('#sasando-stage-container').hidden = true;
    $('#sasando-authentic-wrapper').classList.add('spawn-hidden');
  }

  function spawnXRSasando(label) {
    clearInterval(xrQrTimer);
    $('#reality-menu').hidden = true;
    $('#ar-scanner-overlay').hidden = true;
    $('#experience-hud').hidden = false;
    $('#sasando-stage-container').hidden = false;
    $('#mode-badge-text').textContent = label;
    requestAnimationFrame(() => $('#sasando-authentic-wrapper').classList.remove('spawn-hidden'));
  }

  async function enterXRARCamera() {
    ensureAudio();
    stopXRCamera();
    xrMode = 'AR_SCAN';
    if (xrVrEnv) xrVrEnv.visible = false;
    $('#reality-menu').hidden = true;
    $('#ar-scanner-overlay').hidden = false;
    $('#sasando-stage-container').hidden = true;

    const v = $('#ar-video-feed');
    try {
      xrCamStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      v.srcObject = xrCamStream;
      v.style.display = 'block';
      await v.play();
      const hidden = $('#qr-hidden-canvas');
      const hctx = hidden.getContext('2d', { willReadFrequently: true });
      xrQrTimer = setInterval(() => {
        if (xrMode !== 'AR_SCAN' || v.readyState !== v.HAVE_ENOUGH_DATA) return;
        hidden.width = 280; hidden.height = 280;
        hctx.drawImage(v, 0, 0, 280, 280);
        if (typeof jsQR !== 'undefined') {
          const code = jsQR(hctx.getImageData(0, 0, 280, 280).data, 280, 280);
          if (code && code.data) {
            xrMode = 'AR_ACTIVE';
            spawnXRSasando('AR AKTIF • SASANDO ASLI');
            showToast('QR Code terdeteksi! Sasando muncul.');
          }
        }
      }, 300);
    } catch {
      showToast('Kamera tidak tersedia — membuka Simulasi AR.');
      spawnXRSasando('AR SIMULASI • SASANDO ASLI');
    }
  }

  function enterXRVR(stereo = false) {
    ensureAudio();
    stopXRCamera();
    xrMode = 'VR';
    xrStereo = stereo;
    if (xrVrEnv) xrVrEnv.visible = true;
    $('#vr-divider').hidden = !stereo;
    $('#btn-toggle-stereo').hidden = false;
    $('#btn-toggle-stereo').textContent = stereo ? '🥽 Stereo: ON' : '🥽 Stereo: OFF';
    spawnXRSasando(stereo ? 'VR STEREO • SABANA ROTE' : 'VR 360° • SABANA ROTE');
    handleXRResize();
  }

  function playAutoSong(seq) {
    clearInterval(xrSongTimer);
    let step = 0;
    pluckXRString(seq[step++]);
    xrSongTimer = setInterval(() => {
      if (step >= seq.length) { clearInterval(xrSongTimer); return; }
      pluckXRString(seq[step++]);
    }, 340);
  }

  function drawXRQRCanvas() {
    const c = $('#qr-marker-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 220, 220);
    ctx.strokeStyle = '#111'; ctx.lineWidth = 14; ctx.strokeRect(14, 14, 192, 192);
    const grid = [[1,1,1,0,1,1,1],[1,0,1,1,1,0,1],[1,1,0,1,0,1,1],[0,1,1,1,1,1,0],[1,1,0,1,0,1,1],[1,0,1,1,1,0,1],[1,1,1,0,1,1,1]];
    ctx.fillStyle = '#111';
    for (let r = 0; r < 7; r++) for (let col = 0; col < 7; col++) if (grid[r][col]) ctx.fillRect(47 + col * 18, 42 + r * 18, 17, 17);
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SASANDO-XR-ROTE', 110, 192);
  }

  on($('#btn-xr-ar-cam'), 'click', enterXRARCamera);
  on($('#btn-xr-ar-sim'), 'click', () => { ensureAudio(); xrMode = 'AR_ACTIVE'; spawnXRSasando('AR SIMULASI • SASANDO ASLI'); });
  on($('#btn-xr-vr'), 'click', () => enterXRVR(false));
  on($('#btn-xr-vr-stereo'), 'click', () => enterXRVR(true));
  on($('#btn-xr-spawn-now'), 'click', () => { xrMode = 'AR_ACTIVE'; spawnXRSasando('AR AKTIF • SASANDO ASLI'); });
  on($('#btn-scanner-back'), 'click', showXRMenu);
  on($('#btn-xr-return'), 'click', showXRMenu);
  on($('#btn-toggle-stereo'), 'click', () => {
    xrStereo = !xrStereo;
    $('#vr-divider').hidden = !xrStereo;
    $('#btn-toggle-stereo').textContent = xrStereo ? '🥽 Stereo: ON' : '🥽 Stereo: OFF';
  });
  on($('#btn-xr-reset-cam'), 'click', () => { if (xrCamera && xrControls) { xrCamera.position.set(0, 1.5, 6); xrControls.target.set(0, 0, 0); xrControls.update(); } });
  on($('#btn-xr-strum'), 'click', () => playAutoSong([0,1,2,3,4,5,6,7,8,9,10,11,12,13]));
  on($('#btn-song-bolelebo'), 'click', () => playAutoSong([3,5,7,7,8,7,5,3,4,5,7,5,4,3]));
  on($('#btn-song-manalolo'), 'click', () => playAutoSong([7,8,10,10,8,7,5,7,8,7,5,3]));
  on($('#btn-open-xr-qr'), 'click', () => { $('#modal-qr-generator').hidden = false; });
  on($('#btn-scanner-open-qr'), 'click', () => { $('#modal-qr-generator').hidden = false; });
  on($('#btn-close-qr-modal'), 'click', () => { $('#modal-qr-generator').hidden = true; });
  on($('#btn-modal-open-xr-ar'), 'click', () => { $('#modal-qr-generator').hidden = true; enterXRARCamera(); });
  on($('#btn-download-xr-qr'), 'click', () => {
    const a = document.createElement('a'); a.download = 'QR-Marker-Sasando-XR.png'; a.href = $('#qr-marker-canvas').toDataURL('image/png'); a.click();
    showToast('QR Marker Sasando XR berhasil diunduh.');
  });

  // =========================================================
  // 3. PORTAL MARKER 3D (SALIN LINK & MASUK KE LINK)
  // =========================================================
  const m3dShareInput = $('#m3d-share-url');
  const m3dEnterLink = $('#btn-enter-m3d-link');
  const m3dCopyBtn = $('#btn-copy-m3d-link');

  if (m3dShareInput) m3dShareInput.value = MARKER_3D_URL;
  if (m3dEnterLink) m3dEnterLink.href = MARKER_3D_URL;

  on(m3dCopyBtn, 'click', async () => {
    try {
      await navigator.clipboard.writeText(MARKER_3D_URL);
    } catch {
      if (m3dShareInput) {
        m3dShareInput.select();
        document.execCommand('copy');
      }
    }
    const label = m3dCopyBtn.querySelector('span');
    if (label) {
      const oldText = label.textContent;
      label.textContent = 'Tersalin!';
      setTimeout(() => { label.textContent = oldText; }, 1800);
    }
    showToast('Link Marker 3D berhasil disalin.');
  });

  // Anatomi Sasando
  const anatomyData = {
    dawai: { title: 'Dawai / Senar', text: 'Dawai merupakan bagian yang dipetik menggunakan jari. Getaran dawai menghasilkan nada dengan karakter khas Sasando.' },
    bambu: { title: 'Tabung Bambu', text: 'Tabung bambu tengah menjadi tempat direntangkannya seluruh dawai dan pasak penyetem nada.' },
    haik: { title: 'Haik / Resonator', text: 'Anyaman daun lontar kering berbentuk kipas melingkar yang memperkuat dan memantulkan bunyi.' }
  };
  $$('.anatomy-card').forEach(card => on(card, 'click', () => {
    const info = anatomyData[card.dataset.anatomy];
    if (!info) return;
    $$('.anatomy-card').forEach(c => { c.classList.remove('active'); c.setAttribute('aria-pressed', 'false'); });
    card.classList.add('active'); card.setAttribute('aria-pressed', 'true');
    $('#anatomy-detail').innerHTML = `<strong>${info.title}</strong><p>${info.text}</p>`;
  }));

  // Keyboard shortcuts khusus Sasando XR
  document.addEventListener('keydown', (e) => {
    const k = e.key.toUpperCase();
    const idx = STRINGS_DATA.findIndex(s => s.key === k);
    if (idx === -1) return;
    if (isPageVisible('ar-vr') && xrMode !== 'MENU') pluckXRString(idx);
  });

  // =========================================================
  // 4. SASANDO VIRTUAL, VIDEO, ASISTEN AI & SPA ROUTING
  // =========================================================
  const pages = $$('.spa-page');
  const navLinks = $$('.nav-link');
  const validPages = pages.map(p => p.dataset.page);

  function isPageVisible(id) {
    const p = pages.find(el => el.dataset.page === id);
    return p && !p.hidden;
  }

  function navigate(hash, push = true) {
    let pageId = (hash || '#beranda').replace('#', '');
    if (!validPages.includes(pageId)) pageId = 'beranda';

    if (pageId !== 'ar-vr') stopXRCamera();

    pages.forEach(p => { p.hidden = p.dataset.page !== pageId; });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href').replace('#', '') === pageId));

    const page = pages.find(p => p.dataset.page === pageId);
    const topline = $('.page-topline span:first-child');
    if (topline && page) topline.innerHTML = `SASANDO NTT <b>/</b> ${page.dataset.title.toUpperCase()}`;
    if (push && location.hash !== '#' + pageId) history.pushState(null, '', '#' + pageId);

    if (pageId === 'tentang') { renderMateri(activeMateriIndex, false); renderBottomQuiz(); }
    if (pageId === 'ar-vr') { setTimeout(initSasandoXR, 80); }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    observeReveals();
  }

  window.addEventListener('hashchange', () => navigate(location.hash, false));
  window.addEventListener('resize', () => { handleXRResize(); });

  // Mobile Menu
  const sidebar = $('#sidebar'), menuBtn = $('#mobile-menu-button');
  on(menuBtn, 'click', () => {
    const open = sidebar.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.textContent = open ? '✕' : '☰';
  });
  navLinks.forEach(link => on(link, 'click', () => {
    if (window.innerWidth <= 960) { sidebar.classList.remove('is-open'); menuBtn.textContent = '☰'; }
  }));

  // Scroll & Reveal
  const progressBarScroll = $('#scroll-progress'), toTop = $('#to-top');
  const updateScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    if (progressBarScroll) progressBarScroll.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
    if (toTop) toTop.hidden = h.scrollTop < 400;
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  on(toTop, 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  let revealObserver;
  function observeReveals() {
    if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(el => el.classList.add('is-visible')); return; }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-visible'); revealObserver.unobserve(en.target); } });
      }, { threshold: 0.08 });
    }
    $$('.reveal:not(.is-visible)').forEach(el => revealObserver.observe(el));
  }

  // Sasando Virtual (11 Dawai)
  const tuningMult = { normal: 1, bass: 0.5, treble: 2 };
  let curTuning = 'normal';
  on($('#tuning-select'), 'change', e => { curTuning = e.target.value; });
  $$('.string').forEach((s) => on(s, 'click', () => {
    const base = parseFloat(s.dataset.baseNote);
    if (base) playSasandoPluck(base * tuningMult[curTuning], 1.4, 0.28);
    s.classList.remove('vibrating'); void s.offsetWidth; s.classList.add('vibrating');
  }));

  // Video Interaktif (10 Checkpoint)
// =========================================================
  // VIDEO INTERAKTIF (2 FRAME VIDEO × 5 MENIT + INPUT PER FRAME)
  // =========================================================
  const videoQuizzes = {
    1: [
      { time: 60,  q: "Dari daerah manakah alat musik Sasando berasal?", opts: ["Pulau Jawa", "Pulau Rote, NTT", "Pulau Bali", "Pulau Sumatra"], a: 1 },
      { time: 120, q: "Teknologi yang menambahkan objek digital ke dunia nyata disebut apa?", opts: ["Virtual Reality (VR)", "Augmented Reality (AR)", "AI", "UI"], a: 1 },
      { time: 180, q: "Apa fungsi marker dalam teknologi marker-based AR?", opts: ["Pemicu objek virtual tampil", "Perekam video", "Pengganti kamera", "Penyimpan baterai"], a: 0 },
      { time: 240, q: "Apa manfaat model 3D dalam pembelajaran Sasando?", opts: ["Merusak alat", "Melihat objek dari berbagai sudut pandang", "Menggantikan asli permanen", "Satu arah saja"], a: 1 },
      { time: 300, q: "Bagian Sasando yang memperkuat suara disebut?", opts: ["Dawai", "Tabung Bambu", "Haik (Resonator)", "Pasak"], a: 2 }
    ],
    2: [
      { time: 60,  q: "Apa yang terjadi ketika memetik senar Sasando Virtual?", opts: ["Layar mati", "Animasi & suara muncul", "Error", "Ulang awal"], a: 1 },
      { time: 120, q: "Kegunaan Asisten AI dalam website Sasando adalah?", opts: ["Menghapus riwayat", "Menjawab pertanyaan & memberi panduan", "Iklan", "Mematikan layar"], a: 1 },
      { time: 180, q: "Apa yang ditampilkan panel Lagu Daerah?", opts: ["Iklan", "Rekomendasi lagu, notasi & audio", "Harga", "Pengaturan"], a: 1 },
      { time: 240, q: "Bagaimana AR/VR membantu pelestarian Sasando?", opts: ["Melarang main", "Menarik generasi muda mengenal budaya", "Menyembunyikan sejarah", "Mengganti alat asli"], a: 1 },
      { time: 300, q: "Tujuan utama penggunaan teknologi AR/VR pada pembelajaran Sasando?", opts: ["Memperluas akses informasi & budaya", "Malas belajar", "Hapus tradisi", "Kurangi minat"], a: 0 }
    ]
  };

  let totalVideoScore = 0;
  const videoObjectUrls = { 1: null, 2: null };
  const videoState = {
    1: { idx: 0, active: false, done: false },
    2: { idx: 0, active: false, done: false }
  };

  function updateGlobalScoreUI() {
    $$('.global-score-val').forEach(el => { el.textContent = totalVideoScore; });
    const bar = $('#learning-progress-bar');
    const txt = $('#learning-progress-text');
    if (bar) bar.style.width = `${totalVideoScore}%`;
    if (txt) txt.textContent = `${totalVideoScore} / 100 Poin`;
  }

  function resetSingleVideoQuiz(num, keepStatus = false) {
    videoState[num] = { idx: 0, active: false, done: false };
    const form = $(`#q-form-${num}`); if (form) form.hidden = true;
    const idle = $(`#q-idle-${num}`); if (idle) idle.hidden = false;
    const fin = $(`#q-finished-${num}`); if (fin) fin.hidden = true;
    const title = $(`#q-title-${num}`);
    if (title) title.textContent = num === 1 ? 'Putar Video 1 untuk memulai pembelajaran.' : 'Putar Video 2 setelah Video 1 selesai.';
    const meta = $(`#q-checkpoint-${num}`); if (meta) meta.textContent = 'Checkpoint 0 dari 5';
    const prog = $(`#q-progress-${num}`); if (prog) prog.style.width = '0%';
    if (!keepStatus) {
      const st = $(`#state-video-${num}`);
      if (st) st.textContent = num === 1 ? 'Siap dipelajari' : 'Menunggu Video 1';
    }
  }

  function setupVideoPlayer(num) {
    const video = $(`#local-video-${num}`);
    const fileInput = $(`#input-video-${num}`);
    const filenameLabel = $(`#video-filename-${num}`);
    if (!video) return;

    on(fileInput, 'change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;

      if (videoObjectUrls[num]) {
        URL.revokeObjectURL(videoObjectUrls[num]);
      }
      const url = URL.createObjectURL(file);
      videoObjectUrls[num] = url;

      video.pause();
      video.removeAttribute('src');
      const sourceEl = video.querySelector('source');
      if (sourceEl) sourceEl.remove();
      video.src = url;
      video.load();
      video.currentTime = 0;

      if (filenameLabel) filenameLabel.textContent = `Sumber aktif: ${file.name}`;
      resetSingleVideoQuiz(num, true);
      const st = $(`#state-video-${num}`);
      if (st) st.textContent = 'Siap dipelajari';
      showToast(`Video ${num} dimuat: ${file.name}`);
    });

    video.addEventListener('error', () => {
      if (filenameLabel && !videoObjectUrls[num]) {
        filenameLabel.textContent = `File belum ditemukan — pilih Video ${num} dari perangkat.`;
      }
    });

    video.addEventListener('timeupdate', () => {
      const st = videoState[num];
      const list = videoQuizzes[num];
      if (st.active || st.done || st.idx >= list.length) return;

      const currentQ = list[st.idx];
      if (video.currentTime >= currentQ.time) {
        video.pause();
        st.active = true;

        const form = $(`#q-form-${num}`);
        const idle = $(`#q-idle-${num}`);
        const title = $(`#q-title-${num}`);
        const meta = $(`#q-checkpoint-${num}`);
        const optsWrap = $(`#q-options-${num}`);
        const fb = $(`#q-feedback-${num}`);
        const prog = $(`#q-progress-${num}`);
        const badgeState = $(`#state-video-${num}`);

        if (badgeState) badgeState.textContent = 'Sedang berlangsung';
        if (idle) idle.hidden = true;
        if (form) form.hidden = false;
        if (fb) fb.textContent = '';
        if (title) title.textContent = currentQ.q;
        if (meta) meta.textContent = `Checkpoint ${st.idx + 1} dari ${list.length}`;

        optsWrap.innerHTML = currentQ.opts
          .map((o, i) => `<button type="button" class="quiz-opt-btn" data-idx="${i}"><b>${String.fromCharCode(65 + i)}.</b> ${o}</button>`)
          .join('');

        $$(`#q-options-${num} .quiz-opt-btn`).forEach(btn => {
          on(btn, 'click', () => {
            const chosen = parseInt(btn.dataset.idx, 10);
            const allBtns = $$(`#q-options-${num} .quiz-opt-btn`);
            allBtns.forEach(b => { b.disabled = true; });

            if (chosen === currentQ.a) {
              btn.style.background = '#e8f5e9';
              btn.style.borderColor = '#4caf50';
              if (fb) { fb.textContent = '✓ Benar! +10 Poin'; fb.style.color = '#2e7d32'; }
              totalVideoScore += 10;
              updateGlobalScoreUI();
            } else {
              btn.style.background = '#ffebee';
              btn.style.borderColor = '#f44336';
              if (allBtns[currentQ.a]) allBtns[currentQ.a].style.background = '#e8f5e9';
              if (fb) { fb.textContent = '✕ Kurang tepat. Lanjut ke bagian berikutnya.'; fb.style.color = '#c62828'; }
            }

            st.idx++;
            if (prog) prog.style.width = `${(st.idx / list.length) * 100}%`;

            setTimeout(() => {
              st.active = false;
              if (form) form.hidden = true;

              if (st.idx >= list.length) {
                st.done = true;
                if (idle) idle.hidden = true;
                const fin = $(`#q-finished-${num}`);
                if (fin) fin.hidden = false;
                if (badgeState) badgeState.textContent = 'Selesai';

                if (num === 1) {
                  showToast('Video 1 selesai! Bergeser ke Video 2...');
                  const v2Section = $('#materi-video-2');
                  const v2 = $('#local-video-2');
                  const state2 = $('#state-video-2');
                  if (state2) state2.textContent = 'Siap dipelajari';
                  if (v2Section) v2Section.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  if (v2) {
                    setTimeout(() => { v2.play().catch(() => {}); }, 900);
                  }
                } else {
                  const completePanel = $('#learning-complete');
                  const finalScoreEl = $('#final-total-score');
                  if (finalScoreEl) finalScoreEl.textContent = totalVideoScore;
                  if (completePanel) {
                    completePanel.hidden = false;
                    completePanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }
              } else {
                if (idle) idle.hidden = false;
                if (title) title.textContent = `Lanjutkan menonton Video ${num}…`;
                video.play().catch(() => {});
              }
            }, 900);
          });
        });
      }
    });
  }

  setupVideoPlayer(1);
  setupVideoPlayer(2);

  on($('#reset-learning'), 'click', () => {
    totalVideoScore = 0;
    updateGlobalScoreUI();
    [1, 2].forEach(num => {
      const v = $(`#local-video-${num}`);
      if (v) { v.pause(); v.currentTime = 0; }
      resetSingleVideoQuiz(num, false);
    });
    const completePanel = $('#learning-complete');
    if (completePanel) completePanel.hidden = true;
    const v1Section = $('#materi-video-1');
    if (v1Section) v1Section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast('Semua pembelajaran video berhasil diulang.');
  });
 

  // Asisten AI Lokal & Mode Tampilan
  const kb = [
    { keys: ['asal', 'berasal', 'mana'], reply: 'Sasando berasal dari Pulau Rote, Nusa Tenggara Timur (NTT).' },
    { keys: ['haik', 'resonator'], reply: 'Haik adalah resonator Sasando dari anyaman daun lontar untuk memperkuat bunyi.' },
    { keys: ['cara', 'main', 'petik'], reply: 'Sasando dipetik menggunakan jari; tangan kanan untuk melodi, kiri untuk bas.' },
    { keys: ['jenis', 'macam'], reply: 'Ada Sasando Gong (7 dawai), Sasando Biola (32–58 dawai), dan Sasando Elektrik.' }
  ];
  function appendMsg(role, text) {
    const log = $('#chat-messages'); if (!log) return;
    const div = document.createElement('div'); div.className = `chat-message ${role}`;
    div.innerHTML = `<span class="chat-avatar">${role === 'user' ? 'U' : 'S'}</span><p>${text}</p>`;
    log.appendChild(div); log.scrollTop = log.scrollHeight;
  }
  on($('#chat-form'), 'submit', e => {
    e.preventDefault();
    const val = ($('#chat-input').value || '').trim(); if (!val) return;
    appendMsg('user', val); $('#chat-input').value = '';
    const match = kb.find(i => i.keys.some(k => val.toLowerCase().includes(k)));
    setTimeout(() => appendMsg('bot', match ? match.reply : 'Tanyakan tentang asal Sasando, haik, cara memainkan, atau jenisnya.'), 350);
  });
  $$('.suggestion').forEach(btn => on(btn, 'click', () => { $('#chat-input').value = btn.dataset.prompt; $('#chat-form').dispatchEvent(new Event('submit')); }));

  const rm = $('#reading-mode');
  const applyMode = m => { document.body.classList.remove('mode-focus', 'mode-large', 'mode-contrast'); if (m && m !== 'normal') document.body.classList.add(`mode-${m}`); store.set('sasando-reading-mode', m); };
  const saved = store.get('sasando-reading-mode', 'normal');
  if (rm) { rm.value = saved; on(rm, 'change', e => applyMode(e.target.value)); }
  applyMode(saved);

  // Init
  function init() {
    if (!location.hash) history.replaceState(null, '', '#beranda');
    renderMateri(0, false);
    navigate(location.hash || '#beranda', false);
    updateScroll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // =========================================================
  // 5. LIHAT (TAB BARU) & DOWNLOAD PDF — TAB SASANDO TETAP AMAN
  // =========================================================
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('#btn-download-laporan');
    if (!btn) return;

    e.preventDefault();
    e.stopPropagation();

    const rawFileUrl = btn.dataset.file || 'Laporan Sasando.pdf';
    const fileUrl = encodeURI(rawFileUrl);
    const fileName = btn.dataset.filename || 'Laporan_Sasando_Kelompok12.pdf';
    const originalText = btn.textContent;

    // 1. Buka PDF di TAB BARU (tidak akan mengubah tab Sasando)
    window.open(fileUrl, '_blank', 'noopener,noreferrer');

    // 2. Download PDF langsung ke File Explorer
    btn.disabled = true;
    btn.textContent = 'Mengunduh...';
    try {
      const response = await fetch(fileUrl);
      if (!response.ok) throw new Error('File tidak ditemukan');

      const blob = await response.blob();
      const pdfBlob = new Blob([blob], { type: 'application/octet-stream' });
      const blobUrl = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1500);
      showToast('Laporan dibuka di tab baru & diunduh.');
    } catch (err) {
      console.warn('Fetch gagal, melewati auto-download:', err);
      showToast('Laporan dibuka di tab baru.');
    } finally {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  });
})();