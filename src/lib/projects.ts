export const TRACKS = ['ai', 'blockchain', 'app'] as const;
export type Track = (typeof TRACKS)[number];
export type Filter = 'all' | Track;

const LABELS: Record<Track, string> = { ai: 'AI agents', blockchain: 'Blockchain', app: 'Web apps' };

export function matchesFilter(tracks: readonly Track[], f: Filter): boolean {
  return f === 'all' || tracks.includes(f);
}

export function trackLabel(t: Track): string {
  return LABELS[t];
}

/** How many projects the homepage shows. The rest live on /projects. */
export const FEATURED_LIMIT = 3;

interface FeaturedData {
  cover: string;
  shots: readonly { src: string; device: 'desktop' | 'mobile' }[];
  featured?: { rank: number; desktop?: string; mobile?: string };
}

export function featuredProjects<T extends { data: { featured?: { rank: number } } }>(items: readonly T[]): T[] {
  return items
    .filter((p) => p.data.featured !== undefined)
    .sort((a, b) => a.data.featured!.rank - b.data.featured!.rank)
    .slice(0, FEATURED_LIMIT);
}

/** Laptop and phone screenshots for a featured panel: the project's own pick, else its first of each. */
export function featuredShots(p: FeaturedData): { desktop: string; mobile: string | undefined } {
  return {
    desktop: p.featured?.desktop ?? p.shots.find((s) => s.device === 'desktop')?.src ?? p.cover,
    mobile: p.featured?.mobile ?? p.shots.find((s) => s.device === 'mobile')?.src,
  };
}

export function sortByOrder<T extends { data: { order: number } }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => a.data.order - b.data.order);
}
