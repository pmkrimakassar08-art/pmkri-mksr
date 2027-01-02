"use strict";
const kegiatan = [
  {
    "foto": "assets/bosowa.jpg",
    "jenis": "Kaderisasi",
    "tanggal": "23–24 Oktober 2026",
    "lokasi": "Aula Gereja Katolik Paroki Santo Paulus Tello",
    "judul": "Komisariat Universitas Bosowa menyambut anggota baru",
    "alt": "Peserta dan pendamping MPAB Universitas Bosowa di aula paroki",
    "media": "Infokita Sulsel",
    "url": "https://www.infokitasulsel.com/2026/10/pmkri-komisariat-unibos-gelar-mpab-2026.html",
    "isi": [
      "Mahasiswa dari sejumlah fakultas di Universitas Bosowa mengikuti Masa Penerimaan Anggota Baru (MPAB) selama dua hari di Tello, Makassar.",
      "Para peserta mengenal sejarah perhimpunan, struktur organisasi, serta peran mahasiswa dalam kehidupan berbangsa. Tiga Benang Merah menjadi pokok pembicaraan tentang cara menghubungkan iman, persaudaraan, dan sikap kritis dalam kehidupan kampus."
    ]
  },
  {
    "foto": "assets/literasi.jpg",
    "jenis": "Diskusi",
    "tanggal": "13 Agustus 2026",
    "lokasi": "Margasiswa PMKRI Makassar",
    "judul": "Bedah buku Stand Strong bersama PMKRI Salatiga",
    "alt": "Kader PMKRI Makassar dan Salatiga dalam pertemuan bedah buku",
    "media": "Luminasia",
    "url": "https://www.luminasia.id/2026/08/16/pmkri-makassar-dan-salatiga-kolaborasi-perkuat-literasi-lewat-bedah-buku-stand-strong",
    "isi": [
      "Kader Makassar dan Salatiga bertemu di Margasiswa untuk membahas buku Stand Strong karya Nick Vujicic. Peserta mendiskusikan pengalaman menghadapi perundungan, menerima diri, dan bangkit setelah mengalami kegagalan.",
      "Pertemuan lintas cabang ini memberi ruang bagi peserta untuk membandingkan pemahaman mereka atas bacaan dengan pengalaman sehari-hari sebagai mahasiswa."
    ]
  },
  {
    "foto": "assets/pangamaseang.jpg",
    "jenis": "Sosial",
    "tanggal": "7 September 2025",
    "lokasi": "Panti Asuhan Pangamaseang",
    "judul": "Kunjungan kasih ke Panti Asuhan Pangamaseang",
    "alt": "Foto bersama saat kunjungan ke Panti Asuhan Pangamaseang",
    "media": "Maritim News",
    "url": "https://www.maritimnews.co/menyongsong-70-tahun-pmkri-cabang-makassar-gelar-baksos-di-panti-asuhan-pangamaseang",
    "isi": [
      "Menjelang ulang tahun ke-70 cabang, kader PMKRI Makassar berkunjung ke Panti Asuhan Pangamaseang. Mereka berdoa bersama anak-anak dan berbincang dengan penghuni panti.",
      "Kader juga menyerahkan sembako dan kebutuhan sehari-hari. Kunjungan ini menjadi cara keluarga PMKRI Makassar merayakan hari lahir cabang bersama masyarakat."
    ]
  },
  {
    "foto": "assets/pelatih.jpg",
    "jenis": "Kaderisasi",
    "tanggal": "12–13 Desember 2025",
    "lokasi": "Aula Margasiswa PMKRI Makassar",
    "judul": "Pelatihan untuk pendamping kader baru",
    "alt": "Kader peserta pelatihan fasilitator di Margasiswa",
    "media": "Narasi Media",
    "url": "https://narasimedia.id/tot-pmkri-cabang-makassar-latih-kader-menjadi-pemimpin-dan-agen-perubahan/",
    "isi": [
      "Selama dua hari, peserta pelatihan Training of Trainers di Margasiswa berlatih memandu diskusi dan mendampingi proses belajar anggota. Mereka juga mempelajari kepemimpinan, analisis sosial, dan pengorganisasian gerakan.",
      "Melalui simulasi dan refleksi bersama, peserta mencoba menerapkan materi dalam situasi yang akan mereka hadapi saat memfasilitasi kaderisasi."
    ]
  },
  {
    "foto": "assets/mabim.jpg",
    "jenis": "Kaderisasi",
    "tanggal": "24 Mei–5 Juni 2025",
    "lokasi": "Wisma Baruga Kare dan Aula Margasiswa",
    "judul": "Dari penerimaan anggota hingga masa bimbingan",
    "alt": "Peserta MPAB dan MABIM 2025 bersama pengurus PMKRI",
    "media": "Luminasia",
    "url": "https://www.luminasia.id/2025/06/21/pmkri-cabang-makassar-cetak-kader-baru-kritis-dan-solutif",
    "isi": [
      "PMKRI Makassar menyelenggarakan Masa Penerimaan Anggota Baru (MPAB) dan Masa Bimbingan (MABIM) di Wisma Baruga Kare serta Aula Margasiswa. Pengurus, senior, dan alumni ikut mendampingi peserta.",
      "Materi meliputi tujuan perhimpunan, sejarah gerakan mahasiswa, analisis sosial, serta kepemimpinan. Dalam diskusi, peserta mendapat kesempatan menguji gagasan dan menyampaikan pertanyaan."
    ]
  },
  {
    "foto": "assets/audiensi.jpg",
    "jenis": "Organisasi",
    "tanggal": "19 November 2024",
    "lokasi": "Makassar, Sulawesi Selatan",
    "judul": "Audiensi dengan Pemerintah Provinsi Sulawesi Selatan",
    "alt": "Perwakilan cabang dan panitia bersama Pj. Gubernur Sulawesi Selatan",
    "media": "Toraya Pos",
    "url": "https://torayapos.co.id/pj-gubernur-sulsel-akan-hadir-di-acara-sidang-mpai-yang-digelar-pmkri-cabang-makassar/",
    "isi": [
      "Pengurus PMKRI Makassar dan panitia Sidang Majelis Permusyawaratan Anggota Istimewa (MPAI) bertemu dengan Penjabat Gubernur Sulawesi Selatan, Zudan Arif Fakrulloh.",
      "Panitia menyampaikan rencana sidang yang mempertemukan cabang dan calon cabang dari seluruh Indonesia, termasuk rencana pembahasan persoalan di tingkat daerah dan nasional."
    ]
  }
];

const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const icon = id => '<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const plain = text => String(text ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wa = "https://wa.me/6285185346006?text=";
const pop = $("#popup");
const detail = $("#detail");
let photoMove;
const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
const easing="cubic-bezier(.17,.78,.25,1)";
const canAnimate=()=>!reducedMotion.matches && typeof Element.prototype.animate==="function";

