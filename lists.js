/* Pokédex, Habitatdex, missions and requests */
(function(){
  var DATA = window.PKDATA;
  var ZN = {W:'Landa Rinsecchita',B:'Costa Uggiolina',R:'Monti Spigoloni',S:'Isole Brillantine',P:'Villabianca',X:'Ovunque / extra',A:'Tutte le zone'};
  var st = PKS.data;
  var IMG = /github\.io$|^localhost$|^127\./.test(location.hostname);
  function spSlug(n){ return n==='Wooper di Paldea' ? 'paldean-wooper' : n.toLowerCase().replace(/[.'\u2019]/g,'').replace(/\s+/g,'-'); }
  function spr(d){ return IMG ? '<img class="spr" loading="lazy" src="https://assets.pokopiaguide.com/pokemon/'+spSlug(d.name)+'.png" alt="" onerror="this.remove()">' : ''; }
  function hic(h){ return IMG ? '<img class="hic" loading="lazy" src="https://pokopiaguide.com/images/habitats/habitat_'+parseInt(h.n,10)+'.png" alt="" onerror="this.remove()">' : ''; }
  function $(id){ return document.getElementById(id); }
  function esc(t){ return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function strip(h){ var d=document.createElement('div'); d.innerHTML=h; return (d.textContent||'').toLowerCase(); }
  function zoneSel(el, zones){ if(!el) return; el.innerHTML='<option value="">Tutte le zone</option>'+zones.map(function(z){return '<option value="'+z+'">'+ZN[z]+'</option>';}).join(''); }
  function rowCb(id){ return '<td><input type="checkbox" data-id="'+id+'"'+(st[id]?' checked':'')+'></td>'; }

  DATA.reqs.forEach(function(r,i){ r.id='rq'+i; r._s=(r.title+' '+r.who+' '+r.obj).toLowerCase(); });
  zoneSel($('rqZone'), ['W','B','R','S','A']);
  if ($('pdTable')) DATA.dex.forEach(function(d){ d.id='pd'+d.n; d._s=(d.name+' '+strip(d.where)+' '+strip(d.spec)).toLowerCase(); });
  zoneSel($('pdZone'), ['W','B','R','S','P','X']);
  if ($('hdTable')) DATA.habs.forEach(function(h){ h.id='hd'+h.n; h._s=(h.en+' '+(h.it||'')+' '+strip(h.crit)+' '+h.mons.join(' ')).toLowerCase(); });
  zoneSel($('hdZone'), ['W','B','R','S','X']);

  var all = {
    rq: {items:DATA.reqs, row:function(r){ return '<tr'+(st[r.id]?' class="done"':'')+'>'+rowCb(r.id)+'<td><span class="zt">'+ZN[r.z]+'</span></td><td><span class="ty ty-'+r.t+'">'+r.t+'</span></td><td>'+esc(r.who)+'</td><td>'+esc(r.obj)+'<span class="rq-title en">'+esc(r.title)+'</span></td></tr>'; },
         filt:function(r,z,q){ var t=$('rqType').value; return (!z||r.z===z)&&(!t||r.t===t)&&(!q||r._s.indexOf(q)>-1); }},
    pd: {items:DATA.dex, row:function(d){ return '<tr'+(st[d.id]?' class="done"':'')+'>'+rowCb(d.id)+'<td class="num">'+d.n+'</td><td>'+spr(d)+'<b><a class="pgl" href="https://pokopiaguide.com/pokedex/'+spSlug(d.name)+'" target="_blank" rel="noopener">'+esc(d.name)+'</a></b><br><span class="zt">'+ZN[d.z]+'</span></td><td>'+d.where+'</td><td>'+d.spec+'</td><td>'+d.ideal+'</td><td>'+d.fl+'</td></tr>'; },
         filt:function(d,z,q){ return (!z||d.z===z)&&(!q||d._s.indexOf(q)>-1); }},
    hd: {items:DATA.habs, row:function(h){ var nm=h.it?'<b>'+esc(h.it)+'</b>':'<b><span class="en">'+esc(h.en)+'</span></b>'; var ph=h.img?' <a class="ph btn" href="'+h.img+'" target="_blank" rel="noopener">Foto ↗</a>':''; var cd=(h.conds&&h.conds.length)?'<br><span class="cond">'+esc(h.conds.join(' · '))+'</span>':''; return '<tr'+(st[h.id]?' class="done"':'')+'>'+rowCb(h.id)+'<td class="num">'+h.n+'</td><td>'+hic(h)+nm+'<br><span class="zt">'+ZN[h.z]+'</span>'+ph+'</td><td>'+h.crit+'</td><td>'+esc(h.mons.join(', '))+cd+'</td></tr>'; },
         filt:function(h,z,q){ return (!z||h.z===z)&&(!q||h._s.indexOf(q)>-1); }}
  };
  var views = {};
  Object.keys(all).forEach(function(k){ if ($(k+'Table')) views[k] = all[k]; });

  function render(k){
    var v=views[k], z=$(k+'Zone').value, q=$(k+'Search').value.trim().toLowerCase(), hide=$(k+'Hide').checked;
    var list=v.items.filter(function(x){ return v.filt(x,z,q) && !(hide&&st[x.id]); });
    document.querySelector('#'+k+'Table tbody').innerHTML=list.map(v.row).join('');
    var done=v.items.filter(function(x){return st[x.id];}).length;
    $(k+'Count').textContent=list.length+' mostrati · '+done+' su '+v.items.length+' completati';
  }
  Object.keys(views).forEach(function(k){
    ['Zone','Search','Hide'].forEach(function(s){ $(k+s).addEventListener(s==='Search'?'input':'change', function(){ render(k); }); });
    if (k==='rq') $('rqType').addEventListener('change', function(){ render('rq'); });
    $(k+'Table').addEventListener('change', function(e){
      var id=e.target.getAttribute('data-id'); if(!id) return;
      PKS.set(id, e.target.checked); e.target.closest('tr').classList.toggle('done', e.target.checked);
      render(k); renderMM(); if (window.PKProgress) PKProgress();
    });
    render(k);
  });

  function renderMM(){
    if (!$('mm')) return;
    var out='';
    ['W','B','R','S','A'].forEach(function(z){
      var items=DATA.reqs.filter(function(r){ return r.z===z && r.t==='Importante'; });
      if(!items.length) return;
      out+='<h3 class="mm-zone">'+ZN[z]+'</h3><div class="tablewrap"><table class="list"><tbody>'+items.map(function(r){ return '<tr'+(st[r.id]?' class="done"':'')+'>'+rowCb(r.id)+'<td>'+esc(r.obj)+'<span class="rq-title en">'+esc(r.title)+'</span></td><td class="num">'+esc(r.who)+'</td></tr>'; }).join('')+'</tbody></table></div>';
    });
    $('mm').innerHTML=out;
  }
  if ($('mm')) $('mm').addEventListener('change', function(e){
    var id=e.target.getAttribute('data-id'); if(!id) return;
    PKS.set(id, e.target.checked); renderMM(); if (views.rq) render('rq'); if (window.PKProgress) PKProgress();
  });
  renderMM();
  PKS.onChange(function(){ Object.keys(views).forEach(render); renderMM(); });
})();
