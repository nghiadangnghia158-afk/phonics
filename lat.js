const $=x=>document.getElementById(x);
// Số trang của bảng chữ cái và 50 lesson, để hiện số trang tính theo cả cuốn (dien_thoai.py tự ghi)
const SO_A4=[1,...Array(50).fill(2)],SO_DT=[7,7,8,8,9,9,9,9,9,9,9,9,9,9,9,9,9,8,8,9,8,9,9,9,9,9,9,9,9,9,9,8,10,9,8,8,8,8,8,9,9,8,9,9,8,9,7,7,9,7,6];
let T=TRANG,vt=0,la=[],rong,henBao;
const may=new Audio();
// Máy nào có giọng Anh-Anh thì cho chọn; mặc định vẫn là tiếng trong sách
let anh=null,dungAnh=false;
function timGiong(){if(!window.speechSynthesis)return;anh=speechSynthesis.getVoices().find(v=>/^en[-_]GB/i.test(v.lang));$('giong').hidden=!anh;$('giong').textContent=dungAnh?'Giọng: Anh-Anh của máy':'Giọng: trong sách'}
if(window.speechSynthesis){speechSynthesis.addEventListener?.('voiceschanged',timGiong);setTimeout(timGiong,0)}
$('giong').onclick=()=>{dungAnh=!dungAnh;timGiong()};
function bao(t,lau=3000){$('bao').textContent=t;$('bao').hidden=false;clearTimeout(henBao);henBao=setTimeout(()=>$('bao').hidden=true,lau)}
function doc(k,nut){
  document.querySelectorAll('.keu').forEach(x=>x.classList.remove('keu'));
  if(window.speechSynthesis)speechSynthesis.cancel();
  if(dungAnh&&anh&&!k.startsWith('am-')){may.pause();const u=new SpeechSynthesisUtterance(LOI[k]||k);u.voice=anh;u.lang='en-GB';u.rate=.8;if(nut){nut.classList.add('keu');u.onend=()=>nut.classList.remove('keu')}return speechSynthesis.speak(u)}
  if(!AM[k])return bao('Âm này chờ cô Nghĩa thu tiếng.');
  $('bao').hidden=true;if(nut)nut.classList.add('keu');
  may.onended=()=>nut&&nut.classList.remove('keu');
  may.src='data:audio/mpeg;base64,'+AM[k];
  may.play().catch(e=>{if(e.name!=='AbortError')bao('Máy chưa phát được tiếng. Con bấm lại nhé.')});
}
// Di chuột vào từ, tranh, câu: chỗ đó nổi to lên, viền sáng
function noi(b,anh){
  b.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||keo&&keo.huong)return;const W=anh.clientWidth,H=anh.clientHeight,x=b.offsetLeft,y=b.offsetTop,w=b.offsetWidth;
    b.style.backgroundImage=`url(${anh.src})`;b.style.backgroundSize=`${W}px ${H}px`;b.style.backgroundPosition=`${-x}px ${-y}px`;
    b.style.setProperty('--to',w>W*.5?1.04:w<W*.12?1.3:1.16);b.classList.add('noi')});
  b.addEventListener('pointerleave',()=>{b.classList.remove('noi');b.style.backgroundImage=''});
}
function mat(i,sau){
  const d=document.createElement('div');d.className='mat'+(sau?' sau':'');
  const t=T[i];if(!t)return d;
  d.dataset.i=i;
  const a=new Image();a.src='data:image/webp;base64,'+t.anh;a.alt=t.chu;d.append(a);
  for(const [k,x,y,w,h] of t.cham){const b=document.createElement('button');b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;b.setAttribute('aria-label',k.startsWith('am-')?'Nghe âm '+k.slice(3):'Nghe '+(LOI[k]||k));b.dataset.k=k;b.onclick=()=>doc(k,b);noi(b,a);d.append(b)}
  return d;
}
function dung(){
  const m=document.querySelector('main'),toan=document.body.classList.contains('toan'),be=Math.min(innerWidth,innerHeight)<600,dt=DT.length>0&&(be||toan),ngang=dt&&be&&innerWidth>innerHeight; // trình chiếu cũng dùng bộ trang chữ to
  const W=m.clientWidth-(toan&&m.clientWidth>m.clientHeight?270:12),H=m.clientHeight-(toan?6:12);
  if(dt!==rong){const cu=T.length,dauTien=rong===undefined;rong=dt;T=dt?DT:TRANG;vt=dauTien?(location.hash==='#cuoi'?T.length-1:0):Math.round(vt/Math.max(1,cu-1)*(T.length-1));la=[];$('sach').innerHTML='';
    T.forEach((_,i)=>{const l=document.createElement('div');l.className='la';l.append(mat(i),mat(-1,true));$('sach').append(l);la.push(l)})}
  if(ngang&&!document.body.classList.contains('ngang'))bao('Xoay dọc máy để xem cả trang',6000);
  document.body.classList.toggle('ngang',ngang);
  const w=document.body.classList.contains('to')?Math.min(W,dt?1000:1500):ngang?Math.min(W,560):Math.min(W,H*210/297),h=w*297/210;
  $('sach').style.width=w+'px';$('sach').style.height=h+'px';
  la.forEach(l=>{l.style.width=w+'px';l.style.height=h+'px'});ve();
}
function ve(){
  la.forEach((l,i)=>{const da=i<vt;l.classList.toggle('lat',da);l.style.zIndex=la.length-i;l.children[0].inert=i!==vt;l.style.visibility=i===vt||i===vt+1?'visible':'hidden'});
  $('lui').disabled=vt===0&&!TRUOC;$('toi').disabled=vt===la.length-1&&!SAU;const D=rong?SO_DT:SO_A4,tr=D.slice(0,SO).reduce((a,b)=>a+b,0)+vt+1;$('so').innerHTML='<small>Trang</small> '+tr+'/'+D.reduce((a,b)=>a+b,0);
}
// Lesson trước: vuốt ngược ở trang đầu thì về trang cuối của lesson trước
const SO=+(location.pathname.match(/lesson-(\d+)/)||[])[1]||0,TRUOC=SO>1?'lesson-'+String(SO-1).padStart(2,'0')+'.html#cuoi':SO?'alphabet.html#cuoi':'index.html#gioi-thieu';
// Nhớ trên máy này: lesson đang học và lesson đã học tới trang cuối
const hoc=(xong)=>{if(!SO)return;try{const h=JSON.parse(localStorage.getItem('phonics-hoc')||'{}');h.dang=SO;h.xong=h.xong||[];if(xong&&!h.xong.includes(SO))h.xong.push(SO);localStorage.setItem('phonics-hoc',JSON.stringify(h))}catch{}};
hoc();$('choi').textContent='Play game';
function lat(n){if(n<0&&vt===0&&TRUOC){location.href=TRUOC;return}const dau=0,cuoi=la.length-1;if(n>0&&vt===cuoi&&SAU){location.href=SAU;return}const m=Math.max(dau,Math.min(cuoi,vt+n));if(m!==vt){vt=m;if(n>0&&m===cuoi)hoc(true);may.pause();vung.scrollTop=0;ve()}}
$('toi').onclick=()=>lat(1);$('lui').onclick=()=>lat(-1);
addEventListener('keydown',e=>{if($('hop').open)return;if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();lat(1)}if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();lat(-1)}if(e.key==='Escape'&&!document.fullscreenElement)toanMan(false)});
// Vuốt lật trang như sách truyện: trang giấy xoay theo ngón tay hoặc chuột
const vung=document.querySelector('main');let keo=null,vuaKeo=0;
vung.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.button)keo={x:e.clientX,y:e.clientY,t:e.timeStamp,la:null}});
vung.addEventListener('pointermove',e=>{if(!keo||!e.isPrimary)return;const d=e.clientX-keo.x;
  if(!keo.huong){if(Math.abs(d)<9||Math.abs(d)<Math.abs(e.clientY-keo.y))return;
    keo.huong=d<0?1:-1;keo.la=la[d<0?vt:vt-1];if(keo.huong>0&&vt===la.length-1&&!SAU)keo.la=null;
    vung.setPointerCapture(e.pointerId);vung.classList.add('nam');if(keo.la){keo.la.classList.add('keo');keo.la.style.visibility='visible'}}
  keo.p=Math.max(0,Math.min(1,-d*keo.huong/$('sach').clientWidth));if(keo.la)keo.la.style.transform=`rotateY(${keo.huong>0?-180*keo.p:180*keo.p-180}deg)`});
