const { simulateRetirement, mergeInputs } = require('../fire_math');

describe('Fixed Dollar Withdrawal', () => {
  const baseInputs = {
    withdrawalModel: 'fixedDollar',
    taxRate: 0,
    socialSecurity: 0,
    otherIncome: 0,
    inflation: 0.03,
    nominalReturn: 0.07,
    retirementDuration: 30,
    annualSpending: 60000,
  };

  test('withdrawal stays constant (nominal) each year', () => {
    const inp = mergeInputs(baseInputs);
    const returns = Array(30).fill(0.04);
    const result = simulateRetirement(inp, returns);
    // Fixed dollar: same nominal withdrawal each year
    expect(result.yearlyData[0].withdrawal).toBe(result.yearlyData[10].withdrawal);
    expect(result.yearlyData[0].withdrawal).toBe(result.yearlyData[20].withdrawal);
  });

  test('fixed dollar with good returns succeeds', () => {
    const inp = mergeInputs(baseInputs);
    const returns = Array(30).fill(0.06);
    const result = simulateRetirement(inp, returns);
    expect(result.success).toBe(true);
  });

  test('fixed dollar with negative returns depletes faster', () => {
    const inp = mergeInputs(baseInputs);
    const badReturns = Array(30).fill(-0.02);
    const result = simulateRetirement(inp, badReturns);
    expect(result.success).toBe(false);
  });
});
