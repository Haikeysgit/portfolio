import { describe, expect, it } from 'vitest';
import { featuredProjects, featuredShots, matchesFilter, sortByOrder, trackLabel } from './projects';

type Shot = { src: string; alt: string; device: 'desktop' | 'mobile' };
const proj = (id: string, rank?: number, shots: Shot[] = [], extra: { desktop?: string; mobile?: string } = {}) => ({
  id,
  data: { order: 1, cover: `/${id}/cover.webp`, shots, featured: rank === undefined ? undefined : { rank, role: 'Engineer', ...extra } },
});

describe('featuredProjects', () => {
  it('keeps only featured projects, ordered by rank', () => {
    const out = featuredProjects([proj('a', 3), proj('b'), proj('c', 1), proj('d', 2)]);
    expect(out.map((p) => p.id)).toEqual(['c', 'd', 'a']);
  });
  it('shows at most three, so the homepage never grows', () => {
    const out = featuredProjects([proj('a', 1), proj('b', 2), proj('c', 3), proj('d', 4)]);
    expect(out.map((p) => p.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('featuredShots', () => {
  const shots: Shot[] = [
    { src: '/d1', alt: 'd1', device: 'desktop' },
    { src: '/d2', alt: 'd2', device: 'desktop' },
    { src: '/m1', alt: 'm1', device: 'mobile' },
  ];
  it('uses the first laptop and first phone screenshot by default', () => {
    expect(featuredShots(proj('a', 1, shots).data)).toEqual({ desktop: '/d1', mobile: '/m1' });
  });
  it('uses the chosen screenshots when the project names them', () => {
    expect(featuredShots(proj('a', 1, shots, { desktop: '/d2' }).data)).toEqual({ desktop: '/d2', mobile: '/m1' });
  });
  it('falls back to the cover and no phone when there are no screenshots', () => {
    expect(featuredShots(proj('a', 1).data)).toEqual({ desktop: '/a/cover.webp', mobile: undefined });
  });
});

describe('matchesFilter', () => {
  it('matches a multi-track project on any of its tracks', () => expect(matchesFilter(['ai', 'blockchain'], 'blockchain')).toBe(true));
  it('rejects a project without the track', () => expect(matchesFilter(['app'], 'ai')).toBe(false));
  it('matches everything on "all"', () => expect(matchesFilter(['app'], 'all')).toBe(true));
});

describe('trackLabel', () => {
  it('labels blockchain as "Blockchain"', () => expect(trackLabel('blockchain')).toBe('Blockchain'));
  it('labels ai as "AI agents"', () => expect(trackLabel('ai')).toBe('AI agents'));
  it('labels app as "Web apps"', () => expect(trackLabel('app')).toBe('Web apps'));
});

describe('sortByOrder', () => {
  it('sorts ascending without mutating the input', () => {
    const input = [{ data: { order: 3 } }, { data: { order: 1 } }, { data: { order: 2 } }];
    const out = sortByOrder(input);
    expect(out.map((p) => p.data.order)).toEqual([1, 2, 3]);
    expect(input.map((p) => p.data.order)).toEqual([3, 1, 2]);
  });
});
