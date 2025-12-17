// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Datenerfassung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    feld_eins?: string;
    feld_zwei?: string;
  };
}

export const APP_IDS = {
  DATENERFASSUNG: '6942e3360b9ec6ba8501889b',
} as const;

// Helper Types for creating new records
export type CreateDatenerfassung = Datenerfassung['fields'];