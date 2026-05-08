'use strict';
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

/* 0. INTRO LOADER */
(function(){
  const loader = $('#introLoader');
  if(!loader) return;
  document.body.classList.add('intro-active');
  const canvas = $('#introCanvas');
  const ctx = canvas.getContext('2d');
  let W, H;
  function resize(){ W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);
  let tick = 0, rafId;
  function drawGrid(){
    ctx.clearRect(0,0,W,H);
    const spacing = 36;
    const cols = Math.ceil(W/spacing)+1, rows = Math.ceil(H/spacing)+1;
    tick += 0.022;
    for(let r=0;r<rows;r++){
      for(let c=0;c<cols;c++){
        const x=c*spacing, y=r*spacing;
        const dist = Math.sqrt((x-W/2)**2+(y-H/2)**2);
        const wave = Math.sin(dist*0.012 - tick)*0.5+0.5;
        ctx.beginPath(); ctx.arc(x,y,wave*2.5+0.3,0,Math.PI*2);
        ctx.fillStyle=`rgba(168,85,247,${wave*0.4+0.04})`; ctx.fill();
      }
    }
    for(let i=0;i<6;i++){
      const angle = tick*0.5 + i*(Math.PI*2/6);
      const rr = 80 + Math.sin(tick*2+i)*40;
      ctx.beginPath(); ctx.arc(W/2+Math.cos(angle)*rr, H/2+Math.sin(angle)*rr, 2, 0, Math.PI*2);
      ctx.fillStyle='rgba(236,72,153,0.6)'; ctx.fill();
    }
    rafId = requestAnimationFrame(drawGrid);
  }
  drawGrid();
  const bar = $('#introBar'), pct = $('#introPct');
  const totalDuration = 3000, startTime = performance.now();
  function updateProgress(now){
    const progress = Math.min((now - startTime) / totalDuration * 100, 100);
    if(bar) bar.style.width = progress + '%';
    if(pct) pct.textContent = Math.floor(progress) + '%';
    if(progress < 100){ requestAnimationFrame(updateProgress); }
    else {
      setTimeout(()=>{
        loader.classList.add('exit-anim');
        setTimeout(()=>{ cancelAnimationFrame(rafId); loader.classList.add('done'); document.body.classList.remove('intro-active'); }, 900);
      }, 400);
    }
  }
  requestAnimationFrame(updateProgress);
})();
/* 1. CURSOR */
(function(){
  const cursor=$('#cursor'),dot=$('#cursorDot');
  if(!cursor||!dot)return;
  let mx=0,my=0,cx=0,cy=0;
  document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;dot.style.left=mx+'px';dot.style.top=my+'px';});
  (function anim(){cx+=(mx-cx)*.12;cy+=(my-cy)*.12;cursor.style.left=cx+'px';cursor.style.top=cy+'px';requestAnimationFrame(anim);})();
  const hEls='a,button,.tilt-card,.tech-icon-card,.stat-card,.social-icon,.proj-link,input,textarea';
  document.addEventListener('mouseover',e=>{if(e.target.closest(hEls))document.body.classList.add('cursor-hover');});
  document.addEventListener('mouseout',e=>{if(e.target.closest(hEls))document.body.classList.remove('cursor-hover');});
})();

/* 2. SCROLL BAR */
(function(){
  const bar=$('#scrollBar');
  if(!bar)return;
  window.addEventListener('scroll',()=>{bar.style.width=Math.min((window.scrollY/(document.body.scrollHeight-window.innerHeight))*100,100)+'%';},{passive:true});
})();

/* 3. NAVBAR */
(function(){
  const nav=$('#navbar'),links=$$('.nav-link');
  if(!nav)return;
  window.addEventListener('scroll',()=>{
    nav.classList.toggle('scrolled',window.scrollY>50);
    let cur='';
    $$('section[id]').forEach(s=>{if(window.scrollY>=s.offsetTop-120)cur=s.id;});
    links.forEach(l=>l.classList.toggle('active',l.getAttribute('href')==='#'+cur));
  },{passive:true});
})();

/* 4. AOS */
(function(){
  const els=$$('[data-aos]');
  if(!els.length)return;
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        setTimeout(()=>e.target.classList.add('aos-animate'),parseInt(e.target.dataset.aosDelay||0));
        obs.unobserve(e.target);
      }
    });
  },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  els.forEach(el=>obs.observe(el));
})();

