/**
 * Centralized Route & Navigation Registry
 * Organizes authenticated features into 5 primary categories + account menu
 * and public routes, powering GlassTabs, breadcrumbs, and mobile nav.
 */
export const AUTH_CATEGORIES = [
  {
    id: 'command',
    label: 'Command Center',
    path: '/dashboard',
    children: [
      { label: 'HQ Overview', path: '/dashboard' },
      { label: 'Analytics', path: '/analytics' }
    ]
  },
  {
    id: 'quests',
    label: 'Quests',
    path: '/quests',
    children: [
      { label: 'Quest Hub', path: '/quests' },
      { label: 'Challenges', path: '/challenges' },
      { label: 'Create Challenge', path: '/challenges/create' }
    ]
  },
  {
    id: 'growth',
    label: 'Growth',
    path: '/study',
    children: [
      { label: 'Study & Focus', path: '/study' },
      { label: 'Workouts', path: '/workouts' },
      { label: 'Habits', path: '/habits' },
      { label: 'Mental Wellness', path: '/mental' }
    ]
  },
  {
    id: 'realm',
    label: 'Hunter Realm',
    path: '/dungeons',
    children: [
      { label: 'Dungeons', path: '/dungeons' },
      { label: 'Boss Battles', path: '/boss' },
      { label: 'Shadow Army', path: '/shadows' },
      { label: 'Skill Tree', path: '/skills' },
      { label: 'Inventory', path: '/inventory' }
    ]
  },
  {
    id: 'community',
    label: 'Community',
    path: '/guilds',
    children: [
      { label: 'Guilds', path: '/guilds' },
      { label: 'Leaderboards', path: '/leaderboard' }
    ]
  }
];

export const ACCOUNT_ROUTES = [
  { label: 'Hunter Profile', path: '/profile' },
  { label: 'Achievements', path: '/achievements' },
  { label: 'Settings', path: '/settings' },
  { label: 'Membership Tiers', path: '/pricing' },
  { label: 'Contact & Support', path: '/contact' }
];

export const PUBLIC_NAV_ITEMS = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'pricing', label: 'Pricing', path: '/pricing' },
  { id: 'contact', label: 'Contact', path: '/contact' }
];

export function resolveActiveCategory(pathname) {
  for (const cat of AUTH_CATEGORIES) {
    if (cat.path === pathname) return cat;
    if (cat.children.some((c) => pathname === c.path || pathname.startsWith(c.path + '/'))) {
      return cat;
    }
  }
  return null;
}

export function resolveBreadcrumbs(pathname) {
  if (pathname === '/' || pathname === '/dashboard') return [];
  const cat = resolveActiveCategory(pathname);
  if (cat) {
    const sub = cat.children.find((c) => pathname === c.path || pathname.startsWith(c.path + '/'));
    const crumbs = [
      { label: 'Command Center', path: '/dashboard' },
      { label: cat.label, path: cat.path }
    ];
    if (sub && sub.path !== cat.path) {
      crumbs.push({ label: sub.label, path: sub.path });
    }
    if (pathname.startsWith('/challenges/') && pathname !== '/challenges/create') {
      crumbs.push({ label: 'Challenge Detail', path: pathname });
    }
    return crumbs;
  }
  const acc = ACCOUNT_ROUTES.find((a) => pathname === a.path);
  if (acc) {
    return [
      { label: 'Command Center', path: '/dashboard' },
      { label: acc.label, path: acc.path }
    ];
  }
  return [];
}
