(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // demo mode: hide added text
  var lb = $('#toggle-add');
  if (lb) {
    try { if (localStorage.getItem('onlyOrig') === '1') document.body.classList.add('only-orig'); } catch (e) {}
    var sync = function () { lb.textContent = document.body.classList.contains('only-orig') ? 'Zobrazit doplněný text' : 'Skrýt doplněný text'; };
    sync();
    lb.addEventListener('click', function () {
      document.body.classList.toggle('only-orig'); sync();
      try { localStorage.setItem('onlyOrig', document.body.classList.contains('only-orig') ? '1' : '0'); } catch (e) {}
    });
  }

  // mobile nav
  var btn = $('.nav-toggle'), nav = $('#nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o ? 'true' : 'false');
  });

  // hero slider
  var slides = $$('.hero .slide');
  if (slides.length > 1) {
    var i = 0, dots = $$('.dots button');
    var go = function (n) {
      slides[i].classList.remove('on'); if (dots[i]) { dots[i].classList.remove('on'); dots[i].removeAttribute('aria-current'); }
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('on'); if (dots[i]) { dots[i].classList.add('on'); dots[i].setAttribute('aria-current', 'true'); }
    };
    dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); }); });
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) setInterval(function () { go(i + 1); }, 6000);
  }

  // daily menu tabs
  var tabs = $$('.tabs button');
  if (tabs.length) {
    var days = $$('.day');
    var show = function (n) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === n ? 'true' : 'false'); });
      days.forEach(function (d, k) { d.classList.toggle('on', k === n); });
    };
    tabs.forEach(function (t, k) { t.addEventListener('click', function () { show(k); }); });
    var wd = new Date().getDay(); // 0 Sun
    show(wd >= 1 && wd <= 5 ? wd - 1 : 0);
  }

  // lightbox
  var box = $('#lightbox');
  if (box) {
    var im = $('img', box);
    $$('.gal button, .dish .thumb-btn').forEach(function (b) {
      b.addEventListener('click', function () { im.src = b.getAttribute('data-full'); box.classList.add('on'); $('button', box).focus(); });
    });
    var close = function () { box.classList.remove('on'); im.removeAttribute('src'); };
    $('button', box).addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  // category nav arrows
  var cn = $('.catnav');
  if (cn) {
    var sc = $('.wrap', cn);
    var mk = function (cls, t, d) { var b = document.createElement('button'); b.type = 'button'; b.className = 'arr ' + cls; b.setAttribute('aria-label', d > 0 ? 'Další' : 'Předchozí'); b.textContent = t; b.addEventListener('click', function () { sc.scrollBy({ left: d * sc.clientWidth * 0.7, behavior: 'smooth' }); }); cn.appendChild(b); };
    mk('l', '‹', -1); mk('r', '›', 1);
    var upd = function () { cn.classList.toggle('has-l', sc.scrollLeft > 8); cn.classList.toggle('has-r', sc.scrollLeft + sc.clientWidth < sc.scrollWidth - 8); };
    sc.addEventListener('scroll', upd); window.addEventListener('resize', upd); upd();
  }

  // forms: Formspree if configured, otherwise mailto
  $$('form[data-mail]').forEach(function (form) {
    var msg = $('.form-msg', form);
    var show = function (t, x) { msg.className = 'form-msg ' + t; msg.textContent = x; };
    var d = $('input[type=date]', form); if (d) d.min = new Date().toISOString().slice(0, 10);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if ($('.hp input', form).value) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var data = new FormData(form), lines = [];
      data.forEach(function (v, k) { if (k !== '_gotcha' && k !== 'souhlas' && v) lines.push(k + ': ' + v); });
      var ep = form.getAttribute('data-endpoint') || '';
      if (!ep || ep.indexOf('YOUR_FORM_ID') !== -1) {
        window.location.href = 'mailto:' + form.getAttribute('data-mail') + '?subject=' + encodeURIComponent(form.getAttribute('data-subject') + ' – ' + (data.get('Jméno') || '')) + '&body=' + encodeURIComponent(lines.join('\n'));
        show('ok', 'Otevírá se Váš e-mailový program se zprávou pro restauraci. Stačí ji odeslat.');
        return;
      }
      var sb = $('button[type=submit]', form); sb.disabled = true;
      fetch(ep, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw 0; form.reset(); show('ok', 'Děkujeme, zprávu jsme přijali.'); })
        .catch(function () { show('err', 'Odeslání se nezdařilo. Zavolejte prosím na +420 272 659 683.'); })
        .then(function () { sb.disabled = false; });
    });
  });
})();
