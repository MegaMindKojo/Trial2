const toggle=document.querySelector('.nav-toggle'),nav=document.getElementById('nav');
toggle.addEventListener('click',()=>{const o=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(o))});
const header=document.querySelector('.site-header');
const onScroll=()=>header.classList.toggle('scrolled',scrollY>10);
addEventListener('scroll',onScroll,{passive:true});onScroll();

// "On this page" highlight (The Challenge page)
const links=[...document.querySelectorAll('.toc a')];
if(links.length){
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting)links.forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))
  }),{rootMargin:'-30% 0px -60% 0px'});
  links.forEach(a=>{const s=document.querySelector(a.hash);s&&io.observe(s)});
}

// Donation form (front-end only: connect a payment provider before going live)
const form=document.getElementById('donate-form');
if(form){
  const custom=document.getElementById('custom'),msg=document.getElementById('msg');
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const picked=form.querySelector('input[name=amount]:checked');
    const amount=picked&&picked.value==='other'?custom.value:picked&&picked.value;
    if(!amount||Number(amount)<=0){msg.textContent='Choose or enter an amount to continue.';msg.className='msg show';custom.focus();return}
    const name=document.getElementById('name').value.trim()||'friend';
    msg.textContent=`Thank you, ${name}. Your pledge of GH₵${amount} has been noted. Payment is not connected yet, so no money has been taken.`;
    msg.className='msg show';
  });
  custom.addEventListener('input',()=>{document.getElementById('a-other').checked=true});
}

// ===== v4: scroll effects =====
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

// progress bar + back-to-top + hero parallax
const bar=document.createElement('div');bar.className='progress';document.body.prepend(bar);
const toTop=document.createElement('button');toTop.className="to-top";toTop.setAttribute('aria-label','Back to top');toTop.textContent='↑';
toTop.onclick=()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'});document.body.append(toTop);
const heroImg=document.querySelector('.hero img');
function onScrollFx(){
  const max=document.documentElement.scrollHeight-innerHeight;
  bar.style.transform=`scaleX(${max>0?scrollY/max:0})`;
  toTop.classList.toggle('show',scrollY>600);
  if(heroImg&&!reduce&&scrollY<900)heroImg.style.setProperty('--py',(scrollY*0.08)+'px');
}
addEventListener('scroll',onScrollFx,{passive:true});onScrollFx();

// reveal on scroll
if(!reduce&&'IntersectionObserver' in window){
  const sel='.block>.wrap>h2,.block>.wrap>p,.content>section,.card,.member,.gallery img,.stats div,.impacts>div,.refs li,.map-card,.video,.donate-grid>*,.cta>*,.split>*,.content figure';
  const els=[...document.querySelectorAll(sel)].filter(e=>!e.closest('.hero'));
  const seen=new Map();
  els.forEach(e=>{
    const p=e.parentElement;const i=seen.get(p)||0;seen.set(p,i+1);
    e.classList.add('reveal');
    e.style.setProperty('--d',Math.min(i,6)*0.09+'s');
    if(e.matches('.split>:first-child'))e.classList.add(e.parentElement.classList.contains('flip')?'from-right':'from-left');
    else if(e.matches('.split>:last-child'))e.classList.add(e.parentElement.classList.contains('flip')?'from-left':'from-right');
    else if(e.matches('.gallery img,.member,.stats div'))e.classList.add('zoom');
  });
  const io=new IntersectionObserver((es,o)=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');o.unobserve(en.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  els.forEach(e=>io.observe(e));

  // count-up numbers
  document.querySelectorAll('.stats strong').forEach(el=>{
    const m=el.textContent.match(/^(\d+)(.*)$/);if(!m)return;
    const end=+m[1],suffix=m[2];el.textContent='0'+suffix;
    new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();const t0=performance.now();
      const step=t=>{const k=Math.min((t-t0)/1200,1);el.textContent=Math.round(end*(1-Math.pow(1-k,3)))+suffix;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}},{threshold:.6}).observe(el);
  });
}
