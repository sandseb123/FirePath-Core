const {
  computeCoastFire,
  computeBaristaFire,
  computeCareerBreakCost,
  computeGeoArbitrage,
  computeDeltas,
  getScenarioTemplates,
  applyScenarioTemplate,
  getAssumptions,
  generatePlainLanguageResult,
  generateDeltaRecommendation,
  calculate,
  GEO_PRESETS,
} = require('../fire_math');

describe('Coast FIRE', () => {
  test('coast number is less than full FIRE number', () => {
    const result = computeCoastFire({
      currentAge: 30,
      targetAge: 65,
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(result.coastNumber).toBeLessThan(result.fireNumber);
    expect(result.coastNumber).toBeGreaterThan(0);
  });

  test('coast number increases as target age approaches', () => {
    const far = computeCoastFire({ currentAge: 30, targetAge: 65 });
    const near = computeCoastFire({ currentAge: 30, targetAge: 45 });
    expect(near.coastNumber).toBeGreaterThan(far.coastNumber);
  });

  test('reached=true when savings exceed coast number', () => {
    const result = computeCoastFire({
      currentSavings: 500000,
      currentAge: 30,
      targetAge: 65,
      annualSpending: 40000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(result.reached).toBe(true);
  });
});

describe('Barista FIRE', () => {
  test('barista FIRE number is less than standard', () => {
    const result = computeBaristaFire({
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(result.baristaFireNumber).toBeLessThan(result.standardFireNumber);
  });

  test('barista saves years compared to standard', () => {
    const result = computeBaristaFire({
      currentSavings: 100000,
      monthlySavings: 2000,
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(result.yearsSaved).toBeGreaterThan(0);
  });
});

describe('Career Break', () => {
  test('career break costs years', () => {
    const result = computeCareerBreakCost(
      {
        currentSavings: 100000,
        monthlySavings: 3000,
        currentAge: 30,
        annualSpending: 60000,
        withdrawalModel: 'bengen4',
        taxRate: 0,
        socialSecurity: 0,
        otherIncome: 0,
      },
      35, // break at age 35
      1   // 1 year break
    );
    expect(result.yearsWithBreak).toBeGreaterThan(result.yearsWithoutBreak);
    expect(result.costInYears).toBeGreaterThan(0);
  });
});

describe('Geo-Arbitrage', () => {
  test('lower COL reduces FIRE number', () => {
    const result = computeGeoArbitrage({
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    }, 0.55);
    expect(result.geoFireNumber).toBeLessThan(result.standardFireNumber);
  });

  test('lower COL saves years', () => {
    const result = computeGeoArbitrage({
      currentSavings: 100000,
      monthlySavings: 2000,
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    }, 0.55);
    expect(result.yearsSaved).toBeGreaterThan(0);
  });

  test('GEO_PRESETS has expected countries', () => {
    expect(GEO_PRESETS.portugal).toBeDefined();
    expect(GEO_PRESETS.portugal.multiplier).toBe(0.55);
    expect(GEO_PRESETS.thailand.multiplier).toBe(0.40);
  });
});

describe('Delta Engine', () => {
  test('computes savings delta', () => {
    const result = computeDeltas({
      currentSavings: 100000,
      monthlySavings: 2000,
      annualSpending: 60000,
      withdrawalModel: 'bengen4',
      taxRate: 0,
      socialSecurity: 0,
      otherIncome: 0,
    });
    expect(result.baselineYears).toBeGreaterThan(0);
    const savingsDelta = result.deltas.find(d => d.type === 'savings');
    expect(savingsDelta).toBeDefined();
    expect(savingsDelta.delta).toBeGreaterThan(0);
  });

  test('deltas are sorted with controllable first', () => {
    const result = computeDeltas({
      currentSavings: 100000,
      monthlySavings: 2000,
      annualSpending: 60000,
    });
    const controllableIdx = result.deltas.findIndex(d => d.controllable);
    const uncontrollableIdx = result.deltas.findIndex(d => !d.controllable);
    if (controllableIdx >= 0 && uncontrollableIdx >= 0) {
      expect(controllableIdx).toBeLessThan(uncontrollableIdx);
    }
  });
});

describe('Scenario Templates', () => {
  test('returns all 8 templates', () => {
    const templates = getScenarioTemplates();
    expect(templates.length).toBe(8);
  });

  test('applying market crash reduces portfolio', () => {
    const inputs = { currentSavings: 100000, monthlySavings: 2000, currentAge: 30, annualSpending: 60000 };
    const modified = applyScenarioTemplate(inputs, 'marketCrash');
    expect(modified.scenarioOverrides[0].portfolioShock).toBe(-0.30);
  });
});

describe('Assumption Inspector', () => {
  test('returns all assumption fields', () => {
    const assumptions = getAssumptions({});
    expect(assumptions.nominalReturn).toBeDefined();
    expect(assumptions.inflation).toBeDefined();
    expect(assumptions.realReturn).toBeDefined();
    expect(assumptions.withdrawalModel).toBeDefined();
    expect(assumptions.taxRate).toBeDefined();
    expect(assumptions.socialSecurity).toBeDefined();
  });
});

describe('Plain Language Output', () => {
  test('generates readable result string', () => {
    const text = generatePlainLanguageResult({
      currentSavings: 100000,
      monthlySavings: 3000,
      annualSpending: 60000,
      currentAge: 30,
    });
    expect(text).toContain('years');
    expect(text).toContain('age');
  });

  test('generates delta recommendation', () => {
    const text = generateDeltaRecommendation({
      currentSavings: 100000,
      monthlySavings: 2000,
      annualSpending: 60000,
    });
    expect(text).toContain('FIRE');
  });
});

describe('Full calculate()', () => {
  test('returns all expected fields', () => {
    const result = calculate({
      currentSavings: 100000,
      monthlySavings: 2000,
      annualSpending: 60000,
      currentAge: 30,
      monteCarloRuns: 500,
      randomSeed: 42,
    });
    expect(result.fireNumber).toBeGreaterThan(0);
    expect(result.yearsToFire).toBeGreaterThan(0);
    expect(result.monteCarlo).toBeDefined();
    expect(result.monteCarlo.successRate).toBeGreaterThan(0);
    expect(result.deltas).toBeDefined();
    expect(result.milestones).toBeDefined();
    expect(result.coast).toBeDefined();
    expect(result.assumptions).toBeDefined();
    expect(result.plainResult).toBeDefined();
    expect(result.projection.length).toBeGreaterThan(0);
  });
});
