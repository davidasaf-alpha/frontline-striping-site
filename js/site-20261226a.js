// Frontline Striping sample site: phone menu, before/after slider, photo lightbox and quote form.
// Same behavior as David's pick (frontline-pick/index.html), made for separate pages. Small on purpose.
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
    var first = f.elements.first, phone = f.elements.phone, bad = null;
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
    countQuote();
    var v = function (k) { return (f.elements[k] && f.elements[k].value || '').trim(); };
    var endpoint = f.getAttribute('data-endpoint');
    if (endpoint) { // a form service was plugged in (see README)
      var body = new URLSearchParams(new FormData(f)).toString();
      say(es ? 'Enviando…' : 'Sending…');
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' }, body: body })
        .then(function (r) { if (!r.ok) throw 0; f.reset(); say(es ? '¡Gracias! Recibimos su solicitud. Le llamaremos pronto.' : 'Thank you! We got your request and will call you soon.'); })
        .catch(function () { say(es ? 'No se pudo enviar. Por favor llame al 832-892-4417.' : 'It did not send. Please call 832-892-4417.'); });
      return;
    }
    // No form service yet: open the visitor's email app with everything filled in. Nothing is sent until they press Send there.
    var subject = (es ? 'Solicitud de cotización - ' : 'Quote request - ') + v('city') + ' - ' + v('job');
    var lines = [
      (es ? 'Nombre: ' : 'Name: ') + (v('first') + ' ' + v('last')).trim(),
      (es ? 'Teléfono: ' : 'Phone: ') + v('phone'),
      (es ? 'Correo: ' : 'Email: ') + v('email'),
      (es ? 'Dirección del servicio: ' : 'Service address: ') + v('address'),
      (es ? 'Ciudad: ' : 'City: ') + v('city'),
      (es ? 'Trabajo: ' : 'Job: ') + v('job'),
      '', v('message'), '', (es ? '(Enviado desde la página: ' : '(Sent from page: ') + location.href + ')'
    ];
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    say(es ? 'Se abrió su correo. Presione Enviar allí. Si no se abrió, llame al 832-892-4417.' : 'Your email app should be open now. Press Send there. If nothing opened, call 832-892-4417.');
  });
})();

// Taps on the phone number: count a Google Ads 'Click to call' conversion and tell Tag Manager (event phone_click).
document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="tel:"]'); if (!a) return; try { window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { window.dataLayer.push(arguments); }; window.gtag('event', 'conversion', { send_to: 'AW-18657352217/YYFYCN_-tdUdEJm0wsBF', value: 1.0, currency: 'USD' }); window.dataLayer.push({ event: 'phone_click' }); } catch (x) {} });