// Start a dialog near its trigger and keep the list in place behind it.
let dialogMotion, dialogStart;
function openDetail(kind,html,trigger,direction=0) {
  const entering=!pop.open;
  dialogMotion?.cancel();
  pop.classList.remove("closing");
  pop.className=kind+"-mode";
  detail.innerHTML=html;
  all(".bio-main dl>div",detail).forEach((row,i)=>row.style.setProperty("--i",i));
  if(entering)pop.showModal();
  pop.scrollTop=0;
  $(".close").focus({preventScroll:true});
  if(!canAnimate())return;
  if(entering){
    dialogStart={opacity:0,transform:"translateY(8px) scale(.985)"};
    dialogMotion=pop.animate([dialogStart,{opacity:1,transform:"none"}],
      {duration:265,easing});
  }else{
    const panel=direction?$(".bio-title",detail):detail;
    dialogMotion=panel.animate([
      {opacity:.1,transform:direction?"translateX("+direction*42+"px)":"translateY(12px)"},
      {opacity:1,transform:"none"}
    ],{duration:335,easing});
  }
}
function finishDialog(){
  dialogMotion?.cancel();
  dialogMotion=null;
  dialogStart=null;
  pop.classList.remove("closing");
  if(pop.open)pop.close();
}
function dismissDialog(){
  if(!pop.open || pop.classList.contains("closing"))return;
  if(!canAnimate() || !dialogStart){finishDialog();return}
  const current=getComputedStyle(pop);
  const pose={opacity:current.opacity,transform:current.transform};
  dialogMotion?.cancel();
  pop.classList.add("closing");
  dialogMotion=pop.animate([pose,dialogStart],{duration:180,easing:"ease-in",fill:"forwards"});
  dialogMotion.onfinish=finishDialog;
}
$(".close").addEventListener("click",dismissDialog);
pop.addEventListener("cancel",event=>{event.preventDefault();dismissDialog()});
let pressedOutside=false;
pop.addEventListener("pointerdown",e=>{pressedOutside=e.target===pop});
pop.addEventListener("click",e=>{if(e.target===pop && pressedOutside)dismissDialog();pressedOutside=false});
pop.addEventListener("close",()=>{if(!pop.open)detail.replaceChildren()});
const nav=$("#navigasi");
const menu=$(".menu");
const links=all('#navigasi a[href^="#"]');
const sections=links.map(link=>$(link.hash));

function toggleMenu(open) {
  menu.setAttribute("aria-expanded",String(open));
  menu.setAttribute("aria-label",open?"Tutup menu":"Buka menu");
  nav.classList.toggle("open",open);
}
menu.addEventListener("click",()=>toggleMenu(!nav.classList.contains("open")));
document.addEventListener("click",e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && nav.classList.contains("open")){toggleMenu(false);menu.focus()}
});
window.matchMedia("(max-width:980px)").addEventListener("change",()=>toggleMenu(false));
// Only the selected page participates in layout, focus navigation and scrolling.
const main=$("#utama");
const homeTitle=document.title;
let active=-1;
if ("scrollRestoration" in history) history.scrollRestoration="manual";

const navLine=document.createElement("span");
navLine.className="nav-line";
navLine.setAttribute("aria-hidden","true");
links.forEach((link,i)=>link.style.setProperty("--i",i));
const sweep=$("#sweep");
sweep.addEventListener("animationend",()=>sweep.classList.remove("running"));
let glide,transition;
function indicatePage(index){
  const from=navLine.getBoundingClientRect();
  glide?.cancel();
  links.forEach((link,i)=>{
    if(i===index)link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  });
  links[index].append(navLine);
  if(!canAnimate() || !from.width)return;
  const to=navLine.getBoundingClientRect();
  if(!to.width)return;
  glide=navLine.animate([
    {transform:"translateX("+(from.left-to.left)+"px) scaleX("+from.width/to.width+")",backgroundColor:"#c68e3d"},
    {transform:"none",backgroundColor:"#831128"}
  ],{duration:280,easing});
}

// The page changes immediately. All motion is decorative and can be interrupted.
function showPage(index){
  const page=sections[index];
  const previous=active;
  if(pop.open)finishDialog();
  toggleMenu(false);
  transition?.cancel();
  sweep.classList.remove("running");
  active=index;
  sections.forEach((section,i)=>section.hidden=i!==index);
  indicatePage(index);
  document.title=index===0?homeTitle:links[index].textContent+" | PMKRI Cabang Makassar";
  main.scrollTop=0;
  page.tabIndex=-1;
  if(previous===-1)return;
  page.focus({preventScroll:true});
  if(previous===index || !canAnimate())return;
  transition=page.animate([
    {opacity:.72,transform:"translateY(6px)"},
    {opacity:1,transform:"none"}
  ],{duration:280,easing});
}
reducedMotion.addEventListener("change",()=>{
  if(!reducedMotion.matches)return;
  glide?.cancel();
  photoMove?.cancel();
  transition?.cancel();
  sweep.classList.remove("running");
  if(pop.classList.contains("closing"))finishDialog();
  else dialogMotion?.cancel();
});

function syncLocation(){
  const index=Math.max(0,links.findIndex(link=>link.hash===location.hash));
  if(index!==active)showPage(index);
}
window.addEventListener("popstate",syncLocation);
window.addEventListener("hashchange",syncLocation);
syncLocation();

