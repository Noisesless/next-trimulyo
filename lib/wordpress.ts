import fs from "fs";
import path from "path";
import { env } from "process";
import { fetchOpenSIDArsip } from "@/lib/api-helpers";

// WordPress REST API Configuration (3-Layer Hybrid: Live WP API -> Local WXR/Webhook JSON -> OpenSID Fallback)
const RAW_WP_BASE = (env.WP_PROXY_URL || env.WORDPRESS_API_URL || "https://trimulyosid.slemankab.go.id/home").replace(
    /\/+$/,
    ""
);
const WP_BASE_URL = RAW_WP_BASE.endsWith("/home") || RAW_WP_BASE.includes("wp-json") ? RAW_WP_BASE : `${RAW_WP_BASE}/home`;

const WP_CONFIG = {
    baseUrl: WP_BASE_URL,
    defaultCategorySlug: "berita",
    defaultCategoryId: 2,
    postsPerPage: 20,
    cacheTimeout: 30 * 1000, // 30 seconds dynamic cache
    defaultFallbackImage: "/images/hero.webp",
};

const LOCAL_WP_JSON_PATH = path.join(process.cwd(), "data", "wp-posts.json");

const wpCache = new Map<string, { data: unknown; timestamp: number }>();

function getCache<T>(key: string): T | null {
    const cached = wpCache.get(key);
    if (cached && Date.now() - cached.timestamp < WP_CONFIG.cacheTimeout) {
        return cached.data as T;
    }
    return null;
}

function setCache(key: string, data: unknown) {
    if (wpCache.size > 150) {
        const firstKey = wpCache.keys().next().value;
        if (firstKey) wpCache.delete(firstKey);
    }
    wpCache.set(key, { data, timestamp: Date.now() });
}

export interface WpMedia {
    source_url: string;
    alt_text: string;
    media_details?: {
        sizes?: {
            medium?: { source_url: string };
            medium_large?: { source_url: string };
            large?: { source_url: string };
            thumbnail?: { source_url: string };
            full?: { source_url: string };
        };
    };
}

export interface WpPost {
    id: number;
    date: string;
    modified: string;
    slug: string;
    status: string;
    type: string;
    link: string;
    title: { rendered: string };
    content: { rendered: string; protected: boolean };
    excerpt: { rendered: string; protected: boolean };
    author: number;
    featured_media: number;
    categories: number[];
    tags: number[];
    _embedded?: {
        "wp:featuredmedia"?: WpMedia[];
        author?: Array<{
            id: number;
            name: string;
            slug: string;
            avatar_urls?: { "24": string; "48": string; "96": string };
        }>;
        "wp:term"?: Array<Array<{ id: number; name: string; slug: string }>>;
    };
}

export interface WpCategory {
    id: number;
    name: string;
    slug: string;
    description: string;
    count: number;
}

export interface WpTag {
    id: number;
    name: string;
    slug: string;
    count: number;
}

export interface WpArchiveDate {
    key: string;
    year: number;
    month: number;
    monthName: string;
    count: number;
    displayText: string;
}

export interface TransformedPost {
    id: number;
    title: string;
    content: string;
    excerpt: string;
    slug: string;
    date: string;
    modified: string;
    link: string;
    status: string;
    author: {
        id: number;
        name: string;
        avatar?: string;
    };
    featuredImage: string;
    featuredImageAlt: string;
    categories: Array<{ id: number; name: string; slug: string }>;
    tags: Array<{ id: number; name: string; slug: string }>;
    readingTime: number;
    viewCount?: number;
    source?: "wp-live" | "wp-local" | "opensid";
}

const MONTH_NAMES_ID = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
];

