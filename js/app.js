/* Conecta Empleo — interacciones simuladas (sin servicios externos) */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const page = document.body.dataset.page;

  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
  }
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  };

  /* ---------- toggle genérico "¿Por qué...?" (explicabilidad de la IA) ---------- */
  const why = $('#why'), whyText = $('#why-text');
  if (why && whyText) {
    why.addEventListener('click', () => {
      const open = why.getAttribute('aria-expanded') === 'true';
      why.setAttribute('aria-expanded', String(!open));
      whyText.hidden = open;
    });
  }

  /* ================= PANTALLA 1: estudiantes ================= */
  if (page === 'estudiantes') {
    const route = $('#route');
    $('#dismiss').addEventListener('click', () => {
      route.hidden = true;
      toast('Listo, no te mostraremos esta ruta. Puedes cambiar tus metas cuando quieras.');
    });
    $('#goals').addEventListener('click', () => {
      route.hidden = false;
      toast('Editar metas: aquí podrías elegir tus intereses (simulado).');
    });
    $$('.bm').forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', (on ? 'Quitar de guardados: ' : 'Guardar: ') + b.dataset.title);
      toast(on ? 'Guardado. Te avisaremos 2 días antes del cierre.' : 'Quitado de guardados.');
    }));
    $('#remind').addEventListener('change', e =>
      toast(e.target.checked ? 'Recordatorios activados.' : 'Recordatorios desactivados.'));
    $('#buscar').addEventListener('submit', e => {
      e.preventDefault();
      const q = $('#q').value.trim();
      toast(q ? `Buscando “${q}” (simulado)…` : 'Escribe qué quieres buscar.');
    });
    $$('.bottomnav a').forEach(a => a.addEventListener('click', () => {
      $$('.bottomnav a').forEach(x => x.removeAttribute('aria-current'));
      a.setAttribute('aria-current', 'page');
    }));
  }

  /* ================= PANTALLA 2: profesionales ================= */
  if (page === 'profesionales') {
    // puntajes 0-100 por criterio (datos de ejemplo) y afinidad de habilidades
    const offers = {
      A: { sal: 65, mod: 70, gro: 90, skills: 82 },
      B: { sal: 85, mod: 90, gro: 60, skills: 76 },
      C: { sal: 50, mod: 40, gro: 85, skills: 70 }
    };
    const w = { sal: $('#w-sal'), mod: $('#w-mod'), gro: $('#w-gro') };
    const out = { sal: $('#o-sal'), mod: $('#o-mod'), gro: $('#o-gro') };
    function recalc() {
      const ws = +w.sal.value, wm = +w.mod.value, wg = +w.gro.value;
      Object.keys(w).forEach(k => out[k].textContent = w[k].value);
      const scores = {};
      Object.entries(offers).forEach(([k, o]) => {
        const crit = (ws * o.sal + wm * o.mod + wg * o.gro) / (ws + wm + wg);
        scores[k] = Math.round(crit * 0.5 + o.skills * 0.5);
      });
      const best = Object.keys(scores).reduce((a, b) => scores[a] >= scores[b] ? a : b);
      $$('.score').forEach(el => {
        const k = el.dataset.offer;
        el.textContent = scores[k] + ' %';
        const old = el.parentElement.querySelector('.best');
        if (old) old.remove();
        if (k === best) {
          const s = document.createElement('span');
          s.className = 'best'; s.textContent = 'Mejor para ti';
          el.after(s);
        }
      });
    }
    Object.values(w).forEach(i => i.addEventListener('input', recalc));
    $('#reset').addEventListener('click', () => {
      Object.values(w).forEach(i => i.value = 3);
      recalc(); toast('Criterios restablecidos.');
    });
    recalc();

    const gap = $('#gap');
    $$('.apply').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.offer === 'B') {
        gap.hidden = false;
        gap.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        gap.hidden = true;
        toast('Cumples todos los requisitos. Te llevamos a tu postulación…');
        setTimeout(() => { location.href = 'accesible.html'; }, 1200);
      }
    }));
    $('#gap-close').addEventListener('click', () => { gap.hidden = true; });
    $('#go-anyway').addEventListener('click', () => {
      gap.hidden = true; toast('Postulación iniciada. Te avisaremos del requisito pendiente.');
    });
  }

  /* ================= PANTALLA 3: accesible ================= */
  if (page === 'accesible') {
    // --- ajustes de accesibilidad persistentes ---
    let scale = parseFloat(store.get('ce_scale')) || 1.1;
    function applyScale() {
      scale = Math.min(1.6, Math.max(0.9, scale));
      document.documentElement.style.setProperty('--scale', scale);
      store.set('ce_scale', scale);
    }
    applyScale();
    $('#font-up').addEventListener('click', () => { scale += 0.1; applyScale(); });
    $('#font-down').addEventListener('click', () => { scale -= 0.1; applyScale(); });
    const cBtn = $('#contrast');
    function applyContrast(on) {
      document.body.classList.toggle('hc', on);
      cBtn.setAttribute('aria-pressed', String(on));
      store.set('ce_hc', on ? '1' : '0');
    }
    applyContrast(store.get('ce_hc') === '1');
    cBtn.addEventListener('click', () => applyContrast(!document.body.classList.contains('hc')));

    // --- lectura en voz alta (si el navegador lo permite) ---
    $('#speak').addEventListener('click', () => {
      if (!('speechSynthesis' in window)) { toast('Tu navegador no permite lectura en voz alta.'); return; }
      speechSynthesis.cancel();
      const sec = $('[data-step]:not([hidden])') || $('#done');
      const u = new SpeechSynthesisUtterance(sec.innerText);
      u.lang = 'es-PE';
      speechSynthesis.speak(u);
    });

    // --- pasos ---
    let step = 2;
    const panels = $$('[data-step]');
    const items = $$('#steps li');
    const msg = $('#msg');
    const names = ['Datos', 'Experiencia', 'Documentos', 'Revisar y enviar'];
    function render() {
      panels.forEach(p => p.hidden = +p.dataset.step !== step);
      items.forEach((li, i) => {
        li.className = i + 1 < step ? 'done' : (i + 1 === step ? 'now' : '');
        li.textContent = `${i + 1} ${names[i]}${i + 1 < step ? ' ✓' : ''}`;
        if (i + 1 === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      $('#step-label').innerHTML = `<strong>Paso ${step} de 4</strong>`;
      $('#back').disabled = step === 1;
      const next = $('#next');
      next.textContent = step === 4 ? 'Confirmar y enviar' : 'Siguiente →';
      msg.innerHTML = '';
      if (step === 4) {
        $('#r-nombre').textContent = $('#nombre').value;
        $('#r-puesto').textContent = $('#puesto').value || '—';
        $('#r-anios').textContent = $('#anios').value || '—';
        $('#r-cv').textContent = $('#cv').value;
      }
    }
    function error(t) { msg.innerHTML = `<p class="err">${t}</p>`; }

    $('#back').addEventListener('click', () => { if (step > 1) { step--; render(); } });
    $('#next').addEventListener('click', () => {
      msg.innerHTML = '';
      if (step === 2) {
        if (!$('#puesto').value.trim()) return error('Falta tu último puesto. Escríbelo o usa el botón “Dictar”.');
        if (!$('#anios').value) return error('Elige tus años de experiencia en la lista.');
      }
      if (step === 4) {
        if (!$('#consent').checked) return error('Marca la casilla para autorizar el envío de tus datos.');
        // un solo envío: se deshabilita para evitar duplicados
        $('#next').disabled = true; $('#back').disabled = true;
        $('#form').hidden = true;
        $('#done').hidden = false;
        $('#steps').hidden = true; $('#step-label').hidden = true;
        $('#done h2').focus && $('#done h2').setAttribute('tabindex', '-1');
        $('#done h2').focus();
        toast('Postulación enviada. Número CE-0452.');
        return;
      }
      step++; render();
    });

    // --- dictado simulado con confirmación del usuario ---
    const mic = $('#mic'), vs = $('#voice-status'), vc = $('#voice-confirm'), puesto = $('#puesto');
    let listening = false, timer;
    mic.addEventListener('click', () => {
      if (listening) { clearTimeout(timer); stop('Dictado cancelado.'); return; }
      listening = true;
      mic.setAttribute('aria-pressed', 'true'); mic.textContent = '⏹ Detener';
      vc.hidden = true; vs.textContent = 'Escuchando… habla ahora (simulación).';
      timer = setTimeout(() => {
        puesto.value = 'Asistente administrativo en tienda de abarrotes';
        stop('Esto entendí. ¿Es correcto?');
        vc.hidden = false;
      }, 1800);
    });
    function stop(text) {
      listening = false;
      mic.setAttribute('aria-pressed', 'false'); mic.textContent = '🎤 Dictar';
      vs.textContent = text;
    }
    $('#v-ok').addEventListener('click', () => { vc.hidden = true; vs.textContent = 'Confirmado ✓'; toast('Dato confirmado.'); });
    $('#v-fix').addEventListener('click', () => { vc.hidden = true; vs.textContent = ''; puesto.focus(); });
    $('#v-again').addEventListener('click', () => { puesto.value = ''; vc.hidden = true; mic.click(); });

    render();
  }
});
