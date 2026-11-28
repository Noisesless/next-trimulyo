import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import type { ApiResponse } from "@/lib/api-response";
import { createSuccessResponse, createErrorResponse } from "@/lib/api-response";
import {
    fetchWpPosts,
    fetchWpCategories,
    fetchWpTags,
    fetchWpArchiveDates,
    fetchWpPostBySlug,
    transformPost,
    upsertLocalWpPosts,
    type WpPost,
    type TransformedPost,
} from "@/lib/wordpress";

export const dynamic = "force-dynamic";

// GET /api/wp-posts - Unified 3-Layer WordPress News Endpoint
export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    try {
        const { searchParams } = new URL(request.url);
        const action = searchParams.get("action");

        if (action === "detail") {
            const slug = searchParams.get("slug");
            if (!slug) {
                return NextResponse.json(createErrorResponse("BAD_REQUEST", "Parameter slug diperlukan"), {
                    status: 400,
                });
            }

            const post = await fetchWpPostBySlug(slug);
            if (!post) {
                return NextResponse.json(createErrorResponse("NOT_FOUND", "Postingan tidak ditemukan"), {
                    status: 404,
                });
            }

            return NextResponse.json(createSuccessResponse(post, "Postingan berhasil dimuat"));
        }

        if (action === "categories") {
            const categories = await fetchWpCategories();
            return NextResponse.json(createSuccessResponse(categories, "Kategori berhasil dimuat"));
        }

        if (action === "tags") {
            const tags = await fetchWpTags();
            return NextResponse.json(createSuccessResponse(tags, "Tag berhasil dimuat"));
        }

        if (action === "archives") {
            const archives = await fetchWpArchiveDates();
            return NextResponse.json(createSuccessResponse(archives, "Arsip berhasil dimuat"));
        }

        const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
        const perPage = Math.min(500, Math.max(1, parseInt(searchParams.get("per_page") ?? "20", 10) || 20));
        const category = searchParams.get("category");
        const tag = searchParams.get("tag");
        const archive = searchParams.get("archive");
        const search = searchParams.get("search");

        const result = await fetchWpPosts(page, perPage, {
            category,
            tag,
            archive,
            search,
        });

        const meta = {
            total: result.total,
            halaman: page,
            perHalaman: perPage,
            totalHalaman: result.totalPages,
        };

        return NextResponse.json(createSuccessResponse(result.posts, "Daftar postingan berhasil dimuat", meta));
    } catch {
        return NextResponse.json(
            createErrorResponse("INTERNAL_SERVER_ERROR", "Terjadi kesalahan saat memuat postingan"),
            { status: 500 }
        );
    }
}

// POST /api/wp-posts - Webhook sync endpoint for WordPress Admin outbound push
export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    try {
        const expectedSecret = process.env.WP_WEBHOOK_SECRET;
        if (!expectedSecret) {
            return NextResponse.json(
                createErrorResponse("FORBIDDEN", "WP_WEBHOOK_SECRET belum dikonfigurasi di server"),
                { status: 403 }
            );
        }

        const providedSecret =
            request.headers.get("x-wp-webhook-secret") ||
            request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

        if (providedSecret !== expectedSecret) {
            return NextResponse.json(createErrorResponse("UNAUTHORIZED", "Token webhook tidak valid"), {
                status: 401,
            });
        }

        const payload = await request.json();
        const rawList = Array.isArray(payload) ? payload : [payload];
        const normalized: TransformedPost[] = rawList.map((item) =>
            item?.title?.rendered ? transformPost(item as WpPost) : (item as TransformedPost)
        );

        const totalStored = upsertLocalWpPosts(normalized);
        return NextResponse.json(
            createSuccessResponse({ totalStored }, "Sinkronisasi artikel WordPress berhasil disimpan")
        );
    } catch {
        return NextResponse.json(
            createErrorResponse("INTERNAL_SERVER_ERROR", "Gagal memproses webhook WordPress"),
            { status: 500 }
        );
    }
}
