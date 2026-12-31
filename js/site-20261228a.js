// Frontline Striping sample site: phone menu, before/after slider, photo lightbox and quote form.
// Same behavior as the owner's pick (frontline-pick/index.html), made for separate pages. Small on purpose.
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var es = document.documentElement.lang === 'es';

  // Phone menu
  var menu = $('menu'), nav = $('nav');
  if (menu && nav) {
    menu.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) { // a menu link to a spot on the same page closes the menu
      if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Before / after slider
  var lot = $('lot'), cmp = $('cmp');
  if (lot && cmp) {
    var mv = function () { lot.style.setProperty('--x', cmp.value + '%'); };
    cmp.addEventListener('input', mv); mv();
  }

  // Promo video: only the cover picture is on the page. A tap swaps in the player and starts it with sound
  // (phones get 720p, computers 1080p; captions EN / ES). Without JavaScript the link opens the video file.
  [].forEach.call(document.querySelectorAll('a.vplay'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var big = window.matchMedia('(min-width:900px)').matches && !(navigator.connection && navigator.connection.saveData);
      var v = document.createElement('video'), im = a.querySelector('img');
      v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      v.poster = (im && (im.currentSrc || im.src)) || '';
      v.setAttribute('aria-label', a.getAttribute('aria-label'));
      v.src = a.getAttribute(big ? 'data-v1080' : 'data-v720');
      var t = document.createElement('track');
      t.kind = 'captions'; t.src = a.getAttribute('data-cc'); t.srclang = a.getAttribute('data-cclang'); t.label = a.getAttribute('data-cclabel');
      v.appendChild(t);
      a.parentNode.replaceChild(v, a);
      var p = v.play(); if (p && p.catch) p.catch(function () {}); // if the phone blocks it, the play button on the player still works
      try { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: 'video_play' }); } catch (x) {}
    });
  });

  // Light fade-in on scroll (sections below the first screen only; nothing hides when the browser can't do it)
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(document.querySelectorAll('main .band .in > *, main .lot'), function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add('rv0'); io.observe(el);
    });
  }

  // Photo lightbox (the links still open the photo when JavaScript is off)
  var dlg = $('dlg'), items = [].slice.call(document.querySelectorAll('a[data-g]')), gi = 0;
  if (dlg && items.length && dlg.showModal) {
    var show = function (i) {
      gi = (i + items.length) % items.length;
      var a = items[gi], t = a.getAttribute('aria-label') || '';
      $('dimg').src = a.getAttribute('href'); $('dimg').alt = t; $('dcap').textContent = t;
      if (!dlg.open) dlg.showModal();
    };
    items.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); show(i); }); });
    $('dp').onclick = function () { show(gi - 1); };
    $('dn').onclick = function () { show(gi + 1); };
    $('dx').onclick = function () { dlg.close(); };
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(gi - 1); if (e.key === 'ArrowRight') show(gi + 1); });
  }

  // Quote form
  var f = $('quote-form');
  if (!f) return;
  var status = $('form-status');
  var EMAIL = 'frontlinestriping@yahoo.com';
  function say(msg) { status.textContent = msg; }

  // Google Ads: count a quote request (Paco's tag GTM-P77HPBCV loads Ads tag AW-18657352217).
  function countQuote() { try { window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { window.dataLayer.push(arguments); }; window.gtag('event', 'conversion', { send_to: 'AW-18657352217/rEvICMOM99QdEJm0wsBF', value: 1.0, currency: 'USD' }); window.dataLayer.push({ event: 'quote_request' }); } catch (x) {} }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = f.elements.namedItem('name'), phone = f.elements.phone, bad = null;
    [first, phone].forEach(function (el) { el.removeAttribute('aria-invalid'); });
    if (!first.value.trim()) bad = first;
    else if (phone.value.replace(/\D/g, '').length < 10) bad = phone;
    if (bad) {
      bad.setAttribute('aria-invalid', 'true'); bad.focus();
      say(bad === first
        ? (es ? 'Por favor escriba su nombre.' : 'Please type your name.')
        : (es ? 'Por favor escriba su teléfono con código de área (10 números).' : 'Please type your phone number with area code (10 digits).'));
      return;
    }
    if (f.elements._honey && f.elements._honey.value) return; // spam bot
    var files = f.elements.attachment ? f.elements.attachment.files : [], total = 0;
    for (var i = 0; i < files.length; i++) total += files[i].size;
    if (files.length > 3 || total > 5 * 1024 * 1024) { say(es ? 'Máximo 3 fotos y 5 MB en total. Quite alguna foto.' : 'Up to 3 photos and 5 MB total, please. Remove a photo.'); return; }
    var btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    say(es ? 'Enviando…' : 'Sending…');
    fetch(f.getAttribute('data-endpoint'), { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(f) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) !== 'true') throw 0; }); })
      .then(function () { countQuote(); f.reset(); say(es ? '¡Lo recibimos! Gracias. Le llamaremos pronto.' : 'We got it! Thank you. We will call you soon.'); })
      .catch(function () { // service down: open the email app with everything filled in, so the request is never lost
        var v = function (k) { return (f.elements[k] && f.elements[k].value || '').trim(); };
        var subject = (es ? 'Solicitud de cotización - ' : 'Quote request - ') + v('job');
        var lines = [(es ? 'Nombre: ' : 'Name: ') + v('name'), (es ? 'Teléfono: ' : 'Phone: ') + v('phone'), (es ? 'Trabajo: ' : 'Job: ') + v('job'), (es ? 'Página: ' : 'Page: ') + v('page')];
        location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
        say(es ? 'No se pudo enviar desde la página. Se abrió su correo: presione Enviar, o llame al (832) 892-4417.' : 'It did not send from the page. Your email app opened: press Send there, or call (832) 892-4417.');
      })
      .then(function () { btn.disabled = false; });
  });
})();

// Taps on the phone number: count a Google Ads 'Click to call' conversion and tell Tag Manager (event phone_click).
document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="tel:"]'); if (!a) return; try { window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { window.dataLayer.push(arguments); }; window.gtag('event', 'conversion', { send_to: 'AW-18657352217/YYFYCN_-tdUdEJm0wsBF', value: 1.0, currency: 'USD' }); window.dataLayer.push({ event: 'phone_click' }); } catch (x) {} });
