import { Template, TemplateCategory } from '@/types';

export const templateCategories: TemplateCategory[] = [
  { id: 'social', name: 'Sociala medier', count: 245 },
  { id: 'business', name: 'Företag', count: 180 },
  { id: 'personal', name: 'Personligt', count: 156 },
  { id: 'education', name: 'Utbildning', count: 89 },
  { id: 'marketing', name: 'Marknadsföring', count: 203 },
  { id: 'events', name: 'Evenemang', count: 112 },
];

export const mockTemplates: Template[] = [
  {
    id: '1',
    title: 'Modern Instagram Post',
    thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMDgwIiB2aWV3Qm94PSIwIDAgMTA4MCAxMDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMDgwIiBmaWxsPSJ1cmwoI3BhaW50MF9saW5lYXJfMV8xKSIvPgo8dGV4dCB4PSI1NDAiIHk9IjUwMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjQ4IiBmaWxsPSJ3aGl0ZSIgZm9udC13ZWlnaHQ9ImJvbGQiPk1PREVSTIEQ2hfPjx0ZXh0IHg9IjU0MCIgeT0iNTgwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IndoaXRlIiBvcGFjaXR5PSIwLjkiPkluc3RhZ3JhbSBQb3N0PC90ZXh0Pgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJwYWludDBfbGluZWFyXzFfMSIgeDE9IjAiIHkxPSIwIiB4Mj0iMTA4MCIgeTI9IjEwODAiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj4KPHN0b3Agc3RvcC1jb2xvcj0iIzY2NjZGRiIvPgo8c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNGRjY2RkYiLz4KPC9saW5lYXJHcmFkaWVudD4KPC9kZWZzPgo8L3N2Zz4K',
    category: templateCategories[0],
    tags: ['modern', 'gradient', 'instagram'],
    dimensions: { width: 1080, height: 1080 }
  },
  {
    id: '2',
    title: 'Business Quote Card',
    thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMDgwIiB2aWV3Qm94PSIwIDAgMTA4MCAxMDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMDgwIiBmaWxsPSIjMUYyOTM3Ii8+CjxyZWN0IHg9IjEwMCIgeT0iMTAwIiB3aWR0aD0iODgwIiBoZWlnaHQ9Ijg4MCIgcng9IjIwIiBmaWxsPSIjRkZGRkZGIi8+Cjx0ZXh0IHg9IjU0MCIgeT0iNDgwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iNDIiIGZpbGw9IiMxRjI5MzciIGZvbnQtd2VpZ2h0PSJib2xkIj4iSU5TUElSQVRJT048L3RleHQ+Cjx0ZXh0IHg9IjU0MCIgeT0iNTQwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iNDIiIGZpbGw9IiMxRjI5MzciIGZvbnQtd2VpZ2h0PSJib2xkIj5RVU9URSI8L3RleHQ+Cjx0ZXh0IHg9IjU0MCIgeT0iNjIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM2NzY3NjciPkJ1c2luZXNzIEluc3BpcmF0aW9uPC90ZXh0Pgo8L3N2Zz4K',
    category: templateCategories[1],
    tags: ['quote', 'business', 'inspiration'],
    isPremium: true,
    dimensions: { width: 1080, height: 1080 }
  },
  {
    id: '3',
    title: 'Product Showcase',
    thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMDgwIiB2aWV3Qm94PSIwIDAgMTA4MCAxMDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMDgwIiBmaWxsPSJ1cmwoI3BhaW50MF9saW5lYXJfM18zKSIvPgo8Y2lyY2xlIGN4PSI1NDAiIGN5PSI0MDAiIHI9IjEyMCIgZmlsbD0id2hpdGUiIG9wYWNpdHk9IjAuMiIvPgo8dGV4dCB4PSI1NDAiIHk9IjY4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjM2IiBmaWxsPSJ3aGl0ZSIgZm9udC13ZWlnaHQ9ImJvbGQiPlBST0RVS1Q8L3RleHQ+Cjx0ZXh0IHg9IjU0MCIgeT0iNzQwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMzYiIGZpbGw9IndoaXRlIiBmb250LXdlaWdodD0iYm9sZCI+U0hPV0NBU0U8L3RleHQ+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9InBhaW50MF9saW5lYXJfM18zIiB4MT0iMCIgeTE9IjAiIHgyPSIxMDgwIiB5Mj0iMTA4MCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgo8c3RvcCBzdG9wLWNvbG9yPSIjRkY2NTAwIi8+CjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0ZGMzMzMyIvPgo8L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+Cjwvc3ZnPgo=',
    category: templateCategories[4],
    tags: ['product', 'showcase', 'marketing'],
    dimensions: { width: 1080, height: 1080 }
  },
  {
    id: '4',
    title: 'Fashion Editorial',
    thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMzUwIiB2aWV3Qm94PSIwIDAgMTA4MCAxMzUwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMzUwIiBmaWxsPSIjMDAwMDAwIi8+CjxyZWN0IHg9IjEwMCIgeT0iMTAwIiB3aWR0aD0iODgwIiBoZWlnaHQ9IjYwMCIgZmlsbD0iI0Y1RjVGNSIvPgo8dGV4dCB4PSI1NDAiIHk9IjkwMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjQ4IiBmaWxsPSJ3aGl0ZSIgZm9udC13ZWlnaHQ9ImJvbGQiPkZBU0hJT048L3RleHQ+Cjx0ZXh0IHg9IjU0MCIgeT0iOTgwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IndoaXRlIj5FZGl0b3JpYWwgRGVzaWduPC90ZXh0Pgo8L3N2Zz4K',
    category: templateCategories[2],
    tags: ['fashion', 'editorial', 'magazine'],
    isPremium: true,
    dimensions: { width: 1080, height: 1350 }
  },
  {
    id: '5',
    title: 'Event Announcement',
    thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMDgwIiB2aWV3Qm94PSIwIDAgMTA4MCAxMDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMDgwIiBmaWxsPSJ1cmwoI3BhaW50MF9yYWRpYWxfNV81KSIvPgo8cmVjdCB4PSIyMDAiIHk9IjQwMCIgd2lkdGg9IjY4MCIgaGVpZ2h0PSIyODAiIHJ4PSIyMCIgZmlsbD0id2hpdGUiIG9wYWNpdHk9IjAuOSIvPgo8dGV4dCB4PSI1NDAiIHk9IjUyMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjM2IiBmaWxsPSIjMTExMTExIiBmb250LXdlaWdodD0iYm9sZCI+RVZFTlQ8L3RleHQ+Cjx0ZXh0IHg9IjU0MCIgeT0iNTgwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IiM2NjY2NjYiPkFubm91bmNlbWVudDwvdGV4dD4KPGRlZnM+CjxyYWRpYWxHcmFkaWVudCBpZD0icGFpbnQwX3JhZGlhbF81XzUiIGN4PSIwIiBjeT0iMCIgcj0iMSIgZ3JhZGllbnRVbml0cz0ib2JqZWN0Qm91bmRpbmdCb3giPgo8c3RvcCBzdG9wLWNvbG9yPSIjNDMzMUZGIi8+CjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzMzMTFGRiIvPgo8L3JhZGlhbEdyYWRpZW50Pgo8L2RlZnM+Cjwvc3ZnPgo=',
    category: templateCategories[5],
    tags: ['event', 'announcement', 'business'],
    dimensions: { width: 1080, height: 1080 }
  },
  {
    id: '6',
    title: 'Minimalist Quote',
    thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMDgwIiB2aWV3Qm94PSIwIDAgMTA4MCAxMDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cmVjdCB3aWR0aD0iMTA4MCIgaGVpZ2h0PSIxMDgwIiBmaWxsPSIjRkZGRkZGIi8+CjxsaW5lIHgxPSIzMDAiIHkxPSI0MDAiIHgyPSI3ODAiIHkyPSI0MDAiIHN0cm9rZT0iIzMzMzMzMyIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjx0ZXh0IHg9IjU0MCIgeT0iNTIwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMzYiIGZpbGw9IiMzMzMzMzMiIGZvbnQtd2VpZ2h0PSIzMDAiPiJNaW5pbWFsaXNtPC90ZXh0Pgo8dGV4dCB4PSI1NDAiIHk9IjU4MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjM2IiBmaWxsPSIjMzMzMzMzIiBmb250LXdlaWdodD0iMzAwIj5pcyBrZXkiPC90ZXh0Pgo8bGluZSB4MT0iMzAwIiB5MT0iNjgwIiB4Mj0iNzgwIiB5Mj0iNjgwIiBzdHJva2U9IiMzMzMzMzMiIHN0cm9rZS13aWR0aD0iMiIvPgo8L3N2Zz4K',
    category: templateCategories[2],
    tags: ['quote', 'minimalist', 'simple'],
    dimensions: { width: 1080, height: 1080 }
  }
];