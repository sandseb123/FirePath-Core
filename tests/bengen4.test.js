const { computeFireNumber, simulateRetirement, getWithdrawalRate, mergeInputs } = require('../fire_math');

describe('4% Rule (Bengen)', () => {
  const baseInputs = {
    withdrawalModel: 'bengen4',
    taxRate: 0,
    socialSecurity: 0,
    otherIncome: 0,
    inflation: 0.03,
    nominalReturn: 0.07,
    retirementDuration: 30,
  };

  test('withdrawal rate is 4%', () => {
    expect(getWithdrawalRate('bengen4', baseInputs)).toBe(0.04);
  });

  test('FIRE number = spending / 0.04', () => {
    const fn = computeFireNumber({ ...baseInputs, annualSpending: 60000 });
    expect(fn).toBe(1500000);
  });

  test('FIRE number for $40k spending', () => {
    const fn = computeFireNumber({ ...baseInputs, annualSpending: 40000 });
    expect(fn).toBe(1000000);
  });

  test('FIRE number for $100k spending', () => {
    const fn = computeFireNumber({ ...baseInputs, annualSpending: 100000 });
    expect(fn).toBe(2500000);
  });

  test('30-year retirement with constant 7% real return succeeds', () => {
    const inp = mergeInputs({ ...baseInputs, annualSpending: 60000 });
    const realRet = (1 + 0.07) / (1 + 0.03) - 1;
    const returns = Array(30).fill(realRet);
    const result = simulateRetirement(inp, returns);
    expect(result.success).toBe(true);
    expect(result.terminalValue).toBeGreaterThan(0);
  });

  test('30-year retirement with 0% real return can fail', () => {
    const inp = mergeInputs({ ...baseInputs, annualSpending: 60000, nominalReturn: 0.03 });
    const returns = Array(30).fill(0);
    const result = simulateRetirement(inp, returns);
    // 4% withdrawal with 0% real return over 30 years should deplete
    expect(result.success).toBe(false);
  });

  test('withdrawal stays constant in real terms (real returns used)', () => {
    const inp = mergeInputs({ ...baseInputs, annualSpending: 60000 });
    const realRet = (1 + 0.07) / (1 + 0.03) - 1;
    const returns = Array(30).fill(realRet);
    const result = simulateRetirement(inp, returns);
    const y0 = result.yearlyData[0].withdrawal;
    const y1 = result.yearlyData[1].withdrawal;
    // In real terms, withdrawal stays flat (constant purchasing power)
    expect(y1).toBe(y0);
  });
});
