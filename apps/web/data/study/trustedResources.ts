export interface TrustedResource {
  id: string;
  name: string;
  url: string;
  platform: 'Website' | 'YouTube & Podcasts' | 'YouTube';
  category: string;
  description: string;
}

export const TRUSTED_RESOURCES_DISCLAIMER =
  'These are ministries and people whom we use and trust. To be clear, we do not necessarily agree with them on everything they say or do, but we stand beside them and affirm their ministries.';

export const TRUSTED_RESOURCES: TrustedResource[] = [
  {
    id: 'fortis-plus',
    name: 'Fortis+',
    url: 'https://fortisplus.org/',
    platform: 'Website',
    category: 'Practical Ministry · Free Resources',
    description:
      'Fortis+ is a practical ministry. Lots of excellent free resources.',
  },
  {
    id: 'mike-winger',
    name: 'Mike Winger',
    url: 'https://www.youtube.com/@MikeWinger',
    platform: 'YouTube & Podcasts',
    category: 'Bible, Theology & Apologetics',
    description:
      'Mike Winger offers podcasts that deal with Biblical, theological, philosophical, and societal matters. His goal is that his listeners will think Biblically about everything, and I think he does this well.',
  },
  {
    id: 'expedition-bible',
    name: 'Expedition Bible',
    url: 'https://www.youtube.com/@ExpeditionBible',
    platform: 'YouTube',
    category: 'Archaeology · Biblical Places',
    description:
      'Expedition Bible explains the places that the Bible talks about. Provides excellent visuals of what things currently, and possibly would have looked like in Biblical times.',
  },
];
