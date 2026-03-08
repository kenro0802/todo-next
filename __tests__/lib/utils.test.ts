import { uid, today, daysLeft, fmtDate } from '@/lib/utils';

describe('uid', () => {
  it('空でない文字列を生成する', () => {
    const id = uid();
    expect(id).toBeTruthy();
    expect(typeof id).toBe('string');
  });

  it('100回生成して全て異なる値になる', () => {
    const ids = new Set(Array.from({ length: 100 }, () => uid()));
    expect(ids.size).toBe(100);
  });
});

describe('today', () => {
  it('YYYY-MM-DD形式を返す', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('現在日付と一致する', () => {
    expect(today()).toBe(new Date().toISOString().slice(0, 10));
  });
});

describe('daysLeft', () => {
  it('空文字はnullを返す', () => {
    expect(daysLeft('')).toBeNull();
  });

  it('今日の日付は0を返す', () => {
    expect(daysLeft(today())).toBe(0);
  });

  it('過去日付は負の値を返す', () => {
    expect(daysLeft('2020-01-01')).toBeLessThan(0);
  });

  it('未来日付は正の値を返す', () => {
    expect(daysLeft('2099-12-31')).toBeGreaterThan(0);
  });

  it('5日後の日付は5を返す', () => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    expect(daysLeft(d.toISOString().slice(0, 10))).toBe(5);
  });

  it('3日前の日付は-3を返す', () => {
    const d = new Date();
    d.setDate(d.getDate() - 3);
    expect(daysLeft(d.toISOString().slice(0, 10))).toBe(-3);
  });
});

describe('fmtDate', () => {
  it('空文字には空文字を返す', () => {
    expect(fmtDate('')).toBe('');
  });

  it('日本語形式の日付文字列を返す', () => {
    const result = fmtDate('2024-03-15');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    // ja-JP locale: "3月15日" などの形式
    expect(result).toMatch(/\d+/);
  });
});
