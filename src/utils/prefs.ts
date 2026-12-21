export const SIDEBAR = ['wide', 'narrow'] as const;
export const COLOUR_SCHEMES = [
  'teal',
  'slate',
  'blue',
  'green',
  'pink',
  'purple',
  'black',
  'white',
] as const;
export const THEME_MODES = ['system', 'light', 'dark'] as const;
export const MOTION_PREFS = ['system', 'reduce', 'full'] as const;
export const FONT_SIZES = ['small', 'regular', 'large', 'extraLarge'] as const;

export const ALLOWED = {
  sidebar: SIDEBAR,
  colourScheme: COLOUR_SCHEMES,
  themeMode: THEME_MODES,
  motionPref: MOTION_PREFS,
  fontSize: FONT_SIZES,
} as const;

export type SettableKey = keyof typeof ALLOWED;

export type UserPrefs = { [K in SettableKey]: (typeof ALLOWED)[K][number] } & {
  muted: boolean;
  mutedUntil: Date | null;
};

export type PrefAction =
  | { [K in SettableKey]: { type: 'set'; key: K; value: UserPrefs[K] } }[SettableKey]
  | { type: 'mute'; until: Date | null } // null = indefinite
  | { type: 'unmute' };

export const DEFAULT_PREFS: UserPrefs = {
  sidebar: 'wide',
  colourScheme: 'slate',
  themeMode: 'system',
  motionPref: 'system',
  fontSize: 'regular',
  muted: false,
  mutedUntil: null,
};

export type PrefType =
  | 'sidebar'
  | 'colourScheme'
  | 'themeMode'
  | 'motionPref'
  | 'fontSize'
  | 'muted'
  | 'mutedUntil';

export const cookieName = (key: SettableKey) => `pref-${key}`;

export function isAllowed<K extends SettableKey>(key: K, value: unknown): value is UserPrefs[K] {
  return (ALLOWED[key] as readonly unknown[]).includes(value);
}

/** Single source of truth for state transitions (client + server). */
export function reducePrefs(state: UserPrefs, action: PrefAction): UserPrefs {
  switch (action.type) {
    case 'set':
      return { ...state, [action.key]: action.value };
    case 'mute':
      return { ...state, muted: action.until === null, mutedUntil: action.until };
    case 'unmute':
      return { ...state, muted: false, mutedUntil: null };
  }
}

export const DEFAULT_WO_SIDEBAR: Omit<UserPrefs, 'sidebar'> = {
  colourScheme: 'slate',
  themeMode: 'system',
  motionPref: 'system',
  fontSize: 'regular',
  muted: false,
  mutedUntil: null,
};
