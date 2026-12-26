import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

type MediaType = "image" | "video" | "";

type ArticleSection = {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
  media_url?: string;
  media_type?: MediaType;
  media_caption?: string;
};

type Article = {
  id: number;
  created_at: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  category: string;
  image_url: string | null;
  published: boolean;
  description: string | null;
  icon: string | null;
  section: ArticleSection[] | null;
};

// Revalidate every 60 seconds so newly published edits go live fast
export const revalidate = 60;

function getSupabasePublic() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}

function getYouTubeEmbedUrl(url: string) {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

function createAnchorId(heading: string, index: number) {
  const slug = heading
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
  return slug || `section-${index + 1}`;
}

function estimateReadTime(article: Article) {
  const sections = article.section ?? [];
  const text = [
    article.title,
    article.description ?? "",
    article.excerpt ?? "",
    ...sections.flatMap((s) => [
      s.heading ?? "",
      ...(s.paragraphs ?? []),
      ...(s.bullets ?? []),
    ]),
  ]
    .join(" ")
    .trim();

  const words = text ? text.split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(words / 200));
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

async function getArticle(slug: string): Promise<Article | null> {
  const supabase = getSupabasePublic();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (error || !data) return null;
  return data as Article;
}

async function getRelatedArticles(category: string, currentId: number) {
  const supabase = getSupabasePublic();
  const { data } = await supabase
    .from("articles")
    .select("id, title, slug, category, image_url, icon, excerpt, created_at")
    .eq("published", true)
    .neq("id", currentId)
    .order("created_at", { ascending: false })
    .limit(3);

  return (data ?? []) as Pick<
    Article,
    "id" | "title" | "slug" | "category" | "image_url" | "icon" | "excerpt" | "created_at"
  >[];
}

/* =====================================================
   DYNAMIC SEO METADATA
====================================================== */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    return {
      title: "Article Not Found | MindraInfo",
    };
  }

  const description =
    article.excerpt ||
    article.description ||
    `Read ${article.title} on MindraInfo.`;

  return {
    title: `${article.title} | MindraInfo`,
    description,
    openGraph: {
      title: article.title,
      description,
      type: "article",
      publishedTime: article.created_at,
      images: article.image_url ? [{ url: article.image_url }] : [],
    },
    twitter: {
      card: article.image_url ? "summary_large_image" : "summary",
      title: article.title,
      description,
      images: article.image_url ? [article.image_url] : [],
    },
  };
}

/* =====================================================
   PAGE COMPONENT
====================================================== */

