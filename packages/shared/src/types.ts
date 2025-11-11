export type ElementalPath = 'Offense' | 'Control' | 'Survivability' | 'Utility';

export type Stats = {
  hp: number;
  shield: number;
  stamina: number;
  moveSpeed: number;
  fireRate: number;
  reload: number;
  critChance: number;
  critDamage: number;
  firePower: number;
  icePower: number;
  voltPower: number;
  dashCharges: number;
  cdr: number;
};

export type SkillRequirement = {
  nodeId: string;
  rank: number;
};

export type SkillNode = {
  id: string;
  key: string;
  path: ElementalPath;
  maxRank: number;
  description: string;
  requires: SkillRequirement[];
  perRank: Partial<Stats> & { notes?: string };
  synergies?: string[];
  gateKey?: string;
};

export type Drop = {
  itemKey: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  affixes: Record<string, number>;
};

export type Vector2 = {
  x: number;
  y: number;
};

export const zeroVector = (): Vector2 => ({ x: 0, y: 0 });
