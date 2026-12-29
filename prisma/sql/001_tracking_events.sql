-- Lets the app count each impression and conversion only once.
-- Only adds one new, empty table. Changes no existing table or row.
-- Run this BEFORE deploying the code that uses it.
-- Keep in step with model TrackingEvent in prisma/schema.prisma.

CREATE TABLE IF NOT EXISTS "tracking_events" (
    "serveId" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tracking_events_pkey" PRIMARY KEY ("serveId","type")
);

-- Blocks Supabase's public API from this table. The app connects as the owner
-- and is not affected.
ALTER TABLE "tracking_events" ENABLE ROW LEVEL SECURITY;
