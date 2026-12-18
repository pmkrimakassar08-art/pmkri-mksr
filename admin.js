// Dashboard Administrator PMKRI Makassar

document.addEventListener("DOMContentLoaded", async () => {
    const dashboard = document.getElementById("admin-dashboard");

    try {
        // Memeriksa identitas pengguna
        const { data, error } =
            await supabaseClient.auth.getUser();

        if (error || !data.user) {
            window.location.replace("admin-login.html");
            return;
        }

        // Memeriksa hak akses administrator
        const { data: admin, error: adminError } =
            await supabaseClient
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
            await supabaseClient.auth.signOut();
            window.location.replace("admin-login.html");
            return;
        }

        // Menampilkan nama administrator
        const adminName =
            document.getElementById("admin-name");

        if (adminName) {
            adminName.textContent = admin.full_name;
        }

        // Menampilkan dashboard
        if (dashboard) {
            dashboard.hidden = false;
        }

        // Menampilkan tanggal dan waktu Makassar
        function updateClock() {
            const now = new Date();

            const date =
                document.getElementById("current-date");

            const time =
                document.getElementById("current-time");

            const year =
                document.getElementById("current-year");

            if (date) {
                date.textContent =
                    now.toLocaleDateString("id-ID", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        timeZone: "Asia/Makassar"
                    });
            }

            if (time) {
                time.textContent =
                    now.toLocaleTimeString("id-ID", {
                        timeZone: "Asia/Makassar"
                    }) + " WITA";
            }

            if (year) {
                year.textContent =
                    now.toLocaleDateString("id-ID", {
                        year: "numeric",
                        timeZone: "Asia/Makassar"
                    });
            }
        }

        updateClock();
        setInterval(updateClock, 1000);

        // Fungsi logout administrator
        const logoutButton =
            document.getElementById("logout-button");

        if (logoutButton) {
            logoutButton.addEventListener("click", async () => {
                logoutButton.disabled = true;

                try {
                    const { error } =
                        await supabaseClient.auth.signOut();

                    if (error) throw error;

                    window.location.replace("admin-login.html");
                } catch {
                    alert("Logout gagal. Silakan coba kembali.");
                    logoutButton.disabled = false;
                }
            });
        }

    } catch (error) {
        console.error("Pemeriksaan akses gagal.");
        window.location.replace("admin-login.html");
    }
});
