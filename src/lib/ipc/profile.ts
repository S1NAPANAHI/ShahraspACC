import { invokeStruct } from './invokeStruct';

export async function setProfileModules(profileId: string, modules: string[]): Promise<void> {
  // `set_profile_modules` takes a single struct parameter, so Tauri expects the
  // payload under the `input` key: { input: { profile_id, modules } }.
  return invokeStruct<void>('set_profile_modules', { profile_id: profileId, modules });
}
