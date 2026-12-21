'use client';

import { Menu } from '@base-ui/react';

import { signout } from '@/actions/auth/authentication';

export function SignOut() {
  async function handleSignOut() {
    await signout();
  }

  return (
    <Menu.Item
      onClick={() => handleSignOut()}
      className="cursor-pointer bg-transparent px-3 py-1 text-sm/6 font-medium transition duration-200 ease-out hover:bg-black/10"
    >
      Sign Out
    </Menu.Item>
  );
}
