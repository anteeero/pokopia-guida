window.PKS = (function(){
  var LKEY = 'pokopia-guide-all-v2', data = {}, subs = [], col = null, uid = null, synced = false, queue = {};
  function load(k){ try { var o = JSON.parse(localStorage.getItem(k) || '{}'); return o && typeof o === 'object' ? o : {}; } catch(e){ return {}; } }
  [load('pokopia-guide-v1'), load('pokopia-guide-lists-v1'), load(LKEY)].forEach(function(o){ for (var k in o) if (o[k]) data[k] = 1; });
  function saveLocal(){ try { localStorage.setItem(LKEY, JSON.stringify(data)); } catch(e){} }
  function notify(){ subs.forEach(function(fn){ try { fn(); } catch(e){} }); }
  function status(txt, cls){ var el = document.getElementById('syncStatus'); if (el) { el.textContent = txt; el.className = 'sync ' + (cls || ''); } }
  function write(id, on){
    if (!col) { queue[id] = on; return; }
    var ref = col.doc(id);
    (on ? ref.set({done: true, at: Date.now()}) : ref.delete()).catch(function(){ status('Non sono riuscito a salvare l’ultima spunta nel tuo account. Riprova tra poco.', 'warn'); });
  }
  function set(id, on){ if (on) data[id] = 1; else delete data[id]; saveLocal(); write(id, on); }
  function clear(){ Object.keys(data).forEach(function(id){ delete data[id]; write(id, false); }); saveLocal(); notify(); }
  function exportData(){
    var blob = new Blob([JSON.stringify({app:'pokopia-guida', v:2, at:new Date().toISOString(), done:Object.keys(data)}, null, 1)], {type:'application/json'});
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    var d = new Date(); a.download = 'pokopia-progressi-' + d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') + '.json';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    status('Copia dei progressi scaricata \u2713', 'ok');
  }
  function importData(file){
    var r = new FileReader();
    r.onload = function(){
      try {
        var o = JSON.parse(r.result), ids = Array.isArray(o.done) ? o.done : Object.keys(o);
        if (!ids.length) throw new Error('vuoto');
        Object.keys(data).forEach(function(id){ delete data[id]; });
        ids.forEach(function(id){ if (typeof id === 'string' && /^[a-z]+\d+$/.test(id)) data[id] = 1; });
        saveLocal(); notify(); status('Progressi caricati: ' + Object.keys(data).length + ' spunte \u2713', 'ok');
      } catch(e) { status('Questo file non contiene progressi della guida.', 'warn'); }
    };
    r.readAsText(file);
  }
  var persisted = false;
  try { localStorage.setItem('pk-test','1'); localStorage.removeItem('pk-test'); persisted = true; } catch(e){}
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function(){});
  document.addEventListener('DOMContentLoaded', function(){
    status(persisted ? 'Progressi salvati su questo telefono \u2713' : 'Questo browser non permette di salvare i progressi (forse sei in navigazione privata).', persisted ? 'ok' : 'warn');
    var ex = document.getElementById('exportBtn'), im = document.getElementById('importFile');
    if (ex) ex.addEventListener('click', exportData);
    if (im) im.addEventListener('change', function(){ if (im.files[0]) importData(im.files[0]); im.value = ''; });
  });
  return { data: data, has: function(id){ return !!data[id]; }, set: set, clear: clear, onChange: function(fn){ subs.push(fn); } };
})();