function tha(e){const k=keo;keo=null;vung.classList.remove('nam');if(!k||!k.huong)return;vuaKeo=e.timeStamp;
  const du=e.type==='pointerup'&&(k.p>.22||k.p>.05&&e.timeStamp-k.t<350);
  if(k.la){k.la.offsetWidth;k.la.classList.remove('keo');k.la.style.transform=''}
  if(du&&k.huong>0&&vt===la.length-1&&SAU){k.la.classList.add('lat');k.la.style.visibility='hidden';setTimeout(()=>lat(1),450)}else if(du)lat(k.huong);else ve()}
vung.addEventListener('pointerup',tha);vung.addEventListener('pointercancel',tha);
vung.addEventListener('click',e=>{if(e.timeStamp-vuaKeo<60){e.stopPropagation();e.preventDefault()}},true);
// Toàn màn hình để trình chiếu; sang lesson sau thì tự bật lại ở lần bấm đầu tiên
const nho=v=>{try{v===undefined||(v?sessionStorage.setItem('toan','1'):sessionStorage.removeItem('toan'));return sessionStorage.getItem('toan')}catch{return null}};
function toanMan(b){document.body.classList.toggle('toan',b);nho(b);if(b)document.documentElement.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen();if(!b)phong(false);dung()}
function phong(b){document.body.classList.toggle('to',b);$('to').textContent=b?'Vừa trang':'Phóng to';vung.scrollTop=0;dung()}
$('full').onclick=()=>toanMan(true);$('thoat').onclick=()=>toanMan(false);$('to').onclick=()=>phong(!document.body.classList.contains('to'));
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('toan'))toanMan(false)});
if(nho()){document.body.classList.add('toan');addEventListener('click',()=>{if(document.body.classList.contains('toan')&&!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})},{once:true})}
try{if(!sessionStorage.getItem('vuot')){sessionStorage.setItem('vuot','1');bao((matchMedia('(pointer:coarse)').matches?'Chạm':'Bấm')+' vào chữ hoặc tranh để nghe. Vuốt để lật trang.',6000)}}catch{}
dung();new ResizeObserver(dung).observe(vung);addEventListener('resize',dung);
// Trò chơi: 6 lượt, nghe rồi chọn 1 trong 3 từ
let luot,diem,cau,ds,TU;
const tron=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const KHEN=['Yeah!','Great job!','Excellent!'];
// Tiếng khen, tiếng báo sai (khen-1..4.mp3, sai.mp3); phát xong thì làm tiếp, máy không phát được vẫn chạy tiếp
function phat(ten,xong){let da=false;const x=()=>{if(da)return;da=true;clearTimeout(h);xong?.()},h=setTimeout(x,4500);may.onended=x;may.src=ten+'.mp3';may.play().catch(e=>{if(e.name!=='AbortError')setTimeout(x,900)})}
function phao(so){let o=$('phaos');if(!o){o=document.createElement('div');o.id='phaos';$('hop').append(o)}
  const im=matchMedia('(prefers-reduced-motion:reduce)').matches; // máy tắt chuyển động: pháo giấy đứng yên rồi mờ đi
  for(let i=0;i<so;i++){const p=document.createElement('i');p.className=im?'phao im':'phao';p.style.cssText=`${im?`top:${Math.random()*96}%;`:''}left:${Math.random()*100}%;background:${['#ffb703','#ef476f','#06b48a','#3a86ff','#8338ec'][i%5]};--x:${Math.random()*160-80}px;--q:${Math.random()*900-450}deg;animation-delay:${Math.random()*.35}s`;p.onanimationend=()=>p.remove();o.append(p)}}
