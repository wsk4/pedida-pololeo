/* ════════════════════════════════════════════════════════════════
   PEDIDA DE POLOLEO · JavaScript puro
   1) Fondo animado con Canvas (capas de profundidad / parallax)
   2) Rastro de cursor o dedo (chispas + huellitas)
   3) Lógica de los botones ("Sí" crece, "No" no se puede)
   4) Pantalla de celebración + explosión festiva
   ════════════════════════════════════════════════════════════════ */

(() => {
  "use strict";

  /* ─────────────────────────── CANVAS ─────────────────────────── */

  const canvas = document.getElementById("fondo");
  const ctx = canvas.getContext("2d");

  let W = 0;
  let H = 0;
  let DPR = 1;

  function medir() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); // retina, sin pasarse
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  medir();
  window.addEventListener("resize", medir);

  const azar = (a, b) => a + Math.random() * (b - a);
  const elegir = (arr) => arr[(Math.random() * arr.length) | 0];

  const COLORES = ["#38BDF8", "#0284C7", "#BAE6FD", "#FACC15", "#FFFFFF"];
  const TIPOS_CAYENDO = ["petalo", "lirio", "huella", "estrella", "corazon"];

  /* ── Crear una partícula que cae (3 capas de profundidad) ── */
  function nuevaCaida(alAzar) {
    const prof = azar(0.35, 1); // 0.35 = lejos, 1 = cerca
    const base = azar(9, 24);
    return {
      tipo: elegir(TIPOS_CAYENDO),
      prof,
      baseX: azar(0, W),
      fase: azar(0, Math.PI * 2),
      sway: azar(0.4, 1.1), // velocidad del balanceo lateral
      x: 0,
      y: alAzar ? azar(-H, H) : azar(-160, -20),
      r: base * (0.55 + prof * 0.55),
      vel: (0.3 + Math.random() * 0.9) * prof + 0.22, // px por frame (60 fps)
      rot: azar(0, Math.PI * 2),
      vrot: azar(-0.03, 0.03),
      alfa: 0.3 + prof * 0.6,
      color: Math.random() < 0.5 ? "rgba(186,230,253,0.95)" : "rgba(255,255,255,0.95)",
    };
  }

  const cayendo = [];
  function poblar() {
    const n = Math.max(38, Math.min(110, Math.round((W * H) / 14000)));
    cayendo.length = 0;
    for (let i = 0; i < n; i++) cayendo.push(nuevaCaida(true));
  }
  poblar();
  window.addEventListener("resize", () => {
    // si agrandamos la pantalla, agregamos partículas faltantes
    const n = Math.max(38, Math.min(110, Math.round((W * H) / 14000)));
    while (cayendo.length < n) cayendo.push(nuevaCaida(true));
  });

  /* ── Efectos (rastro del puntero y estallidos) ── */
  const efectos = [];

  function chispa(x, y, vx, vy) {
    efectos.push({
      tipo: Math.random() < 0.32 ? "huella" : "estrella",
      x,
      y,
      vx: vx * 0.16 + azar(-0.7, 0.7),
      vy: vy * 0.16 + azar(-1.1, -0.2),
      gravedad: 0.03,
      r: azar(5, 11),
      rot: azar(0, 6.28),
      vrot: azar(-0.12, 0.12),
      vida: 1,
      dec: azar(0.018, 0.035),
      color: elegir(["#38BDF8", "#FFFFFF", "#BAE6FD"]),
    });
  }

  /* Explosión festiva: corazones, pétalos, confeti y huellitas */
  function estallar(x, y, n) {
    const tipos = ["corazon", "petalo", "lirio", "confeti", "huella", "estrella"];
    for (let i = 0; i < n; i++) {
      const ang = azar(0, Math.PI * 2);
      const v = azar(2.5, 11);
      efectos.push({
        tipo: elegir(tipos),
        x,
        y,
        vx: Math.cos(ang) * v,
        vy: Math.sin(ang) * v - 3,
        gravedad: 0.13,
        r: azar(7, 19),
        rot: azar(0, 6.28),
        vrot: azar(-0.25, 0.25),
        vida: 1,
        dec: azar(0.004, 0.01),
        color: elegir(COLORES),
      });
    }
  }

  /* ── Dibujo de cada tipo de partícula ── */
  function dibujar(tipo, r, color) {
    switch (tipo) {
      case "petalo": // pétalo de girasol (dorado)
        ctx.fillStyle = "#FACC15";
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.48, r, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(245,158,11,0.6)";
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.15, r * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
        break;

      case "lirio": // pétalo blanco con vetas rosadas y azuladas
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.5, r, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = Math.max(1, r * 0.1);
        ctx.strokeStyle = "rgba(249,168,212,0.8)";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.8);
        ctx.lineTo(0, r * 0.8);
        ctx.stroke();
        ctx.strokeStyle = "rgba(56,189,248,0.65)";
        ctx.beginPath();
        ctx.moveTo(-r * 0.24, -r * 0.5);
        ctx.lineTo(-r * 0.24, r * 0.5);
        ctx.stroke();
        ctx.strokeStyle = "rgba(186,230,253,0.95)";
        ctx.lineWidth = Math.max(1, r * 0.08);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.5, r, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;

      case "huella": // huellita de gato
        ctx.fillStyle = color || "rgba(186,230,253,0.95)";
        ctx.beginPath();
        ctx.ellipse(0, r * 0.35, r * 0.6, r * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        const dedos = [
          [-0.6, -0.28],
          [-0.22, -0.62],
          [0.22, -0.62],
          [0.6, -0.28],
        ];
        for (const [dx, dy] of dedos) {
          ctx.beginPath();
          ctx.ellipse(dx * r, dy * r, r * 0.25, r * 0.3, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;

      case "estrella": // destello / chispa
        ctx.fillStyle = color || "#FFFFFF";
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.quadraticCurveTo(0, 0, 0, r);
        ctx.quadraticCurveTo(0, 0, -r, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r);
        ctx.fill();
        break;

      case "corazon":
        ctx.fillStyle = color || "#38BDF8";
        ctx.beginPath();
        ctx.moveTo(0, r * 0.78);
        ctx.bezierCurveTo(-r * 1.25, -r * 0.12, -r * 0.55, -r, 0, -r * 0.36);
        ctx.bezierCurveTo(r * 0.55, -r, r * 1.25, -r * 0.12, 0, r * 0.78);
        ctx.fill();
        break;

      case "confeti": // rectángulo de confeti
        ctx.fillStyle = color || "#0284C7";
        ctx.fillRect(-r * 0.34, -r * 0.6, r * 0.68, r * 1.2);
        break;
    }
  }

  /* ──────────────── RASTRO DE CURSOR / DEDO ──────────────── */

  let ultX = null;
  let ultY = null;

  function rastro(x, y) {
    if (ultX !== null) {
      const dx = x - ultX;
      const dy = y - ultY;
      if (Math.hypot(dx, dy) < 16) return; // solo al moverse suficiente
      chispa(x, y, dx, dy);
      if (Math.random() < 0.3) chispa(x + azar(-8, 8), y + azar(-8, 8), dx, dy);
      ultX = x;
      ultY = y;
    } else {
      ultX = x;
      ultY = y;
    }
  }

  window.addEventListener("pointermove", (e) => rastro(e.clientX, e.clientY), { passive: true });
  window.addEventListener("pointerdown", (e) => {
    ultX = null; // reinicia la medición para que el primer trazo salga ya
    chispa(e.clientX, e.clientY, 0, -1);
    chispa(e.clientX, e.clientY, 0, -1);
  }, { passive: true });

  /* ─────────────────── BUCLE DE ANIMACIÓN ─────────────────── */

  let ultimo = performance.now();

  function bucle(ahora) {
    const dt = Math.min((ahora - ultimo) / 1000, 0.06); // pestañas tardías
    ultimo = ahora;
    const k = dt * 60; // factor normalizado a 60 fps

    ctx.clearRect(0, 0, W, H);

    /* · partículas cayendo (parallax por profundidad) · */
    for (let i = 0; i < cayendo.length; i++) {
      const p = cayendo[i];
      p.y += p.vel * k;
      p.rot += p.vrot * k;
      const amp = 8 + p.prof * 16;
      p.x = p.baseX + Math.sin(ahora * 0.0007 * p.sway + p.fase) * amp;

      if (p.y - p.r > H) {
        cayendo[i] = nuevaCaida(false);
        cayendo[i].x = cayendo[i].baseX;
        continue;
      }
      if (p.x < -60) p.baseX = 60;
      else if (p.x > W + 60) p.baseX = W - 60;

      ctx.globalAlpha = p.alfa;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      dibujar(p.tipo, p.r, p.color);
      ctx.restore();
    }

    /* · rastro y estallidos · */
    for (let i = efectos.length - 1; i >= 0; i--) {
      const e = efectos[i];
      e.x += e.vx * k;
      e.y += e.vy * k;
      e.vy += e.gravedad * k;
      e.rot += e.vrot * k;
      e.vida -= e.dec * k;

      if (e.vida <= 0) {
        efectos.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, Math.min(1, e.vida));
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot);
      dibujar(e.tipo, e.r, e.color);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(bucle);
  }
  requestAnimationFrame(bucle);

  /* ═══════════════ LÓGICA DE LOS BOTONES ═══════════════ */

  const FRASES = [
    "¿Segura? 🥺",
    "Piénsalo bien...",
    "Mira qué lindos los lirios y girasoles 🌻🌸",
    "Hello Kitty dice que presiones Sí 🎀",
    "Los gatitos se van a poner tristes 🐾",
    "¡Ups, ese botón ya casi no funciona!",
  ];

  const btnSi = document.getElementById("btnSi");
  const btnNo = document.getElementById("btnNo");
  const nube = document.getElementById("nube");
  const panelPregunta = document.getElementById("panelPregunta");
  const panelFeliz = document.getElementById("panelFeliz");
  const acciones = document.getElementById("acciones");
  const btnConfeti = document.getElementById("btnConfeti");
  const btnReiniciar = document.getElementById("btnReiniciar");

  const NIVEL_MAX = 9;
  let nivelSi = 0;   // cuántas veces creció el "Sí"
  let idxNo = 0;     // frase actual del "No"

  /* El "Sí" crece en tamaño, padding y fuente con rebote elástico */
  function hacerCrecerSi() {
    if (nivelSi >= NIVEL_MAX) return;
    nivelSi++;
    btnSi.style.fontSize = (1.05 + nivelSi * 0.135).toFixed(3) + "rem";
    btnSi.style.padding =
      (0.8 + nivelSi * 0.11).toFixed(2) + "rem " + (2 + nivelSi * 0.14).toFixed(2) + "rem";
    btnSi.style.transform = "scale(" + (1 + nivelSi * 0.055).toFixed(3) + ")";
  }

  /* El "No" se sacuda, encoge y cambia su texto */
  function esconderNo() {
    btnNo.classList.remove("sacudir");
    void btnNo.offsetWidth; // reinicia la animación CSS
    btnNo.classList.add("sacudir");
    btnNo.style.transform = "scale(" + Math.max(0.55, 1 - nivelSi * 0.055).toFixed(3) + ")";
    setTimeout(() => btnNo.classList.remove("sacudir"), 450);
  }

  btnNo.addEventListener("click", () => {
    if (idxNo < FRASES.length) {
      btnNo.textContent = FRASES[idxNo++];
      esconderNo();
    } else {
      // se acabaron las frases: el botón se encoge y desaparece tras el "Sí"
      btnNo.classList.add("escondido");
      setTimeout(() => { btnNo.style.display = "none"; }, 460);
    }
    hacerCrecerSi();

    // mini estallido de cariño donde estaba el botón
    const r = btnNo.getBoundingClientRect();
    estallar(r.left + r.width / 2, r.top + r.height / 2, 7);
  });

  /* ═══════════════ PANTALLA DE CELEBRACIÓN ═══════════════ */

  function centrarNube() {
    const r = nube.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.45 };
  }

  function celebrar() {
    if (document.body.classList.contains("feliz")) {
      const c = centrarNube();
      estallar(c.x, c.y, 130); // si ya está en celebración, solo más confeti
      return;
    }
    document.body.classList.add("feliz");
    panelPregunta.classList.remove("activa");
    panelFeliz.classList.add("activa");
    acciones.classList.add("visible");

    const c = centrarNube();
    estallar(c.x, c.y, 180);
    setTimeout(() => { const p = centrarNube(); estallar(p.x, p.y, 90); }, 350);
    setTimeout(() => { const p = centrarNube(); estallar(p.x, p.y, 90); }, 750);
  }

  function reiniciar() {
    document.body.classList.remove("feliz");
    panelFeliz.classList.remove("activa");
    panelPregunta.classList.add("activa");
    acciones.classList.remove("visible");

    // volvemos el "No" a su estado original
    idxNo = 0;
    nivelSi = 0;
    btnNo.textContent = "No";
    btnNo.classList.remove("escondido", "sacudir");
    btnNo.style.display = "";
    btnNo.style.transform = "";
    btnSi.style.fontSize = "";
    btnSi.style.padding = "";
    btnSi.style.transform = "";
  }

  btnSi.addEventListener("click", celebrar);
  btnConfeti.addEventListener("click", () => {
    const c = centrarNube();
    estallar(c.x, c.y, 150);
  });
  btnReiniciar.addEventListener("click", reiniciar);
})();
