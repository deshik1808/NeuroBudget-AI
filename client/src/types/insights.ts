export type InsightSeverity = 'info' | 'warning' | 'success';

export type InsightType = 'insight' | 'forecast' | 'suggestion' | 'subscription';

export interface InsightCTA {
  label: string;
  action: string;
}

export interface InsightCard {
  type: InsightType;
  title: string;
  text: string;
  cta?: InsightCTA;
  severity: InsightSeverity;
}
