"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

type MediaType = "image" | "video" | "";

type ArticleSection = {
  heading: string;
  paragraphs: string[];
  bullets: string[];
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

const STORAGE_BUCKET = "article-media";

const emptySection: ArticleSection = {
  heading: "",
  paragraphs: [""],
  bullets: [],
  media_url: "",
  media_type: "",
  media_caption: "",
};

const emptyForm = {
  title: "",
  slug: "",
  excerpt: "",
  description: "",
  category: "Data Analytics",
  image_url: "",
  icon: "📚",
  sections: [emptySection],
};

const categories = [
  "Data Analytics",
  "AI",
  "AI & Careers",
  "Technology",
  "Tools",
  "Career",
  "Jobs",
];

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function getYouTubeEmbedUrl(url: string) {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export default function ArticlesManagerClient() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(emptyForm);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Media upload states
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingSectionIdx, setUploadingSectionIdx] = useState<number | null>(
    null
  );

  // Preview & Library UI states
  const [previewTab, setPreviewTab] = useState<"article" | "seo">("article");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");

  async function handleSignOut() {
    await supabaseBrowser.auth.signOut();
    window.location.replace("/admin/login?role=articles");
  }

  async function loadArticles() {
    setLoading(true);

    const { data, error } = await supabaseBrowser
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading articles:", error);
      setMessage(`Error loading articles: ${error.message}`);
    } else {
      setArticles(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadArticles();
  }, []);

  /* =====================================================
     MEDIA UPLOAD TO SUPABASE STORAGE
  ====================================================== */

  async function uploadMediaFile(file: File, folder: "covers" | "sections") {
    const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
    const safeName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;
    const filePath = `${folder}/${safeName}`;

    const { error: uploadError } = await supabaseBrowser.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabaseBrowser.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCover(true);
    setMessage("");

    try {
      const publicUrl = await uploadMediaFile(file, "covers");
      updateForm("image_url", publicUrl);
      setMessage("Cover image uploaded successfully.");
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Upload failed.";
      setMessage(
        `Cover upload error: ${errMsg} (Ensure public bucket "${STORAGE_BUCKET}" exists in Supabase Storage)`
      );
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  }

  async function handleSectionMediaUpload(
    sectionIndex: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    const detectedType: MediaType = file.type.startsWith("video/")
      ? "video"
      : "image";

    setUploadingSectionIdx(sectionIndex);
    setMessage("");

    try {
      const publicUrl = await uploadMediaFile(file, "sections");
      setForm((current) => ({
        ...current,
        sections: current.sections.map((section, idx) =>
          idx === sectionIndex
            ? {
                ...section,
                media_url: publicUrl,
                media_type: detectedType,
              }
            : section
        ),
      }));
      setMessage(
        `Section ${sectionIndex + 1} ${detectedType} uploaded successfully.`
      );
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Upload failed.";
      setMessage(
        `Section media upload error: ${errMsg} (Ensure public bucket "${STORAGE_BUCKET}" exists in Supabase Storage)`
      );
    } finally {
      setUploadingSectionIdx(null);
      e.target.value = "";
    }
  }

  /* =====================================================
     FORM HANDLERS (UNTOUCHED LOGIC)
  ====================================================== */

  function updateForm(field: keyof typeof emptyForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateSection(
    sectionIndex: number,
    field: keyof ArticleSection,
    value: string | string[]
  ) {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, index) =>
        index === sectionIndex
          ? {
              ...section,
              [field]: value,
            }
          : section
      ),
    }));
  }

  function updateParagraph(
    sectionIndex: number,
    paragraphIndex: number,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, index) => {
        if (index !== sectionIndex) return section;
        const paragraphs = [...section.paragraphs];
        paragraphs[paragraphIndex] = value;
        return { ...section, paragraphs };
      }),
    }));
  }

  function updateBullet(
    sectionIndex: number,
    bulletIndex: number,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, index) => {
        if (index !== sectionIndex) return section;
        const bullets = [...section.bullets];
        bullets[bulletIndex] = value;
        return { ...section, bullets };
      }),
    }));
  }

  function addSection() {
    setForm((current) => ({
      ...current,
      sections: [
        ...current.sections,
        {
          heading: "",
          paragraphs: [""],
          bullets: [],
          media_url: "",
          media_type: "",
          media_caption: "",
        },
      ],
    }));
  }

  function removeSection(sectionIndex: number) {
    setForm((current) => ({
      ...current,
      sections:
        current.sections.length === 1
          ? current.sections
          : current.sections.filter((_, index) => index !== sectionIndex),
    }));
  }

  function addParagraph(sectionIndex: number) {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, index) =>
        index === sectionIndex
          ? { ...section, paragraphs: [...section.paragraphs, ""] }
          : section
      ),
    }));
  }

  function removeParagraph(sectionIndex: number, paragraphIndex: number) {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, index) => {
        if (index !== sectionIndex || section.paragraphs.length === 1) {
          return section;
        }
        return {
          ...section,
          paragraphs: section.paragraphs.filter(
            (_, paragraph) => paragraph !== paragraphIndex
          ),
        };
      }),
    }));
  }

  function addBullet(sectionIndex: number) {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, index) =>
        index === sectionIndex
          ? { ...section, bullets: [...section.bullets, ""] }
          : section
      ),
    }));
  }

  function removeBullet(sectionIndex: number, bulletIndex: number) {
    setForm((current) => ({
      ...current,
      sections: current.sections.map((section, index) => {
        if (index !== sectionIndex) return section;
        return {
          ...section,
          bullets: section.bullets.filter(
            (_, bullet) => bullet !== bulletIndex
          ),
        };
      }),
    }));
  }

  function resetForm() {
    setEditingId(null);
    setForm({
      title: "",
      slug: "",
      excerpt: "",
      description: "",
      category: "Data Analytics",
      image_url: "",
      icon: "📚",
      sections: [
        {
          heading: "",
          paragraphs: [""],
          bullets: [],
          media_url: "",
          media_type: "",
          media_caption: "",
        },
      ],
    });
    setMessage("");
  }

  function editArticle(article: Article) {
    setEditingId(article.id);
    setForm({
      title: article.title || "",
      slug: article.slug || "",
      excerpt: article.excerpt || "",
      description: article.description || "",
      category: article.category || "Data Analytics",
      image_url: article.image_url || "",
      icon: article.icon || "📚",
      sections:
        article.section && article.section.length > 0
          ? article.section.map((section) => ({
              heading: section.heading || "",
              paragraphs:
                section.paragraphs && section.paragraphs.length > 0
                  ? [...section.paragraphs]
                  : [""],
              bullets: section.bullets ? [...section.bullets] : [],
              media_url: section.media_url || "",
              media_type: section.media_type || "",
              media_caption: section.media_caption || "",
            }))
          : [
              {
                heading: "",
                paragraphs: [""],
                bullets: [],
                media_url: "",
                media_type: "",
                media_caption: "",
              },
            ],
    });

    setMessage(`Editing: ${article.title}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveArticle() {
    setSaving(true);
    setMessage("");

    const cleanSections = form.sections
      .map((section) => {
        const mediaUrl = section.media_url?.trim() || "";
        const base: ArticleSection = {
          heading: section.heading.trim(),
          paragraphs: section.paragraphs
            .map((paragraph) => paragraph.trim())
            .filter(Boolean),
          bullets: section.bullets
            .map((bullet) => bullet.trim())
            .filter(Boolean),
        };

        if (mediaUrl) {
          base.media_url = mediaUrl;
          base.media_type =
            section.media_type ||
            (mediaUrl.match(/\.(mp4|webm|ogg)(\?|$)/i) ||
            getYouTubeEmbedUrl(mediaUrl)
              ? "video"
              : "image");
          if (section.media_caption?.trim()) {
            base.media_caption = section.media_caption.trim();
          }
        }

        return base;
      })
      .filter(
        (section) =>
          section.heading ||
          section.paragraphs.length > 0 ||
          section.bullets.length > 0 ||
          section.media_url
      );

    const slug = form.slug.trim() || createSlug(form.title);

    if (!form.title.trim()) {
      setMessage("Please enter an article title.");
      setSaving(false);
      return;
    }

    if (!slug) {
      setMessage("Please enter a valid slug.");
      setSaving(false);
      return;
    }

    /* =====================================================
       EDIT EXISTING ARTICLE
    ====================================================== */

    if (editingId !== null) {
      const { data, error } = await supabaseBrowser
        .from("articles")
        .update({
          title: form.title.trim(),
          slug,
          excerpt: form.excerpt.trim(),
          content: "",
          category: form.category,
          image_url: form.image_url.trim() || null,
          description: form.description.trim(),
          icon: form.icon.trim() || "📚",
          section: cleanSections,
        })
        .eq("id", editingId)
        .select("*")
        .single();

      if (error) {
        console.error("Error updating article:", error);
        setMessage(`Error updating article: ${error.message}`);
        setSaving(false);
        return;
      }

      if (!data) {
        setMessage("Article update could not be verified.");
        setSaving(false);
        return;
      }

      setMessage("Article updated successfully.");
      resetForm();
      await loadArticles();
      setSaving(false);
      return;
    }

    /* =====================================================
       CREATE NEW ARTICLE
    ====================================================== */

    const { data, error } = await supabaseBrowser
      .from("articles")
      .insert({
        title: form.title.trim(),
        slug,
        excerpt: form.excerpt.trim(),
        content: "",
        category: form.category,
        image_url: form.image_url.trim() || null,
        published: false,
        description: form.description.trim(),
        icon: form.icon.trim() || "📚",
        section: cleanSections,
      })
      .select("*")
      .single();

    if (error) {
      console.error("Error saving article:", error);
      setMessage(`Error: ${error.message}`);
      setSaving(false);
      return;
    }

    if (!data) {
      setMessage("Article could not be saved.");
      setSaving(false);
      return;
    }

    setMessage("Article saved successfully as a draft.");
    resetForm();
    await loadArticles();
    setSaving(false);
  }

  async function publishArticle(id: number) {
    setMessage("");

    const { data, error } = await supabaseBrowser
      .from("articles")
      .update({ published: true })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      console.error("Error publishing article:", error);
      setMessage(`Error publishing article: ${error.message}`);
      return;
    }

    if (!data) {
      setMessage("Publish could not be verified.");
      return;
    }

    setMessage("Article published successfully.");
    await loadArticles();
  }

  async function unpublishArticle(id: number) {
    setMessage("");

    const { data, error } = await supabaseBrowser
      .from("articles")
      .update({ published: false })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      console.error("Error unpublishing article:", error);
      setMessage(`Error unpublishing article: ${error.message}`);
      return;
    }

    if (!data) {
      setMessage("Draft change could not be verified.");
      return;
    }

    setMessage("Article moved back to draft.");
    await loadArticles();
  }

  async function deleteArticle(id: number) {
    const article = articles.find((item) => item.id === id);
    if (!article) return;

    const confirmed = window.confirm(
      `Delete "${article.title}" permanently?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(id);
    setMessage("");

    const { data, error } = await supabaseBrowser
      .from("articles")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) {
      console.error("Error deleting article:", error);
      setMessage(`Error deleting article: ${error.message}`);
      setDeletingId(null);
      return;
    }

    if (!data) {
      setMessage("Article deletion could not be verified.");
      setDeletingId(null);
      return;
    }

    if (editingId === id) {
      resetForm();
    }

    setMessage("Article deleted successfully.");
    setDeletingId(null);
    await loadArticles();
  }

  /* =====================================================
     DERIVED METRICS (READING TIME & FILTERED LIBRARY)
  ====================================================== */

  const wordCount = useMemo(() => {
    const allText = [
      form.title,
      form.description,
      form.excerpt,
      ...form.sections.flatMap((s) => [
        s.heading,
        ...s.paragraphs,
        ...s.bullets,
      ]),
    ]
      .join(" ")
      .trim();

    if (!allText) return 0;
    return allText.split(/\s+/).length;
  }, [form]);

  const readTimeMin = Math.max(1, Math.ceil(wordCount / 200));

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && article.published) ||
        (statusFilter === "draft" && !article.published);

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.slug.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [articles, searchQuery, statusFilter]);

  const publishedCount = articles.filter((a) => a.published).length;

  return (
    <main
      className="min-h-screen bg-[#F8FAFD] text-[#111827] antialiased selection:bg-[#4F46E5]/15 selection:text-[#312E81]"
      style={{
        fontFamily:
          "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* M3 EXPRESSIVE AMBIENT TONAL BLOBS */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#4F46E5]/[0.07] blur-3xl" />
        <div className="absolute right-[-100px] top-[18%] h-96 w-96 rounded-full bg-sky-400/[0.08] blur-3xl" />
        <div className="absolute bottom-[-120px] left-[30%] h-80 w-80 rounded-full bg-violet-400/[0.07] blur-3xl" />
      </div>

      {/* LIQUID-GLASS STICKY TOP BAR */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-[#F8FAFD]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#4F46E5] text-lg font-extrabold text-white shadow-sm shadow-[#4F46E5]/25">
              M
            </div>
            <div>
              <p
                className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#4F46E5]"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                MindraInfo Editorial
              </p>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                Article Studio
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="rounded-full border border-slate-200/90 bg-white/75 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition hover:bg-white hover:text-slate-950 sm:px-4"
            >
              ← Director
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-full border border-rose-200/80 bg-rose-50/90 px-3.5 py-2 text-xs font-bold text-rose-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-md transition hover:bg-rose-100 sm:px-4"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="relative mx-auto max-w-[1440px] px-4 py-5 sm:px-6 sm:py-8">
        {/* COMPACT HERO + STATS STRIP */}
        <section className="mb-5 flex flex-col justify-between gap-4 rounded-[28px] border border-slate-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-md lg:flex-row lg:items-center lg:p-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF2FF] px-3 py-1 text-[11px] font-bold text-[#4F46E5]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4F46E5]" />
              {editingId !== null ? "Editing Mode Active" : "Rich Media Publisher"}
            </div>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {editingId !== null
                ? "Refine your published story."
                : "Publish visual stories readers stay for."}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
              Add real cover photos, inline section visuals, and video embeds to
              boost time-on-page, organic clicks, and ad revenue.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl bg-[#F1F5FB] px-3.5 py-2.5 text-center sm:px-4">
              <p
                className="text-[10px] font-semibold uppercase tracking-wider text-slate-500"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                Total
              </p>
              <p className="mt-0.5 text-xl font-extrabold text-slate-900">
                {articles.length}
              </p>
            </div>
            <div className="rounded-2xl bg-emerald-50/90 px-3.5 py-2.5 text-center sm:px-4">
              <p
                className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                Live
              </p>
              <p className="mt-0.5 text-xl font-extrabold text-emerald-700">
                {publishedCount}
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50/90 px-3.5 py-2.5 text-center sm:px-4">
              <p
                className="text-[10px] font-semibold uppercase tracking-wider text-amber-700"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                Drafts
              </p>
              <p className="mt-0.5 text-xl font-extrabold text-amber-700">
                {articles.length - publishedCount}
              </p>
            </div>
          </div>
        </section>

        {/* STATUS TOAST */}
        {message && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#4F46E5]/20 bg-[#EEF2FF] px-4 py-3 text-xs font-semibold text-[#312E81] sm:text-sm">
            <span>{message}</span>
            <button
              type="button"
              onClick={() => setMessage("")}
              className="rounded-full px-2 py-0.5 text-xs font-bold text-[#4F46E5] hover:bg-white/60"
            >
              ✕
            </button>
          </div>
        )}

        {/* EDIT BANNER */}
        {editingId !== null && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                EDITING #{editingId}
              </span>
              <span className="text-xs font-semibold text-amber-900/80 sm:text-sm">
                Saving will overwrite the existing article in Supabase.
              </span>
            </div>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-amber-300 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-white"
            >
              Cancel Edit
            </button>
          </div>
        )}

        {/* MAIN WORKSPACE GRID */}
        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_410px]">
          {/* LEFT: ARTICLE EDITOR */}
          <div className="rounded-[28px] border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#4F46E5]"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  {editingId !== null ? "Update Story" : "New Story"}
                </p>
                <h3 className="mt-0.5 text-lg font-extrabold text-slate-900">
                  Metadata & Cover Media
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className="rounded-full bg-[#F1F5FB] px-3 py-1 text-[11px] font-semibold text-slate-600"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  {wordCount} words · {readTimeMin} min read
                </span>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {/* TITLE */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Headline
                  </label>
                  <span
                    className={`text-[10px] font-semibold ${
                      form.title.length > 60
                        ? "text-amber-600"
                        : "text-slate-400"
                    }`}
                    style={{ fontFamily: "'Roboto Mono', monospace" }}
                  >
                    {form.title.length}/60 SEO ideal
                  </span>
                </div>
                <input
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((current) => ({
                      ...current,
                      title,
                      slug:
                        current.slug === createSlug(current.title) ||
                        !current.slug
                          ? createSlug(title)
                          : current.slug,
                    }));
                  }}
                  placeholder="e.g. 7 Excel Skills Every Data Analyst Needs in 2026"
                  className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-[#F8FAFD] px-4 py-3 text-base font-bold text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-[#4F46E5] focus:bg-white focus:ring-4 focus:ring-[#4F46E5]/10"
                />
              </div>

              {/* SLUG + CATEGORY + ICON */}
              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    URL Slug
                  </label>
                  <input
                    value={form.slug}
                    onChange={(e) =>
                      updateForm("slug", createSlug(e.target.value))
                    }
                    placeholder="excel-skills-data-analyst"
                    style={{ fontFamily: "'Roboto Mono', monospace" }}
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-[#F8FAFD] px-3.5 py-2.5 text-xs font-medium text-slate-700 outline-none transition focus:border-[#4F46E5] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => updateForm("category", e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-[#F8FAFD] px-3.5 py-2.5 text-xs font-bold text-slate-800 outline-none transition focus:border-[#4F46E5] focus:bg-white"
                  >
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Icon
                  </label>
                  <input
                    value={form.icon}
                    onChange={(e) => updateForm("icon", e.target.value)}
                    maxLength={4}
                    placeholder="📚"
                    className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-[#F8FAFD] px-3 py-2 text-center text-lg outline-none transition focus:border-[#4F46E5] focus:bg-white"
                  />
                </div>
              </div>

              {/* COVER PHOTO UPLOAD + URL */}
              <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-slate-800">
                      Featured Cover Photo
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Shown at the top of the article & social share cards
                      (16:9 recommended).
                    </p>
                  </div>

                  <label className="cursor-pointer rounded-full border border-[#4F46E5]/25 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#4F46E5] shadow-sm transition hover:bg-[#EEF2FF]">
                    {uploadingCover ? "Uploading..." : "📷 Upload Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingCover}
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={form.image_url}
                    onChange={(e) => updateForm("image_url", e.target.value)}
                    placeholder="Or paste cover image URL (https://...)"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-700 outline-none focus:border-[#4F46E5]"
                  />
                  {form.image_url && (
                    <button
                      type="button"
                      onClick={() => updateForm("image_url", "")}
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {form.image_url && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.image_url}
                      alt="Cover preview"
                      className="h-40 w-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* DESCRIPTION & EXCERPT */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Lead Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => updateForm("description", e.target.value)}
                    rows={3}
                    placeholder="Hook readers right under the headline..."
                    className="mt-1.5 w-full resize-y rounded-2xl border border-slate-200 bg-[#F8FAFD] px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 outline-none transition focus:border-[#4F46E5] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Card / SEO Excerpt
                  </label>
                  <textarea
                    value={form.excerpt}
                    onChange={(e) => updateForm("excerpt", e.target.value)}
                    rows={3}
                    placeholder="Short summary for article cards & Google search..."
                    className="mt-1.5 w-full resize-y rounded-2xl border border-slate-200 bg-[#F8FAFD] px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 outline-none transition focus:border-[#4F46E5] focus:bg-white"
                  />
                </div>
              </div>

              {/* SECTIONS BUILDER */}
              <div className="border-t border-slate-100 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p
                      className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#4F46E5]"
                      style={{ fontFamily: "'Roboto Mono', monospace" }}
                    >
                      Story Blocks
                    </p>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Sections, Photos & Videos
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={addSection}
                    className="rounded-full bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#4F46E5]/25 transition hover:bg-[#4338CA]"
                  >
                    + Add Section
                  </button>
                </div>

                <div className="mt-4 space-y-4">
                  {form.sections.map((section, sectionIndex) => (
                    <div
                      key={sectionIndex}
                      className="rounded-3xl border border-slate-200/90 bg-[#F8FAFD] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#EEF2FF] text-xs font-extrabold text-[#4F46E5]"
                            style={{ fontFamily: "'Roboto Mono', monospace" }}
                          >
                            {String(sectionIndex + 1).padStart(2, "0")}
                          </span>
                          <span className="text-xs font-extrabold text-slate-700">
                            Section {sectionIndex + 1}
                          </span>
                        </div>

                        {form.sections.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSection(sectionIndex)}
                            className="rounded-full px-2.5 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-50"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <input
                        value={section.heading}
                        onChange={(e) =>
                          updateSection(
                            sectionIndex,
                            "heading",
                            e.target.value
                          )
                        }
                        placeholder="Section heading (H2)"
                        className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-[#4F46E5]"
                      />

                      {/* SECTION PHOTO / VIDEO ATTACHMENT */}
                      <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Section Photo / Video (Optional)
                          </span>

                          <label className="cursor-pointer rounded-full border border-slate-200 bg-[#F8FAFD] px-3 py-1 text-[11px] font-bold text-slate-700 transition hover:border-[#4F46E5]/40 hover:text-[#4F46E5]">
                            {uploadingSectionIdx === sectionIndex
                              ? "Uploading..."
                              : "📎 Upload Photo/Video"}
                            <input
                              type="file"
                              accept="image/*,video/mp4,video/webm"
                              disabled={uploadingSectionIdx === sectionIndex}
                              onChange={(e) =>
                                handleSectionMediaUpload(sectionIndex, e)
                              }
                              className="hidden"
                            />
                          </label>
                        </div>

                        <div className="mt-2 grid gap-2 sm:grid-cols-12">
                          <input
                            value={section.media_url || ""}
                            onChange={(e) =>
                              updateSection(
                                sectionIndex,
                                "media_url",
                                e.target.value
                              )
                            }
                            placeholder="Image URL, MP4 link, or YouTube URL..."
                            className="rounded-xl border border-slate-200 bg-[#F8FAFD] px-3 py-2 text-xs text-slate-700 outline-none focus:border-[#4F46E5] sm:col-span-7"
                          />
                          <input
                            value={section.media_caption || ""}
                            onChange={(e) =>
                              updateSection(
                                sectionIndex,
                                "media_caption",
                                e.target.value
                              )
                            }
                            placeholder="Caption (e.g. Source / Screenshot)"
                            className="rounded-xl border border-slate-200 bg-[#F8FAFD] px-3 py-2 text-xs text-slate-700 outline-none focus:border-[#4F46E5] sm:col-span-5"
                          />
                        </div>
                      </div>

                      {/* PARAGRAPHS */}
                      <div className="mt-3.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Paragraphs
                          </p>
                          <button
                            type="button"
                            onClick={() => addParagraph(sectionIndex)}
                            className="text-[11px] font-bold text-[#4F46E5] hover:underline"
                          >
                            + Paragraph
                          </button>
                        </div>

                        <div className="mt-2 space-y-2">
                          {section.paragraphs.map(
                            (paragraph, paragraphIndex) => (
                              <div
                                key={paragraphIndex}
                                className="flex items-start gap-2"
                              >
                                <textarea
                                  value={paragraph}
                                  onChange={(e) =>
                                    updateParagraph(
                                      sectionIndex,
                                      paragraphIndex,
                                      e.target.value
                                    )
                                  }
                                  rows={3}
                                  placeholder="Write a natural, engaging paragraph..."
                                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 outline-none focus:border-[#4F46E5]"
                                />
                                {section.paragraphs.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeParagraph(
                                        sectionIndex,
                                        paragraphIndex
                                      )
                                    }
                                    className="mt-1 rounded-full px-2 py-1 text-xs font-bold text-rose-500 hover:bg-rose-50"
                                  >
                                    ×
                                  </button>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      </div>

                      {/* BULLETS */}
                      <div className="mt-3.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Key Takeaways / Bullets
                          </p>
                          <button
                            type="button"
                            onClick={() => addBullet(sectionIndex)}
                            className="text-[11px] font-bold text-[#4F46E5] hover:underline"
                          >
                            + Bullet
                          </button>
                        </div>

                        {section.bullets.length > 0 && (
                          <div className="mt-2 space-y-2">
                            {section.bullets.map((bullet, bulletIndex) => (
                              <div
                                key={bulletIndex}
                                className="flex items-center gap-2"
                              >
                                <input
                                  value={bullet}
                                  onChange={(e) =>
                                    updateBullet(
                                      sectionIndex,
                                      bulletIndex,
                                      e.target.value
                                    )
                                  }
                                  placeholder="Write a scannable bullet point..."
                                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 outline-none focus:border-[#4F46E5]"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    removeBullet(sectionIndex, bulletIndex)
                                  }
                                  className="rounded-full px-2 py-1 text-xs font-bold text-rose-500 hover:bg-rose-50"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* PRIMARY LIQUID-GLASS PILL ACTIONS */}
              <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  disabled={saving}
                  onClick={saveArticle}
                  className={`flex-1 rounded-full px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${
                    editingId !== null
                      ? "bg-amber-600 shadow-amber-600/20 hover:bg-amber-700"
                      : "bg-[#4F46E5] shadow-[#4F46E5]/25 hover:bg-[#4338CA]"
                  }`}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                    ? "Save Article Changes"
                    : "Save Article as Draft"}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={resetForm}
                  className="rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  {editingId !== null ? "Cancel" : "Reset"}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE EDITORIAL & SEO PREVIEW */}
          <aside className="xl:sticky xl:top-20 xl:self-start">
            <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#4F46E5]"
                  style={{ fontFamily: "'Roboto Mono', monospace" }}
                >
                  Live Preview
                </p>

                <div className="flex rounded-full bg-[#F1F5FB] p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewTab("article")}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      previewTab === "article"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500"
                    }`}
                  >
                    Reader View
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab("seo")}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      previewTab === "seo"
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500"
                    }`}
                  >
                    Google SEO
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                {previewTab === "article" ? (
                  <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFD] p-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-lg shadow-sm">
                        {form.icon || "📚"}
                      </span>
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4F46E5]">
                          {form.category}
                        </p>
                        <p
                          className="text-[10px] text-slate-400"
                          style={{ fontFamily: "'Roboto Mono', monospace" }}
                        >
                          {readTimeMin} min read · MindraInfo
                        </p>
                      </div>
                    </div>

                    <h4 className="mt-3.5 text-lg font-extrabold leading-snug text-slate-950">
                      {form.title || "Your headline will appear here"}
                    </h4>

                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {form.description ||
                        "Your lead description will appear here."}
                    </p>

                    {form.image_url && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={form.image_url}
                          alt="Article cover"
                          className="h-36 w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="mt-4 space-y-4 border-t border-slate-200/80 pt-4">
                      {form.sections.slice(0, 2).map((section, idx) => {
                        const ytEmbed = section.media_url
                          ? getYouTubeEmbedUrl(section.media_url)
                          : null;

                        return (
                          <div key={idx}>
                            <h5 className="text-sm font-extrabold text-slate-900">
                              {section.heading || `Section ${idx + 1}`}
                            </h5>

                            {section.media_url && (
                              <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white">
                                {ytEmbed ? (
                                  <iframe
                                    src={ytEmbed}
                                    title={`Preview video ${idx + 1}`}
                                    className="aspect-video w-full"
                                    allowFullScreen
                                  />
                                ) : section.media_type === "video" ||
                                  section.media_url.match(
                                    /\.(mp4|webm|ogg)(\?|$)/i
                                  ) ? (
                                  <video
                                    src={section.media_url}
                                    controls
                                    className="max-h-40 w-full bg-black"
                                  />
                                ) : (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={section.media_url}
                                    alt={section.media_caption || "Section"}
                                    className="max-h-40 w-full object-cover"
                                  />
                                )}
                                {section.media_caption && (
                                  <p className="px-2.5 py-1.5 text-[10px] text-slate-500">
                                    {section.media_caption}
                                  </p>
                                )}
                              </div>
                            )}

                            {section.paragraphs[0] && (
                              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                                {section.paragraphs[0]}
                              </p>
                            )}

                            {section.bullets.length > 0 && (
                              <ul className="mt-2 space-y-1">
                                {section.bullets
                                  .slice(0, 3)
                                  .map((bullet, bIdx) => (
                                    <li
                                      key={bIdx}
                                      className="text-[11px] text-slate-600"
                                    >
                                      <span className="mr-1.5 font-bold text-[#4F46E5]">
                                        •
                                      </span>
                                      {bullet}
                                    </li>
                                  ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* GOOGLE SERP PREVIEW */
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] text-slate-500">
                      mindrainfo.in › articles ›{" "}
                      <span className="text-slate-700">
                        {form.slug || "your-article-slug"}
                      </span>
                    </p>
                    <p className="mt-1 text-base font-semibold leading-snug text-[#1a0dab]">
                      {form.title || "Your SEO Headline Appears Here"} |
                      MindraInfo
                    </p>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {form.excerpt ||
                        form.description ||
                        "Write a compelling excerpt (140–160 characters) to maximize click-through rate from Google Search."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </section>

        {/* CONTENT LIBRARY */}
        <section className="mt-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p
                className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#4F46E5]"
                style={{ fontFamily: "'Roboto Mono', monospace" }}
              >
                Content Library
              </p>
              <h2 className="mt-0.5 text-xl font-extrabold text-slate-950 sm:text-2xl">
                Published & Draft Articles
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or category..."
                className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-xs text-slate-800 outline-none focus:border-[#4F46E5] sm:w-56"
              />

              <div className="flex rounded-full border border-slate-200 bg-white p-1">
                {(["all", "published", "draft"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize transition ${
                      statusFilter === tab
                        ? "bg-[#4F46E5] text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-8 text-center text-xs font-semibold text-slate-500">
              Loading articles...
            </div>
          ) : filteredArticles.length > 0 ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className="flex flex-col justify-between overflow-hidden rounded-[24px] border border-slate-200/90 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#4F46E5]/30 hover:shadow-md"
                >
                  <div>
                    {article.image_url ? (
                      <div className="relative h-36 w-full bg-slate-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={article.image_url}
                          alt={article.title}
                          className="h-full w-full object-cover"
                        />
                        <span
                          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-extrabold backdrop-blur-md ${
                            article.published
                              ? "bg-emerald-500/90 text-white"
                              : "bg-slate-900/75 text-white"
                          }`}
                        >
                          {article.published ? "Published" : "Draft"}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between border-b border-slate-100 bg-[#F8FAFD] px-4 py-3">
                        <span className="text-xl">{article.icon || "📚"}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                            article.published
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {article.published ? "Published" : "Draft"}
                        </span>
                      </div>
                    )}

                    <div className="p-4">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#4F46E5]">
                        {article.category}
                      </p>
                      <h3 className="mt-1 line-clamp-2 text-base font-extrabold leading-snug text-slate-950">
                        {article.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {article.description ||
                          article.excerpt ||
                          "No description available."}
                      </p>
                    </div>
                  </div>

                  {/* COMPACT PILL ACTIONS */}
                  <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-[#F8FAFD]/70 p-3">
                    <Link
                      href={`/articles/${article.slug}`}
                      target="_blank"
                      className="flex items-center justify-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 transition hover:border-[#4F46E5]/40 hover:text-[#4F46E5]"
                    >
                      👁️ View
                    </Link>

                    <button
                      type="button"
                      onClick={() => editArticle(article)}
                      className="rounded-full border border-[#4F46E5]/20 bg-[#EEF2FF] px-3 py-1.5 text-[11px] font-bold text-[#4F46E5] transition hover:bg-[#E0E7FF]"
                    >
                      ✏️ Edit
                    </button>

                    {article.published ? (
                      <button
                        type="button"
                        onClick={() => unpublishArticle(article.id)}
                        className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-800 transition hover:bg-amber-100"
                      >
                        📝 Draft
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => publishArticle(article.id)}
                        className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-100"
                      >
                        📢 Publish
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={deletingId === article.id}
                      onClick={() => deleteArticle(article.id)}
                      className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                    >
                      {deletingId === article.id ? "Deleting..." : "🗑️ Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-8 text-center text-xs font-semibold text-slate-500">
              No matching articles found.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}