import { invoke } from './invoke';

export async function setProfileModules(profileId: string, modules: string[]): Promise<void> {
  return invoke<void>('set_profile_modules', { profile_id: profileId, modules });
}
