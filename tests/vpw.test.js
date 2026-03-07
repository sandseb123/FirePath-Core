const { computeVPWRate, computeFireNumber, simulateRetirement, mergeInputs, getWithdrawalRate } = require('../fire_math');

describe('Variable Percentage Withdrawal (VPW)', () => {
  test('VPW rate increases with age (shorter horizon = higher rate)', () => {
    const rate30 = computeVPWRate({ currentAge: 30, nominalReturn: 0.07, inflation: 0.03 });
    const rate60 = computeVPWRate({ currentAge: 60, nominalReturn: 0.07, inflation: 0.03 });
    expect(rate60).toBeGreaterThan(rate30);
  });

  test('VPW rate is within reasonable bounds', () => {
    const rate = computeVPWRate({ currentAge: 65, nominalReturn: 0.07, inflation: 0.03 });
    expect(rate).toBeGreaterThan(0.03);
    expect(rate).toBeLessThan(0.12);
  });

  test('VPW portfolio never fully depletes (theoretically)', () => {
    const inp = mergeInputs({
      withdrawalModel: 'vpw',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
      annualSpending: 60000,
      retirementDuration: 30,
      currentAge: 65,
      targetAge: 65,
    });
    const realRet = (1 + 0.07) / (1 + 0.03) - 1;
    const returns = Array(30).fill(realRet);
    const result = simulateRetirement(inp, returns);
    expect(result.success).toBe(true);
  });

  test('VPW withdrawal changes each year based on portfolio and age', () => {
    const inp = mergeInputs({
      withdrawalModel: 'vpw',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
      annualSpending: 60000,
      retirementDuration: 30,
      currentAge: 65,
      targetAge: 65,
    });
    const returns = Array(30).fill(0.05);
    const result = simulateRetirement(inp, returns);
    // Withdrawals should not be constant
    const w0 = result.yearlyData[0].withdrawal;
    const w15 = result.yearlyData[15].withdrawal;
    expect(w0).not.toBe(w15);
  });
});
