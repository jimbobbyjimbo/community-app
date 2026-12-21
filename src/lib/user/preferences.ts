import { cookies } from 'next/headers';
import 'server-only';

import { DEFAULT_PREFS, type PrefType } from '@/utils/prefs';

export async function getPreference(pref: PrefType) {
  const cookieStore = await cookies();
  const prefValue = cookieStore.get(`pref-${pref}`)?.value;
  if (!prefValue) {
    return DEFAULT_PREFS[pref];
  }
  return prefValue;
}
