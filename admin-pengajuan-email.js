// PMKRI Makassar — admin-pengajuan-email.js
// Muat setelah admin.js.

document.addEventListener("DOMContentLoaded", async () => {
    "use strict";

    const dashboard = document.getElementById("admin-dashboard");

    if (
        !dashboard ||
        document.getElementById("pengajuan-email-admin")
    ) return;

    if (typeof supabaseClient === "undefined") return;

    const db = supabaseClient;

    const statuses = Object.freeze({
        pending: "Menunggu",
        approved: "Disetujui",
        rejected: "Ditolak",
        expired: "Kedaluwarsa",
        cancelled: "Dibatalkan"
    });

    const pageSize = 100;

    let adminId = null;
    let offset = 0;
    let busy = false;
    let closed = false;
    let generation = 0;

    function node(tag, text, className) {
        const element = document.createElement(tag);

        if (text !== undefined) {
            element.textContent = String(text);
        }

        if (className) {
            element.className = className;
        }

        return element;
    }

    function button(text, action, className = "") {
        const b = node(
            "button",
            text,
            "ec-button " + className
        );

        b.type = "button";
        b.addEventListener("click", action);

        return b;
    }

    function displayValue(value) {
        return value == null || value === ""
            ? "—"
            : String(value);
    }

    function dateText(value) {
        if (!value) return "—";

        const d = new Date(value);

        return Number.isNaN(d.getTime())
            ? "—"
            : d.toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Makassar"
            }) + " WITA";
    }

    // ==========================================
    // DESAIN PANEL PENGAJUAN PERUBAHAN EMAIL
    // ==========================================

    const style = node("style");

    style.textContent = `
        #pengajuan-email-admin{
            grid-column:1/-1;
            box-sizing:border-box;
            min-width:0;
            width:100%;
            margin:24px 0;
            color:#292526;
            background:#fff;
            border:1px solid #e9e0dc;
            border-radius:16px;
            padding:24px;
            box-shadow:0 4px 16px #65000009;
        }

        #pengajuan-email-admin[hidden]{
            display:none!important;
        }

        #pengajuan-email-admin *{
            box-sizing:border-box;
            overflow-wrap:anywhere;
        }

        #pengajuan-email-admin h2{
            margin:0;
            color:#650000;
            font-size:22px;
            line-height:1.3;
        }

        #pengajuan-email-admin p{
            margin:0;
            line-height:1.5;
        }

        #pengajuan-email-admin .ec-subtitle{
            color:#716b6b;
            font-size:13px;
            margin-top:5px;
        }

        #pengajuan-email-admin .ec-head,
        #pengajuan-email-admin .ec-controls,
        #pengajuan-email-admin .ec-actions,
        #pengajuan-email-admin .ec-page{
            display:flex;
            align-items:center;
            gap:10px;
            flex-wrap:wrap;
        }

        #pengajuan-email-admin .ec-head{
            justify-content:space-between;
            gap:16px;
        }

        #pengajuan-email-admin .ec-controls{
            margin:18px 0 12px;
        }

        #pengajuan-email-admin .ec-controls label{
            font-size:13px;
            font-weight:700;
            color:#650000;
        }

        #pengajuan-email-admin select,
        #pengajuan-email-admin textarea{
            background:#fff;
            border:1px solid #ddd1cd;
            border-radius:8px;
            padding:10px;
            font:inherit;
            color:#292526;
            max-width:100%;
        }

        #pengajuan-email-admin textarea{
            width:100%;
            min-height:72px;
            resize:vertical;
        }

        #pengajuan-email-admin .ec-button{
            background:#fff;
            color:#650000;
            border:1px solid #cdbfba;
            padding:10px 14px;
            border-radius:8px;
            font:600 13px system-ui,sans-serif;
            cursor:pointer;
            white-space:normal;
        }

        #pengajuan-email-admin .ec-button:hover{
            background:#f7f0ed;
        }

        #pengajuan-email-admin .ec-button:disabled{
            opacity:.55;
            cursor:not-allowed;
        }

        #pengajuan-email-admin .ec-approve{
            background:#17633b;
            color:#fff;
            border-color:#17633b;
        }

        #pengajuan-email-admin .ec-approve:hover{
            background:#104b2b;
        }

        #pengajuan-email-admin .ec-reject{
            color:#a00000;
            border-color:#d9a7a7;
        }

        #pengajuan-email-admin .ec-message{
            font-size:13px;
            margin:10px 0;
            white-space:pre-wrap;
        }

        #pengajuan-email-admin .ec-message:empty{
            display:none;
        }

        #pengajuan-email-admin .ec-message[data-kind=error]{
            color:#a00000;
        }

        #pengajuan-email-admin .ec-message[data-kind=success]{
            color:#17633b;
        }

        #pengajuan-email-admin .ec-message[data-kind=warning]{
            color:#765000;
        }

        #pengajuan-email-admin .ec-list{
            display:grid;
            gap:12px;
            margin-top:12px;
        }

        #pengajuan-email-admin .ec-item{
            border:1px solid #e9e0dc;
            border-radius:12px;
            padding:17px;
            min-width:0;
        }

        #pengajuan-email-admin .ec-title{
            font-size:16px;
            color:#650000;
            font-weight:750;
        }

        #pengajuan-email-admin .ec-meta{
            font-size:12px;
            color:#716b6b;
            margin-top:4px;
        }

        #pengajuan-email-admin .ec-tag{
            display:inline-block;
            padding:4px 10px;
            border-radius:20px;
            font-weight:700;
            font-size:11px;
        }

        #pengajuan-email-admin .ec-tag.expired,
        #pengajuan-email-admin .ec-tag.cancelled{
            background:#eee;
            color:#555;
        }

        #pengajuan-email-admin .ec-tag.pending{
            background:#fff1d2;
            color:#765000;
        }

        #pengajuan-email-admin .ec-tag.approved{
            background:#e0f3e5;
            color:#17633b;
        }

        #pengajuan-email-admin .ec-tag.rejected{
            background:#fbe5e7;
            color:#9c1b22;
        }

        #pengajuan-email-admin .ec-values{
            display:grid;
            grid-template-columns:repeat(2,minmax(0,1fr));
            gap:10px;
            margin:13px 0;
        }

        #pengajuan-email-admin .ec-value{
            background:#f7f5f3;
            padding:12px;
            border-radius:8px;
            min-width:0;
        }

        #pengajuan-email-admin .ec-value span,
        #pengajuan-email-admin .ec-detail span{
            display:block;
            color:#716b6b;
            font-size:12px;
            margin-bottom:3px;
        }

        #pengajuan-email-admin .ec-value p,
        #pengajuan-email-admin .ec-detail p{
            white-space:pre-wrap;
            font-size:14px;
        }

        #pengajuan-email-admin .ec-detail{
            border-top:1px solid #eee7e4;
            padding-top:10px;
            margin:10px 0;
        }

        #pengajuan-email-admin .ec-review{
            border-top:1px solid #eee7e4;
            padding-top:12px;
            margin-top:12px;
        }

        #pengajuan-email-admin .ec-review label{
            display:block;
            font-weight:650;
            font-size:13px;
            margin-bottom:5px;
        }

        #pengajuan-email-admin .ec-actions{
            margin-top:8px;
        }

        #pengajuan-email-admin .ec-warning{
            background:#fff5da;
            color:#725018;
            border-radius:8px;
            padding:10px;
            font-size:13px;
            margin:10px 0;
        }

        #pengajuan-email-admin .ec-empty{
            background:#f7f5f3;
            color:#716b6b;
            padding:18px;
            border-radius:9px;
            font-size:14px;
        }

        #pengajuan-email-admin .ec-page{
            justify-content:flex-end;
            margin-top:16px;
            font-size:13px;
        }

        @media(max-width:600px){

            #pengajuan-email-admin{
                padding:15px;
            }

            #pengajuan-email-admin .ec-values{
                grid-template-columns:1fr;
            }

            #pengajuan-email-admin .ec-item{
                padding:13px;
            }

        }
    `;

    document.head.append(style);

    // ==========================================
    // MEMBUAT PANEL ADMIN
    // ==========================================

    const panel = node("section");

    panel.id = "pengajuan-email-admin";
    panel.hidden = true;

    panel.setAttribute(
        "aria-labelledby",
        "ec-heading"
    );

    const header = node(
        "div",
        undefined,
        "ec-head"
    );

    const titleBox = node("div");

    const title = node(
        "h2",
        "Pengajuan Perubahan Email"
    );

    title.id = "ec-heading";

    titleBox.append(
        title,
        node(
            "p",
            "Daftar ini menampilkan pengajuan yang telah melewati kedua verifikasi OTP.",
            "ec-subtitle"
        )
    );

    const reloadDashboard = button(
        "Muat ulang dashboard",
        () => {

            if (
                !busy &&
                window.confirm(
                    "Muat ulang dashboard? Perubahan formulir yang belum disimpan akan hilang."
                )
            ) {
                window.location.reload();
            }

        }
    );

    header.append(titleBox, reloadDashboard);

    // ==========================================
    // FILTER STATUS PENGAJUAN
    // ==========================================

    const controls = node(
        "div",
        undefined,
        "ec-controls"
    );

    const filterLabel = node("label", "Status");

    filterLabel.htmlFor = "ec-filter";

    const filter = node("select");

    filter.id = "ec-filter";

    for (const [value, text] of [
        ["pending", "Menunggu persetujuan"],
        ["approved", "Disetujui"],
        ["rejected", "Ditolak"],
        ["expired", "Kedaluwarsa"],
        ["cancelled", "Dibatalkan"],
        ["all", "Semua pengajuan"]
    ]) {

        const option = node("option", text);

        option.value = value;

        filter.append(option);

    }

    const reload = button(
        "Muat ulang pengajuan email",
        () => {

            if (!busy) load();

        }
    );

    controls.append(
        filterLabel,
        filter,
        reload
    );

    const message = node(
        "p",
        "",
        "ec-message"
    );

    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "polite");

    const list = node(
        "div",
        undefined,
        "ec-list"
    );

    const pager = node(
        "div",
        undefined,
        "ec-page"
    );

    const pageLabel = node("span");

    const previous = button(
        "Sebelumnya",
        () => {

            if (!busy && offset > 0) {

                offset = Math.max(
                    0,
                    offset - pageSize
                );

                load();

            }

        }
    );

    const next = button(
        "Berikutnya",
        () => {

            if (!busy && !next.disabled) {

                offset += pageSize;
                load();

            }

        }
    );

    pager.append(
        pageLabel,
        previous,
        next
    );

    panel.append(
        header,
        controls,
        message,
        list,
        pager
    );

    dashboard.append(panel);

    filter.value = "pending";

    let visibleRows = [];

    // ==========================================
    // PESAN STATUS
    // ==========================================

    function feedback(text, kind = "") {

        message.textContent = text;
        message.dataset.kind = kind;

    }

    function enableControls() {

        filter.disabled = busy;
        reload.disabled = busy;
        reloadDashboard.disabled = busy;

        previous.disabled =
            busy || offset === 0;

        next.disabled =
            busy || visibleRows.length < pageSize;

        pageLabel.textContent =
            "Halaman " +
            (Math.floor(offset / pageSize) + 1);

        for (
            const control of
            list.querySelectorAll("button,textarea")
        ) {

            control.disabled =
                busy ||
                control.dataset.blocked === "yes";

        }

    }

    // ==========================================
    // PEMERIKSAAN AKSES ADMINISTRATOR
    // ==========================================

    async function checkAdmin() {

        const { data, error } =
            await db.auth.getUser();

        if (error || !data?.user?.id) {
            return null;
        }

        const {
            data: admin,
            error: adminError
        } = await db
            .from("admins")
            .select("id,role,is_active")
            .eq("id", data.user.id)
            .maybeSingle();

        if (
            adminError ||
            !admin ||
            !admin.is_active ||
            !["admin", "super_admin"].includes(
                admin.role
            )
        ) {
            return null;
        }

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

    function eligible(row) {

        return (
            row.status === "pending" &&
            row.can_approve === true &&
            row.membership_status === "active" &&
            !!row.old_verified_at &&
            !!row.new_verified_at &&
            Date.parse(row.expires_at) > Date.now()
        );

    }

    // ==========================================
    // PERSETUJUAN DAN PENOLAKAN EMAIL
    // ==========================================

    async function review(row, decision, noteInput) {

        if (
            busy ||
            closed ||
            row.status !== "pending"
        ) return;

        const note = noteInput.value.trim();

        if (
            note.length > 1000 ||
            (decision === "rejected" && !note)
        ) {

            feedback(
                "Penolakan wajib disertai alasan. Catatan maksimal 1000 karakter.",
                "error"
            );

            noteInput.focus();

            return;

        }

        const approve = decision === "approved";

        if (
            !visibleRows.includes(row) ||
            (approve && !eligible(row)) ||
            !(Date.parse(row.expires_at) > Date.now())
        ) {

            feedback(
                "Status pengajuan berubah atau kedaluwarsa. Muat ulang pengajuan.",
                "error"
            );

            return;

        }

        const confirmation = [

            (approve ? "Setujui" : "Tolak") +
            " perubahan email " +
            row.full_name +
            " (" +
            row.nia +
            ")?",

            row.old_email +
            " → " +
            row.new_email,

            approve
                ? "Semua sesi anggota akan dicabut. OTP login dan kode aktivasi lama tidak berlaku lagi."
                : "Email resmi tetap sama. Alasan penolakan akan terlihat oleh anggota."

        ].join("\n");

        if (!window.confirm(confirmation)) return;

        const run = ++generation;

        busy = true;

        enableControls();

        feedback("Memproses pengajuan...");

        let reviewResult = "";
        let resultKind = "";

        try {

            if (
                await checkAdmin() !== adminId ||
                closed
            ) {

                closePanel();

                return;

            }

            const { data, error } = await db.rpc(
                "admin_review_email_change",
                {
                    p_request_id: row.id,
                    p_decision: decision,
                    p_admin_note: note || null
                }
            );

            if (run !== generation || closed) return;

            if (
                error ||
                data?.ok !== true ||
                data.status !== decision ||
                data.request_id !== row.id
            ) {

                reviewResult =
                    !error && data?.message
                        ? String(data.message)
                        : "Keputusan belum terkonfirmasi. Periksa daftar sebelum mencoba lagi.";

                resultKind = "error";

            } else {

                reviewResult = approve
                    ? "Perubahan disetujui. Sesi lama dicabut. Muat ulang dashboard sebelum mengedit data anggota."
                    : "Pengajuan ditolak. Email resmi tetap sama.";

                resultKind = "success";

                // Mengirim notifikasi otomatis
                // ke email lama dan email baru.

                if (data.notification_queued === true) {

                    feedback(
                        reviewResult +
                        " Mengirim kedua notifikasi…",
                        "success"
                    );

                    const kinds = ["old", "new"];

                    const results = await Promise.all(
                        kinds.map(k =>
                            sendNotice(
                                row.id,
                                k,
                                false,
                                run
                            )
                        )
                    );

                    if (closed || run !== generation) {
                        return;
                    }

                    results.forEach((result, index) => {

                        reviewResult +=
                            "\n" +
                            targetName(kinds[index]) +
                            " — " +
                            result.message;

                        if (!result.ok) {
                            resultKind = "warning";
                        }

                    });

                } else {

                    reviewResult +=
                        " Antrean belum terkonfirmasi.";

                    resultKind = "warning";

                }

                offset = 0;

                filter.value = decision;

            }

        } catch {

            if (
                run === generation &&
                !closed
            ) {

                reviewResult =
                    "Hasil belum terkonfirmasi. Periksa daftar pengajuan sebelum mencoba kembali.";

                resultKind = "error";

            }

        } finally {

            if (
                run === generation &&
                !closed
            ) {

                busy = false;

                await load(
                    reviewResult,
                    resultKind
                );

            }

        }

    }

    function detail(label, value, className) {

        const box = node(
            "div",
            undefined,
            className
        );

        box.append(
            node("span", label),
            node("p", displayValue(value))
        );

        return box;

    }

    // ==========================================
    // PENGIRIMAN NOTIFIKASI EMAIL
    // ==========================================

    const targetName = kind =>
        kind === "old"
            ? "Email lama"
            : "Email baru";

    async function sendNotice(id, kind, retry, run) {

        const unknown = {

            ok: false,

            message:
                "Belum terkonfirmasi. Periksa antrean sebelum mencoba lagi."

        };

        try {

            const { data, error } =
                await db.auth.getSession();

            const session = data?.session;

            if (
                error ||
                !session?.access_token ||
                session.user?.id !== adminId ||
                closed ||
                run !== generation
            ) {

                return {

                    ok: false,

                    message:
                        "Periksa sesi admin dan muat ulang."

                };

            }

            const response = await fetch(
                "/api/notifikasi-perubahan-email",
                {
                    method: "POST",

                    redirect: "error",

                    cache: "no-store",

                    credentials: "same-origin",

                    signal: AbortSignal.timeout(90000),

                    headers: {

                        "Content-Type": "application/json",

                        Authorization:
                            "Bearer " +
                            session.access_token

                    },

                    body: JSON.stringify({

                        request_id: id,
                        kind,
                        retry

                    })

                }
            );

            const result = await response.json();

            if (
                response.ok &&
                result?.ok === true &&
                ["SENT", "ALREADY_SENT"].includes(
                    result.code
                )
            ) {

                return {

                    ok: true,

                    message:
                        "Diterima server email."

                };

            }

            if (
                result?.ok === false &&
                typeof result.message === "string"
            ) {

                return {

                    ok: false,
                    message: result.message

                };

            }

        } catch {}

        return unknown;

    }

    // ==========================================
    // PENGIRIMAN MANUAL DAN KIRIM ULANG
    // ==========================================

    async function manualSend(row, kind, retry) {

        if (
            busy ||
            closed ||
            !visibleRows.includes(row)
        ) return;

        const address = kind === "old"
            ? row.old_email
            : row.new_email;

        const question =
            (
                retry
                    ? "Pastikan pesan belum diterima. Pengiriman ulang bisa menghasilkan pesan ganda. "
                    : ""
            ) +
            "Kirim pemberitahuan keputusan " +
            dateText(row.reviewed_at) +
            " ke " +
            address +
            "?";

        if (!window.confirm(question)) return;

        const run = ++generation;

        busy = true;

        enableControls();

        feedback("Mengirim pemberitahuan…");

        const result = await sendNotice(
            row.id,
            kind,
            retry,
            run
        );

        if (
            closed ||
            generation !== run
        ) return;

        busy = false;

        await load(

            targetName(kind) +
            " — " +
            result.message,

            result.ok
                ? "success"
                : "warning"

        );

    }

    // ==========================================
    // MENAMPILKAN STATUS PENGIRIMAN EMAIL
    // ==========================================

    function delivery(row, kind) {

        const key = kind + "_notification_";

        const status = row[key + "status"];

        const count = row[key + "attempts"];

        const last = Date.parse(
            row[key + "last_attempt_at"] || ""
        );

        const box = node(
            "div",
            undefined,
            "ec-detail"
        );

        const retry = [
            "uncertain",
            "sending"
        ].includes(status);

        const ready =
            Number.isFinite(last) &&
            Date.now() - last >= 300000;

        const label =
            status === "sending" && ready
                ? "Belum terkonfirmasi"
                : notice(status);

        box.append(

            node(
                "span",
                targetName(kind)
            ),

            node(
                "p",
                label
            )

        );

        if (status === "sent") {

            box.append(

                node(
                    "p",
                    dateText(row[key + "sent_at"]),
                    "ec-meta"
                )

            );

        } else if (
            Number.isInteger(count) &&
            (status === "pending" || retry)
        ) {

            box.append(

                node(
                    "p",

                    "Percobaan " +
                    count +
                    "/3" +

                    (
                        Number.isFinite(last)
                            ? " · Terakhir " +
                              dateText(
                                  row[key + "last_attempt_at"]
                              )
                            : ""
                    ),

                    "ec-meta"
                )

            );

            if (count >= 3) {

                box.append(

                    node(
                        "p",
                        "Batas percobaan tercapai. Periksa secara manual.",
                        "ec-warning"
                    )

                );

            } else if (retry && !ready) {

                box.append(

                    node(
                        "p",
                        "Tunggu lima menit sejak percobaan terakhir, lalu muat ulang pengajuan.",
                        "ec-meta"
                    )

                );

            } else {

                const actions = node(
                    "div",
                    undefined,
                    "ec-actions"
                );

                actions.append(

                    button(

                        (
                            retry
                                ? "Kirim ulang ke "
                                : "Kirim ke "
                        ) +
                        targetName(kind).toLowerCase(),

                        () => manualSend(
                            row,
                            kind,
                            retry
                        )

                    )

                );

                box.append(actions);

            }

        }

        return box;

    }

    function notice(value) {

        const names = {

            pending: "Dalam antrean",

            sending: "Diproses",

            sent: "Diterima server email",

            uncertain: "Belum terkonfirmasi"

        };

        return Object.hasOwn(names, value)
            ? names[value]
            : "Belum tersedia";

    }

    // ==========================================
    // MENAMPILKAN DAFTAR PENGAJUAN
    // ==========================================

    function renderRows() {

        list.replaceChildren();

        if (!visibleRows.length) {

            list.append(

                node(
                    "p",
                    "Tidak ada pengajuan email pada halaman ini.",
                    "ec-empty"
                )

            );

            return;

        }

        for (const row of visibleRows) {

            const item = node(
                "article",
                undefined,
                "ec-item"
            );

            const top = node(
                "div",
                undefined,
                "ec-head"
            );

            top.append(

                node(
                    "p",

                    displayValue(row.full_name) +
                    " · " +
                    displayValue(row.nia),

                    "ec-title"
                ),

                node(
                    "span",
                    statuses[row.status],
                    "ec-tag " + row.status
                )

            );

            item.append(

                top,

                node(
                    "p",
                    "Diajukan " +
                    dateText(row.created_at),
                    "ec-meta"
                )

            );

            const values = node(
                "div",
                undefined,
                "ec-values"
            );

            for (const [label, email, stamp] of [

                [
                    "Email lama",
                    row.old_email,
                    row.old_verified_at
                ],

                [
                    "Email baru",
                    row.new_email,
                    row.new_verified_at
                ]

            ]) {

                const cell = detail(
                    label,
                    email,
                    "ec-value"
                );

                cell.append(

                    node(
                        "p",

                        stamp
                            ? "OTP terverifikasi · " +
                              dateText(stamp)
                            : "Belum terverifikasi",

                        "ec-meta"
                    )

                );

                values.append(cell);

            }

            item.append(values);

            // Pengajuan yang masih menunggu.

            if (row.status === "pending") {

                item.append(

                    node(
                        "p",

                        "Batas persetujuan · " +
                        dateText(row.expires_at),

                        "ec-meta"
                    )

                );

                if (!eligible(row)) {

                    item.append(

                        node(
                            "p",
                            "Persetujuan tidak tersedia. Muat ulang dan periksa status anggota, sesi pengajuan, batas waktu, atau ketersediaan email baru.",
                            "ec-warning"
                        )

                    );

                } else {

                    item.append(

                        node(
                            "p",
                            "Persetujuan mengakhiri seluruh sesi anggota dan membatalkan kode login lama.",
                            "ec-warning"
                        )

                    );

                }

                const box = node(
                    "div",
                    undefined,
                    "ec-review"
                );

                const label = node(
                    "label",
                    "Catatan admin (wajib jika ditolak)"
                );

                const note = node("textarea");

                note.id = "ec-note-" + row.id;

                label.htmlFor = note.id;

                note.maxLength = 1000;

                note.rows = 2;

                note.placeholder =
                    "Catatan ini akan terlihat oleh anggota.";

                const actions = node(
                    "div",
                    undefined,
                    "ec-actions"
                );

                const yes = button(

                    "Setujui",

                    () => review(
                        row,
                        "approved",
                        note
                    ),

                    "ec-approve"

                );

                const no = button(

                    "Tolak",

                    () => review(
                        row,
                        "rejected",
                        note
                    ),

                    "ec-reject"

                );

                if (!eligible(row)) {

                    yes.dataset.blocked = "yes";

                }

                if (
                    !(Date.parse(row.expires_at) > Date.now())
                ) {

                    no.dataset.blocked = "yes";

                }

                actions.append(yes, no);

                box.append(
                    label,
                    note,
                    actions
                );

                item.append(box);

            } else if (
                ["approved", "rejected"].includes(
                    row.status
                )
            ) {

                // Pengajuan yang sudah diproses.
                // Menampilkan status notifikasi
                // email lama dan email baru.

                item.append(

                    detail(
                        "Catatan admin",
                        row.admin_note,
                        "ec-detail"
                    ),

                    node(
                        "p",

                        "Diproses " +
                        dateText(row.reviewed_at),

                        "ec-meta"
                    ),

                    delivery(row, "old"),

                    delivery(row, "new")

                );

            }

            list.append(item);

        }

    }

    // ==========================================
    // MEMUAT DATA DARI SUPABASE
    // ==========================================

    async function load(
        previousMessage = "",
        previousKind = ""
    ) {

        if (
            busy ||
            closed ||
            !adminId
        ) return;

        const run = ++generation;

        busy = true;

        visibleRows = [];

        list.replaceChildren();

        enableControls();

        feedback("Memuat daftar pengajuan...");

        try {

            if (
                await checkAdmin() !== adminId ||
                closed
            ) {

                closePanel();

                return;

            }

            const { data, error } = await db.rpc(

                "admin_list_email_changes",

                {
                    p_status: filter.value,
                    p_offset: offset
                }

            );

            if (
                run !== generation ||
                closed
            ) return;

            if (
                error ||
                data?.ok !== true ||
                !Array.isArray(data.requests) ||

                data.requests.some(row =>

                    !row ||
                    typeof row !== "object" ||

                    !Object.hasOwn(
                        statuses,
                        row.status
                    ) ||

                    typeof row.id !== "string" ||

                    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(
                        row.id
                    )

                )
            ) {

                throw new Error(
                    "Daftar pengajuan belum dapat dimuat."
                );

            }

            visibleRows = data.requests;

            renderRows();

            feedback(
                previousMessage,
                previousKind
            );

        } catch {

            if (
                run === generation &&
                !closed
            ) {

                feedback(

                    (
                        previousMessage
                            ? previousMessage + "\n"
                            : ""
                    ) +

                    "Daftar pengajuan gagal dimuat. Klik Muat ulang pengajuan.",

                    "error"

                );

            }

        } finally {

            if (
                run === generation &&
                !closed
            ) {

                busy = false;

                enableControls();

            }

        }

    }

    // ==========================================
    // PERUBAHAN FILTER STATUS
    // ==========================================

    filter.addEventListener("change", () => {

        if (busy) return;

        offset = 0;

        load();

    });

    // ==========================================
    // PEMERIKSAAN PERUBAHAN SESI ADMIN
    // ==========================================

    db.auth.onAuthStateChange((event, session) => {

        if (

            event === "SIGNED_OUT" ||

            (
                adminId &&
                session?.user?.id &&
                session.user.id !== adminId
            )

        ) {

            closePanel();

        }

    });

    // ==========================================
    // MENJALANKAN PANEL ADMINISTRATOR
    // ==========================================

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
