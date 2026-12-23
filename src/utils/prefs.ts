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

export const PREFS_COOKIE = 'prefs';
export type DisplayPrefs = Pick<UserPrefs, SettableKey>;

export function isAllowed<K extends SettableKey>(key: K, value: unknown): value is UserPrefs[K] {
  return (ALLOWED[key] as readonly unknown[]).includes(value);
}

export function parsePrefs(raw?: string): DisplayPrefs | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    const keys = Object.keys(ALLOWED) as SettableKey[];
    return keys.every((k) => isAllowed(k, data?.[k])) ? data : null;
  } catch {
    return null;
  }
}

/** Single source of truth for state transitions (client + server). */
export function reducePrefs(state: DisplayPrefs, action: SetAction): DisplayPrefs {
  return { ...state, [action.key]: action.value };
}

export type SetAction = Extract<PrefAction, { type: 'set' }>;

export const DEFAULT_PREFS: DisplayPrefs = {
  sidebar: 'wide',
  colourScheme: 'slate',
  themeMode: 'system',
  motionPref: 'system',
  fontSize: 'regular',
};
