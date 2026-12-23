'use client';

import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useMemo,
  useOptimistic,
  useState,
  type ReactNode,
} from 'react';

import { updatePrefs } from '@/actions/auth/user-prefs';
import { reducePrefs, type DisplayPrefs, type SetAction, type SettableKey } from '@/utils/prefs';

type PrefContextValue = DisplayPrefs & {
  set: <K extends SettableKey>(key: K, value: DisplayPrefs[K]) => void;
};

const UserPrefContext = createContext<PrefContextValue | null>(null);

export function UserProvider({
  initialPrefs,
  children,
}: {
  initialPrefs: DisplayPrefs;
  children: ReactNode;
}) {
  const [prefs, setPrefs] = useState(initialPrefs); // confirmed
  const [optimisticPrefs, applyOptimistic] = useOptimistic(prefs, reducePrefs); // displayed

  const value = useMemo<PrefContextValue>(() => {
    const dispatch = (action: SetAction) => {
      startTransition(async () => {
        applyOptimistic(action);
        try {
          const res = await updatePrefs(action);
          if (res.ok) {
            // State updates after `await` need their own transition
            startTransition(() => setPrefs((p) => reducePrefs(p, action)));
          } else {
            console.error(res.error); // TODO: toast
          }
        } catch (err) {
          console.error(err); // TODO: toast. The optimistic value reverts automatically.
        }
      });
    };

    return {
      ...optimisticPrefs,
      set: (key, value) => dispatch({ type: 'set', key, value } as SetAction),
    };
  }, [optimisticPrefs, applyOptimistic]);

  // Keep <html> in sync on change (initial values are set server-side)
  const { colourScheme, themeMode, motionPref, fontSize } = optimisticPrefs;
  useEffect(() => {
    Object.assign(document.documentElement.dataset, {
      colourScheme,
      themeMode,
      motionPref,
      fontSize,
    });
  }, [colourScheme, themeMode, motionPref, fontSize]);

  return <UserPrefContext.Provider value={value}>{children}</UserPrefContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(UserPrefContext);
  if (!ctx) throw new Error('usePrefs must be used inside <UserPrefsProvider>');
  return ctx;
}
