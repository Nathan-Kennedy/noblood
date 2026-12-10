(function () {
  var REPO = 'Nathan-Kennedy/noblood';
  var ARQUIVO = 'Noblood-Setup-x64.exe';
  var link = 'https://github.com/' + REPO + '/releases/latest/download/' + ARQUIVO;
  document.querySelectorAll('[data-download]').forEach(function (a) { a.href = link; });

  // versão e tamanho da última Release (se a API responder; senão fica o texto fixo)
  fetch('https://api.github.com/repos/' + REPO + '/releases/latest').then(function (r) { return r.ok ? r.json() : null; }).then(function (rel) {
    if (!rel) return;
    var asset = (rel.assets || []).filter(function (x) { return x.name === ARQUIVO; })[0];
    document.querySelectorAll('[data-versao]').forEach(function (s) { s.textContent = rel.tag_name; });
    if (asset) document.querySelectorAll('.botao-baixar small').forEach(function (s) {
      s.innerHTML = s.innerHTML.replace(/\d+ MB/, Math.round(asset.size / 1048576) + ' MB');
    });
  }).catch(function () {});

  // topo sólido ao rolar
  var topo = document.querySelector('.topo');
  addEventListener('scroll', function () { topo.classList.toggle('solido', scrollY > 60); }, { passive: true });

  // revelar seções
  var alvos = document.querySelectorAll('.secao h2, .secao .sobretitulo, .pilar, .destaque-img, .foto, .texto-grande, .passos li, .grade-req dl');
  alvos.forEach(function (el) { el.classList.add('revela'); });
  var obs = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); } });
  }, { threshold: .15 });
  alvos.forEach(function (el) { obs.observe(el); });

  // visor da galeria
  var visor = document.querySelector('.visor'), vimg = visor.querySelector('img');
  document.querySelectorAll('.foto').forEach(function (b) {
    b.addEventListener('click', function () { vimg.src = b.dataset.src; vimg.alt = b.querySelector('img').alt; visor.hidden = false; });
  });
  function fecha() { visor.hidden = true; }
  visor.addEventListener('click', fecha);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') fecha(); });

  // cinzas e brasas no herói (canvas leve, sem sorteio a cada quadro: sementes fixas)
  var cv = document.getElementById('cinzas'), cx = cv.getContext('2d');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var W, H, parts = [], s = 7;
  function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
  function tamanho() { W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight; }
  tamanho(); addEventListener('resize', tamanho);
  for (var i = 0; i < 70; i++) parts.push({ x: rnd(), y: rnd(), v: .00025 + rnd() * .0006, o: rnd() * 6.28, r: rnd() < .2 ? 2 : 1, brasa: rnd() < .25 });
  var visivel = true;
  new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }).observe(cv);
  (function quadro(t) {
    requestAnimationFrame(quadro);
    if (!visivel) return;
    cx.clearRect(0, 0, W, H);
    parts.forEach(function (p) {
      p.y -= p.v; if (p.y < -.02) p.y = 1.02;
      var x = (p.x + Math.sin(t / 2600 + p.o) * .012) * W, y = p.y * H;
      var a = Math.min(1, (1 - p.y) * 3) * (.4 + .4 * Math.sin(t / 700 + p.o));
      cx.fillStyle = p.brasa ? 'rgba(224,36,58,' + a + ')' : 'rgba(233,220,196,' + a * .5 + ')';
      cx.fillRect(Math.round(x), Math.round(y), p.r * 2, p.r * 2);
    });
  })(0);
})();
