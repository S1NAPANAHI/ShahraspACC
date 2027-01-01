import { invoke } from './invoke';

export async function rialToToman(rials: number): Promise<number> {
  return invoke<number>('rial_to_toman', { rials });
}

export async function tomanToRial(tomans: number): Promise<number> {
  return invoke<number>('toman_to_rial', { tomans });
}
