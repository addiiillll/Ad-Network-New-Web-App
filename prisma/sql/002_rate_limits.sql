-- Makes rate limits and fraud history shared by all Vercel instances.
-- Only adds one new, empty table. Changes no existing table or row.
-- Run this BEFORE deploying the code that uses it.
-- Keep in step with model RateLimit in prisma/schema.prisma.

CREATE TABLE IF NOT EXISTS "rate_limits" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rate_limits_pkey" PRIMARY KEY ("key")
);

-- Blocks Supabase's public API from this table. The app connects as the owner
-- and is not affected.
ALTER TABLE "rate_limits" ENABLE ROW LEVEL SECURITY;