document.addEventListener("click",event=>{
  if(event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
  const control=event.target.closest("button,a");
  if(!control)return;
  if(control.animate && !reducedMotion.matches){
    control.animate([{scale:".985"},{scale:"1"}],{duration:160,easing:"ease-out"});
  }
  if(!control.matches('a[href^="#"]'))return;
  if(control.hash==="#utama"){
    event.preventDefault();
    sections[active].focus({preventScroll:true});
    main.scrollTop=0;
    return;
  }
  const index=links.findIndex(link=>link.hash===control.hash);
  if(index===-1)return;
  event.preventDefault();
  if(index!==active){
    try{history.pushState(null,"",control.hash)}
    catch{location.hash=control.hash}
  }
  showPage(index);
});

const shots=all(".photos img");
const dots=all(".indicators button");
let slide=0;
function changeSlide(i){
  const previous=slide;
  slide=(i+shots.length)%shots.length;
  if(slide===previous)return;
  photoMove?.cancel();
  if(canAnimate()){
    const next=shots[slide];
    photoMove=next.animate(
      [{opacity:.45},{opacity:1}],
      {duration:480,easing}
    );
  }
  shots.forEach((image,k)=>image.classList.toggle("show",k===slide));
  dots.forEach((btn,k)=>btn.setAttribute("aria-pressed",String(k===slide)));
  $("#slide-status").textContent=dots[slide].getAttribute("aria-label");
}
dots.forEach((button,i)=>button.addEventListener("click",()=>changeSlide(i)));
all("[data-slide]").forEach(button=>button.addEventListener("click",()=>changeSlide(slide+Number(button.dataset.slide))));
let point;
$(".hero-gallery").addEventListener("touchstart",e=>{point=e.touches[0]},{passive:true});
$(".hero-gallery").addEventListener("touchend",e=>{
  if(!point)return;
  const x=e.changedTouches[0].clientX-point.clientX, y=e.changedTouches[0].clientY-point.clientY;
  if(Math.abs(x)>60 && Math.abs(x)>Math.abs(y)*1.65)changeSlide(slide+(x<0?1:-1));
  point=null;
},{passive:true});
$(".zoom").addEventListener("click",()=>{
  const label=dots[slide].getAttribute("aria-label");
  const evt=kegiatan.find(item=>item.foto===shots[slide].getAttribute("src"));
  const credit=evt?' · <a href="'+evt.url+'" target="_blank" rel="noopener noreferrer">'+evt.media+'</a>':'';
  openDetail("gallery",'<img alt="'+plain(label)+'" class="image-full" src="'+shots[slide].getAttribute("src")+'"><p class="credit" id="popup-title">'+plain(label)+credit+'</p>',$('.zoom'));
});

const tabs=all(".tabbar button");
function chooseTab(index){
  tabs.forEach((tab,i)=>{
    tab.setAttribute("aria-selected",String(index===i));
    tab.tabIndex=i===index?0:-1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden=index!==i;
  });
}
tabs.forEach((tab,i)=>{
  tab.addEventListener("click",()=>chooseTab(i));
  tab.addEventListener("keydown",event=>{
    const dest={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
    if(dest===undefined)return;
    event.preventDefault();chooseTab(dest);tabs[dest].focus();
  });
});
const filters=all(".filters button");
const more=$(".more");
let category="Semua",expanded=false;
const meta = data=>'<span class="eventmeta"><b>'+plain(data.jenis)+'</b>'+plain(data.tanggal)+'</span>';
function showStory(data,trigger){
  openDetail("story",'<img class="image-full" src="'+data.foto+'" alt="'+plain(data.alt)+'"><article class="story">'+meta(data)+
    '<h2 class="pop-title" id="popup-title">'+plain(data.judul)+'</h2><div class="location">'+icon("map-pin")+plain(data.lokasi)+'</div>'+
    data.isi.map(t=>'<p>'+plain(t)+'</p>').join('')+'<div class="credit">Sumber berita dan foto · <a target="_blank" rel="noopener noreferrer" href="'+data.url+'">'+data.media+'</a></div></article>',trigger);
}
function renderEvents(){
  const list=kegiatan.filter(k=>category==="Semua"||k.jenis===category);
  const show=expanded?list:list.slice(0,3);
  $("#events").replaceChildren(...show.map((item,i)=>{
    const el=document.createElement("button");el.type="button";el.className="event";
    el.style.setProperty("--i",i);
    el.setAttribute("aria-haspopup","dialog");
    el.innerHTML='<span class="shot"><img loading="lazy" width="600" height="360" src="'+item.foto+'" alt=""></span>'+meta(item)+'<span class="headline">'+plain(item.judul)+'</span>';
    el.addEventListener("click",()=>showStory(item,el));
    return el;
  }));
  more.hidden=list.length<=3;
  more.setAttribute("aria-expanded",String(expanded));
  more.innerHTML=expanded?'Tampilkan lebih sedikit '+icon("minus"):'Lihat semua kegiatan '+icon("plus");
}
filters.forEach(button=>button.addEventListener("click",()=>{
  filters.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
  category=button.textContent;expanded=false;renderEvents();
}));
more.addEventListener("click",()=>{
  expanded=!expanded;renderEvents();
  if(!expanded)main.scrollTo({top:0,behavior:reducedMotion.matches?"auto":"smooth"});
  else all(".event")[3]?.focus({preventScroll:true});
});
renderEvents();

/* Beranda uses the same real article data as Kegiatan, ordered by date. */
function renderHomeNews(){
  const home=$("#home-news-list");
  if(!home)return;
  const months=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  const dateKey=item=>{
    const year=Number(item.tanggal.match(/\b\d{4}\b/)?.[0]||0);
    const lastMatch=[...item.tanggal.matchAll(new RegExp("(\\d{1,2})\\s+("+months.join("|")+")","gi"))].at(-1);
    if(!lastMatch)return year*10000;
    const month=months.findIndex(m=>m.toLowerCase()===lastMatch[2].toLowerCase())+1;
    return year*10000+month*100+Number(lastMatch[1]);
  };
  const list=[...kegiatan].sort((a,b)=>dateKey(b)-dateKey(a)).slice(0,3);
  home.replaceChildren(...list.map((item,i)=>{
    const el=document.createElement("button");
    el.type="button";
    el.className="event home-event";
    el.style.setProperty("--i",i);
    el.setAttribute("aria-haspopup","dialog");
    el.innerHTML='<span class="shot"><img loading="lazy" width="600" height="360" src="'+item.foto+'" alt="'+plain(item.alt)+'"></span>'+meta(item)+'<span class="headline">'+plain(item.judul)+'</span>';
    el.addEventListener("click",()=>showStory(item,el));
    return el;
  }));
}
renderHomeNews();

// Pemetaan berdasarkan jabatan agar data dan foto dari editor lama tetap berpasangan.
// Pengurus dari GitHub tetap dimuat dari pengurus.js, tanpa menyalin data pribadi ke script.js.
// Nama dan kartu LPMB ditampilkan setelah tombol Lembaga dibuka.
const indukMinatBakat = "Presidium Pengembangan Organisasi";
const namaMinatBakat = "Lembaga Pengembangan Minat dan Bakat";
const isMinatBakat = p => /^(?:(?:ketua|sekretaris|bendahara|anggota) )?(?:lembaga pengembangan minat dan bakat|lpmb)$/i.test(p.jabatan);
// Tampilkan jabatan pada kartu dan biodata tanpa mengubah nama di pengurus.js.
function ketuaLPMB(p){
  return isMinatBakat(p) && /^agustinus\s+k\.?\s+kumanireng(?:\s*\(ketua lembaga\))?$/i.test(p.nama.trim());
}
function namaDasar(p){
  return ketuaLPMB(p)?p.nama.replace(/\s*\(ketua lembaga\)$/i,"").trim():p.nama;
}
function namaLabel(p){
  return namaDasar(p)+(ketuaLPMB(p)?" (Ketua Lembaga)":"");
}
function namaTampil(p){
  return plain(namaDasar(p))+(ketuaLPMB(p)?' <span class="lpmb-office">(Ketua Lembaga)</span>':"");
}
const styleBagan=document.createElement("style");
styleBagan.textContent=`
/* Bagan DPC. Setiap kolom menyediakan ruang untuk garis di luar tombol. */
#utama:has(> #pengurus:not([hidden])){background:#f9f6ef}
#pengurus{
  width:min(1320px,100% - 2 * clamp(16px,4.5vw,72px));
  padding-block:clamp(16px,10vh - 62px,40px) clamp(24px,3.6vh,40px);
}
#pengurus .section-head{
  align-items:center;gap:16px 24px;
  padding-bottom:clamp(10px,1.65vh,18px);
  margin-bottom:clamp(24px,4.2vh,48px);
  border-bottom:1px solid #e2d6c8;
}
#board-heading{margin:0;font-size:clamp(2.6rem,min(5.2vw,6.5vh),4.1rem);font-weight:515;letter-spacing:-.045em}
#board-heading em{color:#762338;font-weight:480}
.search{display:flex;align-items:center;max-width:100%;width:320px;padding:0 14px;gap:14px;border:1px solid #d4b79a;border-radius:5px;background:#fffcf7}
.search:focus-within{border-color:var(--wine);box-shadow:0 0 0 3px #83112812}
.search input{background:none;border:0;outline:none;min-height:46px;min-width:0;width:100%}
.search .icon{color:#925718;width:18px;height:18px}
/* Bagan DPC. Garis penghubung mengikuti titik tengah setiap kartu. */
.people{
  --line:#b28853;--stem:clamp(21px,3.55vh,38px);--gap:clamp(6px,.67vw,11px);
  --avatar:clamp(52px,6.5vh,68px);
  --edge:0 2px 3px #48131d08,0 7px 18px #48131d0a;
  display:grid;position:relative;isolation:isolate;
}
.people.board-v6{row-gap:calc(2 * var(--stem))}
.leaders,.divisions{position:relative;display:grid}
.leaders{
  grid-template-columns:1fr 1.22fr 1fr;
  column-gap:clamp(32px,5vw,82px);width:91%;justify-self:center;
}
.leaders::before,.leaders::after,.branch::before,.branch::after,.institution::before{
  content:"";position:absolute;pointer-events:none;background:var(--line);z-index:-1;
}
.leaders::before{left:12%;right:12%;top:calc(50% - 1px);height:2px}
.leaders::after{left:calc(50% - 1px);top:100%;width:2px;height:calc(var(--stem) + 1px)}
.divisions{grid-template-columns:repeat(6,minmax(0,1fr));margin-inline:calc(-1 * var(--gap))}
.branch{
  display:flex;flex-direction:column;position:relative;
  min-width:0;padding-inline:var(--gap);gap:var(--stem);
}
/* Satukan tinggi kartu dan lembaga sekalipun ada nama yang panjang. */
@supports (grid-template-rows:subgrid){
  .divisions{row-gap:var(--stem)}
  .branch{display:grid;grid-row:span 2;grid-template-rows:subgrid;grid-template-columns:minmax(0,1fr)}
}
.branch::before{top:calc(-1 * var(--stem));left:0;right:0;height:2px}
.branch:first-child::before{left:calc(50% - 1px)}
.branch:last-child::before{right:calc(50% - 1px)}
.branch::after,.institution::before{
  left:calc(50% - 1px);top:calc(-1 * var(--stem));width:2px;height:var(--stem);
}
.institution{
  position:relative;display:flex;align-items:center;justify-content:center;gap:8px;
  text-align:center;color:#693c21;line-height:1.28;font-weight:650;
  min-height:clamp(50px,6.8vh,68px);padding:12px 8px;background:#f6ecd9;
  border-radius:10px;box-shadow:inset 0 0 0 1px #d9bb8b;overflow-wrap:anywhere;
}
.institution svg{width:1.26rem;height:1.26rem;flex:none;fill:none;stroke:#915d28;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
.people.search-results{grid-template-columns:repeat(auto-fit,minmax(min(100%,296px),380px));justify-content:center;gap:22px}
.person{
  position:relative;display:flex;align-items:center;justify-content:center;gap:clamp(10px,1.15vw,19px);
  min-width:0;min-height:clamp(104px,13vh,138px);padding:clamp(14px,2vh,23px) clamp(14px,1.5vw,24px);
  border-radius:14px;box-shadow:var(--edge);
  background:linear-gradient(120deg,#8d1831,#771126);color:#fffdf8;
}
.person.chair{
  background:linear-gradient(115deg,#611124,#50091b);
  box-shadow:inset 0 0 0 1px #681c2e,inset 0 0 0 4px #580d21,inset 0 0 0 5px #c79955,var(--edge);
}
.monogram{display:grid;place-items:center;flex:none;font:650 1.25rem/1 var(--serif);border-radius:50%;overflow:hidden}
.person .monogram{width:var(--avatar);height:var(--avatar);border:2px solid #dbb780;background:#fff2d9;color:#701529}
.monogram img{width:100%;height:100%;object-fit:cover;object-position:50% 32%}
.bio-head .monogram{background:#ffdc94;color:var(--dark)}
.person .identity{min-width:0;overflow-wrap:anywhere}
.person .office,.person small{display:block;color:#ffe2a9;font:650 clamp(.875rem,1.12vw,1rem)/1.29 var(--body);margin-bottom:5px}
.person strong,.person h3{display:block;font:640 clamp(1.18rem,1.69vw,1.5rem)/1.14 var(--serif);letter-spacing:-.016em;text-wrap:balance}
.person .role-short{display:none}
.branch .person{
  flex:1 1 auto;flex-direction:column;text-align:center;justify-content:flex-start;
  min-height:clamp(202px,25.5vh,254px);gap:clamp(12px,1.9vh,22px);
  padding:clamp(16px,2.65vh,30px) clamp(8px,.73vw,13px);
  background:#fffefa;color:#321c22;
  border:1px solid #e5d6c4;border-top:4px solid #85162d;border-radius:12px;
}
.branch .person .monogram{background:#f9e9e9;color:#771126;border:1px solid #ebc5c5}
.branch .identity{width:100%}
.branch .person small,.branch .person .office{
  color:#7e132c;display:flex;align-items:center;justify-content:center;
  min-height:3.87em;font-weight:700;text-wrap:balance;margin-bottom:8px;
}
.branch .person strong,.branch .person h3{font-size:clamp(1.08rem,1.42vw,1.31rem);line-height:1.19}
.person:is(:hover,:focus-visible,:focus-within){box-shadow:0 0 0 2px #c79856,0 7px 16px #56132923;filter:brightness(1.05)}
@media(max-width:1150px){
  .leaders{width:98%;column-gap:3vw}
  .people{--avatar:48px}
  .branch .person{padding-inline:6px}
  .branch .person strong,.branch .person h3{font-size:1.06rem}
}
@media(max-width:959px){
  .people{--stem:20px;--gap:12px}
  .leaders{width:100%;grid-template-columns:1fr 1.18fr 1fr;gap:2.5vw}
  .leaders .person{flex-direction:column;text-align:center;padding:15px 8px;gap:10px}
  .divisions{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:calc(2 * var(--stem))}
  .branch:nth-child(odd):not(:nth-last-child(2))::before{
    right:-1px;height:calc(100% + 2 * var(--stem) + 1px);
    background:linear-gradient(var(--line),var(--line)) top/100% 2px no-repeat,
               linear-gradient(var(--line),var(--line)) right/2px 100% no-repeat;
  }
  .branch:nth-child(odd)::before{left:calc(50% - 1px)}
  .branch:nth-child(even)::before{right:calc(50% - 1px)}
  .branch .person{min-height:168px;gap:10px;padding:15px 10px}
  .branch .person strong,.branch .person h3{font-size:1.16rem}
  .branch .person small,.branch .person .office{margin-bottom:4px}
  .institution{min-height:44px;padding:10px 6px}
}
@media(min-width:680px) and (max-width:959px){
  .branch .person{flex-direction:row;text-align:left;min-height:111px;gap:14px;padding:14px}
  .branch .person .office,.branch .person small{justify-content:flex-start;min-height:0}
}
@media(max-width:600px){
  .people{--avatar:42px;--stem:17px;--gap:10px}
  .leaders .person{justify-content:flex-start;padding:14px 4px;gap:8px;border-radius:10px}
  .leaders .person strong,.leaders .person h3{font-size:clamp(1rem,4.2vw,1.17rem);line-height:1.15}
  .leaders .person.chair{padding-inline:10px}
  .leaders .role-short{display:inline}
  .leaders .role-full{display:none}
  .branch .person{padding-inline:6px}
  .branch .person strong,.branch .person h3{font-size:1.06rem}
  .institution{font-size:.91rem;gap:6px}
  .institution svg{width:1.12rem;height:1.12rem}
}
@media(max-width:375px){
  .people{--gap:8px;--avatar:38px}
  .leaders{gap:8px}
  .leaders .person{padding-inline:3px}
  .leaders .person small,.leaders .person .office{font-size:.8125rem}
  .branch .person{padding-inline:4px}
}

@media(max-width:780px){
  #pengurus .section-head{flex-direction:column;align-items:stretch;gap:14px;margin-bottom:24px}
  #pengurus{padding-top:22px}
  #board-heading{font-size:clamp(2rem,9vw,2.85rem)}
  .search{width:100%}
}
@media(max-width:500px){#pengurus{width:calc(100% - 28px)}}
@media(max-width:355px){#pengurus{width:calc(100% - 18px)}}

/* Foto pada bagan dan panel biodata. */
.monogram:has(img){position:relative}
.monogram img{position:absolute;inset:0;object-position:50% 32%}
.bio-title .monogram:has(img){width:108px;height:108px;border:2px solid #dbb780}
.bio-title>div{min-width:0}
@media(max-width:620px){
  .bio-title .monogram:has(img){width:76px;height:76px}
}

/* Hanya tombol unit yang membuka struktur lembaga atau daftar komisariat. */
button.institution{
  width:100%;min-width:0;border:0;gap:clamp(5px,.55vw,10px);
  font-family:inherit;font-size:clamp(.9rem,1.18vw,1rem);
  transition:background .18s,box-shadow .18s,color .18s;
}
.institution span{min-width:0}
.institution .unit-plus{width:1.05rem;height:1.05rem;stroke:currentColor;stroke-width:2}
button.institution.campuses{background:#f7e7e7;box-shadow:inset 0 0 0 1px #d5a6ac;color:#75172d}
button.institution.campuses svg{stroke:currentColor}
button.institution:is(:hover,:focus-visible){color:#fff;background:#76172e;box-shadow:0 4px 12px #4c0b1926}
button.institution:is(:hover,:focus-visible) svg{stroke:currentColor}
.people.search-results{align-items:start}
.search-results .branch{display:flex;grid-row:auto;padding:0;gap:10px}
.search-results .branch::before,.search-results .branch::after,.search-results .institution::before{display:none}
.search-results .branch .person{width:100%;padding:18px;min-height:104px;flex-direction:row;text-align:left;gap:14px}
.search-results .branch .person :is(small,.office){min-height:0;justify-content:flex-start}
.search-results .branch .institution{min-height:46px}
@media(max-width:1150px){
  button.institution{padding-inline:5px;font-size:.875rem;gap:5px}
  button.institution svg{width:1.06rem;height:1.06rem}
  button.institution .unit-plus{width:.95rem;height:.95rem}
}
@media(max-width:959px){
  button.institution{gap:8px;font-size:.94rem}
}
@media(max-width:380px){
  button.institution{gap:4px;font-size:.875rem}
}
@media(max-width:330px){
  button.institution svg:first-child{display:none}
}
dialog.unit-mode{width:min(500px,100vw - 28px)}
.unit-head{padding:26px 76px 25px 30px;background:var(--dark);color:white;border-bottom:3px solid var(--gold)}
.unit-head p{margin:0 0 6px;font-size:.94rem;font-weight:650;color:#ffdc94;line-height:1.35}
.unit-head h2{font-size:clamp(1.65rem,4vw,2rem);overflow-wrap:anywhere;text-wrap:pretty}
.unit-body{padding:9px 30px 14px}
.unit-roles div,.campus-list li{padding:18px 0;line-height:1.42}
.unit-roles div+div,.campus-list li+li{border-top:1px solid var(--rule)}
.unit-roles div{display:grid;grid-template-columns:minmax(8rem,38%) 1fr;align-items:baseline;gap:12px}
.unit-roles dt{color:var(--wine);font-weight:650;font-size:.96rem}
.unit-roles dd,.campus-list li{font-weight:600;overflow-wrap:anywhere}
.unit-missing{font-weight:400;color:var(--muted);font-size:.96rem}
p.unit-missing{padding:16px 0}
.campus-list{list-style:none;margin:0;padding:0}
.campus-list li{display:flex;align-items:center;gap:15px}
.campus-list svg{flex:none;width:36px;height:36px;padding:7px;border-radius:50%;background:#fae9e9;color:var(--wine);fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
@media(max-width:480px){
  .unit-head{padding:22px 67px 22px 21px}
  .unit-body{padding:5px 21px 10px}
  .unit-roles div{grid-template-columns:minmax(0,1fr);gap:2px;padding:13px 0}
  .campus-list li{padding:14px 0;gap:10px}
}
.campus-note{border-top:1px solid var(--rule);padding:14px 0 6px;font-size:.9rem;color:var(--muted);line-height:1.5}

#people.board-v6{grid-template-columns:minmax(0,1fr);margin-inline:0}
#people .identity{flex:0 1 auto;word-break:normal}
#people .branch .identity{flex:0 1 auto}
#people .branch .person{width:100%}
#people .leaders{grid-template-columns:minmax(0,1fr) minmax(0,1.22fr) minmax(0,1fr)}
#people .divisions{min-width:0}
#people .more-units{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;margin-top:calc(-1 * var(--stem))}
#people .more-units .person,#people .attached-unit .person{
  background:#fffdf8;border:1px solid #d6b684;min-height:80px;color:#361d24;
  padding:14px 24px;width:min(100%,465px);text-align:left}
#people .more-units .person small,#people .attached-unit .person small{color:#7d172a;min-height:0}
#people .more-units .monogram,#people .attached-unit .monogram{background:#f9ecd0;border:1px solid #d6b684;color:#692835}
#people .more-units .person strong{font-size:1.25rem}
#people .attached-unit{display:grid;position:relative;gap:14px;min-width:0}
#people .attached-unit:before{content:"";position:absolute;width:2px;height:var(--stem);
 top:calc(-1 * var(--stem));left:calc(50% - 1px);z-index:-1;background:var(--line)}
#people .attached-unit .person{flex-direction:column;justify-content:center;text-align:center;padding:14px 7px;min-height:0;gap:10px}
#people .attached-unit .person small{margin-bottom:5px;font-size:.875rem}
#people .attached-unit .person strong{font-size:1.03rem}
#people .attached-unit .person .monogram{width:42px;height:42px}
@supports(grid-template-rows:subgrid){
 .divisions:has(.attached-unit) .branch{grid-row:span 3}
}
@media(min-width:960px){#people .leaders .person{min-width:0}}
@media(max-width:959px){
 #people .leaders{grid-template-columns:minmax(0,1fr) minmax(0,1.18fr) minmax(0,1fr)}
 #people .divisions .branch{display:grid;grid-template-rows:auto auto;grid-row:span 1;gap:var(--stem)}
 #people .divisions:has(.attached-unit) .branch{align-content:start;grid-template-rows:auto auto auto;grid-row:span 1}
 #people .divisions .branch .institution{min-height:50px}
 #people .more-units .person{padding:14px}
}
@media(max-width:600px){
 #people .leaders .person{justify-content:flex-start}
 #people .more-units .person strong{font-size:1.12rem}
}
@media(max-width:375px){
 #people .leaders .person strong{font-size:.975rem}
 #people .leaders .person small{font-size:.813rem}
 #people .branch button.institution{font-size:.875rem;gap:4px}
}
@supports(grid-template-rows:subgrid){
 @media(max-width:959px){
  #people .divisions:not(:has(.attached-unit)){row-gap:var(--stem)}
  #people .divisions:not(:has(.attached-unit)) .branch{grid-row:span 2;grid-template-rows:subgrid}
  #people .divisions:not(:has(.attached-unit)) .branch:nth-child(-n+4){margin-bottom:var(--stem)}
 }
}

/* Detail lembaga tetap berada di kolom induknya saat dibuka. */
#people .lpmb-stack{display:flex;flex-direction:column;gap:var(--stem);min-width:0;align-self:start}
#people .branch>.institution{align-self:start}
#people .lpmb-stack .institution[aria-expanded="true"]{color:white;background:#76172e;box-shadow:inset 0 0 0 1px #641023}
#people .lpmb-stack .institution[aria-expanded="true"] svg{stroke:currentColor}
#people .lpmb-panel{position:relative;display:grid;gap:10px;min-width:0;scroll-margin-block:10px}
#people .lpmb-panel[hidden]{display:none}
#people .lpmb-panel:before{content:"";position:absolute;background:var(--line);width:2px;
  height:var(--stem);top:calc(-1 * var(--stem));left:calc(50% - 1px);z-index:-1}
#people .lpmb-panel .lpmb-member,#people .lpmb-panel h3{
  min-height:0;background:#fffaf0;border:1px solid #d3ae73;
  border-radius:12px;padding:16px 9px;color:#381b24;gap:10px;text-align:center;
  flex-direction:column;justify-content:center;align-items:center;animation:none
}
#people .lpmb-panel h3{font:650 1rem/1.38 var(--body);color:#77152a;overflow-wrap:anywhere}
#people .lpmb-panel .lpmb-member .monogram{height:44px;width:44px;font-size:1.08rem;color:#722335;
 border:1px solid #dabc8a;background:#fff1d9}
#people .lpmb-panel .identity{width:100%;min-width:0}
#people .lpmb-panel .lpmb-member small{
 font-size:.9rem;margin:0 0 8px;min-height:0;line-height:1.32;text-align:center;
 justify-content:center;color:#781b30;text-wrap:balance}
#people .lpmb-panel .lpmb-member strong{font-size:1.1rem;line-height:1.22}
#people .lpmb-office,.bio-title .lpmb-office{
  display:block;margin-top:6px;font:650 .875rem/1.3 var(--body);
  color:#781b30;letter-spacing:normal;text-wrap:balance
}
.bio-title .lpmb-office{font-size:1rem;color:#ffdc94;margin-top:8px}
#people .lpmb-staff{background:#fffefa;border:1px solid var(--rule);border-radius:10px;
 padding:0 12px;overflow-wrap:anywhere}
#people .lpmb-staff div{padding:10px 0}
#people .lpmb-staff div+div{border-top:1px solid var(--rule)}
#people .lpmb-staff dt{font-weight:650;color:#79172d;font-size:.875rem}
#people .lpmb-staff dd{font-size:1rem;line-height:1.35}
#people.search-results .lpmb-stack{width:100%;gap:12px}
#people.search-results .lpmb-panel:before{height:12px;top:-12px}
@media(max-width:959px){
 #people .lpmb-stack .institution{min-height:50px}
 #people .lpmb-panel .lpmb-member{padding:14px 6px}
}
@media(max-width:380px){
 #people .lpmb-panel .lpmb-member small{font-size:.875rem}
 #people .lpmb-panel .lpmb-member strong{font-size:1rem}
}
`;
document.head.append(styleBagan);
const chartRoles = [
  "Sekretaris Jenderal", "Ketua Presidium", "Bendahara",
  "Presidium Pengembangan Organisasi", "Presidium Pendidikan dan Kaderisasi",
  "Presidium Gerakan Kemasyarakatan", "Presidium Hubungan Perguruan Tinggi",
  "Presidium Keumatan", "Presidium RISTEK"
];
const roleClass = role => ["secretary","chair","treasurer"][chartRoles.indexOf(role)] || "field";
const roleLabel = role => role.replace(/^Presidium /,"").replace(/^RISTEK$/,"Riset dan Teknologi");
function chartOrder(items, roleOf){
  const ordered = chartRoles.map(role => items.find(item => roleOf(item) === role));
  return ordered.every(Boolean) ? ordered : null;
}
const campusRole="Presidium Hubungan Perguruan Tinggi";
const kampusAwal={
  "daftarKomisariat": [
    "Komisariat Universitas Bosowa",
    "Komisariat Universitas Hasanuddin",
    "Komisariat Universitas Pancasakti",
    "Komisariat STIK Stella Maris Makassar"
  ],
  "catatanKomisariat": "Daftar awal berdasarkan kegiatan PMKRI Cabang Makassar pada 2024–2026."
};
const officials=[
  ["ketuaLembaga","Ketua Lembaga"],
  ["sekretarisLembaga","Sekretaris"],
  ["bendaharaLembaga","Bendahara"]
];
const unitKeys=["lembaga",...officials.map(([key])=>key)];
function campusNames(value){
  const list=Array.isArray(value)?value:String(value??"").split(/\r?\n/);
  const unique=new Map();
  for(const item of list){
    const name=String(item??"").trim().replace(/\s+/g," ");
    const key=name.toLocaleLowerCase("id").replace(/^komisariat\s+/,"");
    if(key && !unique.has(key))unique.set(key,name);
  }
  return [...unique.values()];
}
function unitData(role,source){
  if(role===campusRole) return {daftarKomisariat:campusNames(source.daftarKomisariat),catatanKomisariat:String(source.catatanKomisariat||"").trim()};
  if(chartRoles.indexOf(role)<3)return {};
  return Object.fromEntries(unitKeys.map(key=>[key,String(source[key]??"").trim()]));
}
function matchesBoard(person,words){
  const role=person.jabatan;
  const terms=[namaLabel(person),role,roleLabel(role)];
  if(role==="Sekretaris Jenderal")terms.push("Sekjen");
  if(person===parentMinatBakat()){
    terms.push("LPMB",namaMinatBakat,...anggotaMinatBakat.map(namaLabel));
  }
  if(role===campusRole)terms.push("HPT");
  if(role===campusRole)terms.push("Komisariat",...campusNames(person.daftarKomisariat));
  else if(chartRoles.indexOf(role)>=3)terms.push("Lembaga",...unitKeys.map(key=>person[key]));
  const search=terms.join(" ").toLocaleLowerCase("id");
  return words.every(term=>search.includes(term));
}
const unitIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8V7l9-4.5L21 7v1zM5 11v6m4.7-6v6m4.6-6v6m4.7-6v6M4 20h16M2 22h20"/></svg>';
const campusIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5zM6 11v5q6 5 12 0v-5M22 9v7"/></svg>';
function makeBranch({card,person},onUnit){
  if(chartRoles.indexOf(person.jabatan)<3)return card;
  const field=roleLabel(person.jabatan);
  const campuses=person.jabatan===campusRole;
  const minatBakat=person===parentMinatBakat();
  const title=campuses?"Komisariat":minatBakat?"Lembaga":String(person.lembaga||"").trim()||"Lembaga";
  const branch=document.createElement("div");
  branch.className="branch";
  branch.setAttribute("role","group");
  branch.setAttribute("aria-label",field);
  const unit=document.createElement("button");
  unit.className="institution"+(campuses?" campuses":"");
  unit.type="button";
  if(!minatBakat)unit.setAttribute("aria-haspopup","dialog");
  unit.setAttribute("aria-label",title+" · "+field);
  unit.innerHTML=(campuses?campusIcon:unitIcon)+'<span></span><svg class="unit-plus" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg>';
  unit.querySelector("span").textContent=title;
  branch.append(card);
  if(minatBakat){
    const stack=document.createElement("div");
    stack.className="lpmb-stack";
    const panel=grupLembaga("lpmb-panel",namaMinatBakat);
    panel.id="lpmb-detail";
    panel.hidden=true;
    unit.setAttribute("aria-expanded","false");
    unit.setAttribute("aria-controls",panel.id);
    stack.append(unit,panel);
    branch.append(stack);
    function toggleLembaga(open){
      unit.setAttribute("aria-expanded",String(open));
      unit.querySelector(".unit-plus path").setAttribute("d",open?"M4 10h12":"M10 4v12M4 10h12");
      panel.hidden=!open;
      panel.replaceChildren();
      visible=visible.filter(p=>!isMinatBakat(p));
      if(open){
        const i=visible.indexOf(person);
        visible.splice(i+1,0,...anggotaMinatBakat);
        for(const member of anggotaMinatBakat){
          const nameCard=makeCard(member,namaMinatBakat,0);
          nameCard.classList.add("lpmb-member");
          panel.append(nameCard);
        }
        if(!anggotaMinatBakat.length){
          const name=document.createElement("h3");
          name.textContent=namaMinatBakat;
          panel.append(name);
        }
        const jobs=officials.filter(([k])=>{
          const value=String(person[k]||"").trim();
          if(k==="ketuaLembaga" && anggotaMinatBakat.some(ketuaLPMB) && ketuaLPMB({jabatan:namaMinatBakat,nama:value}))return false;
          return Boolean(value);
        });
        if(jobs.length){
          const fields=document.createElement("dl");
          fields.className="lpmb-staff";
          for(const [key,label] of jobs){
            const line=document.createElement("div");
            const dt=document.createElement("dt"),dd=document.createElement("dd");
            dt.textContent=label;
            dd.textContent=person[key];
            line.append(dt,dd);
            fields.append(line);
          }
          panel.append(fields);
        }
        requestAnimationFrame(()=>{
          if(panel.isConnected&&!panel.hidden)stack.scrollIntoView({block:"nearest",inline:"nearest",behavior:reducedMotion.matches?"instant":"smooth"});
        });
      }
      $("#search-status").textContent=open?namaMinatBakat+" dibuka.":"Lembaga ditutup.";
    }
    unit.addEventListener("click",()=>toggleLembaga(panel.hidden));
    stack.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&!panel.hidden){toggleLembaga(false);unit.focus()}
    });
  }else{
    unit.addEventListener("click",()=>onUnit(person,unit,card));
    branch.append(unit);
  }
  return branch;
}
function drawBoard(board, entries, chart, onUnit){
  board.classList.remove("chart");
  board.classList.toggle("board-v6",chart);
  board.classList.toggle("search-results",!chart);
  if(!chart){
    board.replaceChildren(...entries.map(entry=>makeBranch(entry,onUnit)));
    return;
  }
  const leaders=document.createElement("div");
  leaders.className="leaders";
  leaders.setAttribute("role","group");
  leaders.setAttribute("aria-label","Pengurus inti");
  leaders.append(...entries.slice(0,3).map(entry=>entry.card));
  const divisions=document.createElement("div");
  divisions.className="divisions";
  const branches=entries.slice(3,chartRoles.length).map(entry=>makeBranch(entry,onUnit));
  divisions.append(...branches);
  board.replaceChildren(leaders,divisions);
  const other=grupLembaga("more-units","Lembaga dan pengurus lainnya");
  for(const {person,card} of entries.slice(chartRoles.length)){
    const parent=person.induk;
    const index=chartRoles.indexOf(String(parent||"").trim())-3;
    if(index<0){other.append(card);continue}
    const branch=branches[index];
    let linked=branch.querySelector(".attached-unit");
    if(!linked){
      linked=grupLembaga("attached-unit","Lembaga di bawah "+parent);
      branch.append(linked);
    }
    linked.append(card);
  }
  if(other.childElementCount)board.append(other);
}
function grupLembaga(cls,title){
  const group=document.createElement("div");
  group.className=cls;
  group.setAttribute("role","group");
  group.setAttribute("aria-label",title);
  return group;
}

