"use strict";
document.addEventListener("DOMContentLoaded", async () => {
    const el = id => document.getElementById(id);
    const status = (message, error=false) => {
        el("status").textContent = message;
        el("status").classList.toggle("error", error);
    };
    const db = typeof supabaseClient !== "undefined" ? supabaseClient : null;
    const select = el("member"), front = el("front"), back = el("back");
    let cards = new Map(), selected = null, generation = 0;
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    function validCard(c) {
        return c && c.card_status === "active" && !c.revoked_at &&
            (!c.expires_at || Date.parse(c.expires_at) > Date.now()) &&
            c.members?.membership_status === "active";
    }
    async function requireAdmin() {
        const {data, error} = await db.auth.getUser();
        if (error || !data?.user) throw new Error("Sesi administrator tidak tersedia.");
        const {data:admin,error:adminError} = await db.from("admins")
            .select("role,is_active").eq("id", data.user.id).maybeSingle();
        if(adminError || !admin?.is_active || !["admin","super_admin"].includes(admin.role))
            throw new Error("Akses administrator ditolak.");
    }
    function clearCard() {
    selected = null;
    el("signature-file").value = "";
    el("signature-file").disabled = true;
    el("signature-upload").disabled = true;
    el("cards").hidden = true;
    for(const c of [front,back]) c.getContext("2d").clearRect(0,0,c.width,c.height);
}
function loadImage(src, label = "Gambar") {
    return new Promise((resolve, reject) => {
        const i = new Image();
           i.onload = () => {
            console.log(
                label + " berhasil dimuat:",
                i.naturalWidth,
                i.naturalHeight
            );
            resolve(i);
        };

        i.onerror = (error) => {
            console.error(
                "Gagal memuat " + label,
                error
            );

            reject(new Error(
                label + " tidak dapat dimuat."
            ));
        };

        i.src = src;
    });
}

    function drawPhoto(ctx,img) {
        // Diukur dari template Canva 1369 x 864. Memotong tengah mengikuti bingkai asli.
        const x=73,y=413,w=220,h=242;
        const ratio=Math.max(w/img.naturalWidth,h/img.naturalHeight);
        const iw=img.naturalWidth*ratio,ih=img.naturalHeight*ratio;
        ctx.save();
        ctx.beginPath(); ctx.roundRect(x,y,w,h,12); ctx.clip();
        ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);
        ctx.restore();
    }
    // Gunakan kontras setempat agar bayangan kertas tidak ikut tercetak.
    function makeTransparentSignature(img) {
        const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement("canvas");
        const w = canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext("2d", {willReadFrequently:true});
        ctx.drawImage(img, 0, 0, w, h);
        const frame = ctx.getImageData(0, 0, w, h);
        const p = frame.data, n = w*h, stride = w+1;
        const dark = new Uint8Array(n);
        const sum = new Uint32Array(stride*(h+1));
        let clear = 0;
        for (let y=0; y<h; y++) {
            let row = 0;
            for (let x=0; x<w; x++) {
                const k = y*w+x, i = 4*k;
                if (p[i+3] === 0) clear++;
                // PNG lama menyimpan tingkat gelap di kanal alfa.
                const light = 0.213*p[i]+0.715*p[i+1]+0.072*p[i+2];
                dark[k] = Math.round((255-light)*p[i+3]/255);
                row += dark[k];
                sum[(y+1)*stride+x+1] = sum[y*stride+x+1]+row;
            }
        }
        const r = Math.max(6, Math.round(Math.min(w,h)/40));
        const clean = clear > n*0.6;
        // Ambil juga tinta tipis, lalu pisahkan bintik dari rangkaian piksel tinta.
        const ink = new Uint8ClampedArray(n);
        for (let y=0; y<h; y++) {
            const a=Math.max(0,y-r)*stride, b=Math.min(h,y+r+1)*stride;
            for (let x=0; x<w; x++) {
                const k=y*w+x;
                if (clean) {
                    ink[k]=p[4*k+3];
                } else {
                    const l=Math.max(0,x-r), u=Math.min(w,x+r+1);
                    const mean=(sum[b+u]-sum[b+l]-sum[a+u]+sum[a+l]) /
                        ((u-l)*((b-a)/stride));
                    ink[k]=(dark[k]-mean-7)*11;
                }
            }
        }
        const labels=new Int32Array(n), queue=new Int32Array(n);
        const sizes=[0];
        let largest=0;
        for (let k=0;k<n;k++) {
            if (ink[k]<24 || labels[k]) continue;
            const id=sizes.length;
            let end=1, peak=0;
            queue[0]=k;
            labels[k]=id;
            for (let j=0;j<end;j++) {
                const q=queue[j], x=q%w;
                peak=Math.max(peak,ink[q]);
                for (let row=q-w;row<=q+w;row+=w) {
                    if (row<0 || row>=n) continue;
                    for (let t=row-(x>0?1:0); t<=row+(x<w-1?1:0); t++) {
                        if (ink[t]>=24 && !labels[t]) {
                            labels[t]=id;
                            queue[end++]=t;
                        }
                    }
                }
            }
            const size=peak>=(clean?40:85)?end:0;
            sizes.push(size);
            largest=Math.max(largest,size);
        }
        const minimum=Math.max(3,Math.min(30,Math.round(largest*0.006)),Math.floor(Math.min(w,h)/100));
        let left=w, top=h, right=-1, bottom=-1, count=0;
        for (let k=0;k<n;k++) {
            const i=4*k;
            if (sizes[labels[k]]<minimum) {
                p[i+3]=0;
                continue;
            }
            if (!clean) p[i]=p[i+1]=p[i+2]=0;
            p[i+3]=ink[k];
            const x=k%w, y=Math.floor(k/w);
            count++;
            left=Math.min(left,x); top=Math.min(top,y);
            right=Math.max(right,x); bottom=Math.max(bottom,y);
        }
        if (count<10 || right-left<3 || bottom-top<2)
            throw new Error("Goresan tidak terbaca. Gunakan foto lebih dekat dengan cahaya merata.");
        const pad=Math.max(3,Math.ceil(Math.max(right-left,bottom-top)*0.035));
        const out=document.createElement("canvas");
        out.width=right-left+1+2*pad;
        out.height=bottom-top+1+2*pad;
        out.getContext("2d").putImageData(frame,pad-left,pad-top);
        return out;
    }

    function drawValue(ctx,value,x,y,width,weight="500") {
        let text = String(value ?? "").trim().replace(/\s+/g," ");
        if (!text) throw new Error("Data KTA belum lengkap.");
        // Menyusutkan ukuran huruf; apabila nama ekstrem, tidak dipotong diam-diam.
        for(let size=25;size>=16;size--){
            ctx.font=weight+" "+size+"px Arial, sans-serif";
            if(ctx.measureText(text).width<=width){
                ctx.fillStyle="#101010"; ctx.textBaseline="middle";
                ctx.fillText(text,x,y); return;
            }
        }
        throw new Error("Data terlalu panjang untuk template KTA. Periksa biodata anggota.");
    }
    function verificationUrl(token) {
        if(!uuid.test(token)) throw new Error("Token QR tidak valid.");
        const url = new URL("https://pmkri-mksr.vercel.app/verifikasi-kta.html");
        url.hash="token="+token;
        return url.href;
    }
    async function render(id) {
        const run=++generation;
        clearCard();
        if(!id){status("Pilih KTA anggota untuk melihat kartu.");return;}
        status("Memuat KTA dan pasfoto...");
        try{
            await requireAdmin();
            const {data:c,error}=await db.from("member_cards")
              .select("id,card_number,verification_token,card_status,issued_at,expires_at,revoked_at,members(id,full_name,gender,commissariat_code,photo_path,signature_path,membership_status)")
                .eq("id",id).maybeSingle();
            if(error) throw error;
            if(!validCard(c)) throw new Error("KTA tidak aktif atau tidak dapat diakses.");
            if(!c.members.photo_path) throw new Error("Pasfoto belum tersedia.");
            const {data:photo,error:photoError}=await db.storage.from("member-photos").download(c.members.photo_path);
            if(photoError || !photo) throw new Error("Pasfoto tidak dapat diakses.");
            
console.log("Informasi pasfoto:", {
    type: photo.type,
    size: photo.size
});

if (photo.size === 0) {
    throw new Error("File pasfoto kosong.");
}

const objectUrl = URL.createObjectURL(photo);

            let assets;
            try {
                
assets = await Promise.all([
    loadImage(
        "./kta-depan.png",
        "Template KTA depan"
    ),
    loadImage(
        "./kta-back.png",
        "Template KTA belakang"
    ),
    loadImage(
        objectUrl,
        "Pasfoto anggota"
    )
]);

            } finally {URL.revokeObjectURL(objectUrl);}
            // Memuat tanda tangan anggota
let signatureImg = null;
let signatureFailed = false;

if (c.members.signature_path) {
    try {
        const { data: signature, error: signatureError } =
            await db.storage
                .from("member-signatures")
                .download(c.members.signature_path);

        if (signatureError || !signature) {
            throw new Error("Tanda tangan tidak dapat dimuat.");
        }

        const signatureUrl = URL.createObjectURL(signature);

        try {
            signatureImg = makeTransparentSignature(
    await loadImage(
        signatureUrl,
        "Tanda tangan anggota"
    )
);
        } finally {
            URL.revokeObjectURL(signatureUrl);
        }
    } catch (error) {
        signatureFailed = true;
        console.warn("Gagal memuat tanda tangan.", error);
    }
}
            if(run!==generation) return;
            if(typeof QRious!=="function") throw new Error("Library QR Code gagal dimuat. Coba muat ulang halaman.");
            const [f,b,p]=assets;
            if(f.naturalWidth!==1369||f.naturalHeight!==864||b.naturalWidth!==1369||b.naturalHeight!==864)
                throw new Error("Ukuran template berbeda dari template yang disiapkan. Periksa file PNG.");
            const fc=front.getContext("2d"),bc=back.getContext("2d");
            fc.drawImage(f,0,0);bc.drawImage(b,0,0);drawPhoto(fc,p);
// Menampilkan tanda tangan di bawah foto
if (signatureImg) {
    const sx = 88;
    const sy = 665;
    const sw = 190;
    const sh = 92;

    const scale = Math.min(
        sw / signatureImg.width,
        sh / signatureImg.height
    );

    const iw = signatureImg.width * scale;
    const ih = signatureImg.height * scale;

    fc.drawImage(
        signatureImg,
        sx + (sw - iw) / 2,
        sy + (sh - ih) / 2,
        iw,
        ih
    );
}
            // Label asli terletak di kiri x=630; baseline diselaraskan dengan template.
            drawValue(fc,c.members.full_name,650,423,675,"600");
            drawValue(fc,c.members.gender,650,505,675);
            drawValue(fc,c.members.commissariat_code,650,587,420);
            drawValue(fc,c.card_number,650,665,420,"700");
            // QR berukuran ~15,8 mm, termasuk ruang putih untuk pemindaian.
            const qrCanvas=document.createElement("canvas");
            new QRious({
    element:qrCanvas,
    value:verificationUrl(c.verification_token),
    size:252,
    padding:24,
    level:"M",
    background:"white",
    backgroundAlpha:0,
    foreground:"black",
    foregroundAlpha:1
});
            fc.save();fc.imageSmoothingEnabled=false;fc.drawImage(qrCanvas,1092,548,252,252);fc.restore();
            // Tempat dan tanggal penerbitan KTA
const tanggalTerbit = new Date(c.issued_at)
    .toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Makassar"
    }).replace(/\//g, "-");

fc.save();
fc.font = "500 20px Arial, sans-serif";
fc.fillStyle = "#101010";
fc.textAlign = "center";
fc.textBaseline = "middle";
fc.fillText("Makassar", 1198, 765);
fc.fillText(tanggalTerbit, 1198, 790);
fc.restore();
           selected=c;
el("cards").hidden=false;
el("signature-file").disabled=false;
el("signature-upload").disabled=false;
            status(
    signatureFailed
        ? "KTA dimuat, tetapi tanda tangan gagal ditampilkan."
        : "KTA siap dilihat dan diunduh.",
    signatureFailed
);
return !signatureFailed;
        }catch(e){if(run===generation){clearCard();status(e.message || "Gagal memuat KTA.",true);}}
    }
    async function loadCards(){
        let rows=[];
        for(let start=0;;start+=500){
            const {data,error}=await db.from("member_cards")
                .select("id,card_number,card_status,expires_at,revoked_at,members(id,full_name,membership_status)")
                .eq("card_status","active").is("revoked_at",null).order("id").range(start,start+499);
            if(error)throw error;
            rows.push(...data);
            if(data.length<500)break;
        }
        rows=rows.filter(validCard).sort((a,b)=>a.members.full_name.localeCompare(b.members.full_name,"id"));
        cards=new Map(rows.map(c=>[c.id,c]));
        select.replaceChildren(new Option(rows.length?"Pilih anggota":"Belum ada KTA aktif",""));
        for(const c of rows) select.add(new Option(c.members.full_name+" — "+c.card_number,c.id));
        select.disabled=!rows.length;
        if(rows.length===1){select.value=rows[0].id;await render(rows[0].id);}
        else status(rows.length?"Pilih KTA anggota untuk melihat kartu.":"Belum ada KTA aktif yang dapat ditampilkan.");
    }
    function download(canvas,side) {
        if(!selected)return;
        const name=selected.card_number.replace(/[^a-zA-Z0-9_-]/g,"-");
        canvas.toBlob(blob=>{
            if(!blob){status("Gagal membuat PNG.",true);return;}
            const url=URL.createObjectURL(blob);
            const a=document.createElement("a");a.href=url;a.download="KTA-"+name+"-"+side+".png";a.click();
            setTimeout(()=>URL.revokeObjectURL(url),5000);
        },"image/png");
    }
    select.addEventListener("change",()=>render(select.value));
    // Upload tanda tangan anggota
