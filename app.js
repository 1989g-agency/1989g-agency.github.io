(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const small=matchMedia('(max-width:820px)');
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,seg=(p,a,b)=>cl((p-a)/(b-a));
const io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,oc=t=>1-Math.pow(1-t,3);
$$('.letters b,.end b').forEach(b=>b.style.setProperty('--n',[...b.parentNode.children].indexOf(b)));

/* videos: play only while on screen; while the page is scrolling only the most central one
   keeps playing (several decoding at once drops the scroll from 100 to 27 fps) */
const seen=new Set();let moving=false,idle;
const playSeen=()=>{let best=null,bd=1e9;
  if(moving)for(const v of seen){const r=v.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-innerWidth/2,r.top+r.height/2-innerHeight/2);if(d<bd){bd=d;best=v}}
  $$('video[data-play]').forEach(v=>{const on=!still&&seen.has(v)&&!v.dataset.off&&(!moving||v===best);if(on&&v.paused)v.play().catch(()=>{});else if(!on&&!v.paused)v.pause()})};
const vio=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));playSeen()},{threshold:.05});
$$('video[data-play]').forEach(v=>vio.observe(v));
addEventListener('scroll',()=>{if(!moving){moving=true;playSeen()}clearTimeout(idle);idle=setTimeout(()=>{moving=false;playSeen()},180)},{passive:true});
const pp=$('.pp'),rv=$('.reel video');
if(still)pp.classList.add('off');
pp.onclick=()=>{const p=rv.paused;p?(delete rv.dataset.off,rv.play()):(rv.dataset.off=1,rv.pause());pp.classList.toggle('off',!p);pp.setAttribute('aria-label',p?'Tạm dừng video':'Phát video')};

/* reveals, staggered inside each parent */
$$('.rise').forEach(e=>e.style.setProperty('--i',[...e.parentNode.children].filter(x=>x.classList.contains('rise')).indexOf(e)));
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{rootMargin:'0px 0px -10%'});
$$('.rise,h2:has(.ln),.end').forEach(e=>rio.observe(e));

