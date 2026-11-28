import { useState, useEffect, useCallback } from "react";

export interface NewsItem {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    featuredImage: string | null;
    author: {
        name: string;
        avatar: string | null;
    };
    category: string;
    categories: Array<{
        id: number;
        name: string;
        slug: string;
    }>;
    tags: Array<{
        id: number;
        name: string;
        slug: string;
    }>;
    publishedAt: string;
    updatedAt: string;
    link: string;
    readTime: number;
    isBreaking: boolean;
    isFeatured: boolean;
    isPinned: boolean;
    viewCount: number;
    likeCount: number;
    commentCount: number;
    shareCount: number;
    isBookmarked: boolean;
}

export function useExternalNews(limit: number = 10, category: string = "berita") {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchNews = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            // 1. Primary 3-Layer Hybrid endpoint (/api/wp-posts: Live WP -> Local WXR/Webhook JSON -> OpenSID)
            try {
                const params = new URLSearchParams({
                    per_page: String(limit),
                });
                if (category && category !== "all") {
                    params.set("category", category);
                }

                const wpRes = await fetch(`/api/wp-posts?${params.toString()}`, { cache: "no-store" });
                if (wpRes.ok) {
                    const wpJson = await wpRes.json();
                    const posts = Array.isArray(wpJson?.data) ? wpJson.data : [];
                    if (posts.length > 0) {
                        const transformed: NewsItem[] = posts.map((post: Record<string, unknown>) => {
                            const cats = Array.isArray(post.categories)
                                ? (post.categories as Array<{ id: number; name: string; slug: string }>)
                                : [{ id: 2, name: "Berita", slug: "berita" }];
                            const tags = Array.isArray(post.tags)
                                ? (post.tags as Array<{ id: number; name: string; slug: string }>)
                                : [];
                            const authorObj = (post.author as { name?: string; avatar?: string | null }) || {};
                            const slug = String(post.slug || `post-${post.id}`);

                            return {
                                id: String(post.id),
                                title: String(post.title || "Tanpa Judul"),
                                slug,
                                excerpt: String(post.excerpt || ""),
                                content: String(post.content || ""),
                                featuredImage: (post.featuredImage as string) || "/images/hero.webp",
                                author: {
                                    name: authorObj.name || "Admin Kalurahan",
                                    avatar: authorObj.avatar || null,
                                },
                                category: cats[0]?.name || "Berita",
                                categories: cats,
                                tags,
                                publishedAt: String(post.date || new Date().toISOString()),
                                updatedAt: String(post.modified || post.date || new Date().toISOString()),
                                link: `/berita/${slug}`,
                                readTime: Number(post.readingTime) || 2,
                                isBreaking: false,
                                isFeatured: false,
                                isPinned: false,
                                viewCount: Number(post.viewCount) || 0,
                                likeCount: 0,
                                commentCount: 0,
                                shareCount: 0,
                                isBookmarked: false,
                            };
                        });

                        setNews(transformed);
                        return;
                    }
                }
            } catch (e) {
                console.warn("[useExternalNews] /api/wp-posts failed, trying fallback:", e);
            }

            // 2. Fallback: /api/external-news
            try {
                const extRes = await fetch(`/api/external-news?limit=${limit}&category=${encodeURIComponent(category)}`, {
                    cache: "no-store",
                });
                if (extRes.ok) {
                    const json = await extRes.json();
                    const dataArray = Array.isArray(json?.data) ? json.data : [];
                    if (dataArray.length > 0) {
                        const transformed: NewsItem[] = dataArray.map((item: Record<string, unknown>) => ({
                            id: String(item.id),
                            title: String(item.judul || item.title || "Tanpa Judul"),
                            slug: String(item.slug || `post-${item.id}`),
                            excerpt: String(item.ringkasan || item.excerpt || ""),
                            content: String(item.konten || item.content || ""),
                            featuredImage: (item.gambar as string) || (item.featuredImage as string) || "/images/hero.webp",
                            author: {
                                name: String(item.penulis || (item.author as { name?: string })?.name || "Admin Kalurahan"),
                                avatar: null,
                            },
                            category: String(item.kategori || item.category || "Berita"),
                            categories: Array.isArray(item.categories)
                                ? (item.categories as Array<{ id: number; name: string; slug: string }>)
                                : [{ id: 2, name: String(item.kategori || "Berita"), slug: "berita" }],
                            tags: Array.isArray(item.tags)
                                ? (item.tags as Array<{ id: number; name: string; slug: string }>)
                                : [],
                            publishedAt: String(item.publishedAt || new Date().toISOString()),
                            updatedAt: String(item.updatedAt || new Date().toISOString()),
                            link: `/berita/${item.slug}`,
                            readTime: Number(item.readTime) || 2,
                            isBreaking: false,
                            isFeatured: false,
                            isPinned: false,
                            viewCount: Number(item.views || item.viewCount || 0),
                            likeCount: 0,
                            commentCount: 0,
                            shareCount: 0,
                            isBookmarked: false,
                        }));
                        setNews(transformed);
                        return;
                    }
                }
            } catch (e) {
                console.warn("[useExternalNews] /api/external-news failed:", e);
            }

            setNews([]);
        } catch {
            setError("Gagal memuat berita");
            setNews([]);
        } finally {
            setLoading(false);
        }
    }, [limit, category]);

    useEffect(() => {
        fetchNews();
    }, [fetchNews]);

    return { news, loading, error, refetch: fetchNews };
}