el("signature-upload").addEventListener("click", async () => {
    if (!selected || !selected.members?.id) return;

    const card = selected;
    const input = el("signature-file");
    const button = el("signature-upload");
    const file = input.files[0];

    if (!file) {
        status("Pilih file tanda tangan terlebih dahulu.", true);
        return;
    }
if (!["image/png", "image/jpeg"].includes(file.type)) {
    status("Tanda tangan harus berformat JPG, JPEG, atau PNG.", true);
    return;
}

    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
        status("Ukuran file tidak valid. Maksimal 10 MB.", true);
        return;
    }

    select.disabled = true;
    input.disabled = true;
    button.disabled = true;

    try {
        await requireAdmin();

        status("Menyimpan tanda tangan anggota...");

        const memberId = card.members.id;
        const path = memberId + "/" + crypto.randomUUID() + ".png";
        // Konversi otomatis menjadi PNG transparan
status("Menghapus latar belakang tanda tangan...");

const sourceUrl = URL.createObjectURL(file);
let transparentPng;

try {
    const originalImage = await loadImage(
        sourceUrl,
        "Tanda tangan asli"
    );

    const transparentCanvas =
        makeTransparentSignature(originalImage);

    transparentPng = await new Promise(resolve => {
        transparentCanvas.toBlob(resolve, "image/png");
    });

    if (!transparentPng || transparentPng.size === 0) {
        throw new Error("Konversi tanda tangan gagal.");
    }

    if (transparentPng.size > 10 * 1024 * 1024) {
        throw new Error("Hasil konversi melebihi 10 MB.");
    }

} finally {
    URL.revokeObjectURL(sourceUrl);
}

        const { error: uploadError } = await db.storage
            .from("member-signatures")
           .upload(path, transparentPng, {
                contentType: "image/png",
                upsert: false
            });

        if (uploadError) throw uploadError;

        const { data: saved, error: updateError } = await db
            .from("members")
            .update({ signature_path: path })
            .eq("id", memberId)
            .select("id,signature_path")
            .single();

        if (updateError) throw updateError;

        if (saved.signature_path !== path) {
            throw new Error("Tanda tangan belum tersimpan.");
        }

        const rendered = await render(card.id);

if (rendered && selected?.id === card.id) {
    status("Tanda tangan berhasil disimpan.");
}
    } catch (error) {
        status(error.message || "Gagal menyimpan tanda tangan.", true);
    } finally {
        select.disabled = !cards.size;

        if (selected?.id === card.id) {
            input.disabled = false;
            button.disabled = false;
        }
    }
});
    el("download-front").addEventListener("click",()=>download(front,"depan"));
    el("download-back").addEventListener("click",()=>download(back,"belakang"));
    el("download-pdf").addEventListener("click",()=>{
        if(!selected)return;
        try{
            if(!window.jspdf?.jsPDF)throw new Error("Library PDF belum dimuat. Coba muat ulang.");
            const pdf=new window.jspdf.jsPDF({orientation:"landscape",unit:"mm",format:[85.60,53.98]});
            pdf.addImage(front.toDataURL("image/png"),"PNG",0,0,85.60,53.98);
            pdf.addPage([85.60,53.98],"landscape");
            pdf.addImage(back.toDataURL("image/png"),"PNG",0,0,85.60,53.98);
            pdf.save("KTA-"+selected.card_number.replace(/[^a-zA-Z0-9_-]/g,"-")+".pdf");
        }catch(e){status(e.message||"Gagal membuat PDF.",true);}
    });
    el("print").addEventListener("click",()=>{if(selected)window.print();});
    try{
        if(!db)throw new Error("Konfigurasi Supabase gagal dimuat.");
        try{await requireAdmin();}catch(e){location.replace("admin-login.html");return;}
        el("workspace").hidden=false;
        el("preview-note").hidden=location.hostname==="pmkri-mksr.vercel.app";
        await loadCards();
    }catch(e){status(e.message||"Gagal menghubungkan database.",true);}
});
