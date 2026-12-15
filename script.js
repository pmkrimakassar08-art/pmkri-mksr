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
    const from=trigger?.getBoundingClientRect();
    const to=pop.getBoundingClientRect();
    const dx=from?(from.x+from.width/2-to.x-to.width/2)*.32:0;
    const dy=from?(from.y+from.height/2-to.y-to.height/2)*.32:18;
    dialogStart={opacity:0,transform:"translate("+dx+"px,"+dy+"px) scale(.78)"};
    dialogMotion=pop.animate([dialogStart,{opacity:1,transform:"none"}],
      {duration:390,easing});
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
const links=all("#navigasi a");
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
  ],{duration:460,easing});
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
  const direction=Math.sign(index-previous);
  sweep.classList.toggle("backward",direction<0);
  sweep.classList.add("running");
  transition=page.animate([
    {opacity:.34,transform:"translateX("+(direction*24)+"px)"},
    {opacity:1,transform:"none"}
  ],{duration:425,easing});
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
    control.animate([{scale:".96"},{scale:"1"}],{duration:230,easing:"ease-out"});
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
    const dir=i>previous?1:-1;
    photoMove=next.animate(
      [{translate:dir*2+"% 0",opacity:.25},{translate:"0 0",opacity:1}],
      {duration:650,easing}
    );
  }
  shots.forEach((image,k)=>image.classList.toggle("show",k===slide));
  dots.forEach((btn,k)=>btn.setAttribute("aria-pressed",String(k===slide)));
  $("#slide-status").textContent=dots[slide].getAttribute("aria-label");
}
dots.forEach((button,i)=>button.addEventListener("click",()=>changeSlide(i)));
all("[data-slide]").forEach(button=>button.addEventListener("click",()=>changeSlide(slide+Number(button.dataset.slide))));
let point;
$(".hero").addEventListener("touchstart",e=>{point=e.touches[0]},{passive:true});
$(".hero").addEventListener("touchend",e=>{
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

// Susun ulang bagan: sekretaris jenderal, ketua, dan bendahara
// berada di tingkat pimpinan, diikuti bidang-bidang presidium.
const pengurus=window.PENGURUS.slice();
const rankPerson = jabatan => {
  if(jabatan==="Sekretaris Jenderal")return "secretary";
  if(jabatan==="Ketua Presidium")return "chair";
  if(jabatan==="Bendahara")return "treasurer";
  if(jabatan==="Lembaga Pengembangan Minat dan Bakat")return "institution";
  return "field";
};
const chartOrder=[
  ...pengurus.filter(person=>person.jabatan==="Sekretaris Jenderal"),
  ...pengurus.filter(person=>person.jabatan==="Ketua Presidium"),
  ...pengurus.filter(person=>person.jabatan==="Bendahara"),
  ...pengurus.filter(person=>!["Sekretaris Jenderal","Ketua Presidium","Bendahara"].includes(person.jabatan))
];
const orderedPengurus=chartOrder.length===pengurus.length?chartOrder:pengurus;
const chartPengurus=orderedPengurus;
let visible=chartPengurus.slice();
function portrait(person){
  const initials=plain(person.inisial||person.nama.split(/\s+/).slice(0,2).map(word=>word[0]).join(""));
  const path=String(person.foto||"");
  const image=/^(?:assets\/[\w./-]+|data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+)$/.test(path);
  return '<span class="monogram" aria-hidden="true">'+(image?'<img alt="" src="'+plain(path)+'">':initials)+'</span>';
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
  const rows=[["Tempat, tanggal lahir","lahir",ttl],["Asal kampus","kampus",person.kampus],["Asal komisariat","komisariat",person.komisariat],["Alamat","alamat",person.alamat],["Nomor HP","hp",person.hp],["Alamat email","email",person.email]];
  const nav=visible.length<2?"":'<div><button class="round" type="button" data-dir="-1" aria-label="Pengurus sebelumnya">'+icon("chevron-left")+'</button><span>'+(pos+1)+' / '+visible.length+'</span><button type="button" class="round" data-dir="1" aria-label="Pengurus berikutnya">'+icon("chevron-right")+'</button></div>';
  openDetail("bio",'<div class="bio-head"><p class="eyebrow">Biodata pengurus</p><div class="bio-title">'+portrait(person)+'<div aria-live="polite"><h2 id="popup-title">'+plain(person.nama)+'</h2><p>'+plain(person.jabatan)+'</p></div></div></div><div class="bio-main"><dl>'+
    rows.map(([label,key,value])=>'<div><dt>'+label+'</dt><dd>'+contact(key,value||"")+'</dd></div>').join("")+
    '</dl>'+(rows.some(row=>!row[2])?'<small>Tanda “—” berarti data belum dipublikasikan.</small>':'')+
    '</div><footer class="bio-end"><button class="textlink" id="via" type="button">Hubungi sekretariat</button>'+nav+'</footer>',trigger,direction);
  all("[data-dir]",detail).forEach(b=>b.addEventListener("click",()=>{
    const dir=Number(b.dataset.dir);
    showBio(visible[(pos+dir+visible.length)%visible.length],null,dir);
    $('[data-dir="'+dir+'"]',detail).focus({preventScroll:true});
  }));
  $("#via").addEventListener("click",()=>compose("Menghubungi pengurus",person.jabatan));
}
function renderPeople(){
  const board=$("#people");
  const query=$("#find").value.trim().toLocaleLowerCase("id");
  const words=query.split(/\s+/);
  const chart=!query && chartPengurus.length>=3;
  board.classList.toggle("chart",chart);
  board.classList.toggle("search-results",!chart);
  board.setAttribute("aria-label",chart?"Bagan Dewan Pimpinan Cabang":"Daftar pengurus");
  visible=(chart?chartPengurus:chartPengurus).filter(p=>words.every(term=>(p.nama+" "+p.jabatan).toLocaleLowerCase("id").includes(term)));
  $(".empty").hidden=visible.length>0;
  $("#search-status").textContent=visible.length+" pengurus ditemukan";
  board.replaceChildren(...visible.map((person,i)=>{
    const position=chart?rankPerson(person.jabatan):"field";
    const card=document.createElement("button");
    card.className="person "+position;
    card.type="button";
    card.style.setProperty("--i",Math.min(i,8));
    card.setAttribute("aria-label","Biodata "+person.nama+", "+person.jabatan);
    card.setAttribute("aria-haspopup","dialog");
    card.innerHTML=portrait(person)+'<span class="identity"><small>'+plain(person.jabatan)+'</small><strong>'+plain(person.nama)+'</strong></span>';
    card.addEventListener("click",()=>showBio(person,card));
    if(!chart)return card;
    const node=document.createElement("div");
    node.className="node "+position;
    node.append(card);
    return node;
  }));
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