/* scroll scenes */
const hero={moon:$('.moon'),let:$('.letters'),b:$$('.letters b'),cam:$('.cam'),tl:$('.tl-l'),tr:$('.tl-r'),sky:$('.sky'),pr:$('.palm-r'),wa:$('.water'),cp:$('.hero-copy'),du:$('.dust')};
let mx=0,my=0,cx=0,cy=0;
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
const S={
 hero(p){const w=innerWidth,h=innerHeight,a=oc(p),out=io(seg(p,.42,.8));
  hero.sky.style.transform=`translate(${cx*-10}px,${cy*-8}px) scale(${1.06+a*.12})`;
  hero.let.style.transform=`translate(${cx*-22}px,${cy*-14-p*h*.05-out*h*.9}px) scale(${1+p*.16})`;
  hero.b.forEach((b,i)=>b.style.transform=`translateX(${(i-2)*p*w*.035}px)`);
  hero.wa.style.transform=`translateY(${out*40}vh)`;
  hero.cam.style.transform=`translate(${cx*26}px,${cy*10+out*h}px) scale(${1+p*.14})`;
  hero.tl.style.transform=`translateX(${-p*w*.05+cx*-10}px)`;hero.tr.style.transform=`translateX(${p*w*.05+cx*-10}px)`;
  hero.pr.style.transform=`translate(${cx*60+p*w*.3}px,${cy*30-p*h*.35}px) scale(${1+p*.8})`;
  hero.cp.style.opacity=1-seg(p,.2,.42);hero.cp.style.visibility=p>.45?'hidden':'';hero.cp.style.transform=`translateY(${-p*90}px)`;
  hero.du.style.opacity=1-seg(p,.6,.85);
  const m=small.matches,r0=(m?.11:.17)*h,x=mix(m?.72:.75,.5,out),y=mix(m?.26:.31,.5,out),g=io(seg(p,.46,.97));
  const s=hero.moon.style;s.setProperty('--r',mix(r0*(1+p*.25),Math.hypot(w,h)*.52,g)+'px');s.setProperty('--x',(x+cx*-.012)*w+'px');s.setProperty('--y',y*h+'px');s.setProperty('--tex',.55*(1-seg(p,.5,.85)))},
 open(p,el){const g=io(seg(p,.12,.72)),s=$('.reel',el).style,m=small.matches;
  s.setProperty('--t',mix(m?52:62,0,g)+'%');s.setProperty('--b',mix(m?14:5,0,g)+'%');s.setProperty('--s',mix(m?10:32,0,g)+'%');s.setProperty('--o',seg(p,.7,.8));
  rv.style.transform=`scale(${mix(1.25,1,g)})`;$('h2',el).style.transform=`translateY(${-g*12}vh)`},
 crew(p){}
};
const sc=$$('[data-scene]').map(el=>({el,fn:S[el.dataset.scene],p:null}));
const heroEl=$('.hero');const pars=$$('[data-par]'),panels=$$('.panel'),tc=$('.tc span'),nav=$('.nav');
let ly=scrollY,vel=0;
let lt=performance.now();const bk=$('.kh'),wk=$('.works'),qt=$('.proc');
function frame(now){
 const dt=Math.min(.1,Math.max(0,(now-lt)/1000));lt=now;const k=1-Math.exp(-dt*9),k2=1-Math.exp(-dt*4);
 const y=scrollY,h=innerHeight;vel+=((y-ly)-vel)*k;
 const wr=wk.getBoundingClientRect(),inw=wr.top<h*.5&&wr.bottom>h*.5,qr=qt.getBoundingClientRect();
 if(Math.abs(y-ly)>3){nav.classList.toggle('solid',y>40)}ly=y;
 cx+=(mx-cx)*k2;cy+=(my-cy)*k2;tc.parentNode.style.opacity=inw||qr.top<h&&qr.bottom>0||bk.getBoundingClientRect().top<h?0:1;
 for(const s of sc){const r=s.el.getBoundingClientRect();const t=cl(-r.top/Math.max(1,r.height-h));
  if(s.p===null)s.p=t;s.p+=(t-s.p)*k;if(Math.abs(t-s.p)<.0004)s.p=t;
  if(r.bottom>-h&&r.top<h*2&&(s.q!==s.p||s.el===heroEl||Math.abs(vel)>.05)){s.q=s.p;s.fn(s.p,s.el)}}
 for(const e of pars){const r=e.parentNode.getBoundingClientRect();if(r.bottom<-200||r.top>h+200)continue;const v=small.matches?0:Math.round((r.top+r.height/2-h/2)*e.dataset.par);if(e._v!==v){e._v=v;e.style.transform=`translate3d(0,${v}px,0)`}}
 if(!small.matches)panels.forEach((e,i)=>{const n=panels[i+1];if(!n)return;const c=cl(1-n.getBoundingClientRect().top/h);if(e._c===c)return;e._c=c;e.style.transform=`scale(${1-c*.07})`;e.style.setProperty('--dk',c*.65)});
 const f=Math.round(y/12),z=v=>String(v).padStart(2,'0');tc.textContent=`00:${z(Math.floor(f/1500))}:${z(Math.floor(f/25)%60)}:${z(f%25)}`;
 requestAnimationFrame(frame)}
if(!still)requestAnimationFrame(frame);

/* dust in the REC light */
if(!still){const c=$('.dust'),g=c.getContext('2d');let W,H,P;
 const size=()=>{W=c.width=innerWidth;H=c.height=innerHeight;P=Array.from({length:small.matches?34:80},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.6+.6,s:Math.random()*.5+.15,a:Math.random()*6.3,c:Math.random()<.6?'#e3231b':'#f4f1ec'}))};
 size();addEventListener('resize',size);
 let on=true;new IntersectionObserver(e=>on=e[0].isIntersecting).observe($('.hero'));
 (function d(){if(on){g.clearRect(0,0,W,H);for(const p of P){p.a+=.012;p.y-=p.s;p.x+=Math.sin(p.a)*.4+cx*p.r*.6;if(p.y<-6){p.y=H+6;p.x=Math.random()*W}g.globalAlpha=.35+.4*Math.sin(p.a*2)**2;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()}}requestAnimationFrame(d)})()}

