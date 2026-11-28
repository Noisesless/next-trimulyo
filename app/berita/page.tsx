"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, FileText, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useExternalNews } from "@/hooks/useExternalNews";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import NewsCard, { NewsCardSkeleton } from "@/components/berita/NewsCard";
import NewsSidebar from "@/components/berita/NewsSidebar";
import type { Post, Category } from "@/lib/opensid";

function NewsSearchContent() {
    const searchParams = useSearchParams();
    const categorySlug = searchParams.get("category");
    const tagSlug = searchParams.get("tag");
    const archiveKey = searchParams.get("archive");
    const searchQuery = searchParams.get("search");

    const filterKey = `${categorySlug ?? "berita"}|${tagSlug ?? "all"}|${archiveKey ?? "all"}|${searchQuery ?? ""}`;

    return (
        <NewsContent
            key={filterKey}
            categorySlug={categorySlug}
            tagSlug={tagSlug}
            archiveKey={archiveKey}
            searchQuery={searchQuery}
        />
    );
}

function NewsContent({
    categorySlug,
    tagSlug,
    archiveKey,
    searchQuery,
}: {
    categorySlug?: string | null;
    tagSlug?: string | null;
    archiveKey?: string | null;
    searchQuery?: string | null;
}) {
    const { news: externalNews, loading: newsLoading } = useExternalNews(500, "all");

    const [searchTerm, setSearchTerm] = useState(searchQuery ?? "");
    const [selectedCategory, setSelectedCategory] = useState(categorySlug ?? "berita");
    const [selectedTag, setSelectedTag] = useState(tagSlug ?? "all");
    const [selectedArchive, setSelectedArchive] = useState(archiveKey ?? "all");
    const [selectedSort, setSelectedSort] = useState("terbaru");
    const [currentPage, setCurrentPage] = useState(1);
    const postsPerPage = 9;

    const { posts, categories } = useMemo(() => {
        if (!externalNews || externalNews.length === 0) {
            return { posts: [] as Post[], categories: [] as Category[] };
        }

        const allTransformed: Post[] = externalNews.map((item) => ({
            id: typeof item.id === "number" ? item.id : parseInt(item.id, 10) || 0,
            title: item.title || "Tanpa Judul",
            slug: item.slug || `post-${item.id}`,
            date: item.publishedAt || new Date().toISOString(),
            modified: item.updatedAt || item.publishedAt || new Date().toISOString(),
            excerpt: item.excerpt || "",
            content: item.content || "",
            link: `/berita/${item.slug}`,
            status: "publish",
            featuredImage: item.featuredImage || "/images/hero.webp",
            featuredImageAlt: item.title || "Berita Trimulyo",
            categories:
                item.categories?.length > 0
                    ? item.categories.map((c) => ({ ...c, description: "" }))
                    : [
                          {
                              id: 2,
                              name: item.category || "Berita",
                              slug: (item.category || "berita").toLowerCase().replace(/\s+/g, "-"),
                              description: "",
                          },
                      ],
            tags: item.tags || [],
            author: {
                id: 0,
                name: item.author?.name || "Admin Kalurahan",
                avatar: item.author?.avatar || "/images/default-avatar.png",
            },
            viewCount: item.viewCount || 0,
            readingTime: item.readTime || 2,
        }));

        const catMap = new Map<string, { name: string; count: number }>();
        allTransformed.forEach((p) => {
            p.categories?.forEach((c) => {
                if (c.slug === "uncategorized" || c.slug === "teks_berjalan") return;
                const prev = catMap.get(c.slug);
                if (prev) {
                    prev.count += 1;
                } else {
                    catMap.set(c.slug, { name: c.name, count: 1 });
                }
            });
        });

        const cats: Category[] = Array.from(catMap.entries())
            .map(([slug, info], i) => ({
                id: i + 1,
                name: info.name,
                slug,
                count: info.count,
                description: "",
            }))
            .sort((a, b) => b.count - a.count);

        let filtered = [...allTransformed];

        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(
                (p) => p.title.toLowerCase().includes(term) || p.excerpt.toLowerCase().includes(term)
            );
        }

        if (selectedCategory !== "all") {
            filtered = filtered.filter((p) =>
                p.categories?.some(
                    (c) =>
                        c.slug === selectedCategory ||
                        c.name.toLowerCase().replace(/\s+/g, "-") === selectedCategory
                )
            );
        }

        if (selectedTag !== "all") {
            filtered = filtered.filter((p) =>
                p.tags?.some((t) => t.slug === selectedTag || t.name.toLowerCase() === selectedTag.toLowerCase())
            );
        }

        if (selectedArchive !== "all") {
            filtered = filtered.filter((p) => p.date.startsWith(selectedArchive));
        }

        if (selectedSort === "populer") {
            filtered.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
        } else {
            filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        }

        return { posts: filtered, categories: cats };
    }, [externalNews, searchTerm, selectedCategory, selectedTag, selectedArchive, selectedSort]);

    const totalPages = Math.max(1, Math.ceil(posts.length / postsPerPage));
    const paginatedPosts = posts.slice((currentPage - 1) * postsPerPage, currentPage * postsPerPage);

    const handleResetFilters = () => {
        setSearchTerm("");
        setSelectedCategory("berita");
        setSelectedTag("all");
        setSelectedArchive("all");
        setCurrentPage(1);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold text-primary mb-2">Berita Kalurahan Trimulyo</h1>
                <p className="text-muted-foreground">Informasi dan kegiatan terkini Pemerintah Kalurahan Trimulyo</p>
            </div>

            <div className="grid lg:grid-cols-4 gap-8">
                <div className="lg:col-span-3 space-y-6">
                    {/* Toolbar */}
                    <div className="bg-card p-4 rounded-xl border flex flex-wrap gap-3 items-center justify-between">
                        <div className="relative flex-1 min-w-[220px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Cari judul atau isi berita..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Select
                                value={selectedCategory}
                                onValueChange={(val) => {
                                    setSelectedCategory(val);
                                    setCurrentPage(1);
                                }}
                            >
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder="Kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Kategori</SelectItem>
                                    {categories.map((c) => (
                                        <SelectItem key={c.slug} value={c.slug}>
                                            {c.name} ({c.count})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={selectedSort}
                                onValueChange={(val) => {
                                    setSelectedSort(val);
                                    setCurrentPage(1);
                                }}
                            >
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Urutkan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="terbaru">Terbaru</SelectItem>
                                    <SelectItem value="populer">Terpopuler</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Active Filter Badges */}
                    {(selectedTag !== "all" || selectedArchive !== "all" || searchTerm.trim() !== "") && (
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="text-muted-foreground">Filter aktif:</span>
                            {selectedTag !== "all" && <Badge variant="secondary">Tag: #{selectedTag}</Badge>}
                            {selectedArchive !== "all" && <Badge variant="secondary">Arsip: {selectedArchive}</Badge>}
                            {searchTerm.trim() !== "" && (
                                <Badge variant="secondary">Pencarian: &ldquo;{searchTerm}&rdquo;</Badge>
                            )}
                            <Button variant="ghost" size="sm" onClick={handleResetFilters} className="h-7 px-2 text-xs">
                                <RotateCcw className="h-3 w-3 mr-1" />
                                Reset
                            </Button>
                        </div>
                    )}

                    {/* Posts Grid */}
                    {newsLoading && posts.length === 0 ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <NewsCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : posts.length > 0 ? (
                        <>
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {paginatedPosts.map((post) => (
                                    <NewsCard key={`${post.id}-${post.slug}`} post={post} />
                                ))}
                            </div>

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t">
                                    <p className="text-sm text-muted-foreground">
                                        Halaman <span className="font-medium text-foreground">{currentPage}</span> dari{" "}
                                        <span className="font-medium text-foreground">{totalPages}</span> ({posts.length} berita)
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={currentPage <= 1}
                                            onClick={() => {
                                                setCurrentPage((p) => Math.max(1, p - 1));
                                                window.scrollTo({ top: 0, behavior: "smooth" });
                                            }}
                                        >
                                            <ChevronLeft className="h-4 w-4 mr-1" />
                                            Sebelumnya
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={currentPage >= totalPages}
                                            onClick={() => {
                                                setCurrentPage((p) => Math.min(totalPages, p + 1));
                                                window.scrollTo({ top: 0, behavior: "smooth" });
                                            }}
                                        >
                                            Selanjutnya
                                            <ChevronRight className="h-4 w-4 ml-1" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <Card className="p-12 text-center">
                            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-20" />
                            <h3 className="text-xl font-medium">Belum Ada Berita</h3>
                            <p className="text-muted-foreground mt-2">Coba sesuaikan pencarian atau kategori Anda.</p>
                            <Button variant="outline" className="mt-6" onClick={handleResetFilters}>
                                Reset Filter
                            </Button>
                        </Card>
                    )}
                </div>

                <div className="lg:col-span-1">
                    <NewsSidebar />
                </div>
            </div>
        </div>
    );
}

export default function BeritaPage() {
    return (
        <main className="min-h-screen bg-background">
            <Suspense fallback={<div className="container mx-auto p-12 text-center">Memuat...</div>}>
                <NewsSearchContent />
            </Suspense>
        </main>
    );
}
