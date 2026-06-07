# Upload & AI Fix — No Cloudinary Required

## What changed

- **Gallery uploads** → stored in your Neon PostgreSQL database
- **Logo & building photos** → stored in database (Settings page)
- **AI promo images** → generated free via [Pollinations.ai](https://pollinations.ai) (open source)
- **Cloudinary removed** — no API keys needed

## After deploying

1. Redeploy on Vercel (build runs `prisma db push` to add `StoredFile` table)
2. Log in to admin portal
3. Upload photos/videos in Gallery (max **4MB** per file on free Vercel)
4. Upload logo/building in Settings
5. Use AI Generator — select "Instagram Ad" or "Facebook Ad" to get an image + text

## Optional env vars (removed)

You can **delete** these from Vercel — no longer needed:
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

## Still required

- `DATABASE_URL` (Neon)
- `DIRECT_URL` (same as DATABASE_URL or Neon direct URL)
- `JWT_SECRET`
