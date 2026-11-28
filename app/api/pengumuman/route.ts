import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import type { ApiResponse } from "@/lib/api-response";
import { createSuccessResponse, createErrorResponse, createValidationErrorResponse } from "@/lib/api-response";
import { fetchWpPosts, type TransformedPost } from "@/lib/wordpress";

export const dynamic = "force-dynamic";

export interface PengumumanItem {
    id: number;
    slug: string;
    judul: string;
    konten: string;
    isi: string;
    gambar: string;
    prioritas: "PENTING" | "TINGGI" | "NORMAL" | "RENDAH";
    kategori: string;
    status: string;
    publishedAt: string | null;
    expiresAt: string;
    createdAt: string;
    updatedAt: string;
    penulis: string;
    lampiran: string[];
    views: number;
    link: string;
}

const customPengumuman: PengumumanItem[] = [];

function inferPriority(title: string, categoryName: string): "PENTING" | "TINGGI" | "NORMAL" | "RENDAH" {
    const t = title.toLowerCase();
    const c = categoryName.toLowerCase();
    if (
        t.includes("himbauan") ||
        t.includes("darurat") ||
        t.includes("penting") ||
        t.includes("blt") ||
        t.includes("bantuan langsung")
    ) {
        return "PENTING";
    }
    if (
        c.includes("agenda") ||
        c.includes("pengumuman") ||
        c.includes("produk hukum") ||
        c.includes("panduan") ||
        t.includes("pengumuman") ||
        t.includes("jadwal") ||
        t.includes("penetapan") ||
        t.includes("rkpkal") ||
        t.includes("apbkal")
    ) {
        return "TINGGI";
    }
    return "NORMAL";
}

function isTrimulyoPengumumanCandidate(post: TransformedPost): boolean {
    const catMatch = post.categories.some((c) => {
        const slug = c.slug.toLowerCase();
        const name = c.name.toLowerCase();
        return (
            slug.includes("agenda") ||
            slug.includes("pengumuman") ||
            slug.includes("panduan") ||
            slug.includes("produk-hukum") ||
            slug.includes("perencanaan") ||
            slug.includes("laporan") ||
            name.includes("agenda") ||
            name.includes("pengumuman") ||
            name.includes("panduan") ||
            name.includes("produk hukum")
        );
    });
    if (catMatch) return true;

    const title = post.title.toLowerCase();
    return (
        title.includes("himbauan") ||
        title.includes("pengumuman") ||
        title.includes("salurkan") ||
        title.includes("blt") ||
        title.includes("penetapan") ||
        title.includes("sosialisasi") ||
        title.includes("edukasi") ||
        title.includes("musrenbang") ||
        title.includes("jadwal")
    );
}

function mapPostToPengumuman(post: TransformedPost): PengumumanItem {
    const categoryName = post.categories[0]?.name || "Pengumuman";
    const pubDate = new Date(post.date || Date.now());
    const expDate = new Date(Math.max(pubDate.getTime(), Date.now()) + 30 * 24 * 60 * 60 * 1000);
    const cleanExcerpt = (post.excerpt || post.title).replace(/\.\.\.$/, "").trim();

    return {
        id: post.id,
        slug: post.slug,
        judul: post.title,
        konten: cleanExcerpt,
        isi: post.content,
        gambar: post.featuredImage || "/images/hero.webp",
        prioritas: inferPriority(post.title, categoryName),
        kategori: categoryName,
        status: "PUBLISHED",
        publishedAt: post.date,
        expiresAt: expDate.toISOString(),
        createdAt: post.date,
        updatedAt: post.modified || post.date,
        penulis: post.author?.name || "Admin Kalurahan Trimulyo",
        lampiran: [],
        views: post.viewCount || 0,
        link: `/berita/${post.slug}`,
    };
}

