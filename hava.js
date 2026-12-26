'use strict';
const $=s=>document.getElementById(s);
const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=(x,n=2,min=0)=>Number(x).toLocaleString('tr-TR',{maximumFractionDigits:n,minimumFractionDigits:min});
const norm=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/ˢ/g,'s').replace(/⁺/g,'+').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\da-z+]/g,'');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const icons={
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 mail:'M3 5h18v14H3z M3 6l9 7 9-7',tel:'M4 3h4l2 5-3 2a18 18 0 0 0 7 7l2-3 5 2v4q0 2-4 1A20 20 0 0 1 3 7q-1-4 1-4Z',
 wa:'M3 21l1.5-5a9.5 9.5 0 1 1 3.5 3.5Z M9 8q-1.3.3-.9 2t2.7 4 4.2 1.4l.8-1.1-2.2-1.2-.9.8-2.5-2.5.6-1.1L9.8 8Z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
 up:'M5 19 19 5M6 5h13v13',menu:'M3 7h18M3 12h18M3 17h18',close:'M5 5l14 14M5 19 19 5',arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7 7-7-7 7-7',
 play:'M7 4l13 8-13 8Z',pause:'M8 5h1v14H8zM15 5h1v14h-1z',sliders:'M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
 sort:'M4 6h16M4 12h11M4 18h6',layers:'M2 7l10-5 10 5-10 5Z M2 12l10 5 10-5M2 17l10 5 10-5',
 wind:'M3 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3',
 reset:'M4 10a8.5 8.5 0 1 1 .4 6M4 4v6h6',plus:'M12 4v16M4 12h16',check:'M4 12l5 5L20 6',
 zoom:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0M15 15l6 6M10 7v6M7 10h6',stop:'M6 6h12v12H6Z'
};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
const icon=k=>'<i>'+svg(k)+'</i>';
all('[data-i]').forEach(e=>e.innerHTML=svg(e.dataset.i));
const nav=$('nav');
function menu(v){nav.classList.toggle('open',v);$('menu').setAttribute('aria-expanded',v);$('menu').innerHTML=icon(v?'close':'menu')}
$('menu').onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.composedPath().includes($('menu')))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))menu(false)});
const scrollToId=id=>$(id).scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
$('quick').onclick=()=>{scrollToId('urunler');$('search').focus({preventScroll:true})};
const navlinks=all('#nav a');
new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)navlinks.forEach(a=>a.classList.toggle('current',a.hash==='#'+e.target.id))}),{rootMargin:'-14% 0px -68%'}).observe($('hero'));
const activeNav=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)navlinks.forEach(a=>a.classList.toggle('current',a.hash==='#'+e.target.id))}),{rootMargin:'-14% 0px -68%'});
navlinks.forEach(a=>activeNav.observe($(a.hash.slice(1))));
const slides=[
 ['Basınçlı havada','doğru çözüm.','Antalya, Isparta ve Burdur’da endüstriyel kompresör seçimi, kurulum ve teknik servis.','Ürünleri incele','urunler','GA VSDˢ','VSDs'],
 ['İhtiyaca uygun','kompresör.','Hattınızın ihtiyaç duyduğu debi ve basınca göre vidalı kompresörleri karşılaştırın.','Model bul','finder','GA 55 FF','GA'],
 ['Üretime yakın','teknik destek.','Periyodik bakımdan arıza takibine, basınçlı hava sisteminiz için yerinde servis desteği.','Servis talebi','servis','Teknik servis','']
];
const slideDuration=5500;
let sn=0,visibleHero=true,tick=0,t0=performance.now();
const shots=all('.scene img');
function slide(n){
 sn=(n+slides.length)%slides.length;tick=0;
 let [first,last,p,cta,href,tag]=slides[sn];
 shots.forEach((img,i)=>{img.classList.toggle('on',i===sn);img.setAttribute('aria-hidden',i!==sn)});
 const copy=$('copy');copy.querySelector('h1').innerHTML=first+'<br><em>'+last+'</em>';
 copy.querySelector('p').textContent=p;
 const btn=copy.querySelector('.btn');btn.innerHTML=cta+icon('arrow');btn.href='#'+(href==='finder'?'urunler':href);
 btn.onclick=href==='finder'?(e=>{e.preventDefault();finder()}):href==='servis'?(e=>{e.preventDefault();quote('','Servis talebi')}):null;
 if(!reduced)copy.animate([{transform:'translateY(9px)',opacity:.3},{transform:'none',opacity:1}],{duration:470,easing:'ease-out'});
 $('counter').textContent='0'+(sn+1);$('tag').textContent=tag;
}
$('spot').onclick=()=>{let k=slides[sn][6];if(k)showProduct(k,k==='VSDs'?'GA 30 VSDs':'GA 55');else scrollToId('servis')};
new IntersectionObserver(([e])=>visibleHero=e.isIntersecting).observe($('hero'));

