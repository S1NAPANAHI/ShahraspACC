import { invoke } from './invoke';

/** A single persisted setting keyed by (key, profile_id). */
export interface Setting {
  key: string;
  value: string;
  profile_id: string;
  updated_at: string;
}

/** Read a single setting by key for a profile. Resolves null if absent. */
export function getSetting(key: string, profileId: string): Promise<Setting | null> {
  return invoke('get_setting', { key, profile_id: profileId });
}

/** Upsert (create-or-replace) a setting value for a profile. */
export function setSetting(key: string, value: string, profileId: string): Promise<Setting> {
  return invoke('set_setting', { key, value, profile_id: profileId });
}

/** Read all settings for a profile, optionally filtered by section key-prefix. */
export function getSectionSettings(profileId: string, section?: string): Promise<Setting[]> {
  return invoke('get_section_settings', { profile_id: profileId, section });
}
