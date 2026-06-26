import type { Control } from './types.js';

export const PROJECT_NAME = 'aws-sqs-lambda-backpressure-planner';
export const AWS_SERVICE_FOCUS = 'Amazon SQS and AWS Lambda';
export const DOMAIN = 'serverless-backpressure';

export const DEFAULT_CONTROLS: Control[] = [
  { name: 'reserved-concurrency', weight: 30, requiredTags: ["concurrency","lambda"] },
  { name: 'dlq-policy', weight: 30, requiredTags: ["dlq","retry"] },
  { name: 'visibility-timeout', weight: 25, requiredTags: ["visibility","timeout"] },
  { name: 'poison-message-runbook', weight: 15, requiredTags: ["runbook"] }
];

export const RECOMMENDATIONS = [
  'Make the deterministic gate run in CI before deployment.',
  'Keep AWS and Bedrock calls behind adapters so tests remain fast and credential-free.',
  'Emit structured audit events for every blocked or manually reviewed workload.',
  'Review control weights during architecture reviews instead of burying them in prompts.'
];