const data=new Map(series.map(g=>[g.key,g]));
const display=k=>({'VSDs':'GA VSDˢ','VSD+':'GA VSD⁺',VSD:'G / GA VSD'}[k]||k);
const models=k=>Object.hasOwn(screw,k)?screw[k].map(m=>m[0]):Object.keys(other[k]||{});
const isVar=k=>k.startsWith('VSD');
const covers=new Set(['218','22','375','221','230','227','477','561','73','dukkan','453','133','43','248','252','256','575']);
function photo(pic,alt,lazy=false){return '<img '+(lazy?'loading="lazy" ':'')+'src="ht-'+pic+'.webp" class="'+(covers.has(String(pic))?'cover':'')+'" alt="'+esc(alt)+'">'}
const label=k=>k==='Hava tankı'?k:display(k);
function modelImage(g,m){
 let s=norm(m);
 if(g.key==='GA+'&&s.startsWith('ga22'))return ['268','GA 22⁺ FF'];
 if(g.key==='Automan'&&s.startsWith('af'))return ['280','Automan AF'];
 if(g.key==='VSD'&&/^g\d/.test(s))return ['373','G 2–7 VSD'];
 if(g.key==='VSD'&&s.startsWith('ga26'))return ['574','GA VSD, iç görünüm'];
 if(g.key==='OGP'&&s.includes('+'))return ['323','OGP 6⁺'];
 if(g.key==='NGM'&&s.includes('+'))return ['348','NGM 7⁺'];
 if(g.key==='NGP'&&s.includes('+'))return ['73','NGP 70⁺, kurulum'];
 if(g.key==='FX'&&m!=='FX 8')return ['583','FX ailesi'];
 return [g.pic,g.caption];
}
const topKeys=['VSDs','GA','G','FX','VSD','VSD+','GA+','F','FD','AQ','SF+','DD+'];
const rank=k=>{let x=topKeys.indexOf(k);return x<0?99:x};
const cats=['Tümü',...new Set(series.map(s=>s.cat))];
let cat='Tümü',amount=8,listing=[];
$('cats').innerHTML=cats.map((x,i)=>'<button data-cat="'+i+'" aria-pressed="'+(!i)+'">'+x+'</button>').join('');
$('cats').onclick=e=>{let b=e.target.closest('button');if(!b)return;cat=cats[b.dataset.cat];$('search').value='';amount=8;render();b.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced?'instant':'smooth'})};
function render(){
 const raw=$('search').value.trim(),q=norm(raw),sort=$('order').value;
 listing=[];
 for(const g of series){
  if(cat!=='Tümü'&&cat!==g.cat)continue;
  const k=g.key,ms=models(k),fit=q?ms.filter(m=>norm(m).includes(q)):ms;
  const full=norm([k,display(k),g.title,g.cat,g.desc].join(' '));
  if(q&&!full.includes(q)&&!fit.length)continue;
  const exact=fit.find(m=>norm(m)===q);
  const model=exact||((q&&norm(k)!==q&&fit[0])||'');
  const score=q?(exact?-2:norm(k)===q||norm(display(k))===q?-1:fit.length?1:2):rank(k);
  listing.push({g,ms,model,score});
 }
 listing.sort((a,b)=>(sort==='top'?a.score-b.score:0)||(sort==='z'?-1:1)*a.g.key.localeCompare(b.g.key,'tr',{numeric:true}));
 all('#cats button').forEach((b,i)=>b.setAttribute('aria-pressed',cats[i]===cat));
 const total=listing.reduce((sum,x)=>sum+x.ms.length,0);
 $('summary').textContent=listing.length+' ürün grubu'+(total&& !q?' · '+total+' model':'');
 $('cards').innerHTML=listing.slice(0,amount).map(({g,ms,model},i)=>{
  const [pic,caption]=modelImage(g,model);
  return '<article class="card"><button data-index="'+i+'" aria-label="'+esc(model||label(g.key))+' teknik bilgileri"><span class="image">'+photo(pic,caption,true)+'</span><span class="cardBody"><span class="flex"><strong>'+esc(model||label(g.key))+'</strong><small>'+(ms.length?ms.length+' model':'Seri')+'</small></span><span>'+g.title+'</span><span class="link flex">Detayları incele '+icon('arrow')+'</span></span></button></article>'
 }).join('')||'<div class="no"><h3>Eşleşen ürün bulunamadı</h3><p>Seri adını veya model kodunu kontrol edin.</p><button id="again" class="btn outline">Tüm ürünleri göster</button></div>';
 $('more').hidden=listing.length<=amount;$('more').innerHTML='Daha fazla göster'+icon('plus');
}
$('cards').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='again'){cat='Tümü';$('search').value='';amount=8;render();return}let x=listing[b.dataset.index];showProduct(x.g.key,x.model)};
$('order').onchange=render;$('search').oninput=()=>{amount=8;cat='Tümü';$('cats').scrollLeft=0;render()};
$('more').onclick=()=>{const was=amount;amount+=12;render();all('.card button')[was]?.focus({preventScroll:true})};render();
const dia=$('dialog'),box=$('modal');let backFn=null,origin=null;
function openBox(kicker,html,back=null){
 backFn=back;$('modalBack').hidden=!back;$('kicker').textContent=kicker;box.innerHTML=html;
 if(!dia.open){origin=document.activeElement;dia.showModal()}
 dia.scrollTop=0;$('close').focus({preventScroll:true});
}
$('modalBack').onclick=()=>backFn?.();$('close').onclick=()=>dia.close();
dia.addEventListener('click',e=>{if(e.target===dia){const b=dia.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dia.close()}});
dia.addEventListener('close',()=>{if(origin?.isConnected&&!dia.open)origin.focus({preventScroll:true});origin=null});
function quote(model='',kind='Fiyat teklifi'){
 origin=null;if(dia.open)dia.close();
 $('product').value=model;$('kind').value=kind;
 scrollToId('quote');$('kind').focus({preventScroll:true});
}
all('[data-quote]').forEach(b=>b.onclick=()=>quote(b.dataset.quote));all('[data-service]').forEach(b=>b.onclick=()=>quote('','Servis talebi'));
$('quote').onsubmit=e=>{
 e.preventDefault();
 const msg=['Merhaba Hava Teknik,', $('kind').value+' için yazıyorum.', $('customer').value.trim() && 'Ad / Firma: '+$('customer').value.trim(), $('product').value.trim() && 'Ürün: '+$('product').value.trim(),$('message').value.trim()].filter(Boolean).join('\n');
 window.open('https://wa.me/905541397903?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer');
};
const options=(ar,value)=>ar.map(m=>'<option'+(value===m?' selected':'')+'>'+esc(m)+'</option>').join('');
function table(h,rows){
 return '<div class="scroll"><table><thead><tr>'+h.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function pairs(stats,cl='kv'){return '<dl class="'+cl+'">'+Object.entries(stats).filter(([k,v])=>v).map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'}
const screwRow=(k,m)=>screw[k]?.find(r=>r[0]===m);
const flowVal=(k,r)=>Number(r[isVar(k)?2:1])*.06;
function flowText(k,r){return (isVar(k)?tr(r[1]*.06)+' – ':'')+tr(flowVal(k,r))}
function screwTable(k,m){
 const [,p,c,n,t,d,rows]=screwRow(k,m),v=isVar(k);
 const stats={'Motor gücü':tr(p)+' kW','Kontrol':c,'Tahrik':d,'Ses seviyesi':n?n+' dB(A)':'','Tank seçeneği':t?t+' L':''};
 const headings=['Basınç<br>bar(g)','FAD '+(v?'min – maks.':'')+'<br>l/sn','FAD<br>m³/dk','Ses<br>dB(A)'];
 return pairs(stats,'detailStats')+table(headings,rows.map(r=>[tr(r[0]),tr(r[1])+(v?' – '+tr(r[2]):''),flowText(k,r),r[3]||n||'—']))+'<p class="note">FAD, serbest hava verimidir. m³/dk değerleri katalogdaki l/sn değerlerinden dönüştürülmüştür. Çizgi, ilgili değerin belirtilmediğini gösterir.</p>';
}
const amountOf=str=>parseFloat(String(str).replace(',','.'));
function accessories(k,m,r){
 const p=+screwRow(k,m)[1],bar=+r[0],litresPerSecond=+r[isVar(k)?2:1];
 const dry=['FX','F','FD'].flatMap(key=>Object.entries(other[key]).map(([name,[d]])=>({
  key,name,ls:amountOf(d['Giriş debisi']),limit:amountOf(d['Azami giriş basıncı'])
 }))).filter(d=>d.ls>=litresPerSecond&&d.limit>=bar).sort((a,b)=>a.ls-b.ls)[0];
 const hourly=Math.round(litresPerSecond*3600);
 if(p>45)return {dry,hourly,bar};
 const litres=Math.ceil(hourly/60/7);
 const tank=Object.entries(other['Hava tankı']).map(([name,[d]])=>({
  key:'Hava tankı',name,size:amountOf(d['Hacim']),limit:amountOf(d['Basınç'])
 })).filter(t=>t.size>=litres&&t.limit>=bar).sort((a,b)=>a.size-b.size||a.limit-b.limit)[0];
 return {dry,hourly,bar,litres,tank};
}
function equipment(k,m,target,choice,remember,refresh){
 const root=$('kit'),[,power,,,,,rows]=screwRow(k,m);
 let current=rows.find(r=>+r[0]>=target)||rows[rows.length-1];
 const show=()=>{
  remember(choice,+current[0]);
  if(choice==='no'){
   root.innerHTML='<button class="kitLink" id="kitYes">Kurutucu ve tank seçeneklerini göster '+icon('arrow')+'</button>';
  }else if(choice==='ask'){
   root.innerHTML='<div class="kitAsk"><strong>'+esc(m)+' için kurutucu ve hava tankı önerisi ister misiniz?</strong><div class="modalActions"><button id="kitYes" class="btn primary">Evet, göster '+icon('arrow')+'</button><button id="kitNo" class="btn outline">Hayır</button></div></div>';
  }else{
   const {dry,hourly,bar,litres,tank}=accessories(k,m,current);
   const desc=m+' · '+tr(power)+' kW · '+tr(bar)+' bar(g)';
   const card=(title,item,key,id,sub)=>{
    const g=data.get(key),[pic,alt]=modelImage(g,item?.name||'');
    return '<button class="kitCard" id="'+id+'"><span class="thumb">'+photo(pic,alt)+'</span><span><small>'+title+'</small><b>'+esc(item?.name||'İletişime geçin')+'</b><span>'+sub+'</span></span>'+icon(item?'arrow':'up')+'</button>';
   };
   const tankNote=litres?(tank?'Hesaplanan hacim '+tr(litres)+' L':'Hesap sonucu '+tr(litres)+' L · Katalog dışı'):'45 kW üzeri için özel seçim';
   root.innerHTML='<div class="kitHead"><div><small>SİSTEM ÖNERİSİ</small><strong>'+esc(m)+' · '+tr(power)+' kW</strong><p class="note">Azami debi '+tr(hourly/60000,3)+' m³/dk · '+tr(hourly)+' L/saat</p></div>'+
    '<label>Katalog basıncı<select id="kitPressure">'+rows.map((r,i)=>'<option value="'+i+'" '+(current===r?'selected':'')+'>'+tr(r[0])+' bar(g)</option>').join('')+'</select></label></div>'+
    '<div class="kitGrid">'+card('Soğutmalı kurutucu',dry,dry?.key||'FD','kitDry',dry?'Nominal '+tr(dry.ls*.06)+' m³/dk · En çok '+tr(dry.limit)+' bar(g)':'Kapasiteyi birlikte belirleyelim')+
    card('Hava tankı',tank,'Hava tankı','kitTank',tankNote)+'</div>'+
    '<p class="note">'+(litres?'Dakikalık üretim '+tr(hourly/60)+' L ÷ 7 ≈ '+tr(litres)+' L. ':'')+'Ön seçimdir. Kurutucu için giriş ve ortam sıcaklığı ile çiğlenme noktasını, tank için tüketim profilini ve azami sistem basıncını teyit edin.</p>'+
    '<div class="modalActions kitFoot"><button class="kitLink" id="kitNo">Yalnızca kompresörü göster</button><button id="kitQuote" class="btn primary">Sistem için teklif al '+icon('up')+'</button></div>';
   $('kitPressure').onchange=e=>{current=rows[+e.target.value];show();$('kitPressure').focus({preventScroll:true})};
   const open=(item,subject)=>{
    if(!item){quote(desc+' · '+subject+' seçimi','Teknik bilgi');return}
    const y=dia.scrollTop;
    showProduct(item.key,item.name,()=>{refresh();dia.scrollTop=y});
   };
   $('kitDry').onclick=()=>open(dry,'Kurutucu');
   $('kitTank').onclick=()=>open(tank,'Hava tankı');
   $('kitQuote').onclick=()=>quote(desc+' + '+(dry?.name||'kurutucu seçimi')+' + '+(tank?'tank '+tank.name:'tank seçimi için destek'));
  }
  if($('kitYes'))$('kitYes').onclick=()=>{choice='yes';show();$('kitPressure').focus({preventScroll:true});root.scrollIntoView({block:'nearest'})};
  if($('kitNo'))$('kitNo').onclick=()=>{choice='no';show();$('kitYes').focus({preventScroll:true})};
 };
 show();
}

const picked=[];
function barUI(){
 $('compareBar').hidden=!picked.length;
 $('picked').textContent=picked.length+' model seçildi';$('compare').disabled=picked.length<2;
}
$('clear').onclick=()=>{picked.length=0;barUI()};
function showProduct(k,initial='',prev=null,variant=0,target=0,choice='ask'){
 const g=data.get(k),names=models(k);let m=names.includes(initial)?initial:(names[0]||''),v=variant;
 function refresh(){showProduct(k,m,prev,v,target,choice)}
 openBox(g.cat,'<div class="overview"><figure><button class="productPhoto" id="zoom" aria-label="Görseli büyüt"></button><figcaption id="caption"></figcaption></figure><div><h2 id="dlgTitle">'+label(k)+'</h2><h3>'+g.title+'</h3><p class="lead">'+g.desc+'</p><div id="choose"></div></div></div><div id="kit"></div><div id="details"></div><p class="tip">'+g.tip+'</p><p class="note">Görsel seri örneğidir. Teknik değerler donanım, üretim yılı ve çalışma koşullarına göre değişebilir. Sipariş öncesinde model koduyla teyit edin.</p><div id="modalActions" class="modalActions"></div>',prev);
 if(names.length){
  $('choose').innerHTML='<label class="field">Model seçin<select id="model">'+options(names,m)+'</select></label><div id="variants"></div><button id="add" class="compareBtn line"></button>';
  $('model').onchange=()=>{m=$('model').value;v=0;choice='ask';detail()};
 }
 function detail(){
  const [pic,caption]=modelImage(g,m);
  $('zoom').innerHTML=photo(pic,caption)+icon('zoom');$('caption').textContent='Atlas Copco · '+caption;
  $('zoom').onclick=()=>openBox(g.cat,'<h2 id="dlgTitle">'+caption+'</h2><img class="bigpic" alt="'+caption+'" src="ht-'+pic+'.webp">',refresh);
  if(!m){
   $('details').innerHTML='<p class="tip">Bu seri için model tablosu mevcut değil. Teknik föy ve kapasite seçeneklerini ekibimizden isteyebilirsiniz.</p>';
  }else{
   const records=other[k]?.[m]||[];
   const many=records.length>1;
   $('variants').innerHTML=many?'<label class="field altselect">Katalog kaydı<select id="varsel">'+records.map((r,n)=>'<option value="'+n+'" '+(v===n?'selected':'')+'>Seçenek '+(n+1)+' · '+esc(r['Giriş debisi']||r['Azami basınç']||Object.values(r)[0])+'</option>').join('')+'</select></label>':'';
   if(many)$('varsel').onchange=e=>{v=+e.target.value;detail();$('varsel').focus({preventScroll:true})};
   $('details').innerHTML='<div class="modelstrip"><h3>'+esc(m)+' · Teknik bilgiler</h3></div>'+(screw[k]?screwTable(k,m):pairs(records[v]))+(many?'<p class="note">Bu modelin birden fazla katalog kaydı bulunuyor. Seçilen donanımı teklif aşamasında doğrulayın.</p>':'');
   const idx=picked.findIndex(a=>a.k===k&&a.m===m&&a.v===v);
   $('add').disabled=idx===-1&&picked.length>=3;
   $('add').setAttribute('aria-pressed',idx!==-1);
   $('add').innerHTML=icon(idx<0?'plus':'check')+(idx>=0?'Karşılaştırmadan çıkar':picked.length>=3?'En fazla 3 model':'Karşılaştırmaya ekle');
   $('add').onclick=()=>{if(idx>=0)picked.splice(idx,1);else if(picked.length<3)picked.push({k,m,v,pic,caption});barUI();detail()};
  }
  if(screw[k])equipment(k,m,target,choice,(next,b)=>{choice=next;target=b},refresh);
  $('modalActions').innerHTML=(picked.length>=2?'<button class="btn outline" id="cmpNow">Karşılaştır ('+picked.length+')</button>':'')+'<button class="btn primary" id="ask">'+(m?'Teklif al':'Teknik bilgi iste')+icon('arrow')+'</button>';
  if($('cmpNow'))$('cmpNow').onclick=()=>comparison(refresh);
  $('ask').onclick=()=>quote('Atlas Copco '+(m||label(k))+(other[k]?.[m]?.length>1?' · Katalog seçeneği '+(v+1):''),m?'Fiyat teklifi':'Teknik bilgi');
 }
 detail();
}
function facts({k,m,v}){
 if(other[k])return other[k][m][v];
 const [,p,c,n,t,d,rows]=screwRow(k,m);
 return {'Motor gücü':tr(p)+' kW','Kontrol':c,'Tahrik':d,'Ses seviyesi':n?n+' dB(A)':'','Tank seçeneği':t?t+' L':'',...Object.fromEntries(rows.map(r=>['FAD · '+tr(r[0])+' bar(g)',flowText(k,r)+' m³/dk']))}
}
function comparison(prev=null){
 const stats=picked.map(facts);
 const labels=[...new Set(stats.flatMap(x=>Object.keys(x)))].filter(l=>stats.some(s=>s[l]));
 const nm=x=>esc(x.m)+(other[x.k]?.[x.m]?.length>1?' ('+(x.v+1)+')':'');
 openBox('Ürünler','<h2 id="dlgTitle">Model karşılaştırması</h2><p class="lead">Debileri aynı çalışma basıncında karşılaştırın. Boş alanlarda katalog değeri bulunmuyor.</p><div class="scroll tabular"><table><thead><tr><th>Özellik</th>'+picked.map((x,i)=>'<th><button data-pick="'+i+'"><span class="thumb">'+photo(x.pic,x.caption)+'</span>'+nm(x)+'</button></th>').join('')+'</tr></thead><tbody>'+labels.map(l=>'<tr><th scope="row">'+esc(l)+'</th>'+stats.map(x=>'<td>'+esc(x[l]||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><div class="modalActions"><button id="empty" class="btn outline">Seçimi temizle</button><button id="ask" class="btn primary">Teklif al '+icon('up')+'</button></div>',prev);
 all('[data-pick]').forEach(b=>b.onclick=()=>{let x=picked[b.dataset.pick];showProduct(x.k,x.m,null,x.v)});
 $('empty').onclick=()=>{picked.length=0;barUI();dia.close()};
 $('ask').onclick=()=>quote(picked.map(x=>x.m+(other[x.k]?.[x.m]?.length>1?' (Seçenek '+(x.v+1)+')':'')).join(' / '));
}
$('compare').onclick=()=>comparison();
function finder(bar=8,q='3,5',drive='all'){
 openBox('Kompresör seçimi','<h2 id="dlgTitle">İhtiyaca göre model bul</h2><p class="lead">G ve GA ailesindeki 56 vidalı kompresörü basınç ve debiyle ön elemeden geçirin.</p><form id="criteria" class="fields"><label>Hat basıncı (bar)<input type="text" class="input" inputmode="decimal" maxlength="6" id="pressure" value="'+esc(bar)+'"></label><label>Gerekli debi (m³/dk)<input type="text" class="input" inputmode="decimal" maxlength="9" id="capacity" value="'+esc(q)+'"></label><label class="wide">Tahrik tipi<select id="drive"><option value="all">Tüm seçenekler</option><option value="var">Değişken devirli</option><option value="fix">Sabit devirli</option></select></label></form><div id="matches" aria-live="polite"></div><div class="modalActions"><button class="btn primary" id="sizingAsk">Uzmandan destek al '+icon('arrow')+'</button></div>');
 $('drive').value=drive;
 function refresh(){
  const bp=$('pressure').value.trim(),fr=$('capacity').value.trim(),dr=$('drive').value;
  const b=Number(bp.replace(',','.')),q=Number(fr.replace(',','.')),res=[];
  $('sizingAsk').onclick=()=>quote(b>0&&q>0?tr(b)+' bar · '+tr(q)+' m³/dk':'Kompresör seçimi','Teknik bilgi');
  if(!(b>=4&&b<=13&&q>0&&Number.isFinite(q))){$('matches').innerHTML='<p class="tip">4 ile 13 bar arasında bir basınç ve sıfırdan büyük bir debi girin.</p>';return}
  for(const [k,ar] of Object.entries(screw)){
   if(dr==='var'&&!isVar(k)||dr==='fix'&&isVar(k))continue;
   for(const [m,p,,,,,rows] of ar){
    const r=rows.filter(r=>+r[0]>=b).sort((a,b)=>a[0]-b[0])[0];
    if(!r)continue;
    const max=flowVal(k,r);
    if(max+1e-7>=q)res.push({k,m,p:+p,r,max});
   }
  }
  res.sort((a,b)=>a.p-b.p||a.max-b.max);
  $('matches').innerHTML='<h3>'+(res.length?res.length+' aday model':'Bu koşullarda eşleşme yok')+'</h3><p class="note">İstenen basınca eşit veya daha yüksek ilk katalog noktasındaki azami debi esas alınır. Güç sırasına göre listelenir. Hat kayıpları ve kapasite payı dahil değildir.</p>'+res.map(({k,m,p,r},i)=>{
   const [pic,capt]=modelImage(data.get(k),m);
   return '<button class="row" data-match="'+i+'"><span class="thumb">'+photo(pic,capt,true)+'</span><span><b>'+esc(m)+' · '+tr(p)+' kW</b><small>'+tr(r[0])+' bar(g) · '+flowText(k,r)+' m³/dk</small></span>'+icon('arrow')+'</button>'
  }).join('');
  all('[data-match]').forEach((b,i)=>b.onclick=()=>{const {k,m,r}=res[i];const y=dia.scrollTop;showProduct(k,m,()=>{finder(bp,fr,dr);dia.scrollTop=y},0,+r[0]);
   const edge=$('kit').getBoundingClientRect().bottom-dia.getBoundingClientRect().bottom;
   if(edge>0)dia.scrollTop=edge+14;
  });
 }
 $('criteria').onsubmit=e=>{e.preventDefault();refresh()};$('criteria').oninput=refresh;refresh();
}
$('finder').onclick=()=>finder();
const parts=[
 ['Açık kabin','vida','GA serisi ön görünüm','Kompresör gövdesi içinde hava üretimi, yağ ayırma ve kontrol bileşenleri birlikte yer alır. Parça konumları modele göre değişir.'],
 ['Kontrol paneli',460,'Elektronikon kontrol paneli','Çıkış basıncını, sıcaklığı, çalışma saatini ve uyarıları izler. Servis talebinde ekrandaki kodu iletebilirsiniz.'],
 ['Vida grubu',466,'Vidalı kompresörün rotorları','İç içe dönen iki rotor hava hacmini küçülterek basıncı yükseltir. Rotorlar, sıkıştırma elemanının merkezinde yer alır.'],
 ['Yağ filtresi',133,'Atlas Copco yağ filtresi','Yağ devresindeki parçacıkları tutarak vida grubu ve yatakları korumaya yardımcı olur.'],
 ['Separatör tankı','vida','Açık kabinde separatör grubu','Yağ enjeksiyonlu kompresörde hava ve yağ karışımı burada ayrılır. Ayrılan yağ tekrar yağ devresine döner.'],
 ['Hava filtresi',43,'Kompresör bakım seti ve filtreler','Emiş havasındaki tozu tutar. Filtrenin kirlenmesi emiş kaybını ve makinenin enerji tüketimini artırabilir.'],
 ['Kondens tahliyesi','ewd','EWD elektronik tahliye','Hava soğuduğunda biriken sıvıyı sistemden uzaklaştırır. Tıkanma veya kaçak, hava kalitesini ve verimi etkiler.'],
 ['Kurutucu',409,'F 60 kurutucu iç görünümü','Soğutma ve ayırma ile hattan geçen su buharını azaltır. Kurutucu entegre veya bağımsız olabilir.'],
 ['İnverter',537,'NEOS sürücü','Değişken devirli sistemlerde motor hızını hava talebine göre düzenler.'],
 ['Yan görünüm','ic','GA serisi kabin detayı','Kabin tasarımı soğutma havasının geçişini ve bakım erişimini belirler. Gerçek yerleşim makinenin versiyonuna bağlıdır.']
];
function inside(){
 openBox('Teknik inceleme','<h2 id="dlgTitle">Kompresörün iç yapısı</h2><p class="lead">Bir bileşen seçin. Fotoğraflar farklı makine ve donanım örneklerini gösterir.</p><div class="partlayout"><div class="partList">'+parts.map(([n],i)=>'<button><b>'+String(i+1).padStart(2,'0')+'</b>'+n+'</button>').join('')+'</div><div id="part"></div></div>');
 const buttons=all('.partList button');
 function select(i){
  const [name,pic,desc,tip]=parts[i];
  buttons.forEach((b,n)=>{b.classList.toggle('active',n===i);b.setAttribute('aria-pressed',n===i)});
  $('part').innerHTML='<figure><div class="partImage">'+photo(pic,desc)+'</div><figcaption>'+desc+'</figcaption></figure><h3>'+name+'</h3><p>'+tip+'</p>';
 }
 buttons.forEach((b,i)=>b.onclick=()=>{select(i);b.scrollIntoView({block:'nearest',inline:'center'})});select(0);
}
$('inside').onclick=inside;
$('credit').onclick=()=>openBox('Hava Teknik','<h2 id="dlgTitle">Görseller ve teknik bilgiler</h2><div class="facts"><p>Atlas Copco ürün ve uygulama görselleri üreticinin ürün sayfaları ile resmi broşürlerinden alınmıştır. Şube ve açık kabin fotoğrafları Hava Teknik arşivindendir. Marka ve görsellerin hakları ilgili sahiplerine aittir.</p><p>Teknik kayıtlar Hava Teknik ürün kataloğuna dayanır. Her modelin yanında kullanılan seri görseli seçilen modelin birebir fotoğrafı olmayabilir. Nihai seçim için güncel teknik föyü isteyin.</p><p>Bağımsız tasarım prototipi · Hava Teknik Antalya</p><a class="textLink" download href="kaynaklar.json">Görsel kaynak listesini indir (JSON)</a></div>');
all('#serviceList details').forEach(d=>d.ontoggle=()=>{if(d.open)all('#serviceList details').forEach(o=>{if(o!==d)o.open=false})});
$('calc').onsubmit=e=>e.preventDefault();
function calc(){
 const [kw,h,pr,air,s]=['kw','hours','price','fad','saving'].map(k=>$(k).valueAsNumber);
 $('savingOut').textContent='%'+s;
 if(!$('calc').checkValidity()){$('savingPanel').innerHTML='<p>Güç, süre ve fiyat için geçerli değerler girin. Debi pozitif olmalı ve çalışma süresi 8.760 saati geçmemelidir.</p>';return}
 const kwh=kw*h,tl=kwh*pr,rate=1-s/100;
 $('savingPanel').innerHTML='<span>Yıllık tasarruf senaryosu</span><strong>'+tr(tl*s/100,2)+' TL</strong><div class="flex"><span>Mevcut · '+tr(kwh,1)+' kWh</span><b>'+tr(tl,2)+' TL</b></div><div class="scale"><b style="transform:scaleX('+(kwh?1:0)+')"></b></div><div class="flex"><span>Yeni · '+tr(kwh*rate,1)+' kWh</span><b>'+tr(tl*rate,2)+' TL</b></div><div class="scale alt"><b style="transform:scaleX('+(kwh?rate:0)+')"></b></div><p>Mevcut hava maliyeti · '+(h?tr(kw*pr/(air*60),3,3)+' TL/m³':'—')+'</p><p class="energyDetails">Hava üretimi · '+tr(air*60,1)+' m³/sa · '+tr(air*60*h,1)+' m³/yıl<br>Özgül tüketim · '+tr(kw/(60*air),3,3)+' kWh/m³</p>';
}
$('calc').oninput=calc;calc();
// Eğitim düzeneği. Serbest hava dengesi ile yaklaşık izotermal dolum.
// 500 L tank, 1 bar mutlak referans. Akış m³/dk, zaman saniye.
let pressure=6,rpm=0,enabled=true,paused=reduced,jet=0,rest=false,seen=false,lastPaint=0;
const plant=$('plant'),pauseButton=$('motion'),runButton=$('run'),gun=$('gun');
new IntersectionObserver(([e])=>seen=e.isIntersecting).observe(plant);
function state(){
 pauseButton.innerHTML=icon(paused?'play':'pause');pauseButton.setAttribute('aria-label',paused?'Simülasyonu oynat':'Simülasyonu duraklat');
 runButton.innerHTML=icon(enabled?'stop':'play')+(enabled?'Kompresörü durdur':'Kompresörü aç');
 gun.classList.toggle('active',jet>0);plant.classList.toggle('spray',jet>0&&pressure>.02);
 gun.innerHTML=icon('wind')+(jet>0?'Tabancayı kapat':'Hava tabancası');
 plant.classList.toggle('paused',paused);paint();
}
$('switch').onclick=()=>{
 const flow=$('loop').hidden;
 $('rig').hidden=flow;$('loop').hidden=!flow;
 $('switch').setAttribute('aria-pressed',flow);
 $('switch').innerHTML=(flow?'Makine görünümüne dön':'Hava ve yağ devresini göster')+icon('layers');
};
let spin=0;
function paint(){
 $('dialFill').setAttribute('stroke-dasharray',Math.min(100,pressure*10)+' 100');
 $('needle').setAttribute('transform','rotate('+(pressure*20.6-103)+' 56 52)');
 const q=rpm/3000*4.2;
 $('bar').textContent=tr(pressure,2,2);$('rpm').textContent=tr(Math.round(rpm),0);$('air').textContent=tr(q,2,2);
 $('percent').textContent='%'+$('demand').value;
 $('mode').textContent=paused?'Duraklatıldı':!enabled?'Kapalı':rest?'Beklemede':jet>0?'Hava kullanımı':Math.abs(pressure-8)<.06?'Dengede':'Dolum';
 for(const [id,val] of [['bp',pressure/8],['rp',rpm/3000],['ap',q/4.2]])$(id).style.transform='scaleX('+Math.min(1,val)+')';
 plant.classList.toggle('stopped',rpm<35);
 plant.classList.toggle('spray',jet>0&&pressure>.02);
 plant.style.setProperty('--flow',(1.35-rpm/3000)+'s');
}
function step(dt){
 const load=Number($('demand').value)/100;
 if(!$('loop').hidden&&!reduced){
  spin=(spin+rpm*dt*.082)%360;
  $('rot1').setAttribute('transform','rotate('+spin+' 157 68)');
  $('rot2').setAttribute('transform','rotate('+(45-spin)+' 196 68)');
 }
 if(jet>0){jet=Math.max(0,jet-dt);if(!jet)state()}
 if(pressure<7.6)rest=false;
 if(pressure>=8&&load<.18&&jet<=0)rest=true;
 const demand=load*4.0+(jet?3.6:0);
 const speed=enabled&&!rest?Math.max(.18,Math.min(1,demand/4.2+(8-pressure)*1.3)):0;
 rpm+=(3000*speed-rpm)*(1-Math.exp(-dt*2.4));
 if(rpm<.8)rpm=0;
 pressure=Math.max(0,Math.min(8.08,pressure+(rpm/3000*4.2-demand)*dt/(60*.5)));
}
runButton.onclick=()=>{enabled=!enabled;paused=false;rest=false;state()};
pauseButton.onclick=()=>{paused=!paused;state()};
$('reset').onclick=()=>{pressure=6;rpm=0;enabled=true;rest=false;jet=0;$('demand').value='45';paused=reduced;state()};
$('demand').oninput=()=>{if(paused){paused=false;state()}paint()};
gun.onclick=()=>{paused=false;jet=jet>0?0:5;if(jet>0)rest=false;state()};
all('.rig button').forEach(b=>b.onclick=()=>showProduct(b.dataset.key,b.dataset.key==='VSD'?'GA 22 VSD':''));
state();
const progressEl=document.querySelector('.progress b');
function frame(time){
 const dt=Math.min(100,Math.max(0,time-t0));t0=time;
 if(!document.hidden&&!dia.open){
  if(visibleHero){
   tick+=dt;if(tick>=slideDuration)slide(sn+1);
   progressEl.style.transform='scaleX('+(tick/slideDuration)+')';
  }
  if(seen&&!paused){step(dt/1000);if(time-lastPaint>100){paint();lastPaint=time}}
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
