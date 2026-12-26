// SISTEM ADMINISTRATOR PMKRI MAKASSAR
// Sanctus Albertus Magnus

document.addEventListener("DOMContentLoaded", async () => {

    const db = supabaseClient;
    const el = id => document.getElementById(id);

    const dashboard = el("admin-dashboard");
    const form = el("member-form");
    const saveButton = el("save-member-button");
    const message = el("member-message");
    const search = el("search-member");
    const table = el("members-table-body");

    let members = [];
    let cards = new Map();
    let issuing = false;
    let editingMember = null;
    let saving = false;

    // ========================================
    // 1. PEMERIKSAAN LOGIN ADMINISTRATOR
    // ========================================

    async function checkAdmin() {

        const { data, error } = await db.auth.getUser();

        if (error || !data.user) {
            throw new Error("Sesi login tidak tersedia.");
        }

        const { data: admin, error: adminError } = await db
            .from("admins")
            .select("full_name, role, is_active")
            .eq("id", data.user.id)
            .maybeSingle();

        if (
            adminError ||
            !admin ||
            !admin.is_active ||
            !["admin", "super_admin"].includes(admin.role)
        ) {
            throw new Error("Akses administrator ditolak.");
        }

        el("admin-name").textContent = admin.full_name;

        return admin;
    }

    // ========================================
    // 2. TANGGAL DAN WAKTU WITA
    // ========================================

    function updateClock() {

        const now = new Date();

        el("current-date").textContent =
            now.toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "Asia/Makassar"
            });

        el("current-time").textContent =
            now.toLocaleTimeString("id-ID", {
                timeZone: "Asia/Makassar"
            }) + " WITA";

        el("current-year").textContent =
            now.toLocaleDateString("id-ID", {
                year: "numeric",
                timeZone: "Asia/Makassar"
            });
    }

    // ========================================
    // 3. PESAN SISTEM
    // ========================================

    function showMessage(text, success = false) {

        message.textContent = text;
        message.style.color =
            success ? "#15803d" : "#b91c1c";
    }

    // ========================================
    // 4. MEMUAT DATA ANGGOTA
    // ========================================

    async function loadMembers() {

        let result = [];
        const pageSize = 500;

        for (let start = 0; ; start += pageSize) {

            const { data, error } = await db
                .from("members")
                .select("*")
                .order("full_name")
                .order("id")
                .range(start, start + pageSize - 1);

            if (error) throw error;

            result.push(...data);

            if (data.length < pageSize) break;
        }

        members = result;

        cards = new Map();
        for (let start = 0; ; start += pageSize) {
            const {data, error} = await db.from("member_cards")
                .select("id,member_id,card_number,expires_at,revoked_at")
                .eq("card_status", "active").order("id")
                .range(start, start + pageSize - 1);
            if (error) throw error;
            for (const card of data) cards.set(card.member_id, card);
            if (data.length < pageSize) break;
        }
       
        members.sort((a, b) => {

            const getSerial = member => {

                if (
                    String(member.nia).trim().toUpperCase()
                    === "TEST-001"
                ) {
                    return Infinity;
                }

                const cardNumber =
                    cards.get(member.id)?.card_number || "";

                const match =
                    cardNumber.match(/\/MKS\/([0-9]+)$/);

                return match
                    ? Number(match[1])
                    : Number.MAX_SAFE_INTEGER;
            };

            return (
                getSerial(a) - getSerial(b) ||
                a.full_name.localeCompare(b.full_name, "id")
            );

        });

        renderMembers(search.value);
        await loadStatistics();

    }

    // ========================================
    // 5. STATISTIK DATABASE
    // ========================================

   
    async function loadStatistics() {

        // Mengecualikan Anggota Percobaan
        // dari seluruh statistik resmi.
        const officialMembers = members.filter(member =>
            String(member.nia || "")
                .trim()
                .toUpperCase() !== "TEST-001"
        );

        el("total-members").textContent =
            officialMembers.length;

        el("active-members").textContent =
            officialMembers.filter(
                m => m.membership_status === "active"
            ).length;

        el("inactive-members").textContent =
            officialMembers.filter(
                m => m.membership_status === "inactive"
            ).length;

        const now = Date.now();

        const officialIds = new Set(
            officialMembers.map(member => member.id)
        );

        const activeCards = Array.from(cards.values())
            .filter(card =>
                officialIds.has(card.member_id) &&
                card.revoked_at == null &&
                (
                    card.expires_at == null ||
                    new Date(card.expires_at).getTime() > now
                )
            );

        el("total-cards").textContent =
            activeCards.length;
    }

    // ========================================
    // 6. MENAMPILKAN DAFTAR ANGGOTA
    // ========================================

    function renderMembers(keyword = "") {

        table.replaceChildren();

        const query = keyword.trim().toLowerCase();

        const filtered = members.filter(member =>
            [
                member.full_name,
                member.nia,
                member.entry_year
            ].some(value =>
                String(value ?? "")
                    .toLowerCase()
                    .includes(query)
            )
        );

        if (!filtered.length) {

            const row = table.insertRow();
            const cell = row.insertCell();

            cell.colSpan = 7;
            cell.textContent = "Belum ada data anggota.";

            return;
        }

    filtered.forEach((member) => {

    const row = table.insertRow();

    const cardNumber =
        cards.get(member.id)?.card_number || "";

    const isTest =
        String(member.nia).trim().toUpperCase() === "TEST-001";

    const serialMatch =
        cardNumber.match(/\/MKS\/([0-9]+)$/);

    const officialNumber =
        !isTest && serialMatch
            ? serialMatch[1]
            : "—";

    const values = [
        officialNumber,
        member.nia,
        member.full_name,
        member.entry_year,
        member.membership_status === "active"
            ? "Aktif"
            : "Tidak Aktif",
        cardNumber || "Belum diterbitkan"
    ];

            values.forEach(value => {
                const cell = row.insertCell();
                cell.textContent = value;
            });

            const action = row.insertCell();

            const editButton =
                document.createElement("button");

            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.className = "primary-button";

            editButton.addEventListener("click", () => {
                editMember(member);
            });

            action.appendChild(editButton);
            const issueButton = document.createElement("button");
            issueButton.type = "button";
            issueButton.className = "primary-button";
            issueButton.style.margin = "4px";
            issueButton.textContent = cards.has(member.id) ? "KTA terbit" : "Terbitkan KTA";
            issueButton.disabled = cards.has(member.id) || member.membership_status !== "active";
            issueButton.addEventListener("click", async () => {
                if (issuing || saving) return;
                if (!confirm("Terbitkan KTA untuk " + member.full_name + "?")) return;
                issuing = true;
                issueButton.disabled = true;
                try {
                    await checkAdmin();
                    const {data, error} = await db.rpc("issue_member_card", {p_member_id: member.id});
                    if (error) throw error;
                    const card = Array.isArray(data) ? data[0] : data;
                    el("kta-message").textContent = "KTA diterbitkan: " + (card?.card_number || "Periksa daftar anggota");
                    alert(el("kta-message").textContent);
                    await loadMembers();
                } catch (error) {
                    alert(error.message || "Penerbitan belum terkonfirmasi. Muat ulang daftar anggota.");
                } finally {
                    issuing = false;
                    issueButton.disabled = cards.has(member.id);
                }
            });
            action.appendChild(issueButton);
            if (member.membership_status === "active") {
    const tombol = document.createElement("button");

    tombol.type = "button";
    tombol.className = "primary-button";
    tombol.textContent = "Buat Kode Aktivasi";
    tombol.style.margin = "4px";

    action.appendChild(tombol);

    tombol.onclick = async () => {
        if (issuing || saving) return;

        const nama = member.full_name +
            " (" + member.nia + ")";

        if (!confirm(
            "Buat kode untuk " + nama +
            "? Kode lama yang belum dipakai akan dibatalkan."
        )) return;

        issuing = true;
        tombol.disabled = true;

        try {
            await checkAdmin();

            const { data, error } = await db.rpc(
                "create_activation_code",
                { p_member_id: member.id }
            );

            if (error) throw error;

            const hasil = Array.isArray(data)
                ? data[0] : data;

            const kode = typeof hasil === "string"
                ? hasil
                : hasil?.activation_code ?? hasil?.code;

            if (!kode || typeof kode !== "string")
                throw new Error();

            prompt(
                "Salin kode sekali pakai untuk " +
                nama + " sebelum menutup jendela.",
                kode
            );

        } catch (e) {
            alert(
                "Penerbitan belum terkonfirmasi. " +
                "Periksa sesi admin dan koneksi."
            );
        } finally {
            issuing = false;
            tombol.disabled = false;
        }
    };
                    const emailButton = document.createElement("button");
    const emailAnggota = String(member.email || "").trim();

    emailButton.type = "button";
    emailButton.className = "primary-button";
    emailButton.style.margin = "4px";
    emailButton.textContent = "Kirim Kode via Email";
    emailButton.disabled = !emailAnggota;

    if (!emailAnggota) {
        emailButton.title = "Isi email anggota terlebih dahulu.";
    }

    action.appendChild(emailButton);

    emailButton.onclick = async () => {

        if (issuing || saving || !emailAnggota) return;

        if (!confirm(
            "Buat dan kirim kode aktivasi untuk " +
            member.full_name + " ke " + emailAnggota +
            "? Kode lama yang belum digunakan akan dibatalkan."
        )) return;

        issuing = true;
        tombol.disabled = true;
        emailButton.disabled = true;
        emailButton.textContent = "Mengirim...";

        try {

            await checkAdmin();

            const { data, error } = await db.auth.getSession();
            const token = data?.session?.access_token;

            if (error || !token) {
                alert("Sesi administrator tidak tersedia. Silakan login ulang.");
                return;
            }

            const response = await fetch("/api/kirim-kode-aktivasi", {
                method: "POST",
                cache: "no-store",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    member_id: member.id
                }),
                signal: AbortSignal.timeout(90000)
            });

            const result = await response.json().catch(() => null);

            if (!response.ok || result?.ok !== true) {
                alert(
                    result?.message ||
                    "Pengiriman belum terkonfirmasi. Periksa email sebelum mencoba kembali."
                );
                return;
            }

            alert(result.message || "Kode aktivasi berhasil dikirim.");

        } catch {

            alert(
                "Pengiriman belum terkonfirmasi. Periksa koneksi dan email anggota sebelum mencoba kembali."
            );

        } finally {

            issuing = false;
            tombol.disabled = false;
            emailButton.disabled = !emailAnggota;
            emailButton.textContent = "Kirim Kode via Email";

        }
    };
}
        });
    }

    // ========================================
    // 7. UNGGAH PASFOTO ANGGOTA
    // ========================================

    async function uploadPhoto(file) {

        if (!file) return null;

        const extensions = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp"
        };

        if (!extensions[file.type]) {
            throw new Error("Format foto tidak didukung.");
        }

        if (file.size > 10 * 1024 * 1024) {
            throw new Error("Ukuran foto maksimal 10 MB.");
        }

        const fileName =
            crypto.randomUUID() +
            "." +
            extensions[file.type];

        const { error } = await db.storage
            .from(MEMBER_PHOTO_BUCKET)
            .upload(fileName, file, {
                contentType: file.type,
                upsert: false
            });

        if (error) throw error;

        return fileName;
    }

    // ========================================
    // 8. MENYIMPAN DATA ANGGOTA
    // ========================================

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (saving || issuing) return;

        saving = true;
        saveButton.disabled = true;
        saveButton.textContent = "Menyimpan...";

        let uploadedPhoto = null;
        let writeAttempted = false;
        let committed = false;

        const oldPhoto =
            editingMember?.photo_path || null;

        try {

            await checkAdmin();

            const fields = new FormData(form);

            const get = name =>
                String(fields.get(name) ?? "").trim();

            const payload = {

                nia: get("nia"),
                full_name: get("full_name"),
                birth_place: get("birth_place") || null,
                birth_date: get("birth_date") || null,
                gender: get("gender") || null,
                entry_year: Number(get("entry_year")),
                campus_entry_year: get("campus_entry_year") ? Number(get("campus_entry_year")) : null,
                commissariat_name: get("commissariat_name") || null,
                commissariat_code: get("commissariat_code").toUpperCase() || null,
                university: get("university") || null,
                faculty: get("faculty") || null,
                study_program: get("study_program") || null,
                phone: get("phone") || null,
                ...(fields.has("email")
                ? { email: get("email") || null }
                : {}),
                position: get("position") || null,
                address: get("address") || null,
                membership_status: get("membership_status")
            };

            if (!payload.nia || !payload.full_name) {
                throw new Error("NIA dan nama wajib diisi.");
            }

            const currentYear = Number(
                new Date().toLocaleDateString("en", {
                    year: "numeric",
                    timeZone: "Asia/Makassar"
                })
            );

            if (
                !Number.isInteger(payload.entry_year) ||
                payload.entry_year < 1947 ||
                payload.entry_year > currentYear
            ) {
                throw new Error("Tahun angkatan tidak valid.");
            }

            if (
                !["active", "inactive"]
                    .includes(payload.membership_status)
            ) {
                throw new Error("Status anggota tidak valid.");
            }

            if (payload.campus_entry_year !== null && (!Number.isInteger(payload.campus_entry_year) || payload.campus_entry_year < 1947 || payload.campus_entry_year > payload.entry_year)) {
                throw new Error("Tahun masuk kampus tidak valid.");
            }
            if (payload.commissariat_code && !/^[A-Z0-9]{2,20}$/.test(payload.commissariat_code)) {
                throw new Error("Kode komisariat tidak valid.");
            }
            const photo = el("member-photo").files[0];

            if (photo) {
                uploadedPhoto = await uploadPhoto(photo);
                payload.photo_path = uploadedPhoto;
            }

            writeAttempted = true;

            let result;

            if (editingMember) {

                result = await db
                    .from("members")
                    .update(payload)
                    .eq("id", editingMember.id)
                    .select("id")
                    .single();

            } else {

                result = await db
                    .from("members")
                    .insert(payload)
                    .select("id")
                    .single();
            }

            if (result.error) throw result.error;

            committed = true;

            // Hapus foto lama setelah data baru tersimpan
            if (uploadedPhoto && oldPhoto) {

                const { error } = await db.storage
                    .from(MEMBER_PHOTO_BUCKET)
                    .remove([oldPhoto]);

                if (error) {
                    console.warn("Foto lama perlu dibersihkan.");
                }
            }

            form.reset();
            editingMember = null;

            showMessage(
                "Data anggota berhasil disimpan.",
                true
            );

            await loadMembers();

        } catch (error) {

            if (committed) {

                showMessage(
                    "Data tersimpan, tetapi daftar gagal diperbarui. Muat ulang halaman."
                );

            } else if (error.code === "23505") {

                if (uploadedPhoto) {
                    await db.storage
                        .from(MEMBER_PHOTO_BUCKET)
                        .remove([uploadedPhoto]);
                }

                showMessage("NIA tersebut sudah terdaftar.");

            } else {

                if (uploadedPhoto && !writeAttempted) {
                    await db.storage
                        .from(MEMBER_PHOTO_BUCKET)
                        .remove([uploadedPhoto]);
                }

                showMessage(
                    writeAttempted
                        ? "Penyimpanan belum terkonfirmasi. Muat ulang dan periksa NIA sebelum mencoba lagi."
                        : error.message || "Penyimpanan gagal."
                );
            }

        } finally {

            saving = false;
            saveButton.disabled = false;

            saveButton.textContent = editingMember
                ? "Simpan Perubahan"
                : "Simpan Data Anggota";
        }
    });

    // ========================================
    // 9. EDIT DATA ANGGOTA
    // ========================================

    function editMember(member) {

        if (saving || issuing) return;

        editingMember = member;
        form.reset();

        const fields = [
            "nia",
            "full_name",
            "birth_place",
            "birth_date",
            "gender",
            "entry_year",
            "campus_entry_year",
            "commissariat_name",
            "commissariat_code",
            "university",
            "faculty",
            "study_program",
            "phone",
            "email",
            "position",
            "address",
            "membership_status"
        ];

        fields.forEach(field => {

            const input = form.elements.namedItem(field);

            if (input) {
                input.value = member[field] ?? "";
            }
        });

        saveButton.textContent = "Simpan Perubahan";

        showMessage(
            "Sedang mengedit: " + member.full_name,
            true
        );

        el("tambah-anggota").scrollIntoView({
            behavior: "smooth"
        });
    }

    // Tombol membatalkan edit
    const cancelEdit = document.createElement("button");

    cancelEdit.type = "button";
    cancelEdit.textContent = "Batal Edit";
    cancelEdit.className = "primary-button";
    cancelEdit.style.marginLeft = "10px";

    saveButton.insertAdjacentElement(
        "afterend",
        cancelEdit
    );

    cancelEdit.addEventListener("click", () => {

        if (saving || issuing) return;

        editingMember = null;
        form.reset();

        saveButton.textContent = "Simpan Data Anggota";
        showMessage("Formulir siap digunakan.", true);
    });

    // ========================================
    // 10. PENCARIAN ANGGOTA
    // ========================================

    search.addEventListener("input", () => {
        renderMembers(search.value);
    });

    // ========================================
    // 11. LOGOUT ADMINISTRATOR
    // ========================================

    el("logout-button").addEventListener("click", async () => {

        if (saving || issuing) {
            alert("Tunggu proses penyimpanan selesai.");
            return;
        }

        const { error } = await db.auth.signOut();

        if (error) {
            alert("Logout gagal. Silakan coba kembali.");
            return;
        }

        dashboard.hidden = true;
        members = [];
        table.replaceChildren();

        window.location.replace("admin-login.html");
    });

    // ========================================
    // 12. MENJALANKAN DASHBOARD
    // ========================================

    try {

        await checkAdmin();

        dashboard.hidden = false;

        updateClock();
        setInterval(updateClock, 1000);

        await loadMembers();

        saveButton.disabled = false;
        search.disabled = false;

        showMessage(
            "Database terhubung. Formulir siap digunakan.",
            true
        );

    } catch (error) {

        saveButton.disabled = true;
        search.disabled = true;

        if (dashboard.hidden) {

            await db.auth.signOut();
            window.location.replace("admin-login.html");

        } else {

            showMessage(
                "Gagal memuat database. Periksa koneksi dan muat ulang halaman."
            );
        }
    }
});
