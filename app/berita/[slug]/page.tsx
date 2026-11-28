"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import ImageFallback from "@/components/ui/custom/ImageFallback";
import Link from "next/link";
import { Calendar, Clock, User, ArrowLeft, Share2, MessageSquare, Eye, Tag, Folder } from "lucide-react";
import { toast } from "sonner";
import { useExternalNews } from "@/hooks/useExternalNews";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import NewsSidebar from "@/components/berita/NewsSidebar";
import type { Post } from "@/lib/opensid";

function shareContent(url: string, title: string) {
    if (navigator.share) {
        navigator.share({ title, url }).catch(() => {
            copyToClipboard(url);
        });
    } else {
        copyToClipboard(url);
    }
}

function copyToClipboard(text: string) {
    navigator.clipboard
        .writeText(text)
        .then(() => toast.success("Link berhasil disalin!"))
        .catch(() => toast.error("Gagal menyalin link"));
}

function formatDate(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
    });
}

function formatDateShort(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
    });
}

function getReadingTime(content: string): number {
    const words = content.replace(/<[^>]*>/g, "").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
}

function NewsDetailContent() {
    const params = useParams();
    const router = useRouter();
    const slug = params.slug as string;

    const { news: externalNews } = useExternalNews(20, "berita");

    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [viewCount, setViewCount] = useState(0);

    useEffect(() => {
        if (!slug) return;
        let isMounted = true;

        async function loadPostDetail() {
            setLoading(true);
            setError(null);

            try {
                const res = await fetch(`/api/wp-posts?action=detail&slug=${encodeURIComponent(slug)}`, {
                    cache: "no-store",
                });
                if (res.ok) {
                    const json = await res.json();
                    const data = json?.data;
                    if (data && isMounted) {
                        const postData: Post = {
                            id: Number(data.id) || 0,
                            title: data.title || "Tanpa Judul",
                            slug: data.slug || slug,
                            date: data.date || new Date().toISOString(),
                            modified: data.modified || data.date || new Date().toISOString(),
                            excerpt: data.excerpt || "",
                            content: data.content || "",
                            link: `/berita/${data.slug || slug}`,
                            status: "publish",
                            featuredImage: data.featuredImage || "/images/hero.webp",
                            featuredImageAlt: data.featuredImageAlt || data.title || "Berita Trimulyo",
                            categories: Array.isArray(data.categories)
                                ? data.categories.map((c: { id: number; name: string; slug: string }) => ({
                                      id: c.id,
                                      name: c.name,
                                      slug: c.slug,
                                      description: "",
                                  }))
                                : [{ id: 2, name: "Berita", slug: "berita", description: "" }],
                            author: {
                                id: Number(data.author?.id) || 1,
                                name: data.author?.name || "Admin Kalurahan",
                                avatar: data.author?.avatar || "/images/default-avatar.png",
                            },
                            viewCount: Number(data.viewCount) || 1,
                            readingTime: Number(data.readingTime) || getReadingTime(data.content || ""),
                            tags: Array.isArray(data.tags)
                                ? data.tags.map((t: { id: number; name: string; slug: string }) => ({
                                      id: t.id,
                                      name: t.name,
                                      slug: t.slug,
                                  }))
                                : [],
                        };
                        setPost(postData);
                        setViewCount((postData.viewCount || 0) + 1);
                        setLoading(false);
                        return;
                    }
                }
            } catch (e) {
                console.warn("[BeritaDetail] /api/wp-posts detail lookup failed:", e);
            }

            if (isMounted) {
                setError("Berita tidak ditemukan");
                setLoading(false);
            }
        }

        loadPostDetail();
        return () => {
            isMounted = false;
        };
    }, [slug]);

    const relatedPosts: Post[] = useMemo(() => {
        if (!externalNews || externalNews.length === 0) return [];
        return externalNews
            .filter((item) => item.slug !== slug)
            .slice(0, 3)
            .map((item) => ({
                id: parseInt(item.id, 10) || 0,
                title: item.title,
                slug: item.slug,
                date: item.publishedAt,
                modified: item.updatedAt,
                excerpt: item.excerpt,
                content: item.content,
                link: `/berita/${item.slug}`,
                status: "publish",
                featuredImage: item.featuredImage || "/images/hero.webp",
                featuredImageAlt: item.title,
                categories: item.categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: "" })),
                author: {
                    id: 0,
                    name: item.author.name,
                    avatar: item.author.avatar || "/images/default-avatar.png",
                },
                viewCount: item.viewCount || 0,
                readingTime: item.readTime || 1,
                tags: item.tags.map((t) => ({ id: t.id, name: t.name, slug: t.slug })),
            }));
    }, [externalNews, slug]);

    const handleBack = () => {
        router.back();
    };

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-4">
                <div className="mb-6">
                    <Skeleton className="h-10 w-32" />
                </div>
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1 w-full">
                        <Card className="pt-0">
                            <div className="h-64 md:h-96 relative">
                                <Skeleton className="absolute inset-0 rounded-t-lg" />
                            </div>
                            <CardHeader className="pb-4">
                                <Skeleton className="h-8 w-full mb-2" />
                                <Skeleton className="h-8 w-3/4" />
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-5/6" />
                                    <Skeleton className="h-4 w-4/6" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="w-full lg:w-80 flex-shrink-0 mt-8 lg:mt-0">
                        <Card>
                            <CardHeader>
                                <Skeleton className="h-6 w-32" />
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <Skeleton key={i} className="h-4 w-full" />
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-2xl mx-auto text-center">
                    <h1 className="text-3xl font-bold mb-4">{error || "Berita Tidak Ditemukan"}</h1>
                    <p className="text-muted-foreground mb-8">
                        Maaf, berita yang Anda cari tidak tersedia atau telah dipindahkan.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <Button onClick={handleBack} variant="outline">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali
                        </Button>
                        <Link href="/berita">
                            <Button>Lihat Semua Berita</Button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const currentUrl = typeof window !== "undefined" ? window.location.href : "";

    return (
        <div className="container mx-auto px-4 py-4">
            <div className="mb-6">
                <Button onClick={handleBack} variant="ghost" className="mb-4">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Kembali
                </Button>
            </div>

            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 w-full">
                    <Card className="overflow-hidden mb-8 pt-0">
                        {post.featuredImage && (
                            <div className="relative aspect-video overflow-hidden">
                                <ImageFallback
                                    src={post.featuredImage}
                                    alt={post.featuredImageAlt}
                                    fill
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 75vw, 60vw"
                                    className="object-cover"
                                    priority
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                {post.categories.length > 0 && (
                                    <div className="absolute top-4 left-4">
                                        <div className="flex flex-wrap gap-2">
                                            {post.categories.slice(0, 3).map((category) => (
                                                <Badge
                                                    key={category.id}
                                                    variant="secondary"
                                                    className="bg-black/80 text-white backdrop-blur-sm"
                                                >
                                                    <Folder className="h-3 w-3 mr-1" />
                                                    {category.name}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <CardHeader className="pb-4">
                            <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-4">{post.title}</h1>

                            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                                <div className="flex items-center gap-1">
                                    <User className="h-4 w-4" />
                                    <span>{post.author.name}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Calendar className="h-4 w-4" />
                                    <span>{formatDate(post.date)}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Clock className="h-4 w-4" />
                                    <span>{getReadingTime(post.content)} menit baca</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Eye className="h-4 w-4" />
                                    <span>{viewCount.toLocaleString("id-ID")} views</span>
                                </div>
                            </div>

                            {post.tags.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {post.tags.map((tag) => (
                                        <Link key={tag.id} href={`/berita?tag=${tag.slug}`}>
                                            <Badge
                                                variant="outline"
                                                className="hover:bg-primary hover:text-primary-foreground transition-colors"
                                            >
                                                <Tag className="h-3 w-3 mr-1" />
                                                {tag.name}
                                            </Badge>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </CardHeader>

                        <CardContent className="pt-0">
                            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b">
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => shareContent(currentUrl, post.title)}
                                    >
                                        <Share2 className="h-4 w-4 mr-2" />
                                        Bagikan
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        <MessageSquare className="h-4 w-4 mr-2" />
                                        Komentar
                                    </Button>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    Diperbarui: {formatDateShort(post.modified)}
                                </div>
                            </div>

                            <div className="prose prose-gray max-w-none mt-6">
                                <div
                                    dangerouslySetInnerHTML={{
                                        __html: post.content,
                                    }}
                                    className="article-content"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {relatedPosts.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-xl">Berita Terkait</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    {relatedPosts.map((relatedPost) => (
                                        <Link
                                            key={relatedPost.id}
                                            href={`/berita/${relatedPost.slug}`}
                                            className="group block"
                                        >
                                            <div className="relative aspect-video rounded-lg overflow-hidden mb-3">
                                                <ImageFallback
                                                    src={relatedPost.featuredImage}
                                                    alt={relatedPost.featuredImageAlt}
                                                    fill
                                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
                                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                                />
                                            </div>
                                            <h3 className="font-medium text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors mb-2">
                                                {relatedPost.title}
                                            </h3>
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <Calendar className="h-3 w-3" />
                                                <span>{formatDateShort(relatedPost.date)}</span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                <div className="w-full lg:w-80 flex-shrink-0 mt-8 lg:mt-0">
                    <NewsSidebar
                        currentCategory={post.categories.length > 0 ? post.categories[0].id : undefined}
                        currentTag={post.tags.length > 0 ? post.tags[0].id : undefined}
                    />
                </div>
            </div>
        </div>
    );
}

export default function BeritaDetailPage() {
    return (
        <Suspense
            fallback={
                <div className="container mx-auto px-4 py-4">
                    <Skeleton className="h-10 w-32 mb-6" />
                    <Skeleton className="h-96 w-full rounded-xl" />
                </div>
            }
        >
            <NewsDetailContent />
        </Suspense>
    );
}
