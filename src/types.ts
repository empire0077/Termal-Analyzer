export type RiskLevel = "Normal" | "Medium" | "High" | "Critical";

export interface CoordinatePercent {
  x: number;
  y: number;
}

export interface HotspotSpot {
  componentName: string;
  measuredTempCelsius: number;
  referenceTempCelsius: number;
  tempDifferenceCelsius: number;
  coordinatePercent: CoordinatePercent;
  severityDescription: string;
}

export interface Recommendation {
  action: string;
  timeframe: string;
  safetyPrecaution: string;
}

export interface HotspotReport {
  riskLevel: RiskLevel;
  generalAssessment: string;
  spots: HotspotSpot[];
  keyIssues: string[];
  recommendations: Recommendation[];
}

export interface HistoryItem {
  id: string;
  fileName: string;
  uploadedAt: string;
  imageBase64: string; // Keep base64 for re-displaying in active session
  report: HotspotReport;
}

export interface PresetSample {
  id: string;
  title: string;
  description: string;
  imageUrl: string; // Can be a simulated custom SVG / Gradient
  report: HotspotReport;
}
