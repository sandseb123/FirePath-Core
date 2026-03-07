const { simulateRetirement, mergeInputs } = require('../fire_math');

describe('Floor-and-Upside Withdrawal', () => {
  const baseInputs = {
    withdrawalModel: 'floorUpside',
    taxRate: 0,
    socialSecurity: 0,
    otherIncome: 0,
    annualSpending: 60000,
    inflation: 0.03,
    nominalReturn: 0.07,
    retirementDuration: 30,
  };

  test('withdrawal has a floor component (~60% of spending)', () => {
    const inp = mergeInputs(baseInputs);
    const returns = Array(30).fill(0.04);
    const result = simulateRetirement(inp, returns);
    const w0 = result.yearlyData[0].withdrawal;
    // Floor is 60% of pre-tax spending = 36000
    expect(w0).toBeGreaterThanOrEqual(36000);
  });

  test('good markets provide upside above floor', () => {
    const inp = mergeInputs(baseInputs);
    const returns = Array(30).fill(0.10);
    const result = simulateRetirement(inp, returns);
    // With strong returns, withdrawals should include upside
    const avgWithdrawal = result.yearlyData.reduce((s, d) => s + d.withdrawal, 0) / 30;
    expect(avgWithdrawal).toBeGreaterThan(36000);
  });
});
