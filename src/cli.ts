import { readFileSync } from 'node:fs';
import { reviewWorkload } from './engine.js';

const inputPath = process.argv[2];

if (!inputPath) {
  console.error('Usage: npm start -- ./review.json');
  process.exit(1);
}

const input = JSON.parse(readFileSync(inputPath, 'utf8'));
const decision = reviewWorkload(input);
console.log(JSON.stringify(decision, null, 2));
