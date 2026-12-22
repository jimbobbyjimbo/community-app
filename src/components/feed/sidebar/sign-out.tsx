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

export function SignOutMobile() {
  async function handleSignOut() {
    await signout();
  }

  return (
    <button
      type="button"
      onClick={() => handleSignOut()}
      className="flex w-full cursor-pointer items-center justify-start gap-x-1 rounded-sm bg-transparent p-1 font-medium text-zinc-600 transition-all duration-200 ease-in-out hover:bg-zinc-300 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
    >
      Sign Out
    </button>
  );
}
