import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { existsSync } from 'node:fs';
import type { Catalog } from './catalogs';

function loader(name: Catalog | 'sections' | 'research' | 'director') {
  return glob({
    base: './src/content/' + name,
    pattern: '*/*.md',
    generateId({ entry }) {
      if (!/^[a-z]{2}\/[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(entry))
        throw new Error('Недопустимый путь материала: ' + entry);
      return entry.slice(0, -3);
    },
  });
}

const text = z.string().trim().min(1);
const url = z.url({ protocol: /^https?$/ });
const date = z.union([z.date().transform(value => value.toISOString().slice(0, 10)), z.iso.date()]);
const image = z.strictObject({
  src: text.regex(/^\/images\/[a-zA-Z0-9_-]+\.(webp|png|jpe?g|avif)$/)
    .refine(path => existsSync('public' + path), 'Нет файла изображения в public/images'),
  alt: text,
});
const base = {
  title: text,
  order: z.number().int().default(100),
  draft: z.boolean().default(true),
  image: image.optional(),
};
const material = {
  ...base,
  summary: text,
  categories: z.array(text).default([]),
  date: date.optional(),
  source: url.optional(),
};
const projects = z.array(reference('projects'));

export const collections = {
  sections: defineCollection({
    loader: loader('sections'),
    schema: z.strictObject({
      ...base, order: z.number().int(), summary: text.optional(),
      description: text.optional(), homeSummary: text.optional(),
      partners: z.array(z.strictObject({
        name: text, url,
        logo: text.regex(/^\/images\/[a-z0-9-]+\.(png|svg)$/).refine(path => existsSync('public' + path)),
      })).optional(),
      menu: z.boolean().default(true), shortTitle: text.optional(),
    }),
  }),
  research: defineCollection({
    loader: loader('research'),
    schema: z.strictObject({
      ...material,
      icon: z.enum(['sprout', 'vision', 'activity']).optional(),
    }),
  }),
  projects: defineCollection({
    loader: loader('projects'),
    schema: z.strictObject({
      ...material, code: text, image,
      photos: z.array(image).default([]),
      zoomPhotos: z.boolean().default(false),
      charts: z.array(image).default([]),
      videos: z.array(z.union([
        z.strictObject({
          title: text,
          src: text.regex(/^\/videos\/[a-zA-Z0-9_-]+\.(mp4|webm)$/).refine(path => existsSync('public' + path)),
          captions: text.regex(/^\/videos\/[a-zA-Z0-9_-]+\.vtt$/).refine(path => existsSync('public' + path)),
        }),
        z.strictObject({ title: text, driveId: text.regex(/^[a-zA-Z0-9_-]+$/) }),
      ])).default([]),
      result: text.optional(), stage: text.optional(), slide: text.optional(), cardSummary: text.optional(),
    }),
  }),
  publications: defineCollection({
    loader: loader('publications'),
    schema: z.strictObject({
      ...material, date: z.union([date, z.string().regex(/^\d{4}$/)]),
      authors: z.array(text).min(1), type: z.enum([
        'Статья', 'Материалы конференции', 'Программа для ЭВМ', 'База данных', 'Заявка на патент',
      ]),
      journal: text, relatedSource: url.optional(),
      doi: text.regex(/^10\.\d{4,9}\/\S+$/).optional(),
      projects: projects.default([]),
    }),
  }),
  director: defineCollection({
    loader: loader('director'),
    schema: z.strictObject({ ...material, email: z.email().optional() }),
  }),
  equipment: defineCollection({
    loader: loader('equipment'),
    schema: z.strictObject({ ...material, projects: projects.default([]), image, model: text, caption: text.optional() }),
  }),
  news: defineCollection({
    loader: loader('news'),
    schema: z.strictObject({
      ...material, projects: projects.default([]), date, categories: z.array(text).min(1),
      gallery: z.array(image).default([]),
    }),
  }),
};
