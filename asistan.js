'use strict';
(()=>{
const mark='<span class="htMark"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.3" aria-hidden="true"><path d="M3 12h10a4 4 0 1 0-4-4M3 17h21a4 4 0 1 0-4-4M6 22h9a3 3 0 1 1-3 3"/><path d="M24 3v5M21.5 5.5h5M25 22v6M22 25h6"/></svg></span>';
const camera='<i><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/></svg></i>';
document.body.insertAdjacentHTML('beforeend',
 '<button id="htLaunch" aria-haspopup="dialog" aria-controls="htChat">'+mark+'<span>Teknik Asistan</span></button>'+
 '<dialog id="htChat" aria-labelledby="htName"><div class="htTop">'+mark+'<div><h2 id="htName">Hava Teknik AI</h2><small>Basınçlı hava asistanı</small></div>'+
 '<button id="htClear" class="htIcon" aria-label="Sohbeti temizle" title="Sohbeti temizle">'+icon('reset')+'</button><button id="htClose" class="htIcon" aria-label="Asistanı kapat">'+icon('close')+'</button></div>'+
 '<div id="htFeed" role="log" aria-label="Görüşme" aria-live="polite"></div>'+
 '<div id="htBottom"><div id="htStatus" role="status"></div><form id="htSend"><input type="file" id="htCamera" accept="image/png,image/jpeg,image/webp">'+
 '<button id="htPhoto" class="htIcon" type="button" aria-label="Etiket veya panel fotoğrafı oku" title="Etiket veya panel fotoğrafı oku">'+camera+'</button>'+
 '<textarea id="htText" rows="1" aria-label="Teknik sorunuzu yazın" maxlength="550" placeholder="Sorunuzu yazın…"></textarea>'+
 '<button class="htIcon" id="htSubmit" aria-label="Gönder">'+icon('arrow')+'</button></form><p>Yanıtlar ön bilgi içindir. Fotoğraflar cihazınızda okunur.</p></div></dialog>');
const chat=$('htChat'),feed=$('htFeed'),field=$('htText'),launch=$('htLaunch');
let ctx={},ocrJob=0,worker;
launch.setAttribute('aria-label','Teknik Asistan');
function compact(){launch.classList.toggle('htSmall',scrollY>105)}
addEventListener('scroll',compact,{passive:true});compact();
const fold=s=>s.toLowerCase().replace(/[ıİ]/g,'i').replace(/ˢ/g,'s').replace(/⁺/g,'+').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/³/g,'3');
const examples={
 find:'kompresör seçimi|hangi kompresörü almalıyım|makine tavsiyesi|kompresor lazim|hava ihtiyacım var|kompresör öner|kaç kw gerekir|model bul|atölyeme hava lazım|makina arıyorum|hangi model uygun|kompresör satın almak istiyorum|debi basınç ihtiyacı',
 kit:'kurutucu|dryer|tank|kurutucu öner|hava tankı|kurutucu kapasitesi|hava deposu|kaç litre tank gerekir|tank hacmi|hangi kurutucuyu seçmeliyim|ekipman öner',
 service:'servis|servis çağır|usta arıyorum|teknik destek|servis talebi|yerinde inceleme|servise ulaş|servis istiyorum|teknisyen gelsin',
 price:'fiyat|kaç lira|fiyatı nedir|ne kadar tutar|fiyat teklifi|teklif al|satın al|kaç para|stok var mı',
 energy:'enerji|elektrik sarfiyatı|kaç tl yakar|enerji hesabı|tüketim hesapla|kaç kwh harcar|yıllık elektrik maliyeti|elektrik faturası|elektrik ne kadar yakar|enerji tasarrufu',
 care:'periyodik bakım|bakım zamanı|bakım hesabı|bakıma kaç saat kaldı|yağ değişim zamanı|filtre değişimi|bakım periyodu|bakım süresi|bakım aralığı',
 hot:'aşırı ısınma|çok ısınıyor|hararet yapıyor|kompresör sıcaklığı yüksek|yüksek sıcaklık|yüksek ısı|sıcaklıktan duruyor|sıcaklık artıyor|ısı yükseliyor|high temperature|hararet|ısınma sorunu',
 low:'basınç düşüyor|basınç düşük|basınç yükselmiyor|hava basmıyor|hava üretmiyor|yüklemiyor|basınç yetersiz|hava yetişmiyor|basınç kaybı|hava kaçağı|basınç tutmuyor|hava yetmiyor',
 wet:'hattımda su var|kurutucu su veriyor|hava hattından su geliyor|çiğlenme noktası yükseldi|nem sorunu|su atıyor|hava nemli|kurutmuyor|çiy noktası yüksek',
 fault:'hata kodu|alarm|arıza|çalışmıyor|stop ediyor|duruyor|arıza kodu|motor aşırı yük|sürücü hatası|fault|hata veriyor|devreye girmiyor|arıza desteği|inverter arızası|ses yapıyor|titreşim var|yağ kaçırıyor',
 contact:'telefon numaranız|adres|neredesiniz|iletişim|konum|whatsapp|sizi aramak istiyorum|antalya ofis|telefon',
 vsd:'vsd nedir|inverter ne işe yarar|sabit devir ile farkı nedir|değişken devir ne demek|vsd farkı',
 photo:'fotoğraf yükle|etiket oku|foto atmak istiyorum|resim gönder|panel fotoğrafı',
 hello:'merhaba|selam|günaydın|iyi günler|selamün aleyküm|yardım|neler yapabilirsin|teşekkürler|sağ ol'
};
// Character n-gram TF-IDF with distance-weighted nearest neighbours.
function fit(samples){
 const docs=[],freq=new Map();
 function grams(s){
  const g=new Set();
  for(const w of fold(s).match(/[a-z]+/g)||[]){
   if(w.length<2)continue;
   g.add('='+w);
   const t=' '+w+' ';
   for(let i=0;i<t.length-2;i++)g.add(t.slice(i,i+3));
  }
  return g;
 }
 for(const [label,lines] of Object.entries(samples))for(const line of lines.split('|')){
  const g=grams(line);docs.push({label,g});
  g.forEach(x=>freq.set(x,(freq.get(x)||0)+1));
 }
 const weight=x=>Math.log(1+docs.length/(freq.get(x)||1))**2;
 const size=g=>Math.sqrt([...g].reduce((a,x)=>a+weight(x),0));
 docs.forEach(d=>d.len=size(d.g));
 return s=>{
  const q=grams(s),len=size(q);if(!len)return '';
  const near=docs.map(({label,g,len:d})=>[label,[...g].reduce((a,x)=>q.has(x)?a+weight(x):a,0)/(len*d)]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  if(near[0][1]<.36)return '';
  const scores={};
  for(const [k,v] of near)scores[k]=(scores[k]||0)+v**3;
  return Object.keys(scores).sort((a,b)=>scores[b]-scores[a])[0];
 };
}
const intent=fit(examples);
const alarmURL='https://www.atlascopco.com/tr-tr/compressors/air-compressor-blog/elektronikon-alarms-and-fault-codes';
const serviceURL='https://www.atlascopco.com/en-uk/compressors/air-compressor-blog/air-compressor-troubleshooting';
function node(tag,cls,text,host=feed){
 const el=document.createElement(tag);el.className=cls;el.textContent=text;host.append(el);return el;
}
function end(){feed.scrollTop=feed.scrollHeight}
function reply(text,url){
 const b=node('div','htReply',text);
 if(url){const a=node('a','','Atlas Copco teknik rehberi ↗',b);a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
 end();
}
function buttons(list,home=false){
 const box=node('div',home?'htChoices htStart':'htChoices','');
 for(const [title,fn,ic] of list){
  const b=node('button',ic==='go'?'htGo':'',title,box);
  if(ic&&ic!=='go')b.insertAdjacentHTML('afterbegin',icon(ic));
  b.onclick=()=>{if(fn==='photo'){pickPhoto();return}if(typeof fn==='string')ask(title,fn);else fn()};
 }
 end();
}
function optionsHome(){
 buttons([['Kompresör seç','find','sliders'],['Kurutucu ve tank','kit','layers'],['Arıza desteği','fault','wind'],['Bakım zamanı','care','reset'],['Enerji hesabı','energy','play'],['Servise ulaş','service','tel']],true);
}
function start(){
 ctx={};feed.replaceChildren();field.value='';field.style.height='';
 reply('Merhaba, ben Hava Teknik’in dijital asistanıyım. Hangi konuda yardımcı olayım?');
 optionsHome();
 node('p','htHint','Örnek sorular');
 buttons([['8 bar, 3,5 m³/dk için hangi model?','find'],['GA 22 için hangi kurutucu uygun?','kit'],['Kompresörüm çok ısınıyor','hot']]);
 feed.scrollTop=0;
}
function leave(fn){chat.close();fn()}
function draft(kind,model='',note=''){
 const summary=[note,...(kind==='Servis talebi'?[ctx.issue,ctx.details]:[])].filter(Boolean).join('\n').slice(0,760);
 leave(()=>{
  quote(model||ctx.item?.m||'',kind);
  if(summary&&!$('message').value.includes(summary))$('message').value=[$('message').value,summary].filter(Boolean).join('\n').slice(0,900);
 });
}
const tech=(kind='Servis talebi')=>['Servis formunu aç',()=>draft(kind),'go'];
const contact=()=>['İletişim bilgileri',()=>leave(()=>scrollToId('iletisim'))];
function product(k,m,bar=0,kit=false){
 const g=data.get(k),[pic,caption]=modelImage(g,m);
 const b=node('button','htItem','');
 b.innerHTML=photo(pic,caption)+'<span><b>'+esc(m||label(k))+'</b><small>'+esc(g.title)+' · İncele</small></span>'+icon('up');
 b.onclick=()=>leave(()=>showProduct(k,m,null,0,bar,kit?'yes':'ask'));end();
}
const inventory=series.flatMap(g=>models(g.key).map(m=>({k:g.key,m,id:norm(m)}))).sort((a,b)=>b.id.length-a.id.length);
function identify(s){
 const code=fold(s).replace(/(\d)\s+(?=\d)/g,'$1|').replace(/[^a-z0-9+|]/g,'');
 const exact=inventory.find(x=>x.id===code);
 if(exact)return exact;
 const token=fold(s).match(/\b(ga|g|fx|fd|f|aq|sf|sfe|lt|lf|cd|bd|osc|ngp|ngm|ogp|pd|qd|dd|ud)\s*[- ]?\s*\d+(?:[.,]\d+)?l?(?:\s*vsd(?:s|\+)?|\s*\+|\s*\(1ph\))?(?![\d])/);
 if(token)return inventory.find(x=>x.id===norm(token[0]))||{unknown:token[0].toUpperCase()};
}
const val=x=>Number(String(x).replace(',','.'));
function dataFrom(s){
 const n=fold(s),get=re=>{const a=n.match(re);return a?val(a[1]):undefined};
 let flow=get(/(-?\d+(?:[.,]\d+)?)\s*(?:m3|metrekup|metre kup)/);
 const l=get(/(-?\d+(?:[.,]\d+)?)\s*(?:l|litre)\s*\/?\s*(?:sn|saniye|s\b|dk|dakika)/);
 if(flow!=null&&/m3\s*\/\s*(?:h|sa)|saatte|saatlik/.test(n))flow/=60;
 if(flow==null&&l!=null)flow=l*(/\/\s*s|saniye/.test(n)?.06:.001);
 return {bar:get(/(-?\d+(?:[.,]\d+)?)\s*bar/),flow,kw:get(/(-?\d+(?:[.,]\d+)?)\s*(?:kw(?!h)|kilovat)/),h:get(/(-?\d+(?:[.,]\d+)?)\s*(?:saat|saatlik|h\b)/),price:get(/(-?\d+(?:[.,]\d+)?)\s*(?:tl|lira|₺)/)};
}

function system(item,bar){
 const {k,m}=item;ctx.item=item;
 if(!screw[k]){
  reply('Bu model için otomatik eşleştirme yok. Katalog kaydını açabilir veya teknik bilgi isteyebilirsiniz.');
  product(k,m);buttons([['Teknik bilgi iste',()=>draft('Teknik bilgi',m)]]);return;
 }
 const [,p,,,,,rows]=screwRow(k,m);
 if(bar==null){
  ctx.wait='kitBar';
  reply(m+' için hangi basınçta çalışıyorsunuz? Katalogdaki bir değeri seçin veya hat basıncını bar olarak yazın.');
  buttons(rows.map(r=>[tr(r[0])+' bar',()=>ask(tr(r[0])+' bar','kit')]));return;
 }
 const row=rows.find(r=>+r[0]>=bar);
 if(bar<4||!row){ctx.wait='kitBar';reply(m+' için bu basınçta otomatik seçim yapamıyorum. 4 ile '+tr(rows.at(-1)[0])+' bar arasında bir değer yazın.');buttons([contact()]);return}
 ctx.wait='';ctx.bar=bar;
 const a=accessories(k,m,row);
 const dy=a.dry?.name,ta=a.tank?.name;
 const info=m+' · '+tr(p)+' kW\n'+(a.bar!==bar?'İstenen '+tr(bar)+' bar. Bir üst katalog noktası kullanıldı.\n':'')+tr(a.bar)+' bar(g) basınçta azami '+tr(a.hourly/60000,3)+' m³/dk';
 const tank=+p>45?'Hava tankı için iletişime geçin. 45 kW üzerinde projeye özel seçim yapıyoruz.':(ta?'Hava tankı • '+ta+'\n'+tr(a.hourly/60)+' L ÷ 7 ≈ '+tr(a.litres)+' L.':'Tank hacmi için teknik destek alın.');
 reply(info+'\n\nKurutucu • '+(dy||'Teknik seçim gerekli')+'\n'+tank+'\n\nKatalog ön seçimidir. Sıcaklık, çiğlenme noktası, tüketim ve azami basınç teyit edilmelidir.');
 product(k,m,bar,true);
 buttons([['Sistem teklifi al',()=>draft('Fiyat teklifi',m+' + '+(dy||'kurutucu')+' + '+(ta||'tank seçimi'),info),'go'],[+p>45?'Tank için iletişime geçin':'Başka basınç',()=>+p>45?draft('Teknik bilgi',m,info+'\nHava tankı seçimi'):system(item)]]);
}
function finderChat(d,s){
 const {bar,flow,kw}=d;
 if(bar!=null&&!(bar>=4&&bar<=13)){ctx.bar=undefined;ctx.wait='bar';reply('Model bul 4–13 bar aralığını kapsıyor. Hat basıncını bu aralıkta yazın veya teknik destek alın.');buttons([contact()]);return}
 if(flow!=null&&!(flow>0)){ctx.flow=undefined;ctx.wait='flow';reply('Debiyi sıfırdan büyük bir değer olarak m³/dk cinsinden yazın.');return}
 if(kw!=null&&kw<=0){reply('Motor gücünü pozitif bir değer olarak kW cinsinden yazın.');return}
 Object.assign(ctx,{bar,flow,kw,drive:/sabit devir/.test(s)?'fix':/vsd|degisken devir|inverter/.test(s)?'var':ctx.drive||'all'});
 if(bar==null){ctx.wait='bar';reply('Hattınız kaç bar basınç istiyor? Örneğin 8 bar.');buttons(['7','8','10','13'].map(x=>[x+' bar',()=>ask(x+' bar','find')]));return}
 if(flow==null){ctx.wait='flow';reply('Gerekli hava debisini m³/dk olarak yazın. Örneğin 3,5.');buttons([['Debiyi bilmiyorum',()=>draft('Teknik bilgi','','Debi tespiti istiyorum. Hat basıncı '+tr(bar)+' bar.')]]);return}
 ctx.wait='';ctx.item=null;
 const rows=[];
 for(const [k,ms] of Object.entries(screw)){
  if(ctx.drive==='fix'&&isVar(k)||ctx.drive==='var'&&!isVar(k))continue;
  for(const [m,p,,,,,rs] of ms){
   const r=rs.find(r=>+r[0]>=bar);
   if(r&&flowVal(k,r)+1e-7>=flow&&(kw==null||+p===kw))rows.push({k,m,p:+p,r,max:flowVal(k,r)});
  }
 }
 rows.sort((a,b)=>a.p-b.p||a.max-b.max);
 const note=tr(bar)+' bar · '+tr(flow,3)+' m³/dk'+(kw?' · '+tr(kw)+' kW':'');
 reply(rows.length?note+' için '+rows.length+' aday buldum. '+(rows.length>3?'En düşük güçten başlayarak ilk üçünü gösteriyorum. ':'')+'Katalog basıncındaki azami debiyi esas aldım. Hat kayıpları dahil değil.':note+' için G ve GA kataloğunda eşleşme bulamadım.');
 for(const item of rows.slice(0,3)){
  const {k,m,p,r,max}=item;
  const b=node('button','htItem','');
  b.innerHTML=photo(...modelImage(data.get(k),m))+'<span><b>'+esc(m)+' · '+tr(p)+' kW</b><small>'+tr(r[0])+' bar(g) · '+tr(max,3)+' m³/dk</small></span>'+icon('arrow');
  b.onclick=()=>{ctx.item=item;leave(()=>showProduct(k,m,null,0,+r[0]))};
 }
 buttons([...(rows.length?[[rows[0].m+' için kurutucu ve tank',()=>system(rows[0],bar),'go']]:[]),['Model bul',()=>leave(()=>finder(bar,tr(flow,3),ctx.drive))],['Teknik bilgi iste',()=>draft('Teknik bilgi','Kompresör seçimi',note)]]);
}
function energy(d){
 const tests=[['kw','Ortalama çekilen güç kaç kW? Örneğin 22.',100000],['h','Kaç saatlik çalışmayı hesaplayalım? Örneğin yılda 6000 saat.',8760],['price','Elektriğin kWh fiyatı kaç TL? Örneğin 4,5.',10000]];
 for(const [key,msg,max] of tests){
  if(!(d[key]>0&&d[key]<=max)){ctx.energy={...d,[key]:undefined};ctx.wait=key;reply((d[key]!=null?'0 ile '+tr(max)+' arasında pozitif bir sayı gerekli. ':'')+msg);return}
 }
 const {kw,h,price}=d;ctx.wait='';ctx.energy=null;
 reply(tr(kw)+' kW × '+tr(h)+' saat = '+tr(kw*h)+' kWh\n'+tr(price)+' TL/kWh ile yaklaşık '+tr(kw*h*price)+' TL.\n\nBu hesap sabit ortalama güç varsayar. Etiket gücü gerçek tüketimden farklı olabilir.');
 buttons([['Yıllık senaryoda incele',()=>leave(()=>{for(const k of ['kw','hours','price'])$(k).value=({kw,hours:h,price})[k];calc();scrollToId('enerji')})],['Yeni hesap',()=>ask('Enerji hesabı','energy')]]);
}
function care(n){
 const qs=['Son bakımdan bu yana kaç saat çalıştı? Toplam sayaç yerine bakımdan sonra geçen süreyi yazın.','Kılavuzda bu bakım için belirtilen aralık kaç saat?'];
 const step=ctx.wait==='interval'?1:0;
 if(n==null||!Number.isFinite(n)||n<0||step&&n===0){ctx.wait=step?'interval':'elapsed';reply(qs[step]);buttons([['Servisten öğren',()=>draft('Bakım randevusu')]]);return}
 if(!step){ctx.elapsed=n;ctx.wait='interval';reply(qs[1]);return}
 const gap=n-ctx.elapsed;ctx.wait='';
 const result=(gap>0?'Bakıma '+tr(gap)+' çalışma saati kaldı.':gap<0?'Bakım aralığı '+tr(-gap)+' saat aşılmış.':'Bakım saati geldi.')+' Takvim sınırı daha önce doluyorsa onu esas alın.';
 reply(result);buttons([['Bakım randevusu iste',()=>draft('Bakım randevusu','',result),'go']]);
}
const warnings={
 hot:'Yüksek sıcaklıkta yetersiz havalandırma, kirli soğutucu veya fan sorunu etkili olabilir. Ekrandaki sıcaklık kaç °C? Uyarı yükte mi, boşta mı geliyor?',
 low:'Talep üretimi aşıyor olabilir. Hat kaçakları ve filtre kısıtlaması da basıncı düşürebilir. Hedef ve ekranda görülen basınç kaç bar?',
 wet:'Kurutucu giriş sıcaklığı, hava debisi ve kondens tahliyesi incelenmeli. Kurutucu modeli ve ekrandaki çiğlenme noktası nedir?',
 fault:'Alarm kodları modele ve kontrol ünitesine göre değişir. Marka, model ve ekrandaki tam alarm metnini yazın. Kamera simgesiyle panel yazısını da okuyabilirsiniz.'
};
function fault(kind,text){
 ctx.issue=text;ctx.details='';ctx.wait='details';
 reply(warnings[kind]+'\n\nBu bir ön değerlendirme. Korumaları devre dışı bırakmayın. Tekrarlayan duruşlarda yetkili servise başvurun.',kind==='wet'||kind==='low'?serviceURL:alarmURL);
 buttons([['Panel fotoğrafı oku','photo'],tech(),contact()]);
}
function ask(text,force=''){
 text=text.trim().slice(0,550);if(!text)return;
 node('div','htMine',text);
 if(force&&['find','energy','care','fault','hot','low','wet'].includes(force)&&!(/^\d/.test(text)&&ctx.wait==='bar'))ctx={};
 const s=fold(text).replace(/(\d)\.(\d{3})(?=\s*(?:saat|tl|litr|l\/))/g,'$1$2'),d=dataFrom(s),item=identify(text),w=ctx.wait,number=/^-?\d+(?:[.,]\d+)?$/.test(s)?val(s):null;
 let mode=force||intent(text);
 if(!force&&/^(merhaba|selam|iyi gunler|tesekkurler|sag ol)[!. ]*$/.test(s))mode='hello';
 if(!force&&/yanik kok|yangin|duman|alev|patla[mrd]|elektrik carp/.test(s)){
  ctx.wait='';reply('Tehlike varsa makineye yaklaşmayın. Güvenli alana geçin, tesisin acil durum planını uygulayın ve acil durumda 112’yi arayın.');return
 }
 if(!force&&/hararet|asiri isin|sicaklik (?:yuksek|art)|yuksek sicaklik|isiniyor/.test(s))mode='hot';
 else if(!force&&/hava basmiyor|basinc (dus|tutm|yukselm)/.test(s))mode='low';
 else if(!force&&/kurutmuyor|su (at|ver|gel)|hatta su/.test(s))mode='wet';
 else if(!force&&/ariza|alarm|hata|fault|overload|calismiyor|resetle|sifre|bypass|(?:^|\s)(?:al|err|e|f)\d+\b/.test(s))mode='fault';
 if(!force&&/amper|kablo|sigorta|kontakt[oö]r|baglanti semasi|voltaj|pano bagla/.test(s)){
  ctx.wait='';reply('Elektrik bağlantısı ve koruma seçimi için makine etiketi, üretici şeması ve tesis koşulları gerekir. Yetkili elektrik uzmanıyla değerlendirin.');buttons([['Teknik bilgi iste',()=>draft('Teknik bilgi',item?.m||'',text)]]);return;
 }
 if(item&&!item.unknown)ctx.item=item;
 if(w==='details'&&!force&&!['contact','service','hello','photo','price','care','energy','find','kit'].includes(mode)){
  ctx.details=text;ctx.wait='';
  reply('Servis notu\n'+ctx.issue+'\n'+text+'\n\nBu bilgilerle kesin arıza nedeni doğrulanamaz. Servis formunda notu gözden geçirip WhatsApp’a aktarabilirsiniz.');
  buttons([tech(),contact()]);return;
 }
 if(mode==='hello'){ctx={};reply('Kompresör seçimi, bakım veya servis konusunda yardımcı olabilirim.');optionsHome();return}
 if(mode==='photo'){reply('Yalnızca makine etiketi veya paneli kadraja alın. Okunan metni göndermeden önce kontrol edin.');buttons([['Fotoğraf seç','photo']]);return}
 if(mode==='contact'||mode==='service'){
  ctx.wait='';reply('Antalya, Isparta ve Burdur için servis desteği alabilirsiniz.\nHava Teknik Ticaret · Kepez, Antalya\n0242 221 42 00');
  buttons([tech(),contact(),['Ofisi ara',()=>location.href='tel:+902422214200']]);return;
 }
 if(!force&&item&&screw[item.k]&&!warnings[mode]&&d.bar==null&&!/tank|kurutucu|fiyat|enerji|bakim|teklif/.test(s)&&/kac kw|guc[u ]|ozellik|teknik|kac (?:m3|bar)|debi|kapasite/.test(s)){
  const [m,p,c,n,,drive,rs]=screwRow(item.k,item.m);
  ctx.wait='kitBar';
  reply(m+' · '+tr(p)+' kW\n'+[c,drive,n?n+' dB(A)':''].filter(Boolean).join(' · ')+'\n\nKatalog debisi\n'+rs.map(r=>tr(r[0])+' bar(g) • '+flowText(item.k,r)+' m³/dk').join('\n')+'\n\nKurutucu ve tank için hat basıncınızı yazabilirsiniz.');
  product(item.k,m);return;
 }
 if(warnings[mode]){fault(mode,text);return}
 if(mode==='price'&&!/kwh|elektrik|enerji/.test(s)&&w!=='price'){ctx.wait='';reply('Güncel fiyat ve stok bilgisini ekibimizden alabilirsiniz. Teklif talebini göndermeden önce düzenleyebilirsiniz.');buttons([['Teklif formunu aç',()=>draft('Fiyat teklifi',item?.m||item?.unknown||'',text),'go']]);return}
 if(mode==='vsd'&&!item){reply('VSD, hava ihtiyacına göre motor devrini ayarlar. Tüketim gün içinde dalgalanıyorsa değişken devirli bir modeli sabit devirli alternatiflerle karşılaştırabilirsiniz.');product('VSD','');return}
 if(mode==='care'&&/\d+.*\d+/.test(s)){
  const elapsed=s.match(/(?:son bakimdan|bakimdan|gecen)[^0-9]{0,25}(\d+)\s*saat/),period=s.match(/(?:arali[gk]i?|periyodu?)[^0-9]{0,10}(\d+)\s*saat/);
  if(elapsed&&period&&+period[1]>0){ctx.elapsed=+elapsed[1];ctx.wait='interval';care(+period[1]);return}
 }
 if(mode==='care'||(['elapsed','interval'].includes(w)&&(number!=null||d.h!=null))){care(d.h??number);return}
 if(mode==='energy'||d.price!=null||/elektrik|enerji|kwh/.test(s)||(['kw','h','price'].includes(w)&&(number!=null||d.kw!=null||d.h!=null))){
  const e={...ctx.energy};
  for(const key of ['kw','h','price'])if(d[key]!=null)e[key]=d[key];
  if(number!=null&&w)e[w]=number;
  energy(e);return;
 }
 if(item?.unknown){reply(item.unknown+' için doğrulanmış bir model kaydı bulamadım. Etiketi kontrol edin veya teknik bilgi isteyin.');buttons([['Bilgi iste',()=>draft('Teknik bilgi',item.unknown,text)]]);return}
 if(item||(w==='kitBar'&&mode!=='find'&&(d.bar!=null||number!=null))||(mode==='kit'&&ctx.item)||(ctx.item&&d.bar!=null&&d.flow==null&&!force)){
  const selected=item||ctx.item;
  if(selected){
   if(screw[selected.k])system(selected,d.bar??number??(item?undefined:ctx.bar));
   else{ctx.wait='';const g=data.get(selected.k),v=other[selected.k][selected.m][0];reply(selected.m+' · '+g.title+'\n'+Object.entries(v).slice(0,4).map(([k,v])=>k+' • '+v).join('\n'));product(selected.k,selected.m)}
   return;
  }
 }
 if(mode==='kit'){ctx.wait='kitModel';reply('Kompresör modelini ve basıncı yazın. Örneğin GA 22, 8 bar. G ve GA serileri için kurutucu ve tank seçebilirim.');buttons([['Model bul',()=>leave(()=>finder())]]);return}
 if(mode==='find'||d.bar!=null||d.flow!=null||d.kw!=null||(['bar','flow'].includes(w)&&number!=null)){
  const cont=['bar','flow'].includes(w);
  if(!cont){ctx={}}
  for(const k of ['bar','flow','kw'])d[k]??=ctx[k];
  if(cont&&number!=null)d[w]=number;
  finderChat(d,s);return
 }
 const family=series.find(g=>norm(g.key)===norm(text)||norm(display(g.key))===norm(text));
 if(family){ctx.wait='';reply(family.desc);product(family.key,'');return}
 reply('Bunu güvenle yanıtlayamadım. Katalogdaki model kodunu, basınç ve debiyi veya arıza belirtisini yazın. Örneğin “GA 37, 8 bar”.');
 buttons([['Konu seç',()=>optionsHome()],contact()]);
}

function resize(){field.style.height='auto';field.style.height=Math.min(field.scrollHeight,90)+'px'}
function pickPhoto(){if(!$('htPhoto').disabled)$('htCamera').click()}
let ocrLoad;
function loadReader(){
 if(window.Tesseract)return Promise.resolve();
 if(!ocrLoad)ocrLoad=new Promise((ok,bad)=>{
  const t=document.createElement('script');t.src='tesseract.min.js';t.onload=ok;t.onerror=()=>{ocrLoad=null;bad(new Error('OCR'))};document.head.append(t);
 });
 return ocrLoad;
}
function busy(text=''){
 $('htStatus').textContent=text;
 $('htPhoto').disabled=$('htSubmit').disabled=field.disabled=!!text;
}
function stopRead(){
 ocrJob++;worker?.terminate();worker=null;busy();
}
async function scan(file){
 if(!file)return;
 if(file.size>15*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type)){
  reply('15 MB altında bir JPG, PNG veya WebP fotoğraf seçin.');return;
 }
 const job=++ocrJob;
 busy('Yazı okuyucu hazırlanıyor…');
 let own,bmp;
 const timer=setTimeout(()=>{if(ocrJob===job){stopRead();reply('Fotoğrafı okuyamadım. Daha yakın çekin veya model kodunu yazın.')}},60000);
 try{
  bmp=await createImageBitmap(file);
  const scale=Math.min(2,1750/Math.max(bmp.width,bmp.height));
  const c=document.createElement('canvas');c.width=Math.round(bmp.width*scale);c.height=Math.round(bmp.height*scale);
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(bmp,0,0,c.width,c.height);
  bmp.close();bmp=null;
  await loadReader();if(job!==ocrJob)return;
  const path=new URL('.',location.href).href;
  own=await Tesseract.createWorker(['tur','eng'],1,{workerPath:path+'worker.min.js',workerBlobURL:false,corePath:path+'tesseract-core-lstm.wasm.js',langPath:path.slice(0,-1),cacheMethod:'none',logger:m=>{
   if(job===ocrJob&&m.status==='recognizing text')busy('Fotoğraf okunuyor … %'+Math.round(m.progress*100));
  },errorHandler:()=>{}});
  if(job!==ocrJob)return;
  worker=own;
  await own.setParameters({tessedit_pageseg_mode:'11'});
  const out=await own.recognize(c);
  if(job!==ocrJob)return;
  const text=out.data.text.trim().replace(/\s+/g,' ').slice(0,350);
  if(!text||out.data.confidence<25){reply('Yazı net okunamadı. Etiket veya ekranı yakından çekin ya da görünen metni yazın.');return}
  const seen=identify(text);
  field.value=[field.value.trim(),text].filter(Boolean).join(' ').slice(0,550);
  reply((seen?.m?'Olası model • '+seen.m+'\n':'')+'Okuduğum metni aşağıya ekledim. Modeli ve rakamları kontrol edin, seri numarası gibi gereksiz bilgileri silip gönderin.');
  busy();resize();field.focus();
 }catch(e){if(job===ocrJob)reply('Fotoğraf okunamadı. Model ve alarm metnini yazarak devam edebilirsiniz.')}
 finally{clearTimeout(timer);bmp?.close();if(own)own.terminate();if(job===ocrJob){worker=null;busy()}}
}
$('htPhoto').onclick=pickPhoto;
$('htCamera').onchange=e=>{const file=e.target.files[0];e.target.value='';scan(file)};
$('htSend').onsubmit=e=>{e.preventDefault();if(field.disabled)return;const text=field.value;field.value='';resize();ask(text)};
field.oninput=resize;
field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('htSend').requestSubmit()}};
launch.onclick=()=>{chat.showModal();if(!feed.childElementCount)start();else end();$('htClose').focus({preventScroll:true})};
$('htClose').onclick=()=>chat.close();
chat.addEventListener('close',stopRead);
chat.addEventListener('click',e=>{if(e.target===chat){const r=chat.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)chat.close()}});
$('htClear').onclick=()=>{stopRead();start()};
if(window.visualViewport){
 const adjust=()=>{if(innerWidth<=660&&chat.open){
  chat.style.height=Math.min(780,visualViewport.height*.96)+'px';
  chat.style.bottom=Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop)+'px';
 }else{chat.style.height='';chat.style.bottom=''}};
 visualViewport.addEventListener('resize',adjust);visualViewport.addEventListener('scroll',adjust);
 launch.addEventListener('click',adjust);
}
})();
