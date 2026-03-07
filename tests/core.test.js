const {
  realReturn,
  computeFireNumber,
  computeYearsToFire,
  mergeInputs,
  lifeExpectancyAt,
  computeMilestones,
  classifyFireType,
  DEFAULTS,
} = require('../fire_math');

describe('Utility functions', () => {
  test('realReturn computes correctly', () => {
    expect(realReturn(0.07, 0.03)).toBeCloseTo(0.03883, 4);
  });

  test('realReturn with zero inflation equals nominal', () => {
    expect(realReturn(0.07, 0)).toBeCloseTo(0.07, 4);
  });

  test('realReturn with equal nominal and inflation is ~0', () => {
    expect(realReturn(0.03, 0.03)).toBeCloseTo(0, 4);
  });

  test('lifeExpectancyAt returns interpolated values', () => {
    expect(lifeExpectancyAt(30)).toBeCloseTo(48.9, 0);
    expect(lifeExpectancyAt(65)).toBeCloseTo(18.0, 0);
    expect(lifeExpectancyAt(50)).toBeCloseTo(30.4, 0);
  });

  test('lifeExpectancyAt interpolates between table entries', () => {
    const le = lifeExpectancyAt(32);
    expect(le).toBeGreaterThan(44);
    expect(le).toBeLessThan(49);
  });
});

describe('mergeInputs', () => {
  test('returns defaults when no input provided', () => {
    const result = mergeInputs({});
    expect(result.nominalReturn).toBe(0.07);
    expect(result.inflation).toBe(0.03);
    expect(result.withdrawalModel).toBe('bengen4');
  });

  test('overrides defaults with user values', () => {
    const result = mergeInputs({ nominalReturn: 0.08, currentAge: 35 });
    expect(result.nominalReturn).toBe(0.08);
    expect(result.currentAge).toBe(35);
    expect(result.inflation).toBe(0.03); // still default
  });
});

describe('FIRE Number — basic', () => {
  test('$60k spending with 4% rule = $1.5M (no tax, no SS)', () => {
    const fn = computeFireNumber({
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(fn).toBeCloseTo(1500000, -3);
  });

  test('$40k spending with 4% rule = $1M (no tax)', () => {
    const fn = computeFireNumber({
      annualSpending: 40000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(fn).toBeCloseTo(1000000, -3);
  });

  test('$60k spending with 3% rule = $2M (no tax)', () => {
    const fn = computeFireNumber({
      annualSpending: 60000,
      withdrawalModel: 'conservative3',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(fn).toBeCloseTo(2000000, -3);
  });

  test('tax rate increases FIRE number', () => {
    const noTax = computeFireNumber({
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    const withTax = computeFireNumber({
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0.15,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(withTax).toBeGreaterThan(noTax);
  });

  test('Social Security reduces FIRE number', () => {
    const noSS = computeFireNumber({
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    const withSS = computeFireNumber({
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 1000,
      otherIncome: 0,
    });
    expect(withSS).toBeLessThan(noSS);
  });
});

describe('Years to FIRE', () => {
  test('already at FIRE number returns 0', () => {
    const years = computeYearsToFire({
      currentSavings: 2000000,
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
      monthlySavings: 2000,
    });
    expect(years).toBe(0);
  });

  test('reasonable years for typical inputs', () => {
    const years = computeYearsToFire({
      currentSavings: 100000,
      monthlySavings: 3000,
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
      nominalReturn: 0.07,
      inflation: 0.03,
    });
    expect(years).toBeGreaterThan(10);
    expect(years).toBeLessThan(30);
  });

  test('higher savings = fewer years', () => {
    const base = { currentSavings: 100000, annualSpending: 60000, withdrawalModel: 'bengen4', taxRate: 0, socialSecurity: 0, otherIncome: 0 };
    const y1 = computeYearsToFire({ ...base, monthlySavings: 2000 });
    const y2 = computeYearsToFire({ ...base, monthlySavings: 4000 });
    expect(y2).toBeLessThan(y1);
  });

  test('zero savings and zero return = Infinity', () => {
    const years = computeYearsToFire({
      currentSavings: 0,
      monthlySavings: 0,
      annualSpending: 60000,
      nominalReturn: 0,
      inflation: 0,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(years).toBe(Infinity);
  });
});

describe('Milestones', () => {
  test('returns milestone targets in order', () => {
    const ms = computeMilestones({
      currentSavings: 50000,
      monthlySavings: 2000,
      currentAge: 30,
    });
    expect(ms.length).toBeGreaterThan(0);
    expect(ms[0].target).toBe(100000);
    expect(ms[0].year).toBeGreaterThan(0);
  });

  test('already-reached milestones have year=0', () => {
    const ms = computeMilestones({
      currentSavings: 300000,
      monthlySavings: 2000,
      currentAge: 30,
    });
    const first = ms.find(m => m.target === 100000);
    expect(first.reached).toBe(true);
    expect(first.year).toBe(0);
  });
});

describe('FIRE Type classifier', () => {
  test('classifies lean FIRE for low spending', () => {
    const result = classifyFireType({ annualSpending: 30000 });
    expect(result.types).toContain('Lean FIRE');
  });

  test('classifies regular FIRE for moderate spending', () => {
    const result = classifyFireType({ annualSpending: 60000 });
    expect(result.types).toContain('Regular FIRE');
  });

  test('classifies fat FIRE for high spending', () => {
    const result = classifyFireType({ annualSpending: 150000 });
    expect(result.types).toContain('Fat FIRE');
  });

  test('classifies FIRE RE for target age under 50', () => {
    const result = classifyFireType({ annualSpending: 60000, targetAge: 45 });
    expect(result.types).toContain('FIRE RE (Early)');
  });
});
