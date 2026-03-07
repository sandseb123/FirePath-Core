const { parseCSV, parseCSVLine, parseCurrency, detectBroker, mapColumns } = require('../fire_math');

describe('CSV Parser', () => {

  describe('parseCSVLine', () => {
    test('simple comma-separated values', () => {
      expect(parseCSVLine('AAPL,100,150.25')).toEqual(['AAPL', '100', '150.25']);
    });
    test('quoted fields with commas', () => {
      expect(parseCSVLine('"AAPL","Apple, Inc.","$15,025.00"')).toEqual(['AAPL', 'Apple, Inc.', '$15,025.00']);
    });
    test('empty fields', () => {
      expect(parseCSVLine('AAPL,,150')).toEqual(['AAPL', '', '150']);
    });
  });

  describe('parseCurrency', () => {
    test('dollar sign and commas', () => {
      expect(parseCurrency('$1,234.56')).toBe(1234.56);
    });
    test('negative with parentheses', () => {
      expect(parseCurrency('($500.00)')).toBe(-500);
    });
    test('plain number', () => {
      expect(parseCurrency('42.5')).toBe(42.5);
    });
    test('empty string', () => {
      expect(parseCurrency('')).toBe(0);
    });
  });

  describe('detectBroker', () => {
    test('detects Fidelity', () => {
      expect(detectBroker(['symbol', 'description', 'quantity', 'last price', 'current value', 'cost basis total'])).toBe('fidelity');
    });
    test('detects generic', () => {
      expect(detectBroker(['ticker', 'shares', 'price', 'value'])).toBe('generic');
    });
  });

  describe('parseCSV — Fidelity format', () => {
    const fidelityCsv = [
      'Symbol,Description,Quantity,Last Price,Current Value,Cost Basis Total',
      'FXAIX,"Fidelity 500 Index Fund",150,$185.50,"$27,825.00","$20,000.00"',
      'FXNAX,"Fidelity US Bond Index",200,$10.25,"$2,050.00","$2,100.00"',
      'SPAXX,"Fidelity Government MMF",1,"$1.00","$5,000.00","$5,000.00"',
    ].join('\n');

    test('parses holdings correctly', () => {
      const result = parseCSV(fidelityCsv);
      expect(result.error).toBeUndefined();
      expect(result.broker).toBe('fidelity');
      expect(result.holdings.length).toBeGreaterThanOrEqual(2);
      expect(result.totalValue).toBeGreaterThan(29000);
    });
  });

  describe('parseCSV — Schwab-like format', () => {
    const schwabCsv = [
      'Symbol,Description,Quantity,Price,Market Value',
      'VTI,"Vanguard Total Stock Market ETF",50,$250.00,"$12,500.00"',
      'BND,"Vanguard Total Bond Market ETF",100,$72.00,"$7,200.00"',
    ].join('\n');

    test('parses and sums correctly', () => {
      const result = parseCSV(schwabCsv);
      expect(result.holdings.length).toBe(2);
      expect(result.totalValue).toBe(19700);
    });
  });

  describe('parseCSV — generic format', () => {
    const genericCsv = [
      'Ticker,Name,Shares,Price,Value',
      'VOO,Vanguard S&P 500,25,450.00,11250.00',
      'VXUS,Vanguard Intl Stock,100,55.50,5550.00',
    ].join('\n');

    test('parses generic CSV', () => {
      const result = parseCSV(genericCsv);
      expect(result.holdings.length).toBe(2);
      expect(result.totalValue).toBe(16800);
    });
  });

  describe('parseCSV — edge cases', () => {
    test('too few lines', () => {
      const result = parseCSV('just one line');
      expect(result.error).toBeDefined();
    });

    test('skips total rows', () => {
      const csv = [
        'Symbol,Description,Quantity,Price,Value',
        'AAPL,Apple Inc,10,175.00,1750.00',
        'Total,,,,"$1,750.00"',
      ].join('\n');
      const result = parseCSV(csv);
      expect(result.holdings.length).toBe(1);
    });

    test('handles metadata header lines', () => {
      const csv = [
        'Account: 123456789',
        'Date: 2026-03-07',
        '',
        'Symbol,Description,Quantity,Last Price,Current Value',
        'MSFT,Microsoft Corp,20,400.00,"$8,000.00"',
      ].join('\n');
      const result = parseCSV(csv);
      expect(result.holdings.length).toBe(1);
      expect(result.totalValue).toBe(8000);
    });
  });
});