function showUnit(person,trigger){
  const campuses=person.jabatan===campusRole;
  const data=unitData(person.jabatan,person);
  const field=roleLabel(person.jabatan);
  const title=campuses?"Daftar Komisariat":data.lembaga||"Pengurus Lembaga";
  const heading='<header class="unit-head"><p>'+plain(field)+'</p><h2 id="popup-title">'+plain(title)+'</h2></header>';
  let body;
  if(campuses){
    body=data.daftarKomisariat.length?
      '<ul class="campus-list">'+data.daftarKomisariat.map(name=>'<li>'+campusIcon+'<span>'+plain(name)+'</span></li>').join("")+'</ul>':
      '<p class="unit-missing">Daftar komisariat belum tersedia.</p>';
    if(data.daftarKomisariat.length && data.catatanKomisariat){
      body+='<p class="campus-note">'+plain(data.catatanKomisariat)+'</p>';
    }
  }else{
    body='<dl class="unit-roles">'+officials.map(([key,role])=>
      '<div><dt>'+role+'</dt><dd>'+(data[key]?plain(data[key]):'<span class="unit-missing">Belum tersedia</span>')+'</dd></div>'
    ).join("")+'</dl>';
  }
  openDetail("unit",heading+'<div class="unit-body">'+body+'</div>',trigger);
}

