"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, TrendingUp, Tag, Folder, Archive, ChevronDown, ChevronUp } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Post, Category, Tag as TagType, ArchiveDate } from "@/lib/opensid";

interface NewsSidebarProps {
    currentCategory?: number;
    currentTag?: number;
    className?: string;
}

export default function NewsSidebar({ currentCategory, currentTag, className = "" }: NewsSidebarProps) {
    const [popularPosts, setPopularPosts] = useState<Post[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [tags, setTags] = useState<TagType[]>([]);
    const [archives, setArchives] = useState<ArchiveDate[]>([]);
    const [loading, setLoading] = useState(true);

    const [expandedSections, setExpandedSections] = useState({
        popular: true,
        categories: true,
        tags: true,
        archives: true,
    });

    const toggleSection = (section: keyof typeof expandedSections) => {
        setExpandedSections((prev) => ({
            ...prev,
            [section]: !prev[section],
        }));
    };

    useEffect(() => {
        async function loadSidebarData() {
            try {
                setLoading(true);
                const [postsRes, catsRes, tagsRes, archivesRes] = await Promise.all([
                    fetch("/api/wp-posts?category=berita&per_page=8", { cache: "no-store" }),
                    fetch("/api/wp-posts?action=categories", { cache: "no-store" }),
                    fetch("/api/wp-posts?action=tags", { cache: "no-store" }),
                    fetch("/api/wp-posts?action=archives", { cache: "no-store" }),
                ]);

                if (postsRes.ok) {
                    const postsJson = await postsRes.json();
                    const rawPosts = Array.isArray(postsJson?.data) ? postsJson.data : [];
                    setPopularPosts(
                        rawPosts.map((p: Record<string, unknown>) => ({
                            id: Number(p.id) || 0,
                            title: String(p.title || ""),
                            slug: String(p.slug || ""),
                            date: String(p.date || new Date().toISOString()),
                            modified: String(p.modified || p.date || new Date().toISOString()),
                            excerpt: String(p.excerpt || ""),
                            content: String(p.content || ""),
                            link: `/berita/${p.slug}`,
                            status: "publish",
                            featuredImage: String(p.featuredImage || "/images/hero.webp"),
                            featuredImageAlt: String(p.title || ""),
                            categories: [],
                            tags: [],
                            author: { id: 1, name: "Admin Kalurahan", avatar: "" },
                            viewCount: Number(p.viewCount) || 0,
                            readingTime: Number(p.readingTime) || 2,
                        }))
                    );
                }

                if (catsRes.ok) {
                    const catsJson = await catsRes.json();
                    setCategories(Array.isArray(catsJson?.data) ? catsJson.data : []);
                }

                if (tagsRes.ok) {
                    const tagsJson = await tagsRes.json();
                    const rawTags = Array.isArray(tagsJson?.data) ? tagsJson.data : [];
                    setTags(rawTags.slice(0, 12));
                }

                if (archivesRes.ok) {
                    const archivesJson = await archivesRes.json();
                    const rawArchives = Array.isArray(archivesJson?.data) ? archivesJson.data : [];
                    setArchives(rawArchives.slice(0, 12));
                }
            } catch {
                setPopularPosts([]);
                setCategories([]);
                setTags([]);
                setArchives([]);
            } finally {
                setLoading(false);
            }
        }

        loadSidebarData();
    }, []);

    function formatDate(dateString: string) {
        const date = new Date(dateString);
        const day = date.getDate();
        const month = date.toLocaleDateString("id-ID", { month: "short" });
        const year = date.getFullYear();
        return `${day} ${month} ${year}`;
    }

    return (
        <div className={`space-y-4 ${className}`}>
            {/* Latest / Popular News */}
            <Card>
                <CardHeader className="cursor-pointer sm:cursor-default" onClick={() => toggleSection("popular")}>
                    <CardTitle className="flex items-center justify-between text-lg">
                        <div className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-primary" />
                            Berita Terbaru
                        </div>
                        <div className="sm:hidden">
                            {expandedSections.popular ? (
                                <ChevronUp className="h-4 w-4" />
                            ) : (
                                <ChevronDown className="h-4 w-4" />
                            )}
                        </div>
                    </CardTitle>
                </CardHeader>
                <CardContent className={expandedSections.popular ? "block" : "hidden sm:block"}>
                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="space-y-2">
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-3 w-20" />
                                </div>
                            ))}
                        </div>
                    ) : popularPosts.length > 0 ? (
                        <div className="space-y-4">
                            {popularPosts.map((post, index) => (
                                <div key={`${post.id}-${post.slug}`} className="group">
                                    <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-semibold text-sm">
                                            {index + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <Link
                                                href={`/berita/${post.slug}`}
                                                className="block hover:text-primary transition-colors"
                                            >
                                                <h4 className="font-medium text-sm leading-tight line-clamp-2 group-hover:underline">
                                                    {post.title}
                                                </h4>
                                            </Link>
                                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                                <Calendar className="h-3 w-3" />
                                                <span>{formatDate(post.date)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    {index < popularPosts.length - 1 && <div className="mt-4 border-b border-border" />}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">Belum ada berita</p>
                    )}
                </CardContent>
            </Card>

            {/* Categories */}
            <Card>
                <CardHeader className="cursor-pointer sm:cursor-default" onClick={() => toggleSection("categories")}>
                    <CardTitle className="flex items-center justify-between text-lg">
                        <div className="flex items-center gap-2">
                            <Folder className="h-5 w-5 text-primary" />
                            Kategori
                        </div>
                        <div className="sm:hidden">
                            {expandedSections.categories ? (
                                <ChevronUp className="h-4 w-4" />
                            ) : (
                                <ChevronDown className="h-4 w-4" />
                            )}
                        </div>
                    </CardTitle>
                </CardHeader>
                <CardContent className={expandedSections.categories ? "block" : "hidden sm:block"}>
                    {loading ? (
                        <div className="space-y-2">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <Skeleton key={i} className="h-8 w-full" />
                            ))}
                        </div>
                    ) : categories.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {categories.map((category) => (
                                <Link
                                    key={category.slug}
                                    href={`/berita?category=${category.slug}`}
                                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm transition-colors ${
                                        currentCategory === category.id
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                                    }`}
                                >
                                    {category.name}
                                    <Badge variant="secondary" className="ml-1 text-xs">
                                        {category.count}
                                    </Badge>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">Belum ada kategori</p>
                    )}
                </CardContent>
            </Card>

            {/* Tags */}
            {tags.length > 0 && (
                <Card>
                    <CardHeader className="cursor-pointer sm:cursor-default" onClick={() => toggleSection("tags")}>
                        <CardTitle className="flex items-center justify-between text-lg">
                            <div className="flex items-center gap-2">
                                <Tag className="h-5 w-5 text-primary" />
                                Tag Populer
                            </div>
                            <div className="sm:hidden">
                                {expandedSections.tags ? (
                                    <ChevronUp className="h-4 w-4" />
                                ) : (
                                    <ChevronDown className="h-4 w-4" />
                                )}
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className={expandedSections.tags ? "block" : "hidden sm:block"}>
                        <div className="flex flex-wrap gap-1.5">
                            {tags.map((tag) => (
                                <Link
                                    key={tag.slug}
                                    href={`/berita?tag=${tag.slug}`}
                                    className={`inline-block px-2.5 py-1 text-xs rounded-md transition-colors ${
                                        currentTag === tag.id
                                            ? "bg-primary text-primary-foreground"
                                            : "bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground"
                                    }`}
                                >
                                    #{tag.name} ({tag.count})
                                </Link>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Archives */}
            <Card>
                <CardHeader className="cursor-pointer sm:cursor-default" onClick={() => toggleSection("archives")}>
                    <CardTitle className="flex items-center justify-between text-lg">
                        <div className="flex items-center gap-2">
                            <Archive className="h-5 w-5 text-primary" />
                            Arsip Bulanan
                        </div>
                        <div className="sm:hidden">
                            {expandedSections.archives ? (
                                <ChevronUp className="h-4 w-4" />
                            ) : (
                                <ChevronDown className="h-4 w-4" />
                            )}
                        </div>
                    </CardTitle>
                </CardHeader>
                <CardContent className={expandedSections.archives ? "block" : "hidden sm:block"}>
                    {loading ? (
                        <div className="space-y-2">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <Skeleton key={i} className="h-6 w-full" />
                            ))}
                        </div>
                    ) : archives.length > 0 ? (
                        <div className="space-y-2">
                            {archives.map((archive) => (
                                <Link
                                    key={archive.key}
                                    href={`/berita?archive=${archive.key}`}
                                    className="flex items-center justify-between py-1 px-2 rounded hover:bg-muted transition-colors text-sm"
                                >
                                    <span>{archive.displayText}</span>
                                    <Badge variant="outline" className="text-xs">
                                        {archive.count}
                                    </Badge>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">Belum ada arsip</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