/* 5. TYPING */
(function(){
  const el=$('#typedText');
  if(!el)return;
  const roles=['Front-End Developer','UI Designer','Web Creator','Problem Solver'];
  let ri=0,ci=0,del=false;
  function type(){
    const w=roles[ri];
    el.textContent=del?w.slice(0,ci--):w.slice(0,ci++);
    let d=del?60:100;
    if(!del&&ci>w.length){d=1800;del=true;}
    else if(del&&ci<0){del=false;ci=0;ri=(ri+1)%roles.length;d=400;}
    setTimeout(type,d);
  }
  setTimeout(type,1600);
})();

/* 6. COUNT UP */
(function(){
  const nums=$$('.stat-num[data-count]');
  if(!nums.length)return;
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(!e.isIntersecting)return;
      const el=e.target,target=parseFloat(el.dataset.count),dec=parseInt(el.dataset.decimal||0),dur=1800,step=16,steps=dur/step;
      let cur=0;
      const t=setInterval(()=>{cur+=target/steps;if(cur>=target){cur=target;clearInterval(t);}el.textContent=dec>0?cur.toFixed(dec):Math.floor(cur);},step);
      obs.unobserve(el);
    });
  },{threshold:.5});
  nums.forEach(n=>obs.observe(n));
})();

/* 7. SKILL BARS */
(function(){
  const bars=$$('.skill-bar[data-width]');
  if(!bars.length)return;
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){setTimeout(()=>{e.target.style.width=e.target.dataset.width+'%';},200);obs.unobserve(e.target);}});
  },{threshold:.3});
  bars.forEach(b=>obs.observe(b));
})();

/* 8. 3D TILT */
(function(){
  $$('.tilt-card').forEach(card=>{
    card.addEventListener('mousemove',e=>{
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      card.style.transform=`perspective(800px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave',()=>{card.style.transform='';});
  });
})();

/* 9. MAGNETIC */
(function(){
  $$('.social-icon,.proj-link,.tech-icon-card').forEach(el=>{
    el.addEventListener('mousemove',e=>{
      const r=el.getBoundingClientRect();
      el.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.3}px,${(e.clientY-r.top-r.height/2)*.3}px)`;
    });
    el.addEventListener('mouseleave',()=>{el.style.transform='';});
  });
})();

/* 10. RIPPLE */
(function(){
  $$('.ripple-btn').forEach(btn=>{
    btn.addEventListener('click',e=>{
      const r=btn.getBoundingClientRect(),sz=Math.max(r.width,r.height)*2;
      const rip=document.createElement('span');
      rip.className='ripple-circle';
      rip.style.cssText=`width:${sz}px;height:${sz}px;left:${e.clientX-r.left-sz/2}px;top:${e.clientY-r.top-sz/2}px`;
      btn.appendChild(rip);
      setTimeout(()=>rip.remove(),700);
    });
  });
})();

/* 11. HERO PARALLAX */
(function(){
  const orbs=$$('.hero-orb'),grid=$('.hero-grid-bg');
  window.addEventListener('scroll',()=>{
    const y=window.scrollY;
    orbs.forEach((o,i)=>{o.style.transform=`translateY(${y*(.15+i*.08)}px)`;});
    if(grid)grid.style.transform=`translateY(${y*.05}px)`;
  },{passive:true});
})();

/* 12. HERO PHOTO 3D */
(function(){
  const wrap=$('#heroPhoto');
  if(!wrap)return;
  document.addEventListener('mousemove',e=>{
    const cx=window.innerWidth/2,cy=window.innerHeight/2;
    wrap.style.transform=`perspective(600px) rotateY(${(e.clientX-cx)/cx*8}deg) rotateX(${-(e.clientY-cy)/cy*8}deg)`;
  });
  document.addEventListener('mouseleave',()=>{wrap.style.transform='';});
})();

/* 13. FLOAT CARDS PARALLAX */
(function(){
  const cards=$$('.float-card');
  document.addEventListener('mousemove',e=>{
    const cx=window.innerWidth/2,cy=window.innerHeight/2;
    cards.forEach((c,i)=>{const f=(i+1)*.012;c.style.transform=`translate(${(e.clientX-cx)*f}px,${(e.clientY-cy)*f}px)`;});
  });
})();

/* 14. TITLE LINES */
(function(){
  const lines=$$('.title-line');
  if(!lines.length)return;
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('drawn');obs.unobserve(e.target);}});
  },{threshold:.5});
  lines.forEach(l=>obs.observe(l));
})();