const sourceBoard=(Array.isArray(window.PENGURUS)?window.PENGURUS:[]).filter(Boolean).map(raw=>{
  const jabatan=String(raw.jabatan||"").trim().replace(/\s+/g," ");
  const person={...raw,jabatan,nama:String(raw.nama||"").trim()};
  if(person.jabatan===campusRole && !Object.hasOwn(raw,"daftarKomisariat")){
    person.daftarKomisariat=kampusAwal.daftarKomisariat;
    person.catatanKomisariat=kampusAwal.catatanKomisariat;
  }
  return person;
});
const orderedBoard=chartOrder(sourceBoard,person=>person.jabatan);
// Pertahankan semua kartu di luar struktur inti, termasuk pengurus lembaga.
const pengurus=orderedBoard?[...orderedBoard,...sourceBoard.filter(person=>!orderedBoard.includes(person))]:sourceBoard;
const anggotaMinatBakat=pengurus.filter(isMinatBakat);
function parentMinatBakat(){
  return pengurus.find(p=>p.jabatan===indukMinatBakat);
}
let visible=[];
// Jika foto tidak ditemukan, kartu dan jendela biodata tetap menampilkan inisial.
document.addEventListener("error",event=>{
  const img=event.target;
  if(img instanceof HTMLImageElement && img.matches(".monogram img")){
    img.parentElement.textContent=img.dataset.initials||"";
  }
},true);
function portrait(person){
  const initials=plain(person.inisial||person.nama.split(/\s+/).slice(0,2).map(word=>word[0]).join(""));
  const path=String(person.foto||"").trim();
  const image=/^(?:assets\/[\w./-]+|data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+)$/.test(path);
  return '<span class="monogram" aria-hidden="true">'+(image?'<img alt="" data-initials="'+initials+'" src="'+plain(path)+'">':initials)+'</span>';
}
function contact(key,value){
  const v=plain(value);
  if(key==="hp"&&/^\+?[\d\s().-]{6,30}$/.test(value))return '<a class="textlink" href="tel:'+value.replace(/[^0-9+]/g,'')+'">'+v+'</a>';
  if(key==="email"&&/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(value))return '<a class="textlink" href="mailto:'+encodeURIComponent(value).replace("%40","@")+'">'+v+'</a>';
  return v||"—";
}
function showBio(person,trigger,direction=0){
  const pos=visible.indexOf(person);
  const ttl=[person.tempatLahir,person.tanggalLahir].filter(Boolean).join(", ");
  const labelLahir=person.tempatLahir && person.tanggalLahir ? "Tempat, tanggal lahir" : (person.tempatLahir?"Tempat lahir":"Tanggal lahir");
  const rows=[["Lembaga","lembaga",person.jabatan==="Presidium Hubungan Perguruan Tinggi"?"":person.lembaga],[labelLahir,"lahir",ttl],["Asal kampus","kampus",person.kampus],["Asal komisariat","komisariat",person.komisariat],["Alamat","alamat",person.alamat],["Nomor HP","hp",person.hp],["Alamat email","email",person.email]].filter(([, ,value])=>String(value||"").trim());
  const nav=visible.length<2?"":'<div><button class="round" type="button" data-dir="-1" aria-label="Pengurus sebelumnya">'+icon("chevron-left")+'</button><span>'+(pos+1)+' / '+visible.length+'</span><button type="button" class="round" data-dir="1" aria-label="Pengurus berikutnya">'+icon("chevron-right")+'</button></div>';
  openDetail("bio",'<div class="bio-head"><p class="eyebrow">Biodata pengurus</p><div class="bio-title">'+portrait(person)+'<div aria-live="polite"><h2 id="popup-title">'+namaTampil(person)+'</h2><p>'+plain(person.jabatan)+'</p></div></div></div><div class="bio-main"><dl>'+
    rows.map(([label,key,value])=>'<div><dt>'+label+'</dt><dd>'+contact(key,value||"")+'</dd></div>').join("")+
    '</dl>'+(!rows.length?'<small>Biodata tambahan belum tersedia.</small>':'')+
    '</div><footer class="bio-end"><button class="textlink" id="via" type="button">Hubungi sekretariat</button>'+nav+'</footer>',trigger,direction);
  all("[data-dir]",detail).forEach(b=>b.addEventListener("click",()=>{
    const dir=Number(b.dataset.dir);
    showBio(visible[(pos+dir+visible.length)%visible.length],null,dir);
    $('[data-dir="'+dir+'"]',detail).focus({preventScroll:true});
  }));
  $("#via").addEventListener("click",()=>compose("Menghubungi pengurus",person.jabatan));
}

