import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import type { ApiResponse } from "@/lib/api-response";
import { createSuccessResponse, createErrorResponse } from "@/lib/api-response";
import { fetchWpPosts, fetchWpPostBySlug } from "@/lib/wordpress";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest): Promise<NextResponse<ApiResponse>> {
    try {
        const { searchParams } = new URL(request.url);
        const slug = searchParams.get("slug");
        if (slug) {
            const post = await fetchWpPostBySlug(slug);
            if (!post) {
                return NextResponse.json(createErrorResponse("NOT_FOUND", "Berita tidak ditemukan"), { status: 404 });
            }
            return NextResponse.json(createSuccessResponse(post, "Success"));
        }

        const page = Math.max(1, parseInt(searchParams.get("halaman") ?? searchParams.get("page") ?? "1", 10) || 1);
        const limit = Math.min(500, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10) || 20));
        const category = searchParams.get("category") ?? "berita";
        const search = searchParams.get("search");

        const result = await fetchWpPosts(page, limit, {
            category,
            search,
        });

        const berita = result.posts.map((post) => ({
            id: post.id,
            judul: post.title,
            title: post.title,
            slug: post.slug,
            ringkasan: post.excerpt,
            excerpt: post.excerpt,
            konten: post.content,
            content: post.content,
            gambar: post.featuredImage,
            featuredImage: post.featuredImage,
            kategori: post.categories[0]?.name || "Berita",
            category: post.categories[0]?.name || "Berita",
            categories: post.categories,
            tags: post.tags,
            status: "PUBLISHED",
            publishedAt: post.date,
            createdAt: post.date,
            updatedAt: post.modified,
            penulis: post.author.name,
            author: post.author,
            views: post.viewCount || 0,
            viewCount: post.viewCount || 0,
            readTime: post.readingTime,
        }));

        return NextResponse.json(
            createSuccessResponse(berita, "Success", {
                total: result.total,
                halaman: page,
                perHalaman: limit,
                totalHalaman: result.totalPages,
            })
        );
    } catch {
        return NextResponse.json(createErrorResponse("ERROR", "Gagal memuat berita"), { status: 500 });
    }
}

export async function POST(): Promise<NextResponse<ApiResponse>> {
    return NextResponse.json(createSuccessResponse({}, "Success"), { status: 201 });
}
