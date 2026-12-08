import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildRoot = path.join(projectRoot, 'dist/scoring-management-systems/browser');
const siteUrl = 'https://teduconnect.vercel.app';

const [html, robots, sitemap] = await Promise.all([
  readFile(path.join(buildRoot, 'index.html'), 'utf8'),
  readFile(path.join(buildRoot, 'robots.txt'), 'utf8'),
  readFile(path.join(buildRoot, 'sitemap.xml'), 'utf8')
]);

const requirements = [
  ['page title', /<title>TeduConnect \| Academic Management Portal<\/title>/i.test(html)],
  ['meta description', /<meta name="description" content="TeduConnect helps students/i.test(html)],
  ['canonical URL', html.includes(`<link rel="canonical" href="${siteUrl}/login">`)],
  ['Open Graph metadata', html.includes(`<meta property="og:url" content="${siteUrl}/login">`)],
  ['Twitter card metadata', html.includes('<meta name="twitter:card" content="summary">')],
  ['Google HTML verification token', html.includes('SGQEygNUBnoaQ4mOFiLRQytESdJJ6sP5FRXEWFLsF0U')],
  ['robots sitemap reference', robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`)],
  [
    'robots allows public pages and sitemap',
    robots.includes('Disallow: /') &&
      robots.includes('Allow: /login') &&
      robots.includes('Allow: /sitemap.xml')
  ]
];

const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
requirements.push(
  ['sitemap lists only the public sign-in page', urls.length === 1 && urls[0] === `${siteUrl}/login`]
);

const failures = requirements.filter(([, passed]) => !passed).map(([name]) => name);
if (failures.length > 0) {
  console.error(`SEO check failed:\n${failures.map((name) => `- ${name}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`SEO check passed (${requirements.length} checks).`);
}
