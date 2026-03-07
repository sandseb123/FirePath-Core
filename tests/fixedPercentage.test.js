const { simulateRetirement, mergeInputs } = require('../fire_math');

describe('Fixed Percentage Withdrawal', () => {
  const baseInputs = {
    withdrawalModel: 'fixedPercentage',
    taxRate: 0,
    socialSecurity: 0,
    otherIncome: 0,
    inflation: 0.03,
    nominalReturn: 0.07,
    retirementDuration: 30,
    annualSpending: 60000,
  };

  test('portfolio never fully depletes (always withdrawing a %)', () => {
    const inp = mergeInputs(baseInputs);
    const returns = Array(30).fill(0.01); // low returns
    const result = simulateRetirement(inp, returns);
    // Fixed percentage can't deplete — always takes 4% of remaining
    expect(result.success).toBe(true);
  });

  test('withdrawal varies with portfolio value', () => {
    const inp = mergeInputs(baseInputs);
    const returns = Array(30).fill(0.08);
    const result = simulateRetirement(inp, returns);
    // As portfolio grows, withdrawals grow
    const w0 = result.yearlyData[0].withdrawal;
    const w20 = result.yearlyData[20].withdrawal;
    expect(w20).toBeGreaterThan(w0);
  });

  test('withdrawal drops when portfolio drops', () => {
    const inp = mergeInputs(baseInputs);
    const returns = [0.10, -0.30, 0.05, ...Array(27).fill(0.05)];
    const result = simulateRetirement(inp, returns);
    // After a 30% drop, withdrawal should decrease
    const w0 = result.yearlyData[0].withdrawal;
    const w2 = result.yearlyData[2].withdrawal;
    expect(w2).toBeLessThan(w0);
  });
});
