declare namespace NodeJS {
  interface ProcessEnv {
    // Database
    DATABASE_URL: string;

    // Stack Auth
    NEXT_PUBLIC_STACK_PROJECT_ID: string;
    NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY: string;
    STACK_SECRET_SERVER_KEY: string;

    // Upstash Redis
    UPSTASH_REDIS_REST_URL: string;
    UPSTASH_REDIS_REST_TOKEN: string;

    // Vercel Blob
    BLOB_READ_WRITE_TOKEN: string;
    BLOB_BASE_URL: string;

    // Resend
    RESEND_API_KEY: string;

    // AI
    ANTHROPIC_API_KEY?: string;
    OPENAI_API_KEY?: string;
    OLLAMA_BASE_URL?: string;

    // Cron
    CRON_SECRET?: string;

    // App
    BASE_URL?: string;
    VERCEL_URL?: string;

    // Neon CI
    NEON_PROJECT_ID?: string;
    NEON_API_KEY?: string;
    NEON_BRANCH_NAME?: string;

    // Test
    NODE_ENV: "development" | "production" | "test";
    TEST_USER_EMAIL?: string;
    TEST_USER_PASSWORD?: string;
  }
}
