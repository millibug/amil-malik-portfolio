// Analytics: MCP Analytics (free plan, cookieless "balanced" mode, no banner needed).
// Loads only on the live domain so previews and tests stay out of the data.
(function () {
  var live = /(^|\.)amiljmalik\.com$/.test(location.hostname);
  // Queue stub the tracker replays on load (it reads window.mcpa.q).
  window.mcpa = window.mcpa || function () { (window.mcpa.q = window.mcpa.q || []).push([].slice.call(arguments)); };
  window.track = function (name, props) {
    try { window.mcpa('track', name, props || {}); } catch (e) {}
  };
  if (live) {
    var s = document.createElement('script');
    s.defer = true; s.src = 'https://t.mcp-analytics.com/script.js';
    s.setAttribute('data-site', 'wvwavx6d');
    document.head.appendChild(s);
  }

  var page = location.pathname.replace(/\.html$/, '') || '/';
  var src = new URLSearchParams(location.search).get('src');
  if (src) {
    try { sessionStorage.setItem('src', src); } catch (e) {}
    window.track('arrived', { src: src, page: page });
  }
  var from = src; try { from = from || sessionStorage.getItem('src'); } catch (e) {}

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href'), base = { page: page, src: from || 'none' };
    var p = function (o) { for (var k in base) o[k] = base[k]; return o; };
    if (a.dataset.track) window.track(a.dataset.track, p({ target: href }));
    else if (/\.pdf$/i.test(href)) window.track('cv_download', p({}));
    else if (/^mailto:/.test(href)) window.track('email_click', p({}));
    else if (/linkedin\.com/.test(href)) window.track('linkedin_click', p({}));
    else if (/github\.com/.test(href)) window.track('github_click', p({}));
    else if (/^\/cv$/.test(href)) window.track('cv_view_click', p({}));
    else if (/^\/work\//.test(href) || (/^https?:/.test(href) && !/amiljmalik\.com/.test(href))) window.track('live_build_click', p({ target: href }));
    else if (page === '/' && /^\/[a-z]/.test(href)) window.track('case_opened', p({ target: href }));
  }, true);

  // How far people read: 50% and 90% of each page, once each.
  var hit = {};
  window.addEventListener('scroll', function () {
    var h = document.documentElement, pct = (h.scrollTop + innerHeight) / h.scrollHeight;
    [50, 90].forEach(function (m) {
      if (!hit[m] && pct >= m / 100) { hit[m] = 1; window.track('read_depth', { page: page, depth: m }); }
    });
  }, { passive: true });
})();
