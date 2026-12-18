"use strict";
document.addEventListener("DOMContentLoaded",async()=>{
    const el=id=>document.getElementById(id);
    const token=new URLSearchParams(location.hash.slice(1)).get("token");
    const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    function show(message,kind){
        el("status").textContent=message;el("status").className="result "+kind;
    }
    if(!token||!uuid.test(token)){show("Kode verifikasi tidak valid.","invalid");return;}
    try{
        const {data,error}=await supabaseClient.rpc("verify_member_card",{p_token:token});
        if(error)throw error;
        if(data?.valid!==true){show("KTA tidak berlaku atau tidak ditemukan.","invalid");return;}
        show("KTA VALID — Anggota aktif PMKRI Cabang Makassar.","valid");
        el("number").textContent=data.card_number;
        el("commissariat").textContent=data.commissariat_code||"—";
        el("details").hidden=false;
    }catch(e){
        show("Verifikasi tidak dapat dilakukan saat ini. Silakan coba kembali.","invalid");
    }
});
