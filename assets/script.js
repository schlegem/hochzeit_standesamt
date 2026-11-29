(function () {
      'use strict';

      /* -------------------------------------------------------------------
         1. Deterministic PRNG (Mulberry32) so facet patterns stay harmonious
         ------------------------------------------------------------------- */
      function createRng(seed) {
        let a = seed >>> 0;
        return function () {
          a |= 0;
          a = (a + 0x6D2B79F5) | 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }

      /* -------------------------------------------------------------------
         2. High-DPI Procedural Faceted Disco Ball Renderer
            Draws a true spherical latitude/longitude mirror-tile grid with
            metallic pink, magenta & rose-gold reflections and white glints.
         ------------------------------------------------------------------- */
      const DISCO_PALETTES = {
        pinkRose: [
          '#FDE8F2', '#F8BBD9', '#EE7EB5', '#D61C7B', '#B01664',
          '#F3D4CB', '#D9A79A', '#C88D7F', '#9E5E53', '#FFFFFF',
          '#E78AB6', '#C94E8A'
        ],
        roseGold: [
          '#FFF5F2', '#F5D6CC', '#E4B2A4', '#C88D7F', '#A7685A',
          '#8A4E43', '#F9C6DC', '#D97CA6', '#FFFFFF', '#DF9E8F'
        ]
      };

      const discoInstances = [];

      function initDiscoBall(canvasId, paletteKey, seed, sparkleCount) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssSize = canvas.clientWidth || 120;
        canvas.width = cssSize * dpr;
        canvas.height = cssSize * dpr;

        const rng = createRng(seed);
        const palette = DISCO_PALETTES[paletteKey] || DISCO_PALETTES.pinkRose;

        // Precompute facets on the visible hemisphere
        const latBands = 14;
        const facets = [];
        for (let i = 0; i < latBands; i++) {
          const lat1 = -Math.PI / 2 + (i / latBands) * Math.PI;
          const lat2 = -Math.PI / 2 + ((i + 1) / latBands) * Math.PI;
          const midLat = (lat1 + lat2) / 2;
          const lonSegments = Math.max(8, Math.round(24 * Math.cos(midLat)));

          for (let j = 0; j < lonSegments; j++) {
            const lon1 = -Math.PI / 2 + (j / lonSegments) * Math.PI;
            const lon2 = -Math.PI / 2 + ((j + 1) / lonSegments) * Math.PI;
            const midLon = (lon1 + lon2) / 2;

            // Normal vector at tile center for lighting
            const nx = Math.cos(midLat) * Math.sin(midLon);
            const ny = Math.sin(midLat);
            const nz = Math.cos(midLat) * Math.cos(midLon);

            // Key light from top-right-front
            const light = Math.max(0, nx * 0.45 - ny * 0.45 + nz * 0.78);
            const baseColor = palette[Math.floor(rng() * palette.length)];
            const shimmerPhase = rng() * Math.PI * 2;
            const isGlint = light > 0.78 && rng() > 0.62;

            facets.push({
              lat1, lat2, lon1, lon2,
              light, baseColor, shimmerPhase, isGlint
            });
          }
        }

        // Precompute 4-point starlight lens flares on bright spots
        const flares = [];
        for (let k = 0; k < sparkleCount; k++) {
          const angle = rng() * Math.PI * 2;
          const dist = 0.28 + rng() * 0.56;
          flares.push({
            rx: Math.cos(angle) * dist,
            ry: Math.sin(angle) * dist,
            size: 0.14 + rng() * 0.14,
            phase: rng() * Math.PI * 2,
            speed: 1.4 + rng() * 1.4
          });
        }

        discoInstances.push({ canvas, dpr, facets, flares, paletteKey });
      }

      function drawStarFlare(ctx, x, y, radius, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = alpha;

        // Soft glowing core
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.85);
        glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        glow.addColorStop(0.45, 'rgba(255, 224, 240, 0.45)');
        glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.85, 0, Math.PI * 2);
        ctx.fill();

        // Crisp 4-point sparkle
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        const inner = radius * 0.12;
        ctx.moveTo(0, -radius);
        ctx.quadraticCurveTo(inner, -inner, radius, 0);
        ctx.quadraticCurveTo(inner, inner, 0, radius);
        ctx.quadraticCurveTo(-inner, inner, -radius, 0);
        ctx.quadraticCurveTo(-inner, -inner, 0, -radius);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }

      function renderDiscoBalls(timeSec) {
        for (const inst of discoInstances) {
          const { canvas, facets, flares, paletteKey } = inst;
          const ctx = canvas.getContext('2d');
          const w = canvas.width;
          const h = canvas.height;
          const cx = w / 2;
          const cy = h / 2;
          const R = w * 0.42;

          ctx.clearRect(0, 0, w, h);

          // Clip to sphere
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.clip();

          // Base metallic undercoat
          const baseGrad = ctx.createRadialGradient(
            cx - R * 0.25, cy - R * 0.25, R * 0.1,
            cx, cy, R
          );
          if (paletteKey === 'roseGold') {
            baseGrad.addColorStop(0, '#FFF1EC');
            baseGrad.addColorStop(0.55, '#C88D7F');
            baseGrad.addColorStop(1, '#7D443B');
          } else {
            baseGrad.addColorStop(0, '#FFF0F7');
            baseGrad.addColorStop(0.55, '#C91871');
            baseGrad.addColorStop(1, '#6E1442');
          }
          ctx.fillStyle = baseGrad;
          ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

          // Draw projected spherical mirror tiles
          const project = (lat, lon) => ({
            x: cx + R * Math.cos(lat) * Math.sin(lon),
            y: cy + R * Math.sin(lat)
          });

          ctx.lineWidth = Math.max(0.7, w * 0.004);
          ctx.strokeStyle = 'rgba(130, 35, 72, 0.35)';

          for (const f of facets) {
            const p1 = project(f.lat1, f.lon1);
            const p2 = project(f.lat1, f.lon2);
            const p3 = project(f.lat2, f.lon2);
            const p4 = project(f.lat2, f.lon1);

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.lineTo(p3.x, p3.y);
            ctx.lineTo(p4.x, p4.y);
            ctx.closePath();

            const shimmer = 0.5 + 0.5 * Math.sin(timeSec * 1.6 + f.shimmerPhase);
            ctx.fillStyle = f.baseColor;
            ctx.fill();

            // Specular highlight shimmer on reflective tiles
            if (f.isGlint) {
              ctx.fillStyle = `rgba(255, 255, 255, ${(0.35 + shimmer * 0.55).toFixed(2)})`;
              ctx.fill();
            } else if (f.light < 0.42) {
              ctx.fillStyle = `rgba(80, 18, 45, ${((0.45 - f.light) * 0.72).toFixed(2)})`;
              ctx.fill();
            } else if (shimmer > 0.75) {
              ctx.fillStyle = `rgba(255, 245, 250, ${((shimmer - 0.75) * 0.9).toFixed(2)})`;
              ctx.fill();
            }

            ctx.stroke();
          }

          // Subtle spherical rim shading for 3D depth
          const rimGrad = ctx.createRadialGradient(
            cx - R * 0.28, cy - R * 0.28, R * 0.2,
            cx, cy, R
          );
          rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
          rimGrad.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
          rimGrad.addColorStop(1, 'rgba(90, 15, 48, 0.38)');
          ctx.fillStyle = rimGrad;
          ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

          ctx.restore();

          // Crisp outer metallic edge stroke
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(176, 22, 100, 0.48)';
          ctx.lineWidth = Math.max(1, w * 0.006);
          ctx.stroke();

          // Twinkling white starlight lens flares (outside clip so rays gleam)
          for (const fl of flares) {
            const pulse = 0.55 + 0.45 * Math.sin(timeSec * fl.speed + fl.phase);
            drawStarFlare(
              ctx,
              cx + fl.rx * R,
              cy + fl.ry * R,
              R * fl.size * (0.75 + pulse * 0.45),
              0.45 + pulse * 0.55
            );
          }
        }
      }

      /* -------------------------------------------------------------------
         3. Static SVG Confetti, Curling Ribbons & Stars in Corners
         ------------------------------------------------------------------- */
      function populateStaticDecor() {
        const svg = document.getElementById('static-decor-svg');
        if (!svg) return;
        const rng = createRng(20270319);
        const colors = ['#D61C7B', '#C91871', '#E57BB0', '#C88D7F', '#D9A79A', '#E6B9AC'];
        const ns = 'http://www.w3.org/2000/svg';

        function addEl(tag, attrs) {
          const el = document.createElementNS(ns, tag);
          for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
          svg.appendChild(el);
        }

        function addCornerScatter(originX, originY, spreadX, spreadY, count) {
          for (let i = 0; i < count; i++) {
            // Bias density toward the corner
            const r1 = Math.pow(rng(), 1.35);
            const r2 = Math.pow(rng(), 1.35);
            const x = originX + spreadX * r1;
            const y = originY + spreadY * r2;
            const color = colors[Math.floor(rng() * colors.length)];
            const opacity = (0.55 + rng() * 0.42).toFixed(2);
            const kind = rng();

            if (kind < 0.36) {
              // Glitter dot
              addEl('circle', {
                cx: x.toFixed(1),
                cy: y.toFixed(1),
                r: (1.6 + rng() * 3.8).toFixed(1),
                fill: color,
                opacity
              });
            } else if (kind < 0.68) {
              // Confetti rectangle / diamond
              const w = 3.5 + rng() * 5.5;
              const h = 5 + rng() * 7;
              const rot = Math.floor(rng() * 360);
              addEl('rect', {
                x: (x - w / 2).toFixed(1),
                y: (y - h / 2).toFixed(1),
                width: w.toFixed(1),
                height: h.toFixed(1),
                rx: '1',
                fill: color,
                opacity,
                transform: `rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})`
              });
            } else if (kind < 0.88) {
              // Tiny 5-point star
              const s = 4 + rng() * 5.5;
              const rot = Math.floor(rng() * 360);
              const pts = [];
              for (let p = 0; p < 10; p++) {
                const rad = p % 2 === 0 ? s : s * 0.42;
                const ang = (p * Math.PI) / 5 - Math.PI / 2;
                pts.push(`${(x + Math.cos(ang) * rad).toFixed(1)},${(y + Math.sin(ang) * rad).toFixed(1)}`);
              }
              addEl('polygon', {
                points: pts.join(' '),
                fill: color,
                opacity,
                transform: `rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})`
              });
            } else {
              // Festive curling ribbon
              const rot = Math.floor(rng() * 360);
              const d = `M ${x.toFixed(1)} ${y.toFixed(1)} q 7 -9 13 0 t 12 -2`;
              addEl('path', {
                d,
                fill: 'none',
                stroke: color,
                'stroke-width': (1.8 + rng() * 1.4).toFixed(1),
                'stroke-linecap': 'round',
                opacity,
                transform: `rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})`
              });
            }
          }
        }

        // Top-left cascading confetti
        addCornerScatter(8, 8, 255, 295, 72);
        // Bottom-right dense celebratory confetti cluster
        addCornerScatter(534, 812, -265, -270, 82);
      }

      /* -------------------------------------------------------------------
         5. Valid .ics Calendar File Generator & Download
         ------------------------------------------------------------------- */
      let toastTimer = null;
      function showToast(message) {
        const toast = document.getElementById('toast');
        const msgEl = document.getElementById('toast-message');
        if (!toast || !msgEl) return;
        msgEl.textContent = message;
        toast.classList.add('toast-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toast.classList.remove('toast-visible');
        }, 3200);
      }

      function downloadCalendarIcs() {
        try {
          const nowUtc = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
          const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Alex & Miki//Save the Date//DE',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            'UID:hochzeit-alex-miki-20270319@savethedate',
            `DTSTAMP:${nowUtc}`,
            'DTSTART;VALUE=DATE:20270319',
            'DTEND;VALUE=DATE:20270320',
            'SUMMARY:Hochzeit Alex & Miki',
            'DESCRIPTION:Save the Date! Wir heiraten! Weitere Infos folgen.',
            'LOCATION:München',
            'STATUS:CONFIRMED',
            'END:VEVENT',
            'END:VCALENDAR'
          ].join('\r\n');

          const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'Save-the-Date-Alex-und-Miki.ics';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(url), 1000);

          showToast('Termin „Hochzeit Alex & Miki“ wurde gespeichert!');
          spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.65, 55);
        } catch (err) {
          console.error('ICS-Download fehlgeschlagen:', err);
          showToast('Der Kalender-Download konnte nicht gestartet werden.');
        }
      }

      /* -------------------------------------------------------------------
         6. Interactive Celebratory Metallic Confetti Burst Engine
         ------------------------------------------------------------------- */
      const burstCanvas = document.getElementById('confetti-burst-canvas');
      const burstCtx = burstCanvas ? burstCanvas.getContext('2d') : null;
      const particles = [];
      const burstColors = ['#D61C7B', '#C91871', '#F48FC1', '#C88D7F', '#E8C2B5', '#FFFFFF'];

      function resizeBurstCanvas() {
        if (!burstCanvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        burstCanvas.width = window.innerWidth * dpr;
        burstCanvas.height = window.innerHeight * dpr;
        burstCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function spawnConfettiBurst(originX, originY, count) {
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 3 + Math.random() * 8.5;
          particles.push({
            x: originX,
            y: originY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 3.5,
            size: 4 + Math.random() * 6,
            color: burstColors[Math.floor(Math.random() * burstColors.length)],
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.25,
            tilt: Math.random() * Math.PI,
            vTilt: 0.08 + Math.random() * 0.14,
            shape: Math.random() < 0.3 ? 'circle' : (Math.random() < 0.7 ? 'rect' : 'star'),
            life: 1,
            decay: 0.008 + Math.random() * 0.01
          });
        }
      }

      function updateAndDrawBurst() {
        if (!burstCtx) return;
        burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.16; // gentle gravity
          p.vx *= 0.985;
          p.rot += p.vRot;
          p.tilt += p.vTilt;
          p.life -= p.decay;

          if (p.life <= 0 || p.y > window.innerHeight + 30) {
            particles.splice(i, 1);
            continue;
          }

          burstCtx.save();
          burstCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
          burstCtx.translate(p.x, p.y);
          burstCtx.rotate(p.rot);
          burstCtx.scale(1, Math.cos(p.tilt));
          burstCtx.fillStyle = p.color;

          if (p.shape === 'circle') {
            burstCtx.beginPath();
            burstCtx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
            burstCtx.fill();
          } else if (p.shape === 'rect') {
            burstCtx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
          } else {
            // Tiny star
            burstCtx.beginPath();
            for (let s = 0; s < 5; s++) {
              const a1 = (s * 2 * Math.PI) / 5 - Math.PI / 2;
              const a2 = a1 + Math.PI / 5;
              const rOut = p.size * 0.7;
              const rIn = p.size * 0.3;
              if (s === 0) burstCtx.moveTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
              else burstCtx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
              burstCtx.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn);
            }
            burstCtx.closePath();
            burstCtx.fill();
          }
          burstCtx.restore();
        }
      }

      const cheerSound = new Audio('yeah.mp3');
      cheerSound.preload = 'auto';
      cheerSound.volume = 1;

      function playCrowdCheer() {
        cheerSound.pause();
        cheerSound.currentTime = 0;
        cheerSound.play().catch(() => {});
      }

      // Expose celebratory click handler for disco balls
      window.triggerDiscoCelebration = function (ev) {
        const x = ev && ev.clientX ? ev.clientX : window.innerWidth / 2;
        const y = ev && ev.clientY ? ev.clientY : window.innerHeight / 3;
        spawnConfettiBurst(x, y, 48);
        playCrowdCheer();
      };

      /* -------------------------------------------------------------------
         7. Main Animation Loop & Initialization
         ------------------------------------------------------------------- */
      function animate(nowMs) {
        const timeSec = nowMs / 1000;
        renderDiscoBalls(timeSec);
        if (particles.length > 0) {
          updateAndDrawBurst();
        } else if (burstCtx) {
          burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        }
        requestAnimationFrame(animate);
      }

      window.addEventListener('resize', () => {
        resizeBurstCanvas();
      });

      window.onload = function () {
        resizeBurstCanvas();
        populateStaticDecor();

        // Initialize all 5 procedural faceted disco balls
        initDiscoBall('disco-top-large', 'pinkRose', 101, 4);
        initDiscoBall('disco-top-small', 'pinkRose', 202, 3);
        initDiscoBall('disco-bottom-large', 'pinkRose', 303, 4);
        initDiscoBall('disco-bottom-small', 'pinkRose', 404, 2);
        initDiscoBall('disco-bottom-mid', 'roseGold', 505, 3);

        // Bind buttons
        const btnCal = document.getElementById('btn-save-calendar');
        if (btnCal) btnCal.addEventListener('click', downloadCalendarIcs);

        const btnConfetti = document.getElementById('btn-confetti');
        if (btnConfetti) {
          btnConfetti.addEventListener('click', (e) => {
            const rect = btnConfetti.getBoundingClientRect();
            spawnConfettiBurst(rect.left + rect.width / 2, rect.top, 65);
            playCrowdCheer();
          });
        }

        // Start animation loop
        requestAnimationFrame(animate);
      };
    })();
