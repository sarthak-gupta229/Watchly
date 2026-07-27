<div align="center">

<img src="./public/watchly/camera.webp" width="190" alt="Vintage film camera illustrated in cobalt blue and white">

# Watchly

**Big videos. Small files.**

Upload videos, preview clips, and prepare images for social media.

[![Next.js 16](https://img.shields.io/badge/Next.js-16-0d0d0d?style=flat-square)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0037ff?style=flat-square)](https://www.typescriptlang.org/)
[![Cloudinary](https://img.shields.io/badge/Media-Cloudinary-0037ff?style=flat-square)](https://cloudinary.com/)
[![License MIT](https://img.shields.io/badge/License-MIT-0d0d0d?style=flat-square)](./LICENSE)

[Explore Watchly](#explore-watchly) · [Run locally](#run-locally) · [Architecture](#architecture) · [License](#license)

</div>

---

## Explore Watchly

<p align="center">
  <img src="./public/watchly/studio.webp" width="540" alt="A film reel, a rocket, and an instant camera representing the three workspace tools">
</p>

| Tool | What you can do | Access |
| --- | --- | --- |
| **[Video library](./app/(app)/home/page.tsx)** | Hover to preview a clip, check its duration and file sizes, or download a copy. | Public |
| **[Video upload](./app/(app)/video-upload/page.tsx)** | Choose a video up to 70 MB, add a title and optional description, and start background MP4 processing. | Sign-in required |
| **[Social share](./app/(app)/social-share/page.tsx)** | Choose from five image presets, preview the automatic crop, and download the result. | Sign-in required |

The [landing page](./app/page.tsx) pairs a paper grid with cobalt illustrations. Hover over a word to measure it or drag the walking crab. The workspace supports light and dark themes and remembers your choice.

> [!IMPORTANT]
> **The library is shared.** Anyone can browse `/home` and read `/api/videos` without signing in. Only upload videos intended for public viewing.

## Run locally

Use Node.js 22.12+ on the 22.x line or Node.js 24 LTS, npm, a PostgreSQL database, and accounts with [Cloudinary](https://console.cloudinary.com/) and [Clerk](https://dashboard.clerk.com/).

### 1. Clone the repository

```bash
git clone https://github.com/sarthak-gupta229/Watchly.git
cd Watchly
```

### 2. Configure the environment

Create `.env` in the project root. Use the same Cloudinary cloud name in both entries. Keep private keys out of variables prefixed with `NEXT_PUBLIC_`.

```dotenv
# PostgreSQL
DATABASE_URL=postgresql://user:password@localhost:5432/watchly

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_replace_me
CLERK_SECRET_KEY=sk_test_replace_me
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/home
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/home
```

### 3. Install, migrate, and start

```bash
npm ci
npx prisma migrate deploy
npm run dev
```

Installation generates the Prisma client. The migration command applies the checked-in migrations to the database specified by `DATABASE_URL`.

Open [Watchly](http://localhost:3000) to explore the landing page. Sign in and try [uploading a short video](http://localhost:3000/video-upload), then check the [library](http://localhost:3000/home) for the new entry.

## Architecture

Next.js 16 and React 19 render the interface. Clerk handles authentication, Cloudinary hosts the media, and Prisma 7 stores video metadata in PostgreSQL. Tailwind CSS, DaisyUI, and CSS Modules provide the styling.

| Endpoint | Access | Behavior |
| --- | --- | --- |
| [`GET /api/videos`](./app/api/videos/route.ts) | Public | Returns the shared library, newest uploads first. |
| [`POST /api/video-upload`](./app/api/video-upload/route.ts) | Authenticated | Sends the video to Cloudinary, requests an optimized MP4, and saves its metadata. |
| [`POST /api/image-upload`](./app/api/image-upload/route.ts) | Authenticated | Uploads an image and returns its Cloudinary public ID for cropping. |

> [!NOTE]
> **Reading compression statistics** · Cloudinary processes the MP4 asynchronously. The upload route currently saves the initial upload byte count as `compressedSize`. The library can therefore show 0% savings even when the finished MP4 is smaller.

<details>
<summary><strong>Social image dimensions</strong></summary>

| Preset | Output size | Aspect ratio |
| --- | ---: | ---: |
| Instagram square | 1080 × 1080 | 1:1 |
| Instagram portrait | 1080 × 1350 | 4:5 |
| Twitter post | 1200 × 675 | 16:9 |
| Twitter header | 1500 × 500 | 3:1 |
| Facebook cover | 820 × 312 | 205:78 |

</details>

<details>
<summary><strong>Development commands</strong></summary>

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Check TypeScript types |
| `npx prisma generate` | Regenerate the client after schema changes |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |

</details>

## License

Watchly’s source code is available under the [MIT License](./LICENSE) © 2026 Sarthak Gupta.

The visual design draws on [tile.](https://www.tile.pt/). The bundled Alliance No. 2 font and third-party artwork remain subject to their respective owners’ terms.
