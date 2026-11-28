/**
 * Import WordPress XML export (WXR) into static JSON for Next.js
 *
 * Images remain hosted on WordPress - only articles are imported as static data.
 *
 * Usage:
 *   node scripts/import-wp-xml.js
 *
 * Output:
 *   data/wp-posts.json  - Array of articles sorted newest-first with image URLs pointing to WordPress
 */

const fs = require("fs");
const path = require("path");

const XML_FILE = path.join(__dirname, "..", "public", "kalurahantrimulyo.WordPress.2026-04-07.xml");
const OUTPUT = path.join(__dirname, "..", "data", "wp-posts.json");

function extractTagValue(str, tag) {
    const cdataRegex = new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`);
    const cdataMatch = cdataRegex.exec(str);
    if (cdataMatch) return cdataMatch[1].trim();

    const plainRegex = new RegExp(`<${tag}>([^<]*)<\\/${tag}>`);
    const plainMatch = plainRegex.exec(str);
    return plainMatch ? plainMatch[1].trim() : null;
}

function extractPostMeta(str, key) {
    const metaBlockRegex = /<wp:postmeta>([\s\S]*?)<\/wp:postmeta>/g;
    let match;
    while ((match = metaBlockRegex.exec(str)) !== null) {
        const block = match[1];
        const metaKey = extractTagValue(block, "wp:meta_key");
        if (metaKey === key) {
            return extractTagValue(block, "wp:meta_value");
        }
    }
    return null;
}

function decodeEntities(text) {
    if (!text) return "";
    return text
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/&apos;/g, "'")
        .replace(/&#8211;|&ndash;/g, "–")
        .replace(/&#8212;|&mdash;/g, "—")
        .replace(/&#8216;|&lsquo;/g, "‘")
        .replace(/&#8217;|&rsquo;/g, "’")
        .replace(/&#8220;|&ldquo;/g, "“")
        .replace(/&#8221;|&rdquo;/g, "”")
        .replace(/&#8230;|&hellip;/g, "…");
}

function toIsoDate(wpDate) {
    if (!wpDate) return new Date().toISOString();
    const normalized = wpDate.includes("T") ? wpDate : wpDate.replace(" ", "T") + "+07:00";
    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function parseXML(xml) {
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    const rawItems = [];
    const attachmentById = new Map();
    const attachmentByParent = new Map();

    let match;
    while ((match = itemRegex.exec(xml)) !== null) {
        const item = match[1];
        rawItems.push(item);

        const postType = extractTagValue(item, "wp:post_type");
        if (postType === "attachment") {
            const postId = extractTagValue(item, "wp:post_id");
            const parentId = extractTagValue(item, "wp:post_parent");
            let attachmentUrl = extractTagValue(item, "wp:attachment_url") || extractTagValue(item, "guid");
            if (attachmentUrl && attachmentUrl.startsWith("http://")) {
                attachmentUrl = attachmentUrl.replace("http://", "https://");
            }
            if (postId && attachmentUrl) {
                attachmentById.set(String(postId), attachmentUrl);
            }
            if (parentId && parentId !== "0" && attachmentUrl && !attachmentByParent.has(String(parentId))) {
                attachmentByParent.set(String(parentId), attachmentUrl);
            }
        }
    }

    const items = [];

    for (const item of rawItems) {
        const postType = extractTagValue(item, "wp:post_type");
        if (postType !== "post") continue;

        const status = extractTagValue(item, "wp:status");
        if (status !== "publish") continue;

        const wpId = parseInt(extractTagValue(item, "wp:post_id") || "0", 10);
        const rawTitle = extractTagValue(item, "title");
        const title = decodeEntities(rawTitle || "");
        const slug = extractTagValue(item, "wp:post_name");
        const rawDate = extractTagValue(item, "wp:post_date");
        const rawModified = extractTagValue(item, "wp:post_modified") || rawDate;
        const content = extractTagValue(item, "content:encoded") || "";
        const rawExcerpt = extractTagValue(item, "excerpt:encoded") || "";
        const link = extractTagValue(item, "link");

        if (!title || !slug) continue;

        // Extract categories and tags
        const categories = [];
        const tags = [];
        const taxRegex =
            /<category[^>]*domain="([^"]*)"[^>]*nicename="([^"]*)"[^>]*><!\[CDATA\[([^\]]*)\]\]><\/category>/g;
        let taxMatch;
        while ((taxMatch = taxRegex.exec(item)) !== null) {
            const domain = taxMatch[1];
            const taxSlug = taxMatch[2];
            const taxName = decodeEntities(taxMatch[3]);
            if (domain === "category") {
                categories.push({ id: categories.length + 1, name: taxName, slug: taxSlug });
            } else if (domain === "post_tag") {
                tags.push({ id: tags.length + 1, name: taxName, slug: taxSlug });
            }
        }

        // Resolve featured image: _thumbnail_id -> child attachment -> first <img> in content
        let featuredImage = null;
        const thumbId = extractPostMeta(item, "_thumbnail_id");
        if (thumbId && attachmentById.has(String(thumbId))) {
            featuredImage = attachmentById.get(String(thumbId));
        }
        if (!featuredImage && wpId && attachmentByParent.has(String(wpId))) {
            featuredImage = attachmentByParent.get(String(wpId));
        }
        if (!featuredImage && content) {
            const imgMatch = content.match(/<img[^>]+src=["']([^"']+)["']/i);
            if (imgMatch && imgMatch[1]) {
                featuredImage = imgMatch[1];
            }
        }
        if (featuredImage) {
            if (featuredImage.startsWith("/wp-content/")) {
                featuredImage = `https://trimulyosid.slemankab.go.id${featuredImage}`;
            } else if (featuredImage.startsWith("http://")) {
                featuredImage = featuredImage.replace("http://", "https://");
            }
        }

        let cleanContent = content
            .replace(/src="\/wp-content\//g, 'src="https://trimulyosid.slemankab.go.id/wp-content/')
            .replace(/http:\/\/trimulyosid\.slemankab\.go\.id/g, "https://trimulyosid.slemankab.go.id");

        const plainText = decodeEntities(
            (rawExcerpt || cleanContent)
                .replace(/<[^>]*>/g, " ")
                .replace(/\s+/g, " ")
                .trim()
        );
        const excerpt = plainText.length > 200 ? `${plainText.substring(0, 200).trim()}...` : plainText;
        const wordCount = cleanContent
            .replace(/<[^>]*>/g, " ")
            .trim()
            .split(/\s+/)
            .filter(Boolean).length;

        const isoDate = toIsoDate(rawDate);
        const isoModified = toIsoDate(rawModified);

        items.push({
            id: wpId || items.length + 1,
            title,
            slug,
            date: isoDate,
            modified: isoModified,
            content: cleanContent,
            excerpt,
            featuredImage,
            featuredImageAlt: title,
            categories: categories.length > 0 ? categories : [{ id: 2, name: "Berita", slug: "berita" }],
            tags,
            author: {
                id: 1,
                name: extractTagValue(item, "dc:creator") || "Admin Kalurahan",
                avatar: null,
            },
            link: link || `https://trimulyosid.slemankab.go.id/home/${slug}/`,
            status: "publish",
            readingTime: Math.max(1, Math.ceil(wordCount / 200)),
        });
    }

    // Sort newest first
    items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return items;
}

console.log(`Reading ${XML_FILE}...`);
const xml = fs.readFileSync(XML_FILE, "utf8");
const posts = parseXML(xml);

fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
fs.writeFileSync(OUTPUT, JSON.stringify(posts, null, 2));

console.log(`\nImported ${posts.length} articles to ${OUTPUT}`);
console.log("\nNewest 5 articles:");
posts.slice(0, 5).forEach((p) => {
    console.log(`  - [${p.date}] ${p.title} | Image: ${p.featuredImage || "none"}`);
});

const withImages = posts.filter((p) => p.featuredImage).length;
console.log(`\nArticles with featured image: ${withImages}/${posts.length}`);
