import { z } from 'zod';

export const SignalSeveritySchema = z.enum(['low', 'medium', 'high', 'critical']);

export const WorkloadSignalSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  severity: SignalSeveritySchema,
  confidence: z.number().min(0).max(1),
  evidence: z.string().min(1),
  tags: z.array(z.string().min(1)).default([]),
  metadata: z.record(z.unknown()).default({})
});

export const ControlSchema = z.object({
  name: z.string().min(1),
  weight: z.number().min(1).max(100),
  requiredTags: z.array(z.string().min(1))
});

export const ReviewInputSchema = z.object({
  workload: z.string().min(1),
  objective: z.string().min(1),
  signals: z.array(WorkloadSignalSchema).min(1),
  controls: z.array(ControlSchema).optional()
});

export type SignalSeverity = z.infer<typeof SignalSeveritySchema>;
export type WorkloadSignal = z.infer<typeof WorkloadSignalSchema>;
export type WorkloadSignalInput = z.input<typeof WorkloadSignalSchema>;
export type Control = z.infer<typeof ControlSchema>;
export type ReviewInput = z.input<typeof ReviewInputSchema>;
export type ParsedReviewInput = z.infer<typeof ReviewInputSchema>;

export interface ControlResult {
  name: string;
  weight: number;
  covered: boolean;
  matchedTags: string[];
}

export interface Finding {
  signalId: string;
  severity: SignalSeverity;
  score: number;
  source: string;
  evidence: string;
  tags: string[];
}

export interface ReviewDecision {
  project: string;
  workload: string;
  objective: string;
  decision: 'pass' | 'review' | 'block';
  riskScore: number;
  controlCoverage: number;
  findings: Finding[];
  controls: ControlResult[];
  recommendations: string[];
}
