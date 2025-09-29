
export const IMG = {
  Tower_London: require('../assets/Tower_London.png'),
  Stonehenge: require('../assets/Stonehenge.png'),
  Edinburgh_Castle: require('../assets/Edinburgh_Castle.png'),
  Lake_District_National_Park: require('../assets/Lake_District_National_Park.png'),
  Giants_Causeway: require('../assets/Giants_Causeway.png'),
  Snowdonia_National_Park: require('../assets/Snowdonia_National_Park.png'),
  West_End_Theatres: require('../assets/West_End_Theatres.png'),
  Blackpool_Pleasure_Beach: require('../assets/Blackpool_Pleasure_Beach.png'),
  Madame_Tussauds_London: require('../assets/Madame_Tussauds_London.png'),
} as const;

export type ImageKey = keyof typeof IMG;

export function resolveImage(source?: string | null): any | undefined {
  if (!source) return undefined;
  if ((IMG as any)[source]) return (IMG as any)[source];
  if (/^(https?:|file:|content:)/i.test(source)) return { uri: source };
  return undefined; 
}
