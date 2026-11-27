export interface Image {
  url: string;
  thumbnail_url: string;
  source: string;
  title: string;
  license: string;
  attribution: string;
}

export interface Entity {
  id: string;
  label: string;
  description: string;
  birth_date: string;
  death_date: string;
  occupation: string[];
  nationality: string;
  images?: Image[];
}

export interface TimelineEvent {
  date: string;
  event_type: string;
  description: string;
  entity_id: string | "both";
  rivalry_relevance: string;
  direct_quotes: string[];
  sources: any[]; // We can refine this if needed
  source_count: number;
  confidence: number;
  has_multiple_sources: boolean;
  has_primary_source: boolean;
  damage?: number; // overrides the damage implied by rivalry_relevance
  target?: "entity1" | "entity2" | "both"; // overrides who takes the hit
}

export interface RivalryData {
  entity1: Entity;
  entity2: Entity;
  rivalry_exists: boolean;
  rivalry_score: number;
  rivalry_period_start: string;
  rivalry_period_end: string;
  summary: string;
  timeline: TimelineEvent[];
  // Include other fields as needed based on analysis.json
}
