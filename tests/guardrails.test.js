const { computeFireNumber, simulateRetirement, getWithdrawalRate, mergeInputs } = require('../fire_math');

describe('Guardrails (Guyton-Klinger)', () => {
  const baseInputs = {
    withdrawalModel: 'guardrails',
    taxRate: 0,
    socialSecurity: 0,
    otherIncome: 0,
    inflation: 0.03,
    nominalReturn: 0.07,
    retirementDuration: 30,
    guardrailInitialRate: 0.05,
    guardrailUpperBound: 0.035,
    guardrailLowerBound: 0.06,
    guardrailAdjustment: 0.10,
  };

  test('initial withdrawal rate is 5%', () => {
    expect(getWithdrawalRate('guardrails', baseInputs)).toBe(0.05);
  });

  test('FIRE number uses 5% rate', () => {
    const fn = computeFireNumber({ ...baseInputs, annualSpending: 60000 });
    // 60000 / 0.05 = 1,200,000
    expect(fn).toBe(1200000);
  });

  test('guardrails FIRE number is smaller than 4% rule', () => {
    const fnG = computeFireNumber({ ...baseInputs, annualSpending: 60000 });
    const fn4 = computeFireNumber({ ...baseInputs, annualSpending: 60000, withdrawalModel: 'bengen4' });
    expect(fnG).toBeLessThan(fn4);
  });

  test('spending adjusts down during bad markets', () => {
    const inp = mergeInputs({ ...baseInputs, annualSpending: 60000 });
    // Simulate bad early returns
    const returns = Array(30).fill(0).map((_, i) => i < 5 ? -0.15 : 0.06);
    const result = simulateRetirement(inp, returns);
    // Spending should be cut during bad years
    const earlyWithdrawal = result.yearlyData[6].withdrawal;
    const initialWithdrawal = result.yearlyData[0].withdrawal;
    expect(earlyWithdrawal).toBeLessThan(initialWithdrawal);
  });

  test('spending can increase during good markets', () => {
    const inp = mergeInputs({ ...baseInputs, annualSpending: 60000 });
    // All good returns
    const returns = Array(30).fill(0.12);
    const result = simulateRetirement(inp, returns);
    const lateWithdrawal = result.yearlyData[20].withdrawal;
    const initialWithdrawal = result.yearlyData[0].withdrawal;
    expect(lateWithdrawal).toBeGreaterThan(initialWithdrawal);
  });
});
