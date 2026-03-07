const { computeFireNumber, simulateRetirement, getWithdrawalRate, mergeInputs } = require('../fire_math');

describe('3% Rule (Conservative)', () => {
  const baseInputs = {
    withdrawalModel: 'conservative3',
    taxRate: 0,
    socialSecurity: 0,
    otherIncome: 0,
    inflation: 0.03,
    nominalReturn: 0.07,
    retirementDuration: 30,
  };

  test('withdrawal rate is 3%', () => {
    expect(getWithdrawalRate('conservative3', baseInputs)).toBe(0.03);
  });

  test('FIRE number = spending / 0.03', () => {
    const fn = computeFireNumber({ ...baseInputs, annualSpending: 60000 });
    expect(fn).toBe(2000000);
  });

  test('3% rule FIRE number is larger than 4% rule', () => {
    const fn3 = computeFireNumber({ ...baseInputs, annualSpending: 60000 });
    const fn4 = computeFireNumber({ ...baseInputs, annualSpending: 60000, withdrawalModel: 'bengen4' });
    expect(fn3).toBeGreaterThan(fn4);
  });

  test('30-year retirement with constant real return succeeds', () => {
    const inp = mergeInputs({ ...baseInputs, annualSpending: 60000 });
    const realRet = (1 + 0.07) / (1 + 0.03) - 1;
    const returns = Array(30).fill(realRet);
    const result = simulateRetirement(inp, returns);
    expect(result.success).toBe(true);
  });

  test('30-year retirement with 0% real return lasts longer than 4% rule', () => {
    const inp3 = mergeInputs({ ...baseInputs, annualSpending: 60000, nominalReturn: 0.03 });
    const inp4 = mergeInputs({ ...baseInputs, annualSpending: 60000, nominalReturn: 0.03, withdrawalModel: 'bengen4' });
    const returns = Array(50).fill(0);
    const r3 = simulateRetirement(inp3, returns);
    const r4 = simulateRetirement(inp4, returns);
    // 3% should last longer than 4% (or both succeed — 3% at least as good)
    if (!r3.success && !r4.success) {
      expect(r3.failYear).toBeGreaterThan(r4.failYear);
    } else {
      expect(r3.success).toBe(true);
    }
  });
});
