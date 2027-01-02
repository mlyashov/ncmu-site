import { getCollection, type CollectionEntry } from 'astro:content';
import { catalogs, type Catalog } from './catalogs';

export type Material = CollectionEntry<Catalog>;
const visible = ({ data }: Material | CollectionEntry<'sections' | 'research'>) =>
  import.meta.env.DEV || !data.draft;

export function slug({ id }: { id: string }) {
  return id.split('/')[1];
}

export function href(entry: Material) {
  if (entry.collection === 'publications' || entry.collection === 'equipment')
    return '/' + catalogs[entry.collection] + '/#' + slug(entry);
  return '/' + catalogs[entry.collection] + '/' + slug(entry) + '/';
}

export function sectionHref(slug: string) {
  return '/' + slug + '/';
}

export async function sections(locale = 'ru') {
  const entries = await getCollection('sections', entry =>
    entry.id.startsWith(locale + '/') && visible(entry));
  return entries.sort((a, b) => a.data.order - b.data.order)
    .map(entry => ({ entry, slug: slug(entry) }));
}

type ListEntry = CollectionEntry<Catalog | 'research'>;

function byDateAndOrder(a: ListEntry, b: ListEntry) {
  return (b.data.date ?? '').localeCompare(a.data.date ?? '')
    || a.data.order - b.data.order || a.id.localeCompare(b.id);
}

export async function materials<C extends Catalog | 'research'>(name: C, locale = 'ru') {
  const entries = await getCollection(name, entry => entry.id.startsWith(locale + '/') && visible(entry));
  if (name === 'news' || name === 'publications') return entries.sort(byDateAndOrder);
  return entries.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

// Строим обе стороны каждой связи один раз при генерации маршрутов.
export async function detailPages(locale = 'ru') {
  const names = Object.keys(catalogs) as Catalog[];
  const all = (await Promise.all(names.map(name => getCollection(name)))).flat();
  const index = new Map(all.map(entry => [entry.collection + ':' + entry.id, entry]));
  const related = new Map<Material, Set<Material>>();
  for (const entry of all) related.set(entry, new Set());
  for (const entry of all) {
    const { data } = entry;
    if (!('projects' in data)) continue;
    for (const ref of data.projects) {
      const key = ref.collection + ':' + ref.id;
      const target = index.get(key);
      if (!target || target.id.split('/')[0] !== entry.id.split('/')[0])
        throw new Error(entry.filePath + ': неверная ссылка на ' + key);
      if (!data.draft && target.data.draft)
        throw new Error(entry.filePath + ': ссылка на черновик ' + key);
      if (visible(entry) && visible(target)) {
        related.get(entry)!.add(target);
        related.get(target)!.add(entry);
      }
    }
  }
  const parents = await sections(locale);
  return all.filter(entry => entry.id.startsWith(locale + '/') && visible(entry)).map(entry => {
    const section = catalogs[entry.collection];
    const parent = parents.find(item => item.slug === section);
    if (!parent) throw new Error('Нет доступного раздела /' + section + '/ для ' + entry.id);
    const items = [...related.get(entry)!];
    if (entry.collection === 'projects') items.sort(byDateAndOrder);
    return {
      params: { slug: section, id: slug(entry) },
      props: { entry, parent: parent.entry.data.title, related: items },
    };
  });
}
