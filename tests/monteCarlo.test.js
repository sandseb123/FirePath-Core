const { monteCarloSimulation } = require('../fire_math');

describe('Monte Carlo Simulation', () => {
  const baseInputs = {
    withdrawalModel: 'bengen4',
    taxRate: 0,
    socialSecurity: 0,
    otherIncome: 0,
    annualSpending: 60000,
    nominalReturn: 0.07,
    inflation: 0.03,
    retirementDuration: 30,
    returnStdDev: 0.15,
    monteCarloRuns: 1000, // fewer for test speed
    randomSeed: 42,
  };

  test('returns success rate between 0 and 1', () => {
    const result = monteCarloSimulation(baseInputs);
    expect(result.successRate).toBeGreaterThanOrEqual(0);
    expect(result.successRate).toBeLessThanOrEqual(1);
  });

  test('runs the specified number of simulations', () => {
    const result = monteCarloSimulation(baseInputs);
    expect(result.runs).toBe(1000);
    expect(result.successes + result.failCount).toBe(1000);
  });

  test('produces p10, p50, p90 bands of correct length', () => {
    const result = monteCarloSimulation(baseInputs);
    expect(result.p10.length).toBe(30);
    expect(result.p50.length).toBe(30);
    expect(result.p90.length).toBe(30);
  });

  test('p10 <= p50 <= p90 at each year', () => {
    const result = monteCarloSimulation(baseInputs);
    for (let y = 0; y < 30; y++) {
      expect(result.p10[y]).toBeLessThanOrEqual(result.p50[y]);
      expect(result.p50[y]).toBeLessThanOrEqual(result.p90[y]);
    }
  });

  test('fixed seed produces reproducible results', () => {
    const r1 = monteCarloSimulation(baseInputs);
    const r2 = monteCarloSimulation(baseInputs);
    expect(r1.successRate).toBe(r2.successRate);
    expect(r1.p50[15]).toBe(r2.p50[15]);
  });

  test('4% rule with reasonable inputs has positive success rate', () => {
    // With 15% std dev on ~3.88% real return, MC success is ~65-70%.
    // Historical 96% comes from actual return sequences, not normal distribution.
    const result = monteCarloSimulation(baseInputs);
    expect(result.successRate).toBeGreaterThan(0.5);
  });

  test('higher spending lowers success rate', () => {
    const conservative = monteCarloSimulation({ ...baseInputs, annualSpending: 40000 });
    const aggressive = monteCarloSimulation({ ...baseInputs, annualSpending: 80000 });
    expect(conservative.successRate).toBeGreaterThanOrEqual(aggressive.successRate);
  });
});
