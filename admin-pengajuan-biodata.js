// PMKRI Makassar - Panel persetujuan perubahan biodata.
// Pasang sebagai admin-pengajuan-biodata.js setelah script admin.js.
document.addEventListener("DOMContentLoaded", async () => {
    "use strict";

    const dashboard = document.getElementById("admin-dashboard");
    if (!dashboard || document.getElementById("pengajuan-biodata-admin")) return;
    if (typeof supabaseClient === "undefined") return;

    const db = supabaseClient;
    const labels = Object.freeze({
        full_name: "Nama lengkap",
        phone: "Nomor telepon / WhatsApp",
        address: "Alamat",
        university: "Universitas",
        faculty: "Fakultas",
        study_program: "Program studi"
    });
    const statuses = Object.freeze({
        pending: "Menunggu",
        approved: "Disetujui",
        rejected: "Ditolak"
    });
    const pageSize = 100;
    let adminId = null;
    let offset = 0;
    let busy = false;
    let closed = false;
    let generation = 0;

    function node(tag, text, className) {
        const element = document.createElement(tag);
        if (text !== undefined) element.textContent = String(text);
        if (className) element.className = className;
        return element;
    }

    function button(text, action, className = "") {
        const b = node("button", text, "pr-button " + className);
        b.type = "button";
        b.addEventListener("click", action);
        return b;
    }

    function displayValue(value) {
        return value == null || value === "" ? "—" : String(value);
    }

    function dateText(value) {
        if (!value) return "—";
        const d = new Date(value);
        return Number.isNaN(d.getTime()) ? "—" :
            d.toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Makassar"
            }) + " WITA";
    }

    const style = node("style");
    style.textContent = `
        #pengajuan-biodata-admin{grid-column:1/-1;box-sizing:border-box;min-width:0;width:100%;margin:24px 0;color:#292526;background:#fff;border:1px solid #e9e0dc;border-radius:16px;padding:24px;box-shadow:0 4px 16px #65000009}
        #pengajuan-biodata-admin[hidden]{display:none!important}
        #pengajuan-biodata-admin *{box-sizing:border-box;overflow-wrap:anywhere}
        #pengajuan-biodata-admin h2{margin:0;color:#650000;font-size:22px;line-height:1.3}
        #pengajuan-biodata-admin p{margin:0;line-height:1.5}
        #pengajuan-biodata-admin .pr-subtitle{color:#716b6b;font-size:13px;margin-top:5px}
        #pengajuan-biodata-admin .pr-head,#pengajuan-biodata-admin .pr-controls,#pengajuan-biodata-admin .pr-actions,#pengajuan-biodata-admin .pr-page{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
        #pengajuan-biodata-admin .pr-head{justify-content:space-between;gap:16px}
        #pengajuan-biodata-admin .pr-controls{margin:18px 0 12px}
        #pengajuan-biodata-admin .pr-controls label{font-size:13px;font-weight:700;color:#650000}
        #pengajuan-biodata-admin select,#pengajuan-biodata-admin textarea{background:#fff;border:1px solid #ddd1cd;border-radius:8px;padding:10px;font:inherit;color:#292526;max-width:100%}
        #pengajuan-biodata-admin textarea{width:100%;min-height:72px;resize:vertical}
        #pengajuan-biodata-admin .pr-button{background:#fff;color:#650000;border:1px solid #cdbfba;padding:10px 14px;border-radius:8px;font:600 13px system-ui,sans-serif;cursor:pointer;white-space:normal}
        #pengajuan-biodata-admin .pr-button:hover{background:#f7f0ed}
        #pengajuan-biodata-admin .pr-button:disabled{opacity:.55;cursor:not-allowed}
        #pengajuan-biodata-admin .pr-approve{background:#17633b;color:#fff;border-color:#17633b}
        #pengajuan-biodata-admin .pr-approve:hover{background:#104b2b}
        #pengajuan-biodata-admin .pr-reject{color:#a00000;border-color:#d9a7a7}
        #pengajuan-biodata-admin .pr-message{font-size:13px;margin:10px 0;white-space:pre-wrap}
        #pengajuan-biodata-admin .pr-message:empty{display:none}
        #pengajuan-biodata-admin .pr-message[data-kind=error]{color:#a00000}
        #pengajuan-biodata-admin .pr-message[data-kind=success]{color:#17633b}
        #pengajuan-biodata-admin .pr-list{display:grid;gap:12px;margin-top:12px}
        #pengajuan-biodata-admin .pr-item{border:1px solid #e9e0dc;border-radius:12px;padding:17px;min-width:0}
        #pengajuan-biodata-admin .pr-title{font-size:16px;color:#650000;font-weight:750}
        #pengajuan-biodata-admin .pr-meta{font-size:12px;color:#716b6b;margin-top:4px}
        #pengajuan-biodata-admin .pr-tag{display:inline-block;padding:4px 10px;border-radius:20px;font-weight:700;font-size:11px}
        #pengajuan-biodata-admin .pr-tag.pending{background:#fff1d2;color:#765000}
        #pengajuan-biodata-admin .pr-tag.approved{background:#e0f3e5;color:#17633b}
        #pengajuan-biodata-admin .pr-tag.rejected{background:#fbe5e7;color:#9c1b22}
        #pengajuan-biodata-admin .pr-values{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:13px 0}
        #pengajuan-biodata-admin .pr-value{background:#f7f5f3;padding:12px;border-radius:8px;min-width:0}
        #pengajuan-biodata-admin .pr-value span,#pengajuan-biodata-admin .pr-detail span{display:block;color:#716b6b;font-size:12px;margin-bottom:3px}
        #pengajuan-biodata-admin .pr-value p,#pengajuan-biodata-admin .pr-detail p{white-space:pre-wrap;font-size:14px}
        #pengajuan-biodata-admin .pr-detail{border-top:1px solid #eee7e4;padding-top:10px;margin:10px 0}
        #pengajuan-biodata-admin .pr-review{border-top:1px solid #eee7e4;padding-top:12px;margin-top:12px}
        #pengajuan-biodata-admin .pr-review label{display:block;font-weight:650;font-size:13px;margin-bottom:5px}
        #pengajuan-biodata-admin .pr-actions{margin-top:8px}
        #pengajuan-biodata-admin .pr-warning{background:#fff5da;color:#725018;border-radius:8px;padding:10px;font-size:13px;margin:10px 0}
        #pengajuan-biodata-admin .pr-empty{background:#f7f5f3;color:#716b6b;padding:18px;border-radius:9px;font-size:14px}
        #pengajuan-biodata-admin .pr-page{justify-content:flex-end;margin-top:16px;font-size:13px}
        @media(max-width:600px){#pengajuan-biodata-admin{padding:15px}#pengajuan-biodata-admin .pr-values{grid-template-columns:1fr}#pengajuan-biodata-admin .pr-item{padding:13px}}
    `;
    document.head.append(style);

    const panel = node("section");
    panel.id = "pengajuan-biodata-admin";
    panel.hidden = true;
    panel.setAttribute("aria-labelledby", "pr-heading");

    const header = node("div", undefined, "pr-head");
    const titleBox = node("div");
    const title = node("h2", "Pengajuan Perubahan Biodata");
    title.id = "pr-heading";
    titleBox.append(title, node("p", "Periksa perubahan data anggota sebelum menyetujui atau menolaknya.", "pr-subtitle"));
    const reloadDashboard = button("Muat ulang dashboard", () => {
        if (!busy && window.confirm("Muat ulang dashboard? Perubahan formulir yang belum disimpan akan hilang.")) window.location.reload();
    });
    header.append(titleBox, reloadDashboard);

    const controls = node("div", undefined, "pr-controls");
    const filterLabel = node("label", "Status");
    filterLabel.htmlFor = "pr-filter";
    const filter = node("select");
    filter.id = "pr-filter";
    for (const [value, text] of [["pending","Menunggu persetujuan"],["approved","Disetujui"],["rejected","Ditolak"],["all","Semua pengajuan"]]) {
        const option = node("option", text);
        option.value = value;
        filter.append(option);
    }
    const reload = button("Muat ulang pengajuan", () => {
        if (!busy) load();
    });
    controls.append(filterLabel, filter, reload);

    const message = node("p", "", "pr-message");
    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "polite");
    const list = node("div", undefined, "pr-list");
    const pager = node("div", undefined, "pr-page");
    const pageLabel = node("span");
    const previous = button("Sebelumnya", () => {
        if (!busy && offset > 0) {
            offset = Math.max(0, offset - pageSize);
            load();
        }
    });
    const next = button("Berikutnya", () => {
        if (!busy && !next.disabled) {
            offset += pageSize;
            load();
        }
    });
    pager.append(pageLabel, previous, next);
    panel.append(header, controls, message, list, pager);
    dashboard.append(panel);
    let visibleRows = [];

    function feedback(text, kind = "") {
        message.textContent = text;
        message.dataset.kind = kind;
    }

    function enableControls() {
        filter.disabled = busy;
        reload.disabled = busy;
        reloadDashboard.disabled = busy;
        previous.disabled = busy || offset === 0;
        next.disabled = busy || visibleRows.length < pageSize;
        pageLabel.textContent = "Halaman " + (Math.floor(offset / pageSize) + 1);
        for (const control of list.querySelectorAll("button,textarea")) {
            control.disabled = busy || control.dataset.blocked === "yes";
        }
    }

    async function checkAdmin() {
        const { data, error } = await db.auth.getUser();
        if (error || !data?.user?.id) return null;
        const { data: admin, error: adminError } = await db.from("admins")
            .select("id,role,is_active")
            .eq("id", data.user.id)
            .maybeSingle();
        if (adminError || !admin || !admin.is_active ||
            !["admin", "super_admin"].includes(admin.role)) return null;
        return data.user.id;
    }

    function closePanel() {
        closed = true;
        generation++;
        adminId = null;
        visibleRows = [];
        list.replaceChildren();
        feedback("");
        panel.hidden = true;
    }

    async function review(row, decision, noteInput) {
        if (busy || closed || row.status !== "pending") return;
        const note = noteInput.value.trim();
        if (note.length > 1000 || (decision === "rejected" && !note)) {
            feedback("Penolakan wajib disertai alasan. Catatan maksimal 1000 karakter.", "error");
            noteInput.focus();
            return;
        }

        const action = decision === "approved" ? "menyetujui" : "menolak";
        if (!window.confirm("Yakin ingin " + action + " pengajuan " +
            displayValue(row.full_name) + " (" +
            (Object.hasOwn(labels, row.field_name) ? labels[row.field_name] : "biodata") + ")?")) return;

        const run = ++generation;
        busy = true;
        enableControls();
        feedback("Memproses pengajuan...");
        let reviewResult = "";
        let resultKind = "";
        try {
            if (await checkAdmin() !== adminId || closed) {
                closePanel();
                return;
            }
            const { data, error } = await db.rpc("admin_review_profile_request", {
                p_request_id: row.id,
                p_decision: decision,
                p_admin_note: note || null
            });
            if (run !== generation || closed) return;
            if (error || data?.ok !== true) {
                reviewResult = !error && data?.message
                    ? String(data.message)
                    : "Hasil belum terkonfirmasi. Periksa daftar pengajuan sebelum mencoba kembali.";
                resultKind = "error";
            } else {
                reviewResult = decision === "approved"
                    ? "Pengajuan disetujui. Data anggota telah diperbarui. Klik Muat ulang dashboard untuk melihat biodata terbaru."
                    : "Pengajuan ditolak. Data resmi anggota tetap dipertahankan.";
                resultKind = "success";
                offset = 0;
            }
        } catch {
            if (run === generation && !closed) {
                reviewResult = "Hasil belum terkonfirmasi. Periksa daftar pengajuan sebelum mencoba kembali.";
                resultKind = "error";
            }
        } finally {
            if (run === generation && !closed) {
                busy = false;
                await load(reviewResult, resultKind);
            }
        }
    }

    function detail(label, value, className) {
        const box = node("div", undefined, className);
        box.append(node("span", label), node("p", displayValue(value)));
        return box;
    }

    function renderRows() {
        list.replaceChildren();
        if (!visibleRows.length) {
            list.append(node("p", "Tidak ada pengajuan pada halaman ini.", "pr-empty"));
            return;
        }
        for (const row of visibleRows) {
            const item = node("article", undefined, "pr-item");
            const top = node("div", undefined, "pr-head");
            const member = node("div");
            const field = Object.hasOwn(labels, row.field_name) ? labels[row.field_name] : "Perubahan biodata";
            member.append(
                node("p", displayValue(row.full_name) + " — " + field, "pr-title"),
                node("p", "NIA " + displayValue(row.nia) + " · " + dateText(row.created_at), "pr-meta")
            );
            const status = Object.hasOwn(statuses, row.status) ? row.status : "";
            top.append(member, node("span", status ? statuses[status] : "Status tidak dikenal", "pr-tag " + status));
            item.append(top);

            const values = node("div", undefined, "pr-values");
            values.append(
                detail("Data sebelumnya", row.old_value, "pr-value"),
                detail("Data diajukan", row.new_value, "pr-value")
            );
            item.append(values, detail("Alasan pengajuan", row.reason, "pr-detail"));

            if (row.status === "pending") {
                const conflicting = (row.current_value ?? null) !== (row.old_value ?? null);
                const inactive = row.membership_status !== "active";
                if (conflicting) {
                    item.append(detail("Data resmi saat ini (sudah berubah)", row.current_value, "pr-warning"));
                    item.append(node("p", "Data sudah berubah sejak pengajuan. Tolak dengan alasan dan minta pengajuan baru.", "pr-warning"));
                }
                if (inactive) item.append(node("p", "Anggota tidak berstatus aktif; pengajuan tidak dapat disetujui.", "pr-warning"));
                if (row.field_name === "full_name") item.append(node("p", "Jika disetujui, nama login anggota ikut berubah. Anggota perlu mengunduh ulang KTA.", "pr-warning"));

                const reviewBox = node("div", undefined, "pr-review");
                const noteLabel = node("label", "Catatan administrator (wajib jika ditolak)");
                const note = node("textarea");
                note.id = "pr-note-" + row.id;
                noteLabel.htmlFor = note.id;
                note.maxLength = 1000;
                note.rows = 2;
                note.placeholder = "Tambahkan catatan hasil pemeriksaan.";
                const actions = node("div", undefined, "pr-actions");
                const approve = button("Setujui", () => review(row, "approved", note), "pr-approve");
                if (conflicting || inactive || !Object.hasOwn(labels, row.field_name)) {
                    approve.disabled = true;
                    approve.dataset.blocked = "yes";
                }
                actions.append(approve, button("Tolak", () => review(row, "rejected", note), "pr-reject"));
                reviewBox.append(noteLabel, note, actions);
                item.append(reviewBox);
            } else {
                item.append(detail("Catatan administrator", row.admin_note, "pr-detail"));
                if (row.reviewed_at) item.append(node("p", "Diproses: " + dateText(row.reviewed_at), "pr-meta"));
            }
            list.append(item);
        }
    }

    async function load(previousMessage = "", previousKind = "") {
        if (busy || closed || !adminId) return;
        const run = ++generation;
        busy = true;
        visibleRows = [];
        list.replaceChildren();
        enableControls();
        feedback("Memuat daftar pengajuan...");
        try {
            if (await checkAdmin() !== adminId || closed) {
                closePanel();
                return;
            }
            const { data, error } = await db.rpc("admin_list_profile_requests", {
                p_status: filter.value,
                p_offset: offset
            });
            if (run !== generation || closed) return;
            if (error || data?.ok !== true || !Array.isArray(data.requests) ||
                data.requests.some(row => !row || typeof row !== "object" ||
                    typeof row.id !== "string" || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(row.id))) {
                throw new Error("Daftar pengajuan belum dapat dimuat.");
            }
            visibleRows = data.requests;
            renderRows();
            feedback(previousMessage, previousKind);
        } catch {
            if (run === generation && !closed) {
                feedback((previousMessage ? previousMessage + "\n" : "") +
                    "Daftar pengajuan gagal dimuat. Klik Muat ulang pengajuan.", "error");
            }
        } finally {
            if (run === generation && !closed) {
                busy = false;
                enableControls();
            }
        }
    }

    filter.addEventListener("change", () => {
        if (busy) return;
        offset = 0;
        load();
    });

    // Bersihkan daftar pribadi ketika sesi administrator berakhir/berganti.
    db.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT" || (adminId && session?.user?.id && session.user.id !== adminId)) {
            closePanel();
        }
    });

    try {
        adminId = await checkAdmin();
        if (!adminId || closed) return;
        panel.hidden = false;
        enableControls();
        await load();
    } catch {
        closePanel();
    }
});
