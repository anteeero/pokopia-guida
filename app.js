/* Pokopia guide — shared page logic */
(function(){
  var TOT = {"ww": 23, "bb": 14, "rr": 13, "ss": 14, "end": 4, "post": 6, "mv": 15, "lg": 9, "ti": 8, "pd": 300, "hd": 209, "rq": 199}, PAGE_PREFIX = {"landa.html": ["ww"], "costa.html": ["bb"], "monti.html": ["rr"], "isole.html": ["ss"], "finale.html": ["end", "ti", "post", "lg"], "missioni.html": ["rq"], "pokedex.html": ["pd"], "habitatdex.html": ["hd"], "mosse.html": ["mv"]};
  // ---- step checklists ----
  var boxes = Array.prototype.slice.call(document.querySelectorAll('ol.steps input[type=checkbox]'));
  function mark(b){ var li = b.closest('li'); if (li) li.classList.toggle('checked', b.checked); }
  boxes.forEach(function(b){
    b.checked = PKS.has(b.id); mark(b);
    b.addEventListener('change', function(){ PKS.set(b.id, b.checked); mark(b); zoneBars(); globalProgress(); });
  });
  function zoneBars(){
    document.querySelectorAll('section[data-zone]').forEach(function(sec){
      var all = sec.querySelectorAll('ol.steps input'), done = 0;
      all.forEach(function(x){ if (x.checked) done++; });
      var pct = all.length ? Math.round(done / all.length * 100) : 0;
      var bar = sec.querySelector('.bar i'); if (bar) bar.style.width = pct + '%';
    });
  }
  // ---- checkable tables (moves, legendaries, tower deliveries) ----
  function ckTables(){
    document.querySelectorAll('table.ck').forEach(function(t){
      t.querySelectorAll('input[data-id]').forEach(function(b){ b.checked = PKS.has(b.getAttribute('data-id')); b.closest('tr').classList.toggle('done', b.checked); });
    });
  }
  document.querySelectorAll('table.ck').forEach(function(t){
    t.addEventListener('change', function(e){ var id = e.target.getAttribute('data-id'); if (!id) return; PKS.set(id, e.target.checked); ckTables(); globalProgress(); });
  });
  // ---- progress across all pages (nav + home cards) ----
  function pageDone(prefixes){
    var done = 0, total = 0;
    prefixes.forEach(function(p){ total += TOT[p] || 0; });
    var re = new RegExp('^(' + prefixes.join('|') + ')\\d+$');
    Object.keys(PKS.data).forEach(function(id){ if (re.test(id)) done++; });
    return total ? Math.min(100, Math.round(done / total * 100)) : 0;
  }
  function globalProgress(){
    Object.keys(PAGE_PREFIX).forEach(function(f){
      var pc = pageDone(PAGE_PREFIX[f]);
      document.querySelectorAll('.gp[data-page="' + f + '"]').forEach(function(el){ el.textContent = pc + '%'; el.classList.toggle('done', pc === 100); });
      document.querySelectorAll('.cbar i[data-page="' + f + '"]').forEach(function(el){ el.style.width = pc + '%'; });
    });
  }
  function refresh(){ boxes.forEach(function(b){ b.checked = PKS.has(b.id); mark(b); }); zoneBars(); ckTables(); globalProgress(); }
  PKS.onChange(refresh);
  refresh();
  window.PKProgress = globalProgress;

  // ---- reset ----
  var rb = document.getElementById('reset');
  if (rb) rb.addEventListener('click', function(){
    if (!rb.dataset.armed) { rb.dataset.armed = '1'; rb.textContent = 'Tocca di nuovo per confermare'; setTimeout(function(){ delete rb.dataset.armed; rb.textContent = 'Azzera le spunte'; }, 4000); return; }
    delete rb.dataset.armed; rb.textContent = 'Azzera le spunte'; PKS.clear();
  });

  // ---- menu ----
  var nav = document.getElementById('nav'), scrim = document.getElementById('scrim');
  function setNav(o){ nav.classList.toggle('open', o); scrim.classList.toggle('on', o); }
  ['menuBtn', 'menuBtn2'].forEach(function(id){ var b = document.getElementById(id); if (b) b.addEventListener('click', function(){ setNav(!nav.classList.contains('open')); }); });
  scrim.addEventListener('click', function(){ setNav(false); });
  nav.addEventListener('click', function(e){ if (e.target.closest('a')) setNav(false); });

  // ---- section name in the phone bar ----
  var mbZone = document.getElementById('mbZone');
  var secs = Array.prototype.slice.call(document.querySelectorAll('main > section'));
  if (secs.length > 1 && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(ents){
      ents.forEach(function(en){ if (en.isIntersecting) { var h = en.target.querySelector('h2'); if (h) mbZone.textContent = h.childNodes[0].textContent.trim(); } });
    }, {rootMargin: '-80px 0px -70% 0px'});
    secs.forEach(function(sec){ io.observe(sec); });
  }

  // ---- table cells labelled for the phone card layout ----
  function labelCells(){
    document.querySelectorAll('table').forEach(function(t){
      var head = t.tHead && t.tHead.rows[0]; if (!head) return;
      var labels = Array.prototype.map.call(head.cells, function(c){ return c.textContent.trim(); });
      Array.prototype.forEach.call(t.tBodies[0] ? t.tBodies[0].rows : [], function(r){
        Array.prototype.forEach.call(r.cells, function(c, i){ if (!c.hasAttribute('data-l') && labels[i]) c.setAttribute('data-l', labels[i]); });
      });
    });
  }
  labelCells();
  new MutationObserver(labelCells).observe(document.querySelector('main'), {childList: true, subtree: true});
})();
