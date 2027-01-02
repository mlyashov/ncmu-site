import { relative, sep } from 'node:path';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parse, walkSync, ELEMENT_NODE } from 'ultrahtml';

import { origin, indexable } from './site-url.mjs';
import { imageOptimizer } from './images.mjs';
import { prepareDist } from './prepare-dist.mjs';
const listFiles = () => new Set(readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter(file => file.isFile())
  .map(file => '/' + relative('dist', file.parentPath + '/' + file.name).split(sep).join('/')));

const allowed = [
  /^\/(?:[\w-]+\/)*index\.html$/,
  /^\/_astro\/[\w.-]+\.(?:js|css|woff2)$/,
  /^\/(?:thumbs\/)?images\/[\w.-]+\.(?:png|jpe?g|svg|webp|avif)$/,
  /^\/videos\/[\w-]+\.(?:mp4|webm|vtt)$/,
  /^\/(?:404\.html|social\.jpg|mark\.svg|robots\.txt|sitemap\.xml)$/,
];
const secrets = /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----|github_pat_\w{20,}|gh[pousr]_\w{36}|AKIA[A-Z0-9]{16}/;

export async function finishBuild() {
  const pages = new Map();
  const links = [];
  const routes = [];
  const navigation = new Map();
  const optimize = imageOptimizer();
  let cover;
  for (const path of listFiles()) {
    if (path.endsWith('.css')) {
      for (const [, value] of readFileSync('dist' + path, 'utf8').matchAll(/url\(["']?(\/[^"')]+)["']?\)/g))
        links.push({ path, value, url: new URL(value, origin + path) });
    }
    if (!path.endsWith('.html')) continue;
    const original = readFileSync('dist' + path, 'utf8');
    const html = await optimize(original);
    if (html !== original) writeFileSync('dist' + path, html);
    const route = path.replace(/index\.html$/, '');
    const listed = route !== '/404.html' && route !== '/search/';
    if (listed) routes.push(route);
    const outgoing = new Set();
    navigation.set(route, outgoing);
    const meta = new Map();
    let canonical;
    let headings = 0;
    const ids = new Set();
    pages.set(path, ids);
    walkSync(parse(html), node => {
      if (node.type !== ELEMENT_NODE) return;
      const { id, href, src } = node.attributes;
      if ('data-draft' in node.attributes) throw new Error('Черновик в сборке ' + path);
      if (id && ids.has(id)) throw new Error(path + ': повторяется id ' + id);
      if (id) ids.add(id);
      const { name, property, content, rel } = node.attributes;
      if (node.name === 'meta') meta.set(name || property, content);
      if (node.name === 'h1') headings++;
      if (rel === 'canonical') canonical = href;
      if (node.name === 'img' && !('alt' in node.attributes)) throw new Error(path + ': нет alt');
      if (route === '/' && node.attributes.fetchpriority === 'high') cover = src;
      if (id === 'search-index') {
        const items = JSON.parse(node.children[0].value);
        for (const item of items) {
          if (item.draft) throw new Error('Черновик в поиске ' + item.url);
          links.push({ path, value: item.url, url: new URL(item.url, origin) });
        }
      }
      const variants = node.attributes.srcset?.split(',').map(item => item.trim().split(/\s+/)[0]) ?? [];
      for (const value of [href, src, node.attributes.poster, ...variants, property === 'og:image' && content]) {
        if (!value) continue;
        const url = new URL(value, origin + path);
        if (url.origin !== origin) continue;
        links.push({ path, value, url });
        if (node.name === 'a') outgoing.add(url.pathname);
      }
    });
    if (headings !== 1 || !meta.get('description') || !/<title>[^<]+<\/title>/.test(html)
      || (meta.get('robots') === 'noindex') !== (!listed || !indexable)
      || (route !== '/404.html' && (canonical !== origin + route || meta.get('og:url') !== canonical
        || !meta.get('og:title') || !meta.get('og:image') || !meta.get('og:description'))))
      throw new Error('Проверьте заголовки и метаданные ' + path);
  }

  // Обходим только обычные ссылки, без canonical и поискового индекса.
  const reachable = new Set(['/']);
  for (const route of reachable) {
    for (const next of navigation.get(route) ?? []) reachable.add(next);
  }
  for (const route of navigation.keys()) {
    if (route !== '/404.html' && !reachable.has(route)) throw new Error('Нет пути с главной до ' + route);
  }

  await prepareDist(new Set(links.map(link => link.url.pathname)), routes, cover);
  const files = listFiles();
  for (const path of files) {
    if (!allowed.some(pattern => pattern.test(path))) throw new Error('Неожиданный файл в сборке ' + path);
    if (/\.(html|js|css|svg|txt|xml|vtt)$/.test(path) && secrets.test(readFileSync('dist' + path, 'utf8')))
      throw new Error('Возможный секрет в файле ' + path);
  }
  let broken = 0;
  for (const { path, value, url } of links) {
    let target = decodeURIComponent(url.pathname);
    if (target.endsWith('/')) target += 'index.html';
    const anchor = decodeURIComponent(url.hash.slice(1));
    if (!files.has(target) || (anchor && pages.has(target) && !pages.get(target).has(anchor))) {
      console.error(path + ' → ' + value);
      broken++;
    }
  }
  if (broken) throw new Error('Неработающих ссылок: ' + broken);
  console.log('Страниц — ' + pages.size + ', внутренних ссылок и ресурсов — ' + links.length);
}
