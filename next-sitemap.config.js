/** @type {import('next-sitemap').IConfig} */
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
  ],

  additionalPaths: async (config) => [
    await config.transform(config, '/'),
  ],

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
        ],
      },
    ]
  },
};