function decodeHtmlEntities(text: string): string {
    if (!text) return "";
    const entityMap: Record<string, string> = {
        "&nbsp;": " ",
        "&amp;": "&",
        "&lt;": "<",
        "&gt;": ">",
        "&quot;": '"',
        "&apos;": "'",
        "&#039;": "'",
        "&hellip;": "…",
        "&#8230;": "…",
        "&mdash;": "—",
        "&#8212;": "—",
        "&ndash;": "–",
        "&#8211;": "–",
        "&lsquo;": "‘",
        "&#8216;": "‘",
        "&rsquo;": "’",
        "&#8217;": "’",
        "&ldquo;": "“",
        "&#8220;": "“",
        "&rdquo;": "”",
        "&#8221;": "”",
    };
    return text.replace(/&[a-zA-Z0-9#]+;/g, (ent) => entityMap[ent] || ent);
}

function stripHtml(html: string): string {
    if (!html) return "";
    return decodeHtmlEntities(html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
}

function calculateReadingTime(content: string): number {
    const plainText = stripHtml(content);
    const words = plainText.split(/\s+/).filter((w) => w.length > 0).length;
    return Math.max(1, Math.ceil(words / 220));
}

function extractFirstImageFromHtml(html: string): string | null {
    if (!html) return null;
    const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (!match?.[1]) return null;
    const raw = match[1];
    if (raw.startsWith("/wp-content/")) {
        return `https://trimulyosid.slemankab.go.id${raw}`;
    }
    return raw.replace(/^http:\/\//i, "https://");
}

export function transformPost(post: WpPost): TransformedPost {
    const featuredMedia = post._embedded?.["wp:featuredmedia"]?.[0];
    const author = post._embedded?.author?.[0];
    const terms = post._embedded?.["wp:term"];
    const categories = (terms?.[0] ?? [])
        .filter((cat) => cat.slug !== "uncategorized")
        .map((cat) => ({
            id: cat.id,
            name: decodeHtmlEntities(cat.name),
            slug: cat.slug,
        }));
    const tags = (terms?.[1] ?? []).map((tag) => ({
        id: tag.id,
        name: decodeHtmlEntities(tag.name),
        slug: tag.slug,
    }));

    let featuredImage: string | null = null;
    let featuredImageAlt = "";

    if (featuredMedia) {
        featuredImage =
            featuredMedia.media_details?.sizes?.large?.source_url ??
            featuredMedia.media_details?.sizes?.medium_large?.source_url ??
            featuredMedia.media_details?.sizes?.full?.source_url ??
            featuredMedia.media_details?.sizes?.medium?.source_url ??
            featuredMedia.source_url ??
            null;
        featuredImageAlt = featuredMedia.alt_text ?? "";
    }

    if (!featuredImage) {
        featuredImage = extractFirstImageFromHtml(post.content?.rendered || "");
    }

    if (featuredImage && featuredImage.startsWith("http://")) {
        featuredImage = featuredImage.replace("http://", "https://");
    }

    const title = stripHtml(post.title?.rendered || "Tanpa Judul");
    const rawContent = (post.content?.rendered || "").replace(
        /http:\/\/trimulyosid\.slemankab\.go\.id/g,
        "https://trimulyosid.slemankab.go.id"
    );
    const plainExcerpt = stripHtml(post.excerpt?.rendered || rawContent);
    const excerpt = plainExcerpt.length > 200 ? `${plainExcerpt.substring(0, 200).trim()}...` : plainExcerpt;

    return {
        id: post.id,
        title,
        content: rawContent,
        excerpt,
        slug: post.slug,
        date: new Date(post.date || Date.now()).toISOString(),
        modified: new Date(post.modified || post.date || Date.now()).toISOString(),
        link: post.link || `/berita/${post.slug}`,
        status: post.status || "publish",
        author: {
            id: author?.id ?? post.author ?? 1,
            name: author?.name ?? "Admin Kalurahan",
            avatar: author?.avatar_urls?.["48"],
        },
        featuredImage: featuredImage || WP_CONFIG.defaultFallbackImage,
        featuredImageAlt: featuredImageAlt || title,
        categories: categories.length > 0 ? categories : [{ id: 2, name: "Berita", slug: "berita" }],
        tags,
        readingTime: calculateReadingTime(rawContent),
        source: "wp-live",
    };
}

// Layer 2: Read from local data/wp-posts.json (generated from WXR export or webhook sync)
function loadLocalWpPosts(): TransformedPost[] {
    const mtime = fs.existsSync(LOCAL_WP_JSON_PATH) ? fs.statSync(LOCAL_WP_JSON_PATH).mtimeMs : 0;
    const cacheKey = `local-wp-posts-all-${mtime}`;
    const cached = getCache<TransformedPost[]>(cacheKey);
    if (cached) return cached;

    try {
        if (!fs.existsSync(LOCAL_WP_JSON_PATH)) {
            return [];
        }
        const raw = fs.readFileSync(LOCAL_WP_JSON_PATH, "utf8");
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        const normalized: TransformedPost[] = parsed
            .filter((item) => item && item.title && item.slug)
            .map((item, idx) => {
                const rawCats = Array.isArray(item.categories) ? item.categories : [];
                const cleanCats = rawCats
                    .filter((c: { slug?: string }) => c && c.slug !== "uncategorized")
                    .map((c: { id?: number; name?: string; slug?: string }, cIdx: number) => ({
                        id: Number(c.id) || cIdx + 1,
                        name: decodeHtmlEntities(String(c.name || "Berita")),
                        slug: String(c.slug || "berita"),
                    }));

                const rawTags = Array.isArray(item.tags)
                    ? item.tags.map((t: { id?: number; name?: string; slug?: string }, tIdx: number) => ({
                          id: Number(t.id) || tIdx + 1,
                          name: decodeHtmlEntities(String(t.name || "")),
                          slug: String(t.slug || ""),
                      }))
                    : [];

                let img = item.featuredImage || extractFirstImageFromHtml(item.content || "");
                if (img && typeof img === "string") {
                    if (img.startsWith("/wp-content/")) {
                        img = `https://trimulyosid.slemankab.go.id${img}`;
                    } else if (img.startsWith("http://")) {
                        img = img.replace("http://", "https://");
                    }
                }

                const isoDate = (() => {
                    const d = new Date(item.date);
                    return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
                })();

                const isoModified = (() => {
                    const d = new Date(item.modified || item.date);
                    return Number.isNaN(d.getTime()) ? isoDate : d.toISOString();
                })();

                return {
                    id: Number(item.id) || idx + 1,
                    title: stripHtml(String(item.title)),
                    content: String(item.content || ""),
                    excerpt: stripHtml(String(item.excerpt || item.content || "")).substring(0, 200) + "...",
                    slug: String(item.slug),
                    date: isoDate,
                    modified: isoModified,
                    link: String(item.link || `/berita/${item.slug}`),
                    status: "publish",
                    author: {
                        id: Number(item.author?.id) || 1,
                        name: String(item.author?.name || "Admin Kalurahan"),
                        avatar: item.author?.avatar || undefined,
                    },
                    featuredImage: img || WP_CONFIG.defaultFallbackImage,
                    featuredImageAlt: stripHtml(String(item.featuredImageAlt || item.title)),
                    categories: cleanCats.length > 0 ? cleanCats : [{ id: 2, name: "Berita", slug: "berita" }],
                    tags: rawTags,
                    readingTime: Number(item.readingTime) || calculateReadingTime(String(item.content || "")),
                    viewCount: Number(item.viewCount) || 0,
                    source: "wp-local" as const,
                };
            })
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        setCache(cacheKey, normalized);
        return normalized;
    } catch (error) {
        console.warn("Failed to read local data/wp-posts.json:", error);
        return [];
    }
}

// Layer 3: Read from OpenSID archive API
async function loadOpenSidFallbackPosts(): Promise<TransformedPost[]> {
    const cached = getCache<TransformedPost[]>("opensid-fallback-all");
    if (cached) return cached;

    try {
        const res = await fetchOpenSIDArsip();
        if (!res.success || !res.data) return [];
        const raw = res.data as {
            data?: Array<{
                id: string;
                attributes?: {
                    judul?: string;
                    isi?: string;
                    gambar?: string | null;
                    slug?: string;
                    url_slug?: string;
                    tgl_upload?: string;
                    hit?: number;
                    author?: { nama?: string };
                    category?: { id?: string; kategori?: string; slug?: string } | null;
                };
            }>;
        };
        const list = Array.isArray(raw.data) ? raw.data : [];

        const parseOpenSidDate = (tgl?: string) => {
            if (!tgl) return new Date().toISOString();
            const [dPart, tPart] = tgl.split(" ");
            const [day, month, year] = (dPart || "").split("-");
            if (year && month && day && year.length === 4) {
                const d = new Date(`${year}-${month}-${day}T${tPart || "00:00:00"}+07:00`);
                if (!Number.isNaN(d.getTime())) return d.toISOString();
            }
            const fallback = new Date(tgl);
            return Number.isNaN(fallback.getTime()) ? new Date().toISOString() : fallback.toISOString();
        };

        const transformed: TransformedPost[] = list.map((art) => {
            const attrs = art.attributes || {};
            const title = stripHtml(attrs.judul || "Berita Trimulyo");
            const content = attrs.isi || "";
            const rawSlug = attrs.slug || (attrs.url_slug ? attrs.url_slug.split("/").pop() : "") || String(art.id);
            let featuredImage = WP_CONFIG.defaultFallbackImage;
            if (attrs.gambar) {
                featuredImage = attrs.gambar.startsWith("http")
                    ? attrs.gambar.replace(/^http:\/\//i, "https://")
                    : `https://trimulyo.sleman-desa.id/desa/upload/artikel/sedang_${attrs.gambar}`;
            }

            const isoDate = parseOpenSidDate(attrs.tgl_upload);
            return {
                id: Number(art.id) || 0,
                title,
                content,
                excerpt: stripHtml(content).substring(0, 200) + "...",
                slug: rawSlug,
                date: isoDate,
                modified: isoDate,
                link: `/berita/${rawSlug}`,
                status: "publish",
                author: {
                    id: 1,
                    name: attrs.author?.nama || "Admin Kalurahan",
                },
                featuredImage,
                featuredImageAlt: title,
                categories: attrs.category
                    ? [
                          {
                              id: Number(attrs.category.id) || 2,
                              name: attrs.category.kategori || "Berita",
                              slug: attrs.category.slug || "berita",
                          },
                      ]
                    : [{ id: 2, name: "Berita", slug: "berita" }],
                tags: [],
                readingTime: calculateReadingTime(content),
                viewCount: Number(attrs.hit) || 0,
                source: "opensid",
            };
        });

        transformed.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setCache("opensid-fallback-all", transformed);
        return transformed;
    } catch {
        return [];
    }
}

function buildWpRestUrl(endpoint: string): URL {
    const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    if (WP_CONFIG.baseUrl.includes("wp-json")) {
        return new URL(WP_CONFIG.baseUrl);
    }
    return new URL(`${WP_CONFIG.baseUrl}/wp-json/wp/v2${cleanEndpoint}`);
}

export interface FetchWpPostsOptions {
    category?: string | number | null;
    tag?: string | null;
    search?: string | null;
    archive?: string | null; // YYYY-MM
}

function filterPostsInMemory(posts: TransformedPost[], options: FetchWpPostsOptions = {}): TransformedPost[] {
    let filtered = [...posts];

    if (options.category && options.category !== "all") {
        const catFilter = String(options.category).toLowerCase();
        filtered = filtered.filter((p) =>
            p.categories.some(
                (c) =>
                    c.slug.toLowerCase() === catFilter ||
                    String(c.id) === catFilter ||
                    c.name.toLowerCase().replace(/\s+/g, "-") === catFilter
            )
        );
    }

    if (options.tag && options.tag !== "all") {
        const tagFilter = options.tag.toLowerCase();
        filtered = filtered.filter((p) =>
            p.tags.some((t) => t.slug.toLowerCase() === tagFilter || t.name.toLowerCase() === tagFilter)
        );
    }

    if (options.archive && options.archive !== "all") {
        filtered = filtered.filter((p) => p.date.startsWith(options.archive!));
    }

    if (options.search) {
        const q = options.search.toLowerCase();
        filtered = filtered.filter(
            (p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q)
        );
    }

    return filtered;
}

// Fetch posts with 3-Layer Hybrid resolution (Live WP REST API -> Local WXR/Webhook JSON -> OpenSID)
async function fetchWpPosts(
    page = 1,
    perPage = WP_CONFIG.postsPerPage,
    options: FetchWpPostsOptions = {}
): Promise<{ posts: TransformedPost[]; total: number; totalPages: number; source: string }> {
    const mtime = fs.existsSync(LOCAL_WP_JSON_PATH) ? fs.statSync(LOCAL_WP_JSON_PATH).mtimeMs : 0;
    const cacheKey = `wp-posts-${mtime}-${page}-${perPage}-${options.category || "all"}-${options.tag || ""}-${options.archive || ""}-${options.search || ""}`;
    const cached = getCache<{ posts: TransformedPost[]; total: number; totalPages: number; source: string }>(cacheKey);
    if (cached) return cached;

    // Layer 1: Live WordPress REST API (/home/wp-json/wp/v2/posts)
    try {
        const url = buildWpRestUrl("/posts");
        url.searchParams.set("per_page", String(Math.min(perPage, 100)));
        url.searchParams.set("page", String(page));
        url.searchParams.set("_embed", "1");

        if (options.category && options.category !== "all") {
            const catVal = String(options.category).toLowerCase();
            if (catVal === "berita" || catVal === "2") {
                url.searchParams.set("categories", String(WP_CONFIG.defaultCategoryId));
            } else if (/^\d+$/.test(catVal)) {
                url.searchParams.set("categories", catVal);
            }
        }

        if (options.search) {
            url.searchParams.set("search", options.search);
        }

        const response = await fetch(url.toString(), {
            cache: "no-store",
            headers: {
                Accept: "application/json",
            },
            signal: AbortSignal.timeout(6000),
        });

        const contentType = response.headers.get("content-type") || "";
        if (response.ok && contentType.includes("application/json")) {
            const posts: WpPost[] = await response.json();
            if (Array.isArray(posts) && posts.length > 0) {
                const livePosts = posts.map(transformPost);
                // Persist newly discovered live posts into local data/wp-posts.json store
                try {
                    upsertLocalWpPosts(livePosts);
                } catch {
                    // Ignore write errors on read-only filesystems
                }
            }
        }
    } catch {
        // Proceed to merge available layers
    }

    // Merge Layer 2 (Local WXR/Webhook/Live-Synced JSON) + Layer 3 (OpenSID fallback)
    const localPosts = loadLocalWpPosts();
    const openSidPosts = localPosts.length > 0 ? [] : await loadOpenSidFallbackPosts();
    const combinedMap = new Map<string, TransformedPost>();
    for (const p of [...localPosts, ...openSidPosts]) {
        if (p.slug && !combinedMap.has(p.slug)) {
            combinedMap.set(p.slug, p);
        }
    }
    const mergedPosts = Array.from(combinedMap.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    const filtered = filterPostsInMemory(mergedPosts, options);
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const start = (page - 1) * perPage;
    const paginated = filtered.slice(start, start + perPage);

    const result = {
        posts: paginated,
        total,
        totalPages,
        source: localPosts.length > 0 ? "wp-hybrid" : "opensid",
    };
    setCache(cacheKey, result);
    return result;
}

// Fetch single post by slug across all 3 layers
async function fetchWpPostBySlug(slug: string): Promise<TransformedPost | null> {
    const cleanSlug = decodeURIComponent(slug).trim();
    const cacheKey = `wp-post-${cleanSlug}`;
    const cached = getCache<TransformedPost>(cacheKey);
    if (cached) return cached;

    // Layer 1: Live WP REST API
    try {
        const url = buildWpRestUrl("/posts");
        url.searchParams.set("slug", cleanSlug);
        url.searchParams.set("_embed", "1");
        url.searchParams.set("per_page", "1");

        const response = await fetch(url.toString(), {
            next: { revalidate: WP_CONFIG.cacheTimeout / 1000 },
            headers: {
                Accept: "application/json",
            },
            signal: AbortSignal.timeout(6000),
        });

        const contentType = response.headers.get("content-type") || "";
        if (response.ok && contentType.includes("application/json")) {
            const posts: WpPost[] = await response.json();
            if (Array.isArray(posts) && posts.length > 0) {
                const transformed = transformPost(posts[0]);
                setCache(cacheKey, transformed);
                return transformed;
            }
        }
    } catch {
        // Proceed to Layer 2
    }

    // Layer 2: Local data/wp-posts.json
    const localPosts = loadLocalWpPosts();
    const foundLocal = localPosts.find(
        (p) => p.slug === cleanSlug || p.slug.toLowerCase() === cleanSlug.toLowerCase() || String(p.id) === cleanSlug
    );
    if (foundLocal) {
        setCache(cacheKey, foundLocal);
        return foundLocal;
    }

    // Layer 3: OpenSID fallback
    const openSidPosts = await loadOpenSidFallbackPosts();
    const foundOpenSid = openSidPosts.find(
        (p) => p.slug === cleanSlug || p.slug.toLowerCase() === cleanSlug.toLowerCase() || String(p.id) === cleanSlug
    );
    if (foundOpenSid) {
        setCache(cacheKey, foundOpenSid);
        return foundOpenSid;
    }

    return null;
}

// Fetch categories across all 3 layers
async function fetchWpCategories(): Promise<WpCategory[]> {
    const cacheKey = "wp-categories";
    const cached = getCache<WpCategory[]>(cacheKey);
    if (cached) return cached;

    // Layer 1: Live WP REST API
    try {
        const url = buildWpRestUrl("/categories");
        url.searchParams.set("per_page", "100");

        const response = await fetch(url.toString(), {
            next: { revalidate: WP_CONFIG.cacheTimeout / 1000 },
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(6000),
        });

        const contentType = response.headers.get("content-type") || "";
        if (response.ok && contentType.includes("application/json")) {
            const categories: WpCategory[] = await response.json();
            if (Array.isArray(categories) && categories.length > 0) {
                const filtered = categories
                    .filter((c) => c.count > 0 && c.slug !== "uncategorized" && c.slug !== "teks_berjalan")
                    .map((c) => ({
                        ...c,
                        name: decodeHtmlEntities(c.name),
                    }));
                setCache(cacheKey, filtered);
                return filtered;
            }
        }
    } catch {
        // Proceed to Layer 2
    }

    // Layer 2 / 3: Aggregate from local posts or OpenSID
    const sourcePosts = loadLocalWpPosts().length > 0 ? loadLocalWpPosts() : await loadOpenSidFallbackPosts();
    const catMap = new Map<string, WpCategory>();
    sourcePosts.forEach((p) => {
        p.categories.forEach((c) => {
            if (c.slug === "uncategorized" || c.slug === "teks_berjalan") return;
            const existing = catMap.get(c.slug);
            if (existing) {
                existing.count += 1;
            } else {
                catMap.set(c.slug, {
                    id: c.id || catMap.size + 1,
                    name: c.name,
                    slug: c.slug,
                    description: "",
                    count: 1,
                });
            }
        });
    });

    const categories = Array.from(catMap.values()).sort((a, b) => b.count - a.count);
    setCache(cacheKey, categories);
    return categories;
}

// Fetch tags from local/live posts
async function fetchWpTags(): Promise<WpTag[]> {
    const cacheKey = "wp-tags";
    const cached = getCache<WpTag[]>(cacheKey);
    if (cached) return cached;

    const sourcePosts = loadLocalWpPosts().length > 0 ? loadLocalWpPosts() : await loadOpenSidFallbackPosts();
    const tagMap = new Map<string, WpTag>();
    sourcePosts.forEach((p) => {
        p.tags.forEach((t) => {
            if (!t.slug) return;
            const existing = tagMap.get(t.slug);
            if (existing) {
                existing.count += 1;
            } else {
                tagMap.set(t.slug, {
                    id: t.id || tagMap.size + 1,
                    name: t.name,
                    slug: t.slug,
                    count: 1,
                });
            }
        });
    });

    const tags = Array.from(tagMap.values()).sort((a, b) => b.count - a.count);
    setCache(cacheKey, tags);
    return tags;
}

// Fetch monthly archive dates (YYYY-MM)
async function fetchWpArchiveDates(): Promise<WpArchiveDate[]> {
    const cacheKey = "wp-archive-dates";
    const cached = getCache<WpArchiveDate[]>(cacheKey);
    if (cached) return cached;

    const { posts } = await fetchWpPosts(1, 500, { category: "berita" });
    const archiveMap = new Map<string, WpArchiveDate>();

    posts.forEach((p) => {
        const d = new Date(p.date);
        if (Number.isNaN(d.getTime())) return;
        const year = d.getFullYear();
        const month = d.getMonth() + 1;
        const key = `${year}-${String(month).padStart(2, "0")}`;
        const monthName = MONTH_NAMES_ID[d.getMonth()] || "";

        const existing = archiveMap.get(key);
        if (existing) {
            existing.count += 1;
        } else {
            archiveMap.set(key, {
                key,
                year,
                month,
                monthName,
                count: 1,
                displayText: `${monthName} ${year}`,
            });
        }
    });

    const archives = Array.from(archiveMap.values()).sort((a, b) => b.key.localeCompare(a.key));
    setCache(cacheKey, archives);
    return archives;
}

// Upsert pushed post(s) from WP Admin Webhook into data/wp-posts.json
export function upsertLocalWpPosts(incoming: TransformedPost | TransformedPost[]): number {
    const list = Array.isArray(incoming) ? incoming : [incoming];
    const current = loadLocalWpPosts();
    const bySlug = new Map<string, TransformedPost>();

    current.forEach((p) => bySlug.set(p.slug, p));
    list.forEach((p) => {
        if (p && p.slug && p.title) {
            bySlug.set(p.slug, {
                ...p,
                source: "wp-local",
            });
        }
    });

    const merged = Array.from(bySlug.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    fs.mkdirSync(path.dirname(LOCAL_WP_JSON_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_WP_JSON_PATH, JSON.stringify(merged, null, 2), "utf8");
    wpCache.clear();
    return merged.length;
}

export {
    WP_CONFIG,
    fetchWpPosts,
    fetchWpPostBySlug,
    fetchWpCategories,
    fetchWpTags,
    fetchWpArchiveDates,
};
