// Konfigurasi Supabase PMKRI Cabang Makassar
// Sanctus Albertus Magnus

const SUPABASE_URL =
    "https://lptnrgpiibuvoctqjphn.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_-wMMg7ACiEVscCrXTtX_fw_0kS9lQwg";

// Membuat koneksi Supabase
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// Konfigurasi penyimpanan pasfoto
const MEMBER_PHOTO_BUCKET = "member-photos";
