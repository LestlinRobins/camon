export interface Scene {
  id: string;
  sceneNumber: string;
  description: string;
  time: string; // HH:MM (24-hour)
}

export interface CastMember {
  id: string;
  name: string;
  character: string;
  callTime: string; // HH:MM (24-hour)
}

export interface CallSheet {
  title: string;
  date: string; // YYYY-MM-DD
  location: string;
  generalCallTime: string; // HH:MM (24-hour)
  scenes: Scene[];
  cast: CastMember[];
}

export type TimelineItemKind = 'general' | 'cast' | 'scene';

export interface TimelineItem {
  id: string;
  kind: TimelineItemKind;
  time: string; // HH:MM
  label: string;
  title: string;
  subtitle?: string;
}

export interface PrintDetails {
  productionCompany: string;
  director: string;
  setContact: string;
  notes: string;
}