function makeCard(person,role,i){
  const card=document.createElement("button");
  card.className="person "+roleClass(person.jabatan);
  card.type="button";
  card.style.setProperty("--i",Math.min(i,8));
  card.setAttribute("aria-label","Biodata "+namaLabel(person)+", "+person.jabatan);
  card.setAttribute("aria-haspopup","dialog");
  const short=role==="Sekretaris Jenderal"?"Sekjen":role==="Ketua Presidium"?"Ketua":role;
  const title=role===short?plain(role):'<span class="role-full">'+plain(role)+'</span><span class="role-short">'+short+'</span>';
  card.innerHTML=portrait(person)+'<span class="identity"><small>'+title+'</small><strong>'+namaTampil(person)+'</strong></span>';
  card.addEventListener("click",()=>showBio(person,card));
  return card;
}
function renderPeople(){
  const board=$("#people");
  const query=$("#find").value.trim().toLocaleLowerCase("id");
  const words=query.split(/\s+/);
  const chart=!query && !!orderedBoard;
  board.setAttribute("aria-label",chart?"Bagan Dewan Pimpinan Cabang":"Daftar pengurus");
  const parent=parentMinatBakat();
  visible=pengurus.filter(person=>(!parent||!isMinatBakat(person))&&matchesBoard(person,words));
  $(".empty").hidden=visible.length>0;
  $("#search-status").textContent=visible.length+" pengurus ditemukan";
  const entries=visible.map((person,i)=>({
    person,card:makeCard(person,chart && person.jabatan==="Presidium RISTEK" ? "Presidium Riset dan Teknologi" : person.jabatan,i)
  }));
  drawBoard(board,entries,chart,showUnit);
}
$("#find").addEventListener("input",renderPeople);
$("#clear").addEventListener("click",()=>{$("#find").value="";renderPeople();$("#find").focus()});
renderPeople();

