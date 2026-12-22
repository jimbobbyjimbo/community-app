import { FloppyDisk, House, Users, UsersCrown } from '@/components/icons';

export const NAVIGATION = [
  { name: 'Feed', href: '/feed', icon: House },
  { name: 'Drafts', href: '/feed/drafts', icon: FloppyDisk },
  { name: 'Following', href: '/feed/following', icon: Users },
  { name: 'Followers', href: '/feed/followers', icon: UsersCrown },
];

export const ACCOUNT_MENU = [
  { name: 'My Profile', href: '/feed/account?opt=profile' },
  { name: 'Preferences', href: '/feed/account?opt=preferences' },
  { name: 'Security', href: '/feed/account?opt=security' },
];
