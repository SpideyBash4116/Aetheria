export type Element = 'Earth' | 'Water' | 'Fire' | 'Air' | 'Life';

export interface Moon {
  id: string;
  name: string;
  age: number; // 0-3, at 3 it becomes a sphere
  size: number;
  color: string;
  orbitRadius: number;
  angle: number;
}

export interface Civilization {
  name: string;
  description: string;
  traits: string[];
  population: number;
  techLevel: number;
}

export interface WorldState {
  age: number;
  population: number;
  temperature: number; // -100 to 100
  humidity: number; // 0 to 100
  stability: number; // 0 to 100
  biomes: string[];
  civilizationLevel: 'Primordial' | 'Tribal' | 'Industrial' | 'Celestial' | 'Void';
  civilizations: Civilization[];
  moons: Moon[];
  lastEvent: string;
}

export interface DivineAction {
  type: 'Bless' | 'Smite' | 'Nurture' | 'Corrupt' | 'Evolve' | 'CreateLife' | 'LaunchObject';
  element: Element;
  target?: 'Asteroid' | 'Moonlet' | 'Planetesimal';
  description: string;
}

export interface ChronicleEntry {
  id: string;
  age: number;
  event: string;
  consequence: string;
  revelation: string;
}