let van=0; // đổi khi đóng hoặc chơi lại, để tiếng cũ không nhảy câu mới
function cauMoi(){
  $('the').innerHTML='';$('hop').classList.toggle('het',luot===ds.length);
  if(luot===ds.length){$('td').innerHTML='Con đúng ngay '+diem+'/'+ds.length+' từ<span class="sao" aria-hidden="true">'+'★'.repeat(diem)+'<i>'+'★'.repeat(ds.length-diem)+'</i></span>';const gioi=diem>=ds.length-1;$('loi').textContent=gioi?'Hooray! Well done! Giỏi quá!':'Good try! Con chơi lại để đúng nhiều hơn nhé.';$('lai').textContent='Chơi lại';if(gioi){phat('khen-4');phao(60)}return}
  cau=ds[luot];let sai=false;$('td').textContent='Nghe và chọn ('+(luot+1)+'/'+ds.length+')';$('loi').textContent='';
  for(const w of tron([cau,...tron(TU.filter(x=>x!==cau)).slice(0,2)])){const b=document.createElement('button');const a=new Image();a.src='data:image/webp;base64,'+CHU[w];a.alt=w;b.append(a);
    b.onclick=()=>{const v=van,k=luot%3;if(w===cau){b.className='dung';$('loi').textContent=KHEN[k]+' Đúng rồi!';if(!sai)diem++;[...$('the').children].forEach(x=>x.disabled=true);luot++;phao(24);phat('khen-'+(k+1),()=>v===van&&$('hop').open&&cauMoi())}
      else{sai=true;b.className='sai';b.disabled=true;$('loi').textContent='Uh-oh! Try again! Con nghe lại nhé.';const c=luot;phat('sai',()=>v===van&&c===luot&&$('hop').open&&doc(cau))}};$('the').append(b)}
  doc(cau);
}
function choi(){van++;TU=TRANG[0].tu;luot=diem=0;ds=tron(TU).slice(0,6);$('lai').textContent='Nghe lại';cauMoi()}
$('choi').onclick=()=>{$('hop').showModal();choi()};
$('lai').onclick=()=>luot===ds.length?choi():$('the').querySelector('.dung')||doc(cau);
$('dong').onclick=()=>$('hop').close();
$('hop').onclose=()=>{van++;may.pause();document.querySelectorAll('.phao').forEach(x=>x.remove())};
