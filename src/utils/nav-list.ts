import { FloppyDisk, House, Users, UsersCrown } from '@/components/icons';

export const NAVIGATION = [
  { name: 'Feed', href: '/feed', icon: House },
  { name: 'Drafts', href: '/drafts', icon: FloppyDisk },
  { name: 'Following', href: '/following', icon: Users },
  { name: 'Followers', href: '/followers', icon: UsersCrown },
];

export const ACCOUNT_MENU = [
  { name: 'My Profile', href: '/feed/account?opt=profile' },
  { name: 'Preferences', href: '/feed/account?opt=preferences' },
  { name: 'Security', href: '/feed/account?opt=security' },
];