export default async function PublicArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  const sections = Array.isArray(article.section) ? article.section : [];
  const readTime = estimateReadTime(article);
  const relatedArticles = await getRelatedArticles(
    article.category,
    article.id
  );

  const tocItems = sections
    .map((sec, idx) => ({
      heading: sec.heading?.trim() || "",
      id: createAnchorId(sec.heading || "", idx),
    }))
    .filter((item) => item.heading.length > 0);

  // Structured Data for Google Rich Results
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt || article.description || "",
    image: article.image_url ? [article.image_url] : [],
    datePublished: article.created_at,
    publisher: {
      "@type": "Organization",
      name: "MindraInfo",
    },
  };

  return (
    <main
      className="min-h-screen bg-[#F8FAFD] text-[#111827] antialiased selection:bg-[#4F46E5]/15 selection:text-[#312E81]"
      style={{
        fontFamily:
          "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#F8FAFD]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-[#4F46E5]/40 hover:text-[#4F46E5]"
          >
            ← All Articles
          </Link>

          <span
            className="rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-bold text-[#4F46E5]"
            style={{ fontFamily: "'Roboto Mono', monospace" }}
          >
            {article.category}
          </span>
        </div>
      </header>

      {/* ARTICLE CONTAINER */}
      <article className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        {/* HERO HEADER */}
        <header className="rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F1F5FB] text-base">
              {article.icon || "📚"}
            </span>
            <span className="rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#4F46E5]">
              {article.category}
            </span>
            <span
              className="text-[11px] font-medium text-slate-500"
              style={{ fontFamily: "'Roboto Mono', monospace" }}
            >
              {formatDate(article.created_at)} · {readTime} min read
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-4xl">
            {article.title}
          </h1>

          {article.description && (
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {article.description}
            </p>
          )}

          {/* FEATURED COVER PHOTO */}
          {article.image_url && (
            <figure className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F1F5FB]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.image_url}
                alt={article.title}
                className="max-h-[460px] w-full object-cover"
              />
            </figure>
          )}
        </header>

        {/* TABLE OF CONTENTS (JUMP LINKS) */}
        {tocItems.length >= 2 && (
          <nav
            aria-label="Table of contents"
            className="mt-5 rounded-[24px] border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
          >
            <p
              className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#4F46E5]"
              style={{ fontFamily: "'Roboto Mono', monospace" }}
            >
              In This Article
            </p>
            <ol className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
              {tocItems.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="group flex items-baseline gap-2 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-[#F1F5FB] hover:text-[#4F46E5] sm:text-sm"
                  >
                    <span
                      className="text-[11px] font-bold text-slate-400 group-hover:text-[#4F46E5]"
                      style={{ fontFamily: "'Roboto Mono', monospace" }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="line-clamp-1">{item.heading}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* ARTICLE BODY SECTIONS */}
        <div className="mt-6 space-y-5">
          {sections.map((section, index) => {
            const anchorId = createAnchorId(section.heading || "", index);
            const mediaUrl = section.media_url?.trim() || "";
            const ytEmbed = mediaUrl ? getYouTubeEmbedUrl(mediaUrl) : null;
            const isVideo =
              section.media_type === "video" ||
              Boolean(mediaUrl.match(/\.(mp4|webm|ogg)(\?|$)/i));

            return (
              <section
                key={index}
                id={anchorId}
                className="scroll-mt-20 rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7"
              >
                {section.heading && (
                  <h2 className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                    {section.heading}
                  </h2>
                )}

                {/* SECTION PHOTO / VIDEO / YOUTUBE */}
                {mediaUrl && (
                  <figure className="mt-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-[#F8FAFD]">
                    {ytEmbed ? (
                      <div className="aspect-video w-full bg-black">
                        <iframe
                          src={ytEmbed}
                          title={
                            section.media_caption ||
                            section.heading ||
                            `Video ${index + 1}`
                          }
                          className="h-full w-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : isVideo ? (
                      <video
                        src={mediaUrl}
                        controls
                        playsInline
                        preload="metadata"
                        className="max-h-[480px] w-full bg-black"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={mediaUrl}
                        alt={
                          section.media_caption ||
                          section.heading ||
                          article.title
                        }
                        loading="lazy"
                        className="max-h-[500px] w-full object-cover"
                      />
                    )}

                    {section.media_caption && (
                      <figcaption className="border-t border-slate-200/70 bg-[#F8FAFD] px-4 py-2.5 text-xs font-medium text-slate-500">
                        {section.media_caption}
                      </figcaption>
                    )}
                  </figure>
                )}

                {/* PARAGRAPHS */}
                {section.paragraphs && section.paragraphs.length > 0 && (
                  <div className="mt-4 space-y-3.5 text-[15px] leading-7 text-slate-700 sm:text-base sm:leading-8">
                    {section.paragraphs.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </div>
                )}

                {/* KEY TAKEAWAYS / BULLETS */}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-5 space-y-2.5 rounded-2xl bg-[#F8FAFD] p-4 sm:p-5">
                    {section.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 sm:text-[15px]"
                      >
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#4F46E5]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>

        {/* RELATED ARTICLES (BOOSTS PAGEVIEWS & AD IMPRESSIONS) */}
        {relatedArticles.length > 0 && (
          <section className="mt-10 border-t border-slate-200/80 pt-8">
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#4F46E5]"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  Keep Reading
                </p>
                <h2 className="mt-0.5 text-xl font-extrabold text-slate-950">
                  More on MindraInfo
                </h2>
              </div>
              <Link
                href="/articles"
                className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 transition hover:border-[#4F46E5]/40 hover:text-[#4F46E5]"
              >
                Explore All →
              </Link>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {relatedArticles.map((item) => (
                <Link
                  key={item.id}
                  href={`/articles/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#4F46E5]/30 hover:shadow-md"
                >
                  {item.image_url ? (
                    <div className="h-32 w-full overflow-hidden bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image_url}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex h-20 items-center justify-center bg-[#F1F5FB] text-2xl">
                      {item.icon || "📚"}
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-4">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#4F46E5]">
                      {item.category}
                    </span>
                    <h3 className="mt-1 line-clamp-2 text-sm font-extrabold leading-snug text-slate-900 group-hover:text-[#4F46E5]">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}