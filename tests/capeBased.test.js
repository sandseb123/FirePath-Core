const { computeCAPERate, computeFireNumber, getWithdrawalRate } = require('../fire_math');

describe('CAPE-Based Withdrawal', () => {
  test('high CAPE (34) gives low withdrawal rate', () => {
    const rate = computeCAPERate(34);
    expect(rate).toBeCloseTo(1 / 34, 3);
    expect(rate).toBeLessThan(0.04);
  });

  test('low CAPE (15) gives higher withdrawal rate', () => {
    const rate = computeCAPERate(15);
    expect(rate).toBeGreaterThan(0.05);
  });

  test('CAPE rate is clamped between 2.5% and 6%', () => {
    expect(computeCAPERate(100)).toBeGreaterThanOrEqual(0.025);
    expect(computeCAPERate(5)).toBeLessThanOrEqual(0.06);
  });

  test('zero or negative CAPE falls back to 4%', () => {
    expect(computeCAPERate(0)).toBe(0.04);
    expect(computeCAPERate(-5)).toBe(0.04);
  });

  test('CAPE-based FIRE number is larger when CAPE is high', () => {
    const fnHigh = computeFireNumber({
      annualSpending: 60000,
      withdrawalModel: 'capeBased',
      capeRatio: 34,
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    const fnLow = computeFireNumber({
      annualSpending: 60000,
      withdrawalModel: 'capeBased',
      capeRatio: 15,
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(fnHigh).toBeGreaterThan(fnLow);
  });
});
