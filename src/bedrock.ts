import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';
import type { ReviewDecision } from './types.js';

export interface BedrockAdvisorOptions {
  region?: string;
  modelId?: string;
  client?: BedrockRuntimeClient;
}

export function buildAdvisorPrompt(decision: ReviewDecision): string {
  return [
    'You are reviewing an AWS AI workload for Amazon SQS and AWS Lambda.',
    'Return three concise mitigations that reduce operational risk.',
    'Do not override the deterministic release decision.',
    JSON.stringify({
      workload: decision.workload,
      decision: decision.decision,
      riskScore: decision.riskScore,
      controlCoverage: decision.controlCoverage,
      topFindings: decision.findings.slice(0, 3)
    })
  ].join('\n');
}

export async function requestBedrockAdvice(decision: ReviewDecision, options: BedrockAdvisorOptions = {}): Promise<string> {
  const client = options.client ?? new BedrockRuntimeClient({ region: options.region ?? process.env.AWS_REGION ?? 'us-east-1' });
  const command = new ConverseCommand({
    modelId: options.modelId ?? process.env.BEDROCK_MODEL_ID ?? 'anthropic.claude-3-haiku-20240307-v1:0',
    messages: [
      {
        role: 'user',
        content: [{ text: buildAdvisorPrompt(decision) }]
      }
    ]
  });
  const response = await client.send(command);
  const blocks = response.output?.message?.content ?? [];
  return blocks.map((block: { text?: string }) => block.text ?? '').join('').trim();
}
