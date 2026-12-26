const langBtn=document.getElementById('langBtn');
const menuBtn=document.getElementById('menuBtn');
const nav=document.getElementById('nav');
let language='en';

function setLanguage(next){
  language=next;
  document.documentElement.lang=next;
  document.documentElement.dir=next==='ur'?'rtl':'ltr';
  document.body.classList.toggle('urdu',next==='ur');
  document.querySelectorAll('[data-en][data-ur]').forEach(el=>{
    el.innerHTML=el.dataset[next];
  });
  langBtn.textContent=next==='en'?'اردو':'English';
}
langBtn.addEventListener('click',()=>setLanguage(language==='en'?'ur':'en'));
menuBtn.addEventListener('click',()=>nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>nav.classList.remove('open')));