/* lightbox: phim trước và phim sau chạy trong cả danh sách */
const box=$('.box'),bv=$('video',box),frs=$$('.fr');let at=0;
const mo=i=>{at=(i+frs.length)%frs.length;const b=frs[at],id=b.dataset.v,t=$('b',b).textContent;bv.src=`assets/v/${id}.mp4`;bv.poster=`assets/i/${id}.jpg`;$('#box-t').textContent=t;$('.box-b span').textContent=$('span',b).textContent.slice(t.length);if(!box.open)box.showModal();if(!still)bv.play().catch(()=>{})};
frs.forEach((b,i)=>b.onclick=()=>mo(i));
$$('[data-di]',box).forEach(b=>b.onclick=()=>mo(at+ +b.dataset.di));
$('.dong',box).onclick=()=>box.close();box.onclick=e=>{if(e.target===box)box.close()};
box.onkeydown=e=>{if(e.target===bv)return;if(e.key==='ArrowLeft')mo(at-1);if(e.key==='ArrowRight')mo(at+1)};
box.onclose=()=>{if(!box.open)bv.pause()};
/* thanh nhóm: đánh dấu nhóm đang xem */
{const ln=$$('.wk-nav a'),bar=$('.wk-nav'),gio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;ln.forEach(a=>{const on=a.hash==='#'+e.target.id;on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');if(on&&bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:a.offsetLeft-bar.clientWidth/2+a.offsetWidth/2,behavior:still?'auto':'smooth'})})}),{rootMargin:'-45% 0px -54%'});$$('.nhom').forEach(e=>gio.observe(e))}

/* menu trên cùng: gạch đỏ dưới mục đang xem */
{const ln=$$('.nav nav a'),o=new IntersectionObserver(es=>es.forEach(e=>{const a=ln.find(a=>a.hash==='#'+e.target.id);e.isIntersecting?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')}),{rootMargin:'-45% 0px -54%'});ln.forEach(a=>o.observe($(a.hash)))}

/* booking slate; số gọi và email lấy từ trang để chỉ phải sửa một chỗ */
const hot=$('[data-nd=hotline]').textContent,mail=$('[data-nd=email]').textContent;
const f=$('#f'),sl=$('.slate'),msg=$('.msg');let take=1;
const val=()=>{const d=new FormData(f),n=d.get('ngay');return{loai:d.get('loai'),sdt:(d.get('sdt')||'').trim(),ghichu:(d.get('ghichu')||'').trim(),ten:(d.get('ten')||'').trim(),ngay:n?n.split('-').reverse().join('/'):''}};
const clap=()=>{sl.classList.remove('clap');void sl.offsetWidth;sl.classList.add('clap')};
const draw=()=>{const v=val();$('.s-name').textContent=v.ten||'Thương hiệu của anh chị';$('.s-type').textContent=v.loai;$('.s-date').textContent=v.ngay||'Chưa chọn'};
f.addEventListener('input',draw);
f.addEventListener('change',()=>{draw();$('.s-take').textContent=++take;clap()});
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){clap();o.disconnect()}},{threshold:.6}).observe(sl);
const text=()=>{const v=val();return `Chào 1989G,\n\nMình muốn đặt lịch quay.\nThương hiệu: ${v.ten||'(sẽ trao đổi)'}\nSố điện thoại: ${v.sdt||'(sẽ trao đổi)'}\nLoại phim: ${v.loai}\nNgày quay dự kiến: ${v.ngay||'(chưa chốt)'}${v.ghichu?'\nGhi chú: '+v.ghichu:''}\n\nNhờ 1989G liên hệ lại để trao đổi kịch bản và báo giá.`};
/* gửi về Google Sheet (địa chỉ ở cong-cu/dia-chi-sheet.txt); chưa có địa chỉ thì mở email */
const url=f.dataset.sheet,gui=$('[type=submit]',f),sd=f.elements.sdt;let ban=false;
gui.textContent=url?'Gửi cho 1989G':'Gửi qua email';
sd.oninput=()=>sd.removeAttribute('aria-invalid');
f.onsubmit=async e=>{e.preventDefault();if(ban)return;
 if(!/^(\+?84|0)\d{9,10}$/.test(sd.value.replace(/[\s.\-()]/g,''))){sd.setAttribute('aria-invalid','true');sd.focus();msg.textContent='Anh chị nhập giúp số điện thoại đúng để 1989G gọi lại.';return}
 clap();
 if(!url){location.href=`mailto:${mail}?subject=${encodeURIComponent('Đặt lịch quay: '+val().loai)}&body=${encodeURIComponent(text())}`;msg.textContent='Đang mở ứng dụng email. Nếu không thấy, hãy chép nội dung hoặc gọi hotline.';return}
 ban=true;gui.disabled=true;msg.textContent='Đang gửi...';
 try{const r=await fetch(url,{method:'POST',body:new URLSearchParams(new FormData(f)),signal:AbortSignal.timeout(20000)});
  if(!(await r.json()).ok)throw 0;f.reset();draw();msg.textContent='Đã gửi. 1989G sẽ gọi lại cho anh chị.'}
 catch{msg.textContent=`Chưa gửi được. Anh chị thử lại hoặc gọi ${hot} giúp mình.`}
 ban=false;gui.disabled=false};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());msg.textContent='Đã chép. Dán vào tin nhắn gửi 1989G.'}catch{msg.textContent=`Trình duyệt chặn sao chép. Anh chị gọi ${hot} giúp mình.`}};
})();
