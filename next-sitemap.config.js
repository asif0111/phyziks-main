/** @type {import('next-sitemap').IConfig} */

const fs = require('fs');
const path = require('path');

/**
 * Read posts from the local data file at sitemap-generation time.
 * This is intentionally synchronous — next-sitemap runs as a Node.js
 * post-build script where async file I/O isn't needed.
 */
function loadPostsSync() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'posts.json');
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

module.exports = {
  siteUrl: 'https://www.phyziks.space',
  generateRobotsTxt: true,

  sitemapSize: 5000,
  changefreq: 'monthly',
  priority: 0.7,

  exclude: [
    '/icon.svg',
    '/search',
    '/search-demo',
    '/analytics',
    '/create-post',
    '/create-quiz',
    '/create-iit-question',
    '/edit-quiz',
    '/edit-iit-question',
    '/admin',
    '/dashboard',
    '/favorites',
    '/demo/*',
    // /blog/* always returns 404 — keep excluded
    '/blog',
    '/blog/*',
  ],

  additionalPaths: async (config) => {
    const results = [];

    // Home page
    results.push(await config.transform(config, '/'));

    // All published content pages derived from posts.json
    const posts = loadPostsSync();
    for (const post of posts) {
      if (post.isHidden) continue;
      if (!post.category || !post.slug) continue;

      const url = `/${post.category}/${post.slug}`;

      results.push(
        await config.transform(config, url, {
          changefreq: 'monthly',
          priority: 0.8,
          lastmod: post.updatedAt || post.createdAt || new Date().toISOString(),
        }),
      );
    }

    return results;
  },

  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/search',
          '/search-demo',
          '/analytics',
          '/create-post',
          '/create-quiz',
          '/create-iit-question',
          '/edit-quiz',
          '/edit-iit-question',
          '/admin',
          '/dashboard',
          '/favorites',
          '/demo/',
          '/blog',
          '/blog/',
        ],
      },
    ],
  },
};
