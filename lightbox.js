{
  const lb=document.getElementById('lb'), li=lb.querySelector('img'), lp=lb.querySelector('p');
  document.addEventListener('click', e=>{ const b=e.target.closest('.gal button'); if(!b) return; li.src=b.querySelector('img').src; li.alt=b.dataset.cap; lp.textContent=b.dataset.cap+' — immagine di PokopiaGuide.com'; lb.classList.add('on'); });
  lb.addEventListener('click', e=>{ if(e.target!==li) lb.classList.remove('on'); });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') lb.classList.remove('on'); });
}
