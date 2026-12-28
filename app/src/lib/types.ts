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

/** A line someone said or wrote, as shown in the timeline. */
export interface Quote {
  text: string;
  /** "entity1" or "entity2" for the fighters, otherwise the name of whoever said it (blank if unknown). */
  speaker: string;
  /** True when the source reports what was said rather than quoting it. */
  reported?: boolean;
  /** Numbers of the rivalry's references that back this line. */
  refs?: number[];
}

/** One entry in the rivalry's reference list. */
export interface Reference {
  /** APA citation; *asterisks* mark italics. */
  citation: string;
  url?: string;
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
  quotes?: Quote[]; // attributed quotes; replaces direct_quotes when present
  move?: string; // named move, only for the blows that turned the rivalry
  refs?: number[]; // references backing the description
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
  references?: Reference[]; // numbered from 1 in this order
}
