import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { ELEMENT_NODE, parse, renderSync, walkSync } from 'ultrahtml';
import sharp from 'sharp';
import { publicFile } from './prepare-dist.mjs';

// Для отложенных изображений браузер может использовать фактическую ширину
// из сетки. После auto указываем запасной размер для старых браузеров.
const profiles = {
  hero: [[800, 1280, 1920], 'min(1216px, max(800px, 92vw))'],
  cover: [[480, 800, 1280], '(max-width: 900px) 92vw, min(58vw, 760px)'],
  card: [[320, 640, 960], 'auto, (max-width: 600px) 92vw, (max-width: 1199px) 45vw, 288px'],
  thumb: [[240, 400], 'auto, 176px'],
  portrait: [[176, 352], 'auto, 176px'],
  quote: [[96], '48px'],
  article: [[480, 800, 1280], 'auto, (max-width: 900px) 92vw, min(58vw, 760px)'],
};

function profileFor(node) {
  const classes = node.attributes.class?.split(/\s+/) ?? [];
  if (classes.includes('scene')) return 'hero';
  if (classes.includes('cover')) return 'cover';
  if (classes.includes('portrait')) return 'portrait';
  if (node.parent.name === 'blockquote' || node.parent.parent?.name === 'blockquote') return 'quote';
  return node.attributes['data-image'] ?? 'article';
}

export function imageOptimizer() {
  const sources = new Map();
  const variants = new Map();
  mkdirSync('dist/thumbs/images', { recursive: true });

  async function variant(src, width, originalWidth) {
    const key = src + ':' + width;
    if (!variants.has(key)) {
      let url = src;
      if (width < originalWidth || !/\.(webp|avif)$/.test(src)) {
        const bytes = await sharp(publicFile(src)).autoOrient().resize({ width, withoutEnlargement: true })
          .webp({ quality: 81 }).toBuffer();
        const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        url = '/thumbs' + src + '.' + width + '.' + hash + '.webp';
        writeFileSync('dist' + url, bytes);
      }
      variants.set(key, url);
    }
    return variants.get(key);
  }

  // Обрабатываем и шаблоны Astro, и HTML внутри Markdown. Меняем только
  // теги img и постеры video, сохраняя ссылки на оригиналы и встроенный JSON.
  return async function optimize(html) {
    const images = [];
    walkSync(parse(html), node => {
      if (node.type !== ELEMENT_NODE) return;
      const src = node.name === 'video' ? node.attributes.poster
        : node.name === 'img' && !node.attributes.srcset && node.attributes.src;
      if (/^\/images\/[\w-]+\.(?:png|jpe?g|webp|avif)$/.test(src)) images.push({ node, src });
    });
    for (const { node, src } of images.reverse()) {
      const attrs = node.attributes;
      if (!sources.has(src)) sources.set(src, await sharp(publicFile(src)).metadata());
      const meta = sources.get(src);
      if (meta.pages > 1) continue;
      const { width, height } = meta.autoOrient;
      const { start, end } = node.loc[0];
      if (node.name === 'video') {
        const poster = await variant(src, Math.min(1280, width), width);
        html = html.slice(0, start) + html.slice(start, end).replace(src, poster) + html.slice(end);
        continue;
      }
      const profile = profileFor(node);
      const [steps, sizes] = profiles[profile];
      const widths = [...new Set(steps.map(step => Math.min(step, width)))];
      const candidates = [];
      for (const w of widths) candidates.push(await variant(src, w, width));
      delete attrs['data-image'];
      attrs.src = candidates[1] ?? candidates[0];
      attrs.width = String(width);
      attrs.height = String(height);
      if (candidates.length > 1) {
        attrs.srcset = candidates.map((url, i) => url + ' ' + widths[i] + 'w').join(', ');
        attrs.sizes = sizes;
      }
      if (profile !== 'hero' && profile !== 'cover') attrs.loading ??= 'lazy';
      attrs.decoding ??= 'async';
      html = html.slice(0, start) + renderSync(node) + html.slice(end);
    }
    return html;
  };
}
