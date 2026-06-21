// Hand-written types that mirror the migration schema.
// Re-generate with `supabase gen types typescript --project-id <ref>` once you
// have a SUPABASE_ACCESS_TOKEN, and replace this file with the output.

export type Complexity = "Low" | "Medium" | "High";

// The [key: string]: unknown index signature is required so this type satisfies
// GenericTable.Row (Record<string, unknown>) in @supabase/postgrest-js v2+.
export interface ReconciliationEstimate {
  [key: string]: unknown;
  id: string;
  user_id: string;
  name: string | null;
  deals_per_year: number;
  avg_ledger_pages: number;
  source_language_complexity: Complexity;
  capital_per_deal_usd: number;
  analyst_hours_per_deal: number;
  weeks_of_delay_per_deal: number;
  annual_hours_lost: number;
  annual_dead_capital_usd: number;
  created_at: string;
  updated_at: string;
}

type EstimateInsert = Omit<ReconciliationEstimate, "id" | "created_at" | "updated_at">;
type EstimateUpdate = Partial<Omit<ReconciliationEstimate, "id" | "user_id" | "created_at">>;

export type Database = {
  public: {
    Tables: {
      reconciliation_estimates: {
        Row: ReconciliationEstimate;
        Insert: EstimateInsert;
        Update: EstimateUpdate;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { complexity: Complexity };
    CompositeTypes: { [_ in never]: never };
  };
};
