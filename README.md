# Gatherly

Digital event invitation platform for creating beautiful invitations, managing RSVPs, and connecting guests with memorable events.

Hosts can choose a template or start from scratch, publish a mobile-first invitation page, share a link or QR code, and collect RSVPs from a dashboard.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui
- Supabase Auth, Postgres (Row Level Security), and Storage
- TanStack Query and Zustand (editor)

## Setup

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql), then [`supabase/seed.sql`](supabase/seed.sql).
3. Copy [`.env.example`](.env.example) to `.env.local` and add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (e.g. `http://localhost:3000`)
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only: RSVPs, private invitations, analytics)
4. Authentication: enable Email in Supabase Auth. Add `http://localhost:3000/auth/callback` to Redirect URLs.
5. Optional: `npm run seed` upserts the 15 template JSON documents into the `templates` table.
6. Install and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What you can do

- Browse and preview 15 templates without an account
- Register, create an event from a template or a blank starter
- Edit blocks, theme, and device previews (changes autosave)
- Publish to `/invite/[slug]` with public, unlisted, or private access
- Collect RSVPs, import/export guests as CSV, copy personalized links
- Share a link or downloadable QR code
- View invitation analytics (views, unique visitors, RSVP mix)

Payments, email/SMS delivery, Google sign-in, and an admin CMS are intentionally out of this release. Subscription columns exist for a later Stripe integration. The published invitation always includes a Gatherly footer.