export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    try {
        const { searchParams } = new URL(request.url);
        const page = Math.max(1, parseInt(searchParams.get("halaman") ?? "1", 10) || 1);
        const limit = Math.max(1, parseInt(searchParams.get("limit") ?? "12", 10) || 12);
        const prioritas = searchParams.get("prioritas");
        const kategori = searchParams.get("kategori");
        const search = searchParams.get("search");
        const aktif = searchParams.get("aktif");

        const { posts: allHybridPosts } = await fetchWpPosts(1, 200, { category: "all" });

        const candidates = allHybridPosts.filter(isTrimulyoPengumumanCandidate);
        const sourcePosts = candidates.length >= 6 ? candidates : allHybridPosts.slice(0, 24);
        const dynamicItems = sourcePosts.map(mapPostToPengumuman);
        const allPengumuman = [...customPengumuman, ...dynamicItems];

        let filteredPengumuman = allPengumuman.filter((item) => {
            if (item.status !== "PUBLISHED") return false;
            if (aktif === "true") {
                const now = new Date();
                const expiresAt = new Date(item.expiresAt);
                if (now > expiresAt) return false;
            }
            return true;
        });

        if (prioritas && prioritas !== "all") {
            filteredPengumuman = filteredPengumuman.filter(
                (item) => item.prioritas.toLowerCase() === prioritas.toLowerCase()
            );
        }

        if (kategori && kategori !== "all") {
            filteredPengumuman = filteredPengumuman.filter((item) =>
                item.kategori.toLowerCase().includes(kategori.toLowerCase())
            );
        }

        if (search) {
            const searchLower = search.toLowerCase();
            filteredPengumuman = filteredPengumuman.filter(
                (item) =>
                    item.judul.toLowerCase().includes(searchLower) ||
                    item.konten.toLowerCase().includes(searchLower) ||
                    item.kategori.toLowerCase().includes(searchLower)
            );
        }

        // Sort newest first so latest 2026 official notices appear at the top
        filteredPengumuman.sort((a, b) => {
            const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
            const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
            return dateB - dateA;
        });

        const total = filteredPengumuman.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const startIndex = (page - 1) * limit;
        const pengumuman = filteredPengumuman.slice(startIndex, startIndex + limit);

        const pengumumanWithStatus = pengumuman.map((item) => ({
            ...item,
            isExpired: new Date() > new Date(item.expiresAt),
            daysUntilExpiry: Math.ceil(
                (new Date(item.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            ),
        }));

        const meta = {
            total,
            halaman: page,
            perHalaman: limit,
            totalHalaman: totalPages,
        };

        return NextResponse.json(
            createSuccessResponse(pengumumanWithStatus, "Daftar pengumuman berhasil dimuat", meta)
        );
    } catch {
        return NextResponse.json(
            createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat memuat pengumuman"),
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    try {
        const body = await request.json();

        const validationErrors: Record<string, string> = {};
        if (!body.judul) validationErrors.judul = "Judul wajib diisi";
        if (!body.konten) validationErrors.konten = "Konten wajib diisi";

        if (Object.keys(validationErrors).length > 0) {
            return NextResponse.json(createValidationErrorResponse(validationErrors), { status: 400 });
        }

        const defaultExpiry = new Date();
        defaultExpiry.setDate(defaultExpiry.getDate() + 30);
        const slug =
            body.slug ||
            String(body.judul)
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "");

        const newPengumuman: PengumumanItem = {
            id: Date.now(),
            slug,
            judul: body.judul.trim(),
            konten: body.konten.trim(),
            isi: body.isi ?? body.konten.trim(),
            gambar: body.gambar ?? "/images/hero.webp",
            prioritas: body.prioritas ?? "NORMAL",
            kategori: body.kategori ?? "Pengumuman",
            status: body.status ?? "PUBLISHED",
            publishedAt: new Date().toISOString(),
            expiresAt: body.expiresAt ?? defaultExpiry.toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            penulis: body.penulis ?? "Admin Kalurahan Trimulyo",
            lampiran: body.lampiran ?? [],
            views: 0,
            link: `/berita/${slug}`,
        };

        customPengumuman.unshift(newPengumuman);

        return NextResponse.json(createSuccessResponse(newPengumuman, "Pengumuman berhasil dibuat"), { status: 201 });
    } catch {
        return NextResponse.json(
            createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat membuat pengumuman"),
            { status: 500 }
        );
    }
}
