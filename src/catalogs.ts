export const catalogs = {
  projects: 'projects',
  publications: 'publications',
  equipment: 'infrastructure',
  news: 'news',
} as const;

export type Catalog = keyof typeof catalogs;
