/**
 * template.config.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Central configuration for your application.
 * Edit this file to customise branding, routes, features, and AI behaviour.
 * All values here are imported by layout, nav, email, and metadata files.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const appConfig = {
  // ── Branding ──────────────────────────────────────────────────────────────
  name: "MyApp", // Appears in nav, page titles, emails
  description: "A great application", // Used in <meta name="description">
  url: process.env.BASE_URL ?? "http://localhost:3000",

  // ── Navigation ────────────────────────────────────────────────────────────
  nav: {
    /** Items shown to authenticated users */
    authenticatedLinks: [
      { label: "Dashboard", href: "/" },
      { label: "New Item", href: "/items/edit/new" },
    ],
    /** Items shown to unauthenticated users (in addition to Sign In / Sign Up) */
    publicLinks: [] as { label: string; href: string }[],
  },

  // ── Routes ────────────────────────────────────────────────────────────────
  routes: {
    home: "/",
    itemList: "/",
    itemDetail: (id: string | number) => `/items/${id}`,
    itemEdit: (id: string | number) => `/items/edit/${id}`,
    itemNew: "/items/edit/new",
  },

  // ── Feature flags ─────────────────────────────────────────────────────────
  features: {
    aiSummaries: true, // Generates AI summaries on create/update
    fileUploads: true, // Enables Vercel Blob file upload
    pageViews: true, // Tracks page views in Redis
    emailAlerts: true, // Sends milestone emails via Resend
    analytics: true, // Enables Vercel Analytics + Speed Insights
  },

  // ── AI ────────────────────────────────────────────────────────────────────
  ai: {
    /**
     * Which LLM provider to use for AI summaries.
     *   "anthropic" — requires ANTHROPIC_API_KEY env var
     *   "openai"    — requires OPENAI_API_KEY env var
     *   "ollama"    — local LLM, no API key needed; set baseUrl below
     */
    provider: "anthropic" as "anthropic" | "openai" | "ollama",

    /** Model name for the chosen provider.
     *  anthropic → e.g. "claude-haiku-4-5", "claude-sonnet-4-6"
     *  openai    → e.g. "gpt-4o-mini", "gpt-4o"
     *  ollama    → e.g. "llama3.2", "gemma3", "mistral"
     */
    model: "claude-haiku-4-5",

    /** Base URL for the Ollama server (ignored for anthropic/openai). */
    ollamaBaseUrl: "http://localhost:11434/v1",

    /** System prompt for the summarise function */
    summarySystemPrompt:
      "You are an assistant that writes concise factual summaries.",
    /** User-facing prompt template. {title} and {content} are replaced. */
    summaryPrompt: (title: string, content: string) =>
      `Summarise the following item in 1-2 sentences.\n\n<title>${title}</title>\n\n<content>${content}</content>`,
  },

  // ── Email ─────────────────────────────────────────────────────────────────
  email: {
    fromAddress: "onboarding@resend.dev", // Replace with your verified domain
    fromName: "MyApp",
    /** Milestones (e.g. page-view counts) that trigger a celebration email */
    milestones: [10, 50, 100, 1_000, 10_000],
  },

  // ── Upload ────────────────────────────────────────────────────────────────
  upload: {
    maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB
    allowedMimeTypes: [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ] as string[],
  },

  // ── Database ──────────────────────────────────────────────────────────────
  db: {
    /** Number of items inserted by `npm run db:seed` */
    seedCount: 25,
    seedRandomSeed: 1337,
  },
} as const;

export type AppConfig = typeof appConfig;