/* 15. CURSOR COLOR PER SECTION */
(function(){
  const cursor=$('#cursor'),dot=$('#cursorDot');
  if(!cursor||!dot)return;
  const map={hero:['#a855f7','#a855f7'],about:['#ec4899','#ec4899'],skills:['#7c3aed','#7c3aed'],projects:['#a855f7','#a855f7'],cv:['#ec4899','#ec4899'],contact:['#7c3aed','#7c3aed']};
  window.addEventListener('scroll',()=>{
    $$('section[id]').forEach(s=>{
      const r=s.getBoundingClientRect();
      if(r.top<=200&&r.bottom>=200){const c=map[s.id]||['#a855f7','#a855f7'];cursor.style.borderColor=c[0];dot.style.background=c[1];}
    });
  },{passive:true});
})();

/* 16. CONTACT SLIDE */
(function(){
  const items=$$('.contact-item[data-slide]');
  if(!items.length)return;
  const obs=new IntersectionObserver(entries=>{
    entries.forEach((e,i)=>{if(e.isIntersecting){setTimeout(()=>e.target.classList.add('visible'),i*150);obs.unobserve(e.target);}});
  },{threshold:.3});
  items.forEach(item=>obs.observe(item));
})();

/* 17. PARTICLES */
(function(){
  const canvas=$('#particles');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  let W=canvas.width=window.innerWidth,H=canvas.height=window.innerHeight;
  window.addEventListener('resize',()=>{W=canvas.width=window.innerWidth;H=canvas.height=window.innerHeight;});
  const count=Math.min(Math.floor(W*H/18000),80);
  const ps=Array.from({length:count},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.5+.3,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,a:Math.random()*.5+.1}));
  function draw(){
    ctx.clearRect(0,0,W,H);
    ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(168,85,247,${p.a})`;ctx.fill();});
    for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const dx=ps[i].x-ps[j].x,dy=ps[i].y-ps[j].y,d=Math.sqrt(dx*dx+dy*dy);if(d<120){ctx.beginPath();ctx.moveTo(ps[i].x,ps[i].y);ctx.lineTo(ps[j].x,ps[j].y);ctx.strokeStyle=`rgba(124,58,237,${.12*(1-d/120)})`;ctx.lineWidth=.5;ctx.stroke();}}
    requestAnimationFrame(draw);
  }
  draw();
})();

/* 18. CONTACT FORM */
(function(){
  const form=$('#contactForm'),btn=$('#submitBtn'),success=$('#formSuccess');
  if(!form)return;
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const t=btn.querySelector('.btn-text'),l=btn.querySelector('.btn-loading');
    btn.disabled=true;t.classList.add('d-none');l.classList.remove('d-none');
    setTimeout(()=>{btn.disabled=false;t.classList.remove('d-none');l.classList.add('d-none');success.classList.remove('d-none');form.reset();setTimeout(()=>success.classList.add('d-none'),5000);},1800);
  });
})();

/* 19. SMOOTH IMAGE LOAD */
(function(){
  $$('.smooth-img').forEach(img=>{
    if(img.complete)img.classList.add('loaded');
    else img.addEventListener('load',()=>img.classList.add('loaded'));
  });
})();

/* 20. STAGGER DELAYS */
(function(){
  $$('.row').forEach(row=>{
    $$('[data-aos]',row).forEach((child,i)=>{if(!child.dataset.aosDelay)child.dataset.aosDelay=i*80;});
  });
})();

/* 21. BACK TO TOP */
(function(){
  const btn = $('#backToTop');
  if(!btn) return;
  window.addEventListener('scroll',()=>btn.classList.toggle('show', window.scrollY > 400),{passive:true});
  btn.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
})();

/* 22. FOOTER YEAR */
(function(){
  const el = $('#footerYear');
  if(el) el.textContent = new Date().getFullYear();
})();

/* 23. HERO SPOTLIGHT */
(function(){
  const hero = $('#hero');
  const spotlight = $('#heroSpotlight');
  if(!hero||!spotlight) return;
  hero.addEventListener('mousemove', e=>{
    const r = hero.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width * 100).toFixed(1);
    const y = ((e.clientY - r.top) / r.height * 100).toFixed(1);
    spotlight.style.background = `radial-gradient(600px circle at ${x}% ${y}%, rgba(139,92,246,.1), transparent 40%)`;
  });
})();

/* 24. CURSOR TRAILS */
(function(){
  const trails = [];
  const count = 8;
  for(let i=0;i<count;i++){
    const t = document.createElement('div');
    t.className = 'cursor-trail';
    t.style.cssText = `transition-duration:${(i+1)*40}ms;width:${8-i}px;height:${8-i}px;opacity:${(count-i)/count*0.4}`;
    document.body.appendChild(t);
    trails.push({el:t, x:0, y:0});
  }
  let mx=0, my=0;
  document.addEventListener('mousemove', e=>{mx=e.clientX; my=e.clientY;});
  (function animate(){
    let px=mx, py=my;
    trails.forEach((t,i)=>{
      t.el.style.left = px+'px';
      t.el.style.top  = py+'px';
      t.el.style.opacity = document.body.classList.contains('intro-active') ? 0 : (count-i)/count*0.35;
      const nx = px; const ny = py;
      if(i<trails.length-1){ px=trails[i+1].x; py=trails[i+1].y; }
      trails[i].x = nx; trails[i].y = ny;
    });
    requestAnimationFrame(animate);
  })();
})();

/* 25. PAGE TRANSITION on nav links */
(function(){
  const overlay = $('#pageTransition');
  if(!overlay) return;
  // run exit on load
  overlay.classList.add('out');
  setTimeout(()=>overlay.classList.remove('out'), 500);
})();

/* 26. SECTION TITLE SPLIT REVEAL */
(function(){
  $$('.section-title').forEach(el=>{
    const obs = new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          el.style.opacity='1';
          obs.unobserve(el);
        }
      });
    },{threshold:.5});
    obs.observe(el);
  });
})();

/* 27. TILT on stat cards */
(function(){
  $$('.stat-card').forEach(card=>{
    card.addEventListener('mousemove',e=>{
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      card.style.transform=`perspective(600px) rotateY(${x*12}deg) rotateX(${-y*12}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave',()=>{card.style.transform='';});
  });
})();

/* 28. COUNTER restart on re-enter */
(function(){
  $$('.tech-icon-card').forEach((card,i)=>{
    card.style.transitionDelay = (i*60)+'ms';
  });
})();

/* 29. SHINE on project cards */
(function(){
  $$('.project-card').forEach(card=>{
    const shine = document.createElement('div');
    shine.className = 'shine';
    card.appendChild(shine);
  });
})();

/* 30. SECTION BG NUMBERS */
(function(){
  const nums = ['01','02','03','04','05','06'];
  $$('.section-header').forEach((h,i)=>{
    const n = document.createElement('span');
    n.className = 'section-num';
    n.textContent = nums[i] || '';
    h.appendChild(n);
  });
})();

/* 31. ABOUT FLOATING PARTICLES */
(function(){
  const about = $('#about');
  if(!about) return;
  about.style.position = 'relative';
  const colors = ['rgba(139,92,246,','rgba(236,72,153,','rgba(245,158,11,'];
  for(let i=0;i<12;i++){
    const p = document.createElement('div');
    const size = Math.random()*6+3;
    const c = colors[Math.floor(Math.random()*colors.length)];
    p.className = 'about-particle';
    p.style.cssText = `
      width:${size}px;height:${size}px;
      background:${c}0.5);
      left:${Math.random()*100}%;
      top:${Math.random()*100}%;
      --dur:${Math.random()*4+5}s;
      --del:${Math.random()*3}s;
      box-shadow:0 0 ${size*2}px ${c}0.4);
    `;
    about.appendChild(p);
  }
})();

/* 32. MAGNETIC BUTTONS */
(function(){
  $$('.btn-primary-custom, .btn-outline-custom').forEach(btn=>{
    btn.addEventListener('mousemove',e=>{
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width/2) * .25;
      const y = (e.clientY - r.top - r.height/2) * .25;
      btn.style.transform = `translate(${x}px,${y}px) translateY(-3px) scale(1.02)`;
    });
    btn.addEventListener('mouseleave',()=>{ btn.style.transform=''; });
  });
})();

/* 33. SCROLL-TRIGGERED COUNTER RESET */
(function(){
  let scrollDir = 0, lastY = 0;
  window.addEventListener('scroll',()=>{
    scrollDir = window.scrollY > lastY ? 1 : -1;
    lastY = window.scrollY;
  },{passive:true});
})();

/* 34. HERO GREETING WIDTH ANIMATE */
(function(){
  const g = $('.hero-greeting');
  if(!g) return;
  setTimeout(()=>{ g.style.setProperty('--w','100%'); }, 1800);
})();

/* 35. KEYBOARD SHORTCUT — press T to top */
document.addEventListener('keydown', e=>{
  if(e.key === 't' || e.key === 'T'){
    if(document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA'){
      window.scrollTo({top:0,behavior:'smooth'});
    }
  }
});

/* 36. SECTION ACTIVE GLOW on navbar */
(function(){
  const sections = $$('section[id]');
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      const link = $(`.nav-link[href="#${e.target.id}"]`);
      if(link) link.classList.toggle('active', e.isIntersecting);
    });
  },{threshold:.4});
  sections.forEach(s=>obs.observe(s));
})();

/* FINAL TOUCH — Easter egg + confetti */
(function(){
  // confetti
  function launchConfetti(){
    const colors=['#8b5cf6','#c084fc','#ec4899','#f59e0b','#fff','#61dafb'];
    for(let i=0;i<80;i++){
      const el=document.createElement('div');
      el.className='confetti-piece';
      el.style.cssText=`
        left:${Math.random()*100}vw;
        background:${colors[Math.floor(Math.random()*colors.length)]};
        width:${Math.random()*10+5}px;
        height:${Math.random()*10+5}px;
        border-radius:${Math.random()>0.5?'50%':'2px'};
        --dur:${Math.random()*2+2}s;
        --del:${Math.random()*1.5}s;
      `;
      document.body.appendChild(el);
      setTimeout(()=>el.remove(), 4000);
    }
  }

  // easter egg — type "noursein"
  const secret = 'noursein';
  let typed = '';
  const msg = $('#easterMsg');
  document.addEventListener('keydown', e=>{
    if(document.activeElement.tagName==='INPUT'||document.activeElement.tagName==='TEXTAREA') return;
    typed += e.key.toLowerCase();
    if(typed.length > secret.length) typed = typed.slice(-secret.length);
    if(typed === secret){
      launchConfetti();
      if(msg){ msg.classList.add('show'); setTimeout(()=>msg.classList.remove('show'),3000); }
      typed='';
    }
  });
})();

/* 37. SECTION TITLE underline trigger */
(function(){
  $$('.section-title').forEach(el=>{
    const obs = new IntersectionObserver(entries=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('aos-animate'); obs.unobserve(e.target); } });
    },{threshold:.5});
    obs.observe(el);
  });
})();

/* 38. SMOOTH ANCHOR SCROLL with offset */
(function(){
  $$('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', e=>{
      const target = document.querySelector(a.getAttribute('href'));
      if(!target) return;
      e.preventDefault();
      const offset = 80;
      window.scrollTo({ top: target.offsetTop - offset, behavior:'smooth' });
    });
  });
})();

/* 39. LAZY IMAGE FADE */
(function(){
  if(!('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('loaded'); obs.unobserve(e.target); } });
  },{threshold:.1});
  $$('.smooth-img').forEach(img=>obs.observe(img));
})();

/* 40. HERO TITLE word-by-word */
(function(){
  const title = $('#heroTitle');
  if(!title) return;
  const words = title.textContent.trim().split(' ');
  title.innerHTML = words.map((w,i)=>
    `<span class="word" style="animation-delay:${.5+i*.15}s">${w}</span>`
  ).join(' ');
})();
/* 41. TECH ICON CARDS — intersection trigger */
(function(){
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('aos-animate'); obs.unobserve(e.target); }
    });
  },{threshold:.2});
  $$('.tech-icon-card').forEach(c=>obs.observe(c));
})();

/* 42. PROJECT CARDS — intersection trigger */
(function(){
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('aos-animate'); obs.unobserve(e.target); }
    });
  },{threshold:.15});
  $$('.project-card').forEach(c=>obs.observe(c));
})();

/* 43. SECTION TAGS — intersection trigger */
(function(){
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('aos-animate'); obs.unobserve(e.target); }
    });
  },{threshold:.5});
  $$('.section-tag').forEach(t=>obs.observe(t));
})();

/* 44. ABOUT TAGS — stagger visible */
(function(){
  const wrap = $('.about-tags');
  if(!wrap) return;
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        $$('.tag', wrap).forEach((t,i)=>setTimeout(()=>t.classList.add('visible'), i*100));
        obs.unobserve(e.target);
      }
    });
  },{threshold:.3});
  obs.observe(wrap);
})();

/* 45. CV FRAME — clip reveal */
(function(){
  const frame = $('.cv-frame-wrap');
  if(!frame) return;
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('aos-animate'); obs.unobserve(e.target); } });
  },{threshold:.2});
  obs.observe(frame);
})();

/* 46. SKILL BARS — bounce with CSS var */
(function(){
  $$('.skill-bar').forEach(bar=>{
    const w = bar.dataset.width + '%';
    bar.style.setProperty('--w', w);
  });
})();

/* 47. PARALLAX on about section */
(function(){
  const about = $('#about');
  if(!about) return;
  window.addEventListener('scroll',()=>{
    const r = about.getBoundingClientRect();
    if(r.top < window.innerHeight && r.bottom > 0){
      const progress = 1 - r.top / window.innerHeight;
      $$('.about-particle', about).forEach((p,i)=>{
        p.style.transform = `translateY(${progress * (i%2===0?-20:20)}px)`;
      });
    }
  },{passive:true});
})();