function compose(topic,role="pengurus cabang",trigger){
  const messages={
    "Informasi umum":"Halo PMKRI Cabang Makassar, saya ingin bertanya tentang kegiatan cabang.",
    "Keanggotaan":"Halo PMKRI Cabang Makassar, saya ingin bergabung. Boleh saya mengetahui syarat dan jadwal penerimaan anggota baru?",
    "Kerja sama":"Halo PMKRI Cabang Makassar, saya ingin membicarakan rencana kerja sama kegiatan.",
    "Menghubungi pengurus":"Halo Sekretariat PMKRI Makassar, mohon bantuan untuk menghubungi "+role+"."
  };
  openDetail("message",'<div class="compose"><p class="eyebrow">Kontak cabang</p><h2 class="pop-title" id="popup-title">Hubungi kami</h2><label for="topic">Keperluan</label><div class="selectbox"><select id="topic">'+Object.keys(messages).map(item=>'<option>'+item+'</option>').join("")+'</select>'+icon("chevron-down")+'</div><label for="pesan">Pesan</label><textarea id="pesan" rows="5" maxlength="1600" required></textarea><p role="alert" hidden class="formerror">Tulis pesan sebelum membuka WhatsApp.</p><a class="btn wine" id="chat" target="_blank" rel="noopener noreferrer">'+icon("message-circle")+' Lanjut ke WhatsApp</a><small>Anda dapat meninjau dan mengirim pesan di WhatsApp.</small></div>',trigger);
  const select=$("#topic"),message=$("#pesan"),link=$("#chat");
  function update(){
    $(".formerror").hidden=true;
    link.href=wa+encodeURIComponent(message.value.trim());
  }
  select.value=topic;message.value=messages[topic];update();
  select.addEventListener("change",()=>{message.value=messages[select.value];update()});
  message.addEventListener("input",update);
  link.addEventListener("click",event=>{if(!message.value.trim()){event.preventDefault();$(".formerror").hidden=false;message.focus()}});
}
all("[data-ask]").forEach(button=>button.addEventListener("click",()=>compose(button.dataset.ask,undefined,button)));
$("#copy").addEventListener("click",async event=>{
  const btn=event.currentTarget;
  try{await navigator.clipboard.writeText($("#alamat").textContent);btn.textContent="Alamat disalin"}
  catch{const range=document.createRange();range.selectNodeContents($("#alamat"));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);btn.textContent="Pilih Salin di perangkat Anda"}
  setTimeout(()=>btn.textContent="Salin alamat",3500);
});
// Background otomatis mengikuti foto Beranda
document.querySelectorAll("#beranda .photos img").forEach(foto => {
    const latar = document.createElement("div");

    latar.className = "latar-foto";
    latar.style.backgroundImage = `url("${foto.src}")`;

    foto.after(latar);

    function ukur() {
        foto.style.setProperty(
            "--rasio",
            foto.naturalWidth / foto.naturalHeight
        );
    }

    if (foto.naturalWidth) ukur();
    else foto.addEventListener("load", ukur);
});
