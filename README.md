# FirePath-Core

A comprehensive FIRE (Financial Independence, Retire Early) calculator with 8 withdrawal strategy models, Monte Carlo simulation, and a delta engine for real-time sensitivity analysis.

## Features

- **8 Withdrawal Strategies**
  - Ben Gen's 4% Rule
  - Conservative 3% Rule
  - Fixed Dollar
  - Fixed Percentage
  - Floor & Upside
  - Guardrails (Guyton-Klinger)
  - Variable Percentage Withdrawal (VPW)
  - CAPE-Based Dynamic Withdrawal

- **Monte Carlo Simulation** — Reproducible runs with seeded PRNG and configurable return distributions
- **Delta Engine** — Real-time sensitivity analysis showing how changes in inputs affect outcomes
- **SSA Actuarial Table** — Life expectancy estimates for planning horizon
- **Single-file UI** — Everything bundled into one HTML file for easy deployment

## Getting Started

```bash
# Clone the repo
git clone https://github.com/sandseb123/FirePath-Core.git
cd FirePath-Core

# Install dev dependencies (for tests)
npm install

# Run tests
npm test

# Build (bundles fire_math.js into fire_calculator.html)
node build.js
```

## Usage

Open `fire_calculator.html` in any browser. No server required.

## Project Structure

```
fire_math.js           # Pure calculation engine (no DOM dependencies)
fire_calculator.html   # Self-contained UI with bundled engine
build.js               # Build script to bundle fire_math.js into HTML
package.json           # Dev dependencies (Jest for testing)
tests/                 # 11 test suites covering all strategies
```

## Tests

```bash
npm test
```

Covers all 8 withdrawal models, Monte Carlo simulation, core calculations, and end-to-end workflows.

## License

MIT
