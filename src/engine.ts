import { DEFAULT_CONTROLS, PROJECT_NAME, RECOMMENDATIONS } from './catalog.js';
import { ReviewInputSchema, type Control, type ControlResult, type Finding, type ReviewDecision, type ReviewInput, type WorkloadSignal } from './types.js';

export const severityScore = { low: 15, medium: 45, high: 75, critical: 95 } as const;

function uniqueSignals(signals: WorkloadSignal[]): WorkloadSignal[] {
  const seen = new Set<string>();
  return signals.filter((signal) => {
    if (seen.has(signal.id)) return false;
    seen.add(signal.id);
    return true;
  });
}

function signalToFinding(signal: WorkloadSignal): Finding {
  const base = severityScore[signal.severity];
  const confidenceAdjusted = Math.round(base * signal.confidence);
  const tagPenalty = signal.tags.length === 0 ? 10 : 0;

  return {
    signalId: signal.id,
    severity: signal.severity,
    score: Math.min(100, confidenceAdjusted + tagPenalty),
    source: signal.source,
    evidence: signal.evidence,
    tags: [...signal.tags].sort()
  };
}

function evaluateControls(controls: Control[], findings: Finding[]): ControlResult[] {
  const tags = new Set(findings.flatMap((finding) => finding.tags));

  return controls.map((control) => {
    const matchedTags = control.requiredTags.filter((tag) => tags.has(tag));
    return {
      name: control.name,
      weight: control.weight,
      covered: matchedTags.length > 0,
      matchedTags
    };
  });
}

function coverageScore(results: ControlResult[]): number {
  const total = results.reduce((sum, result) => sum + result.weight, 0);
  const covered = results.filter((result) => result.covered).reduce((sum, result) => sum + result.weight, 0);
  return total === 0 ? 0 : Math.round((covered / total) * 100);
}

function riskScore(findings: Finding[], controlCoverage: number): number {
  const maxFinding = Math.max(...findings.map((finding) => finding.score));
  const averageFinding = findings.reduce((sum, finding) => sum + finding.score, 0) / findings.length;
  const uncoveredPenalty = Math.max(0, 100 - controlCoverage) * 0.28;
  return Math.min(100, Math.round(maxFinding * 0.55 + averageFinding * 0.25 + uncoveredPenalty));
}

function decide(score: number): ReviewDecision['decision'] {
  if (score >= 70) return 'block';
  if (score >= 45) return 'review';
  return 'pass';
}

export function reviewWorkload(input: ReviewInput): ReviewDecision {
  const parsed = ReviewInputSchema.parse(input);
  const signals = uniqueSignals(parsed.signals);
  const findings = signals.map(signalToFinding).sort((a, b) => b.score - a.score);
  const controls = evaluateControls(parsed.controls ?? DEFAULT_CONTROLS, findings);
  const controlCoverage = coverageScore(controls);
  const score = riskScore(findings, controlCoverage);

  return {
    project: PROJECT_NAME,
    workload: parsed.workload,
    objective: parsed.objective,
    decision: decide(score),
    riskScore: score,
    controlCoverage,
    findings,
    controls,
    recommendations: RECOMMENDATIONS
  };
}
