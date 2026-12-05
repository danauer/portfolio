// The site's menus, as drawn in the Comic Vine homepage file. Each inner list is one column of the desktop dropdown.
export const menus: { id: string; label: string; columns?: string[][]; row?: string[] }[] = [
  {
    id: 'wiki',
    label: 'Wiki',
    columns: [
      ['Characters', 'Teams', 'Publishers', 'Concepts'],
      ['Issues', 'Movies', 'Episodes', 'Creators'],
      ['Things', 'Locations', 'Volumes', 'Series'],
    ],
  },
  { id: 'new-comics', label: 'New Comics' },
  {
    id: 'forums',
    label: 'Forums',
    columns: [
      ['General Discussion', 'RPG', 'Artist Show-Off', 'Editing & Tools'],
      ['Delete/Combine Pages', 'API Developers', 'Contests', 'Quests'],
      ['Off-Topic', 'Podcast', 'Fan-Fic', 'Battles'],
      ['Bug Reporting', 'Comic Book Preview'],
    ],
  },
  { id: 'community', label: 'Community', row: ['Top Users', 'User Lists', 'Moderators', 'Activity Feed', 'Community Promos'] },
  { id: 'archives', label: 'Archives', row: ['Articles', 'Reviews', 'Videos', 'Podcasts', 'Previews'] },
];

export const accountPanels = [
  { id: 'notifications', label: 'Notifications', alert: true },
  { id: 'messages', label: 'Messages', alert: true },
  { id: 'friends', label: 'Friend Activity', alert: false },
] as const;

export type PanelId = (typeof accountPanels)[number]['id'];
