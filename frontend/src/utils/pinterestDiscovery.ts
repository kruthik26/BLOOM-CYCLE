export interface PinterestQueryInput {
  name: string;
  category: string;
  flowerType?: string;
  flowerTypes?: string[];
  style?: string;
  colorTheme?: string;
}

export function buildPinterestSearchQueries(item: PinterestQueryInput): string[] {
  const flowers = item.flowerTypes?.length
    ? item.flowerTypes.slice(0, 2).join(' ')
    : item.flowerType || '';
  const stylePart = item.style ? `${item.style} ` : '';
  const colorPart = item.colorTheme ? `${item.colorTheme} ` : '';

  return [
    `${item.name} ${item.category}`.trim(),
    `${stylePart}${flowers} ${item.category} floral`.replace(/\s+/g, ' ').trim(),
    `${colorPart}${flowers} sustainable floral decoration`.replace(/\s+/g, ' ').trim(),
  ];
}

export function buildPinterestSearchUrl(item: PinterestQueryInput): string {
  const primaryQuery = buildPinterestSearchQueries(item)[0];
  return `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(primaryQuery)}`;
}

export function getRepeatedImageIds<T extends { id: string; imageUrl: string }>(
  items: T[]
): Set<string> {
  const urlCounts = new Map<string, number>();
  for (const item of items) {
    const url = (item.imageUrl || '').trim();
    if (!url) continue;
    urlCounts.set(url, (urlCounts.get(url) || 0) + 1);
  }
  const repeated = new Set<string>();
  for (const item of items) {
    const url = (item.imageUrl || '').trim();
    if (!url || (urlCounts.get(url) || 0) > 1) {
      repeated.add(item.id);
    }
  }
  return repeated;
}
