import { invokeStruct } from './invokeStruct';

export async function rialToToman(rials: number): Promise<number> {
  return invokeStruct<number>('rial_to_toman', { rials });
}

export async function tomanToRial(tomans: number): Promise<number> {
  return invokeStruct<number>('toman_to_rial', { tomans });
}
