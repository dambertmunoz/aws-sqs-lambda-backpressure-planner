# AWS SQS Lambda Backpressure Planner

Throughput, retry, and DLQ planning toolkit for Lambda consumers behind AI queues.

This repository is intentionally small, but it is built like a production slice: deterministic core logic, explicit schemas, narrow AWS integration boundaries, and tests that run without cloud credentials.

## Architecture

- `src/types.ts`: Zod contracts for workload review inputs, signals, controls, and decisions.
- `src/catalog.ts`: Amazon SQS and AWS Lambda review defaults, weighted controls, and operational recommendations.
- `src/engine.ts`: deterministic risk scoring, control coverage, deduplication, and release decisioning.
- `src/bedrock.ts`: optional Bedrock adapter kept outside the core decision engine.
- `src/cli.ts`: local CLI for reviewing JSON fixtures.
- `tests/engine.test.ts`: regression tests for blocking, passing, and duplicate-signal behavior.

## Why this matters

Senior AWS AI systems fail less often because evaluation, budgets, telemetry, tenant boundaries, and rollback behavior are modeled before a Lambda or Bedrock call reaches production. This project demonstrates that habit with a compact implementation.

## Run

```bash
npm ci
npm test
npm run build
npm start -- ./sample-review.json
```

## Example Input

```json
{
  "workload": "checkout-ai-assistant",
  "objective": "Review production readiness for serverless-backpressure",
  "signals": [
    {
      "id": "sig-1",
      "source": "pre-prod-review",
      "severity": "high",
      "confidence": 0.91,
      "evidence": "Missing backpressure mitigation before launch",
      "tags": ["backpressure", "sqs"]
    }
  ]
}
```

## Design Notes

- The engine is deterministic so it can gate CI without calling AWS.
- Bedrock is treated as an advisor, not the source of truth for release decisions.
- Controls are weighted to make tradeoffs explicit and reviewable.
- Inputs are parsed at the boundary with Zod to avoid loosely shaped operational data.

## Author

Dambert Munoz

Email: [dmsantillana2705@gmail.com](mailto:dmsantillana2705@gmail.com)

## License

MIT
