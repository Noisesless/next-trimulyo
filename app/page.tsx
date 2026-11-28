import { Suspense } from "react";
import { HomePageClient } from "./HomePageClient";
import { getServerTranslation } from "@/lib/server-translation";

// Generate data di server side untuk menghindari hydration issues
function getServerSideData() {
    return {
        heroSlides: [
            {
                id: "1",
                title: getServerTranslation("hero.judul1"),
                description: getServerTranslation("hero.deskripsi1"),
                image: "/images/hero.jpg",
                ctaText: getServerTranslation("hero.ctaLayananDigital"),
                ctaLink: "/layanan",
            },
            {
                id: "2",
                title: "Pembangunan Infrastruktur",
                description: "Meningkatkan Kualitas Sarana dan Prasarana Kalurahan",
                image: "/uploads/sliders/sawah-1.avif",
                ctaText: getServerTranslation("hero.ctaPantauPembangunan"),
                ctaLink: "/pembangunan",
            },
            {
                id: "3",
                title: "Pemberdayaan Masyarakat",
                description: "Meningkatkan Kesejahteraan Warga Melalui Program Ekonomi",
                image: "/uploads/sliders/peternakan.avif",
                ctaText: getServerTranslation("hero.ctaHubungiKami"),
                ctaLink: "/pengaduan",
            },
            {
                id: "4",
                title: "Pelestarian Budaya",
                description: "Melestarikan Seni dan Budaya Lokal Trimulyo",
                image: "/uploads/sliders/taman.avif",
                ctaText: getServerTranslation("hero.ctaDownloadAplikasi"),
                ctaLink: "/aplikasi",
            },
            {
                id: "5",
                title: "Inovasi Pelayanan",
                description: "Teknologi untuk Kemajuan Kalurahan yang Lebih Baik",
                image: "/uploads/sliders/sawah-2.avif",
                ctaText: getServerTranslation("hero.ctaLihatBerita"),
                ctaLink: "/berita",
            },
        ],

        quickLinks: [
            {
                icon: "FileText",
                label: getServerTranslation("quickLinks.dokumenPublik"),
                description: getServerTranslation("quickLinks.dokumenPublikDesk"),
                href: "#",
                color: "bg-[#39a2cf]",
            },
            {
                icon: "FileText",
                label: getServerTranslation("quickLinks.suratOnline"),
                description: getServerTranslation("quickLinks.suratOnlineDesk"),
                href: "#",
                color: "bg-[#3a4d74]",
            },
            {
                icon: "FileChartPie",
                label: getServerTranslation("quickLinks.laporanOnline"),
                description: getServerTranslation("quickLinks.laporanOnlineDesk"),
                href: "#",
                color: "bg-[#283755]",
            },
            {
                icon: "DollarSign",
                label: getServerTranslation("quickLinks.keuanganKalurahan"),
                description: getServerTranslation("quickLinks.keuanganKalurahanDesk"),
                href: "/keuangan",
                color: "bg-[#10264f]",
            },
            {
                icon: "Heart",
                label: getServerTranslation("quickLinks.kesehatan"),
                description: getServerTranslation("quickLinks.kesehatanDesk"),
                href: "/statistik/penyakit",
                color: "bg-[#7487af]",
            },
            {
                icon: "GraduationCap",
                label: getServerTranslation("quickLinks.pendidikan"),
                description: getServerTranslation("quickLinks.pendidikanDesk"),
                href: "/statistik/pendidikan",
                color: "bg-[#5d719d]",
            },
            {
                icon: "Building",
                label: getServerTranslation("quickLinks.pembangunan"),
                description: getServerTranslation("quickLinks.pembangunanDesk"),
                href: "/pembangunan",
                color: "bg-[#4a5f8c]",
            },
            {
                icon: "ChartNoAxesColumnDecreasing",
                label: getServerTranslation("quickLinks.indexKalurahanMandiri"),
                description: getServerTranslation("quickLinks.indexKalurahanMandiriDesk"),
                href: "/idm",
                color: "bg-[#2f3f62]",
            },
            {
                icon: "Vote",
                label: getServerTranslation("quickLinks.eVoting"),
                description: getServerTranslation("quickLinks.eVotingDesk"),
                href: "/sdgs",
                color: "bg-[#1f2b44]",
            },
            {
                icon: "Phone",
                label: getServerTranslation("quickLinks.kontakDarurat"),
                description: getServerTranslation("quickLinks.kontakDaruratDesk"),
                href: "/pengaduan",
                color: "bg-[#0a1a36]",
            },
        ],

        // Data pengumuman awal (di-update otomatis secara dinamis di client dari /api/pengumuman)
        pengumuman: [
            {
                id: 90003,
                slug: "kalurahan-trimulyo-gelar-sidang-penetapan-raperkal-tentang-rkpkal-tahun-anggaran-2027",
                judul: "Sidang Penetapan Raperkal tentang RKPKal Tahun Anggaran 2027",
                prioritas: "tinggi",
                konten: "Pemerintah Kalurahan Trimulyo bersama BPKal menggelar sidang penetapan Raperkal tentang RKPKal Tahun Anggaran 2027.",
            },
            {
                id: 90001,
                slug: "kalurahan-trimulyo-salurkan-blt-dana-desa-tahap-11-kepada-keluarga-penerima-manfaat",
                judul: "Penyaluran BLT Dana Desa Tahap 11 kepada Keluarga Penerima Manfaat",
                prioritas: "penting",
                konten: "Pemerintah Kalurahan Trimulyo menyalurkan Bantuan Langsung Tunai Dana Desa (BLT DD) Tahap 11 Bulan November kepada KPM.",
            },
            {
                id: 1084,
                slug: "musrenbangkal-rpjmkal-rumuskan-kebijakan-strategis-masa-jabatan-lurah-2028-2029",
                judul: "Musrenbangkal RPJMKal Rumuskan Kebijakan Strategis 2028-2029",
                prioritas: "tinggi",
                konten: "Musyawarah Perencanaan Pembangunan Kalurahan dalam rangka penyusunan RPJMKal Trimulyo.",
            },
            {
                id: 1076,
                slug: "himbauan-kamtibmas",
                judul: "Himbauan Kamtibmas Kalurahan Trimulyo",
                prioritas: "penting",
                konten: "Himbauan menjaga keamanan dan ketertiban masyarakat di lingkungan wilayah Kalurahan Trimulyo.",
            },
            {
                id: 1068,
                slug: "pemerintah-kalurahan-trimulyo-salurkan-tali-asih-kepada-rois-dan-penjaga-makam-jelang-idulfitri-1447",
                judul: "Penyaluran Tali Asih kepada Rois dan Penjaga Makam Kalurahan Trimulyo",
                prioritas: "normal",
                konten: "Pemerintah Kalurahan Trimulyo menyalurkan tali asih sebagai bentuk apresiasi pengabdian masyarakat.",
            },
        ],

        // Data kegiatan awal (di-update otomatis secara dinamis di client dari /api/wp-posts)
        events: [
            {
                id: 90003,
                slug: "kalurahan-trimulyo-gelar-sidang-penetapan-raperkal-tentang-rkpkal-tahun-anggaran-2027",
                nama: "Sidang Penetapan Raperkal RKPKal TA 2027",
                tanggal: "2026-11-26T09:00:00.000Z",
                waktu: "09:00",
                lokasi: "Ruang Rapat Kalurahan Trimulyo",
                kategori: "Pemerintahan",
            },
            {
                id: 90002,
                slug: "tanamkan-kesadaran-sejak-dini-perpustakaan-kalurahan-trimulyo-gelar-edukasi-mitigasi-bencana-kebakaran-bagi-anak-sekolah-dasar",
                nama: "Edukasi Mitigasi Bencana Kebakaran Perpustakaan Trimulyo",
                tanggal: "2026-11-24T08:00:00.000Z",
                waktu: "08:00",
                lokasi: "Halaman Kalurahan Trimulyo",
                kategori: "Pendidikan",
            },
            {
                id: 90001,
                slug: "kalurahan-trimulyo-salurkan-blt-dana-desa-tahap-11-kepada-keluarga-penerima-manfaat",
                nama: "Penyaluran BLT Dana Desa Tahap 11 Bulan November",
                tanggal: "2026-11-19T09:00:00.000Z",
                waktu: "09:00",
                lokasi: "Aula Kalurahan Trimulyo",
                kategori: "Sosial",
            },
            {
                id: 1091,
                slug: "tp-pkk-trimulyo-gelar-sekolah-jumat-pelatihan-olahan-berbahan-tepung-talas",
                nama: "Sekolah Jumat TP PKK Trimulyo: Pelatihan Olahan Tepung Talas",
                tanggal: "2026-04-24T13:00:00.000Z",
                waktu: "13:00",
                lokasi: "Balai Kalurahan Trimulyo",
                kategori: "Pemberdayaan",
            },
        ],
    };
}

export default function Home() {
    const serverData = getServerSideData();

    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-muted-foreground">{getServerTranslation("messages.loading")}</p>
                    </div>
                </div>
            }
        >
            <HomePageClient serverData={serverData} />
        </Suspense>
    );
}
