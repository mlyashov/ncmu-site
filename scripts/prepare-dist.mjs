import { copyFileSync, lstatSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import sharp from 'sharp';
import { origin, indexable } from './site-url.mjs';

export function publicFile(path) {
  const source = 'public' + path;
  if (!lstatSync(source).isFile() || lstatSync(dirname(source)).isSymbolicLink())
    throw new Error('Ожидался обычный файл ' + source);
  return source;
}

export async function prepareDist(paths, routes, cover) {
  // Источник каждого файла должен быть указан на открытой странице.
  for (const path of paths) {
    if (!/^\/(mark\.svg|images\/[\w-]+\.(?:png|jpe?g|webp|avif|svg)|videos\/[\w-]+\.(?:mp4|webm|vtt))$/.test(path)) continue;
    const source = publicFile(path);
    mkdirSync(dirname('dist' + path), { recursive: true });
    copyFileSync(source, 'dist' + path);
  }

  await sharp('dist' + (cover || '/mark.svg')).resize(1200, 630, { fit: cover ? 'cover' : 'contain' })
    .flatten({ background: 'white' }).jpeg({ quality: 84 }).toFile('dist/social.jpg');

  const entries = routes.sort().map(route => '  <url><loc>' + origin + route + '</loc></url>');
  writeFileSync('dist/sitemap.xml', [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries, '</urlset>', '',
  ].join('\n'));
  writeFileSync('dist/robots.txt', 'User-agent: *\n' + (indexable
    ? 'Allow: /\nSitemap: ' + origin + '/sitemap.xml\n' : 'Disallow: /\n'));
}
