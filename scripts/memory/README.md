# Memory Benchmarks

Memory usage monitoring tools for repomix.

## Setup

```bash
cd scripts/memory
npm install
```

## Quick Start

```bash
# Quick memory leak check
npm run test

# Detailed analysis
npm run test:full
```

## Available Scripts

- `npm run test` - Fast leak detection (100 iterations)
- `npm run test:continuous` - Continuous monitoring  
- `npm run test:full` - Comprehensive analysis with reports

## Understanding Results

- **Heap Memory**: JavaScript objects (should stabilize)
- **RSS Memory**: Total process memory (watch for growth > 100%)

Look for consistent upward trends that indicate memory leaks.
