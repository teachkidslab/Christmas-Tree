export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface Particle extends Point3D {
  baseX: number;
  baseY: number;
  baseZ: number;
  color: string;
  size: number;
  isLight: boolean; // Is this particle a garland light?
  flashOffset: number; // For blinking effect
}

export interface TreeTheme {
  name: string;
  colors: string[];
  message?: string;
}

export enum AnimationState {
  Idle,
  Generating,
  Error,
}

export type GarlandMode = 'classic' | 'solid' | 'rainbow' | 'twinkle';
