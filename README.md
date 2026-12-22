This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Rendering and API routes

This is a hybrid Next.js application, not a static-only export. The home page, study-material listings, syllabus listing, and known post-detail routes use Incremental Static Regeneration (ISR) with a 24-hour revalidation period. Post data is read from its configured source without a separate 24-hour data cache, and post writes invalidate the post tag and application routes so cached pages refresh on their next request.

The following route handlers run server-side when requested:

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/posts` | GET, POST | Read and create posts |
| `/api/posts/[id]` | GET, PUT, DELETE | Read, update, and delete posts |
| `/api/quizzes` | GET, POST | Read and create quizzes |
| `/api/quizzes/[id]` | GET, PUT, DELETE | Read, update, and delete quizzes |
| `/api/quiz-session` | POST | Start or stop a quiz |
| `/api/iit-questions` | GET, POST, PUT, DELETE | Manage IIT questions |
| `/api/comments` | GET, POST | Read and create comments |
| `/api/upload` | POST | Upload files to R2 |
| `/api/debug` | GET | Inspect GitHub storage configuration |
| `/api/test-github` | GET | Test GitHub storage |

These APIs are called by features such as the admin/editor screens, quiz pages, question tools, search, comments, and uploads; they are not all called on every page load. The global quiz popup checks for an active quiz once when it loads.

### Data storage and hosting

- Development reads and writes posts in `data/posts.json`. Production uses the GitHub API when GitHub credentials are configured; otherwise it reads the local JSON file. To publish locally created or edited posts through a code deployment, include the updated `data/posts.json` in the push.
- Quiz, IIT-question, and comment data use JSON files on the server filesystem. Filesystem writes are not durable on serverless hosts, so use persistent storage before relying on those write APIs in production.
- Uploads use an S3-compatible client configured for R2.
- Middleware matches most page and API requests and adds robots headers.
- Cloudflare Pages static export cannot directly provide the runtime API routes above. A full-stack Cloudflare deployment needs a Workers-compatible Next.js adapter and durable storage for mutable data.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
