import { getFiltered, getCounts } from '@/lib/logic';
import { today } from '@/lib/utils';
import type { Todo, Category } from '@/types';

const makeTodo = (overrides?: Partial<Todo>): Todo => ({
  id: 'default-id',
  title: 'テストタスク',
  desc: '',
  priority: 'medium',
  dueDate: '',
  category: '',
  completed: false,
  createdAt: '2024-01-01T00:00:00.000Z',
  completedAt: null,
  order: 0,
  ...overrides,
});

const offsetDate = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const NO_CATS: Category[] = [];

// ──────────────────────────────────────────────
describe('getFiltered', () => {
  describe('filter=all: 完了済み含む全タスクを返す', () => {
    it('完了済み・未完了どちらも返る', () => {
      const todos = [
        makeTodo({ id: '1', completed: false }),
        makeTodo({ id: '2', completed: true }),
      ];
      const result = getFiltered(todos, 'all', null, '', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(2);
    });
  });

  describe('filter=today: 今日が期日の未完了タスク', () => {
    it('今日期日の未完了タスクだけが返る', () => {
      const t = today();
      const todos = [
        makeTodo({ id: '1', dueDate: t, completed: false }),
        makeTodo({ id: '2', dueDate: offsetDate(2), completed: false }),
        makeTodo({ id: '3', dueDate: t, completed: true }),
      ];
      const result = getFiltered(todos, 'today', null, '', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });
  });

  describe('filter=upcoming: 7日以内が期日', () => {
    it('3日後は含まれ、10日後は含まれない', () => {
      const todos = [
        makeTodo({ id: 'in3', dueDate: offsetDate(3), completed: false }),
        makeTodo({ id: 'in10', dueDate: offsetDate(10), completed: false }),
      ];
      const result = getFiltered(todos, 'upcoming', null, '', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('in3');
    });

    it('今日期日と完了済みは含まれない', () => {
      const todos = [
        makeTodo({ id: 'today', dueDate: today(), completed: false }),
        makeTodo({ id: 'done', dueDate: offsetDate(2), completed: true }),
      ];
      const result = getFiltered(todos, 'upcoming', null, '', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(0);
    });
  });

  describe('filter=overdue: 期限切れ（未完了のみ）', () => {
    it('過去の期日かつ未完了のタスクだけが返る', () => {
      const todos = [
        makeTodo({ id: 'overdue', dueDate: '2020-01-01', completed: false }),
        makeTodo({ id: 'done', dueDate: '2020-01-01', completed: true }),
        makeTodo({ id: 'future', dueDate: offsetDate(5), completed: false }),
      ];
      const result = getFiltered(todos, 'overdue', null, '', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('overdue');
    });
  });

  describe('filter=completed: 完了済みのみ', () => {
    it('完了済みタスクだけが返る', () => {
      const todos = [
        makeTodo({ id: '1', completed: false }),
        makeTodo({ id: '2', completed: true }),
        makeTodo({ id: '3', completed: true }),
      ];
      const result = getFiltered(todos, 'completed', null, '', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(2);
      expect(result.every(t => t.completed)).toBe(true);
    });
  });

  describe('catFilter: カテゴリ絞り込み', () => {
    it('指定カテゴリのタスクだけが返る', () => {
      const todos = [
        makeTodo({ id: '1', category: 'cat-a' }),
        makeTodo({ id: '2', category: 'cat-b' }),
        makeTodo({ id: '3', category: 'cat-a' }),
      ];
      const result = getFiltered(todos, 'all', 'cat-a', '', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(2);
      expect(result.every(t => t.category === 'cat-a')).toBe(true);
    });

    it('catFilterがあるとfilterは無視される', () => {
      const todos = [
        makeTodo({ id: '1', category: 'cat-a', completed: true }),
        makeTodo({ id: '2', category: 'cat-a', completed: false }),
      ];
      const result = getFiltered(todos, 'all', 'cat-a', '', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(2);
    });
  });

  describe('search: 検索フィルター', () => {
    it('タイトルで検索できる', () => {
      const todos = [
        makeTodo({ id: '1', title: '買い物リスト' }),
        makeTodo({ id: '2', title: '会議資料' }),
      ];
      const result = getFiltered(todos, 'all', null, '買い物', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });

    it('詳細(desc)でも検索できる', () => {
      const todos = [
        makeTodo({ id: '1', title: 'A', desc: '重要なメモ' }),
        makeTodo({ id: '2', title: 'B', desc: '普通のメモ' }),
      ];
      const result = getFiltered(todos, 'all', null, '重要', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });

    it('英字は大文字小文字を区別しない', () => {
      const todos = [makeTodo({ id: '1', title: 'Meeting Notes' })];
      const result = getFiltered(todos, 'all', null, 'meeting', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(1);
    });

    it('カテゴリ名でも検索できる', () => {
      const cats: Category[] = [{ id: 'cat1', name: '仕事', color: '#000' }];
      const todos = [
        makeTodo({ id: '1', category: 'cat1' }),
        makeTodo({ id: '2', category: '' }),
      ];
      const result = getFiltered(todos, 'all', null, '仕事', 'custom', 'all', cats);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });

    it('一致なしは空配列を返す', () => {
      const todos = [makeTodo({ id: '1', title: 'タスク' })];
      const result = getFiltered(todos, 'all', null, 'xyz', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(0);
    });
  });

  describe('prioFilter: 優先度フィルター', () => {
    it('高優先度だけを絞り込める', () => {
      const todos = [
        makeTodo({ id: '1', priority: 'high' }),
        makeTodo({ id: '2', priority: 'medium' }),
        makeTodo({ id: '3', priority: 'low' }),
      ];
      const result = getFiltered(todos, 'all', null, '', 'custom', 'high', NO_CATS);
      expect(result).toHaveLength(1);
      expect(result[0].priority).toBe('high');
    });

    it('all指定は全優先度を返す', () => {
      const todos = [
        makeTodo({ id: '1', priority: 'high' }),
        makeTodo({ id: '2', priority: 'low' }),
      ];
      const result = getFiltered(todos, 'all', null, '', 'custom', 'all', NO_CATS);
      expect(result).toHaveLength(2);
    });
  });

  describe('sort: 並び替え', () => {
    it('priority順: high → medium → low', () => {
      const todos = [
        makeTodo({ id: '1', priority: 'low' }),
        makeTodo({ id: '2', priority: 'high' }),
        makeTodo({ id: '3', priority: 'medium' }),
      ];
      const result = getFiltered(todos, 'all', null, '', 'priority', 'all', NO_CATS);
      expect(result[0].priority).toBe('high');
      expect(result[1].priority).toBe('medium');
      expect(result[2].priority).toBe('low');
    });

    it('dueDate順: 早い日付が先、空は最後', () => {
      const todos = [
        makeTodo({ id: '1', dueDate: '2025-03-01' }),
        makeTodo({ id: '2', dueDate: '2025-01-01' }),
        makeTodo({ id: '3', dueDate: '' }),
      ];
      const result = getFiltered(todos, 'all', null, '', 'dueDate', 'all', NO_CATS);
      expect(result[0].id).toBe('2');
      expect(result[1].id).toBe('1');
      expect(result[2].id).toBe('3');
    });

    it('title順: アルファベット昇順', () => {
      const todos = [
        makeTodo({ id: '1', title: 'C task' }),
        makeTodo({ id: '2', title: 'A task' }),
        makeTodo({ id: '3', title: 'B task' }),
      ];
      const result = getFiltered(todos, 'all', null, '', 'title', 'all', NO_CATS);
      expect(result[0].title).toBe('A task');
      expect(result[1].title).toBe('B task');
      expect(result[2].title).toBe('C task');
    });

    it('created順: 新しい順', () => {
      const todos = [
        makeTodo({ id: '1', createdAt: '2024-01-01T00:00:00.000Z' }),
        makeTodo({ id: '2', createdAt: '2024-03-01T00:00:00.000Z' }),
      ];
      const result = getFiltered(todos, 'all', null, '', 'created', 'all', NO_CATS);
      expect(result[0].id).toBe('2');
      expect(result[1].id).toBe('1');
    });
  });
});

// ──────────────────────────────────────────────
describe('getCounts', () => {
  it('空配列は全カウントが0', () => {
    const counts = getCounts([]);
    expect(counts.all).toBe(0);
    expect(counts.today).toBe(0);
    expect(counts.upcoming).toBe(0);
    expect(counts.overdue).toBe(0);
    expect(counts.completed).toBe(0);
  });

  it('all: 未完了タスク数を返す', () => {
    const todos = [
      makeTodo({ id: '1', completed: false }),
      makeTodo({ id: '2', completed: true }),
    ];
    expect(getCounts(todos).all).toBe(1);
  });

  it('completed: 完了済みタスク数を返す', () => {
    const todos = [
      makeTodo({ id: '1', completed: false }),
      makeTodo({ id: '2', completed: true }),
      makeTodo({ id: '3', completed: true }),
    ];
    expect(getCounts(todos).completed).toBe(2);
  });

  it('overdue: 期限切れかつ未完了のみカウント', () => {
    const todos = [
      makeTodo({ id: '1', dueDate: '2020-01-01', completed: false }),
      makeTodo({ id: '2', dueDate: '2020-01-01', completed: true }), // 完了済みはカウントしない
      makeTodo({ id: '3', dueDate: offsetDate(5), completed: false }), // 未来はカウントしない
    ];
    expect(getCounts(todos).overdue).toBe(1);
  });

  it('today: 今日期日かつ未完了のみカウント', () => {
    const t = today();
    const todos = [
      makeTodo({ id: '1', dueDate: t, completed: false }),
      makeTodo({ id: '2', dueDate: t, completed: true }),
      makeTodo({ id: '3', dueDate: offsetDate(1), completed: false }),
    ];
    expect(getCounts(todos).today).toBe(1);
  });

  it('upcoming: 1〜7日以内かつ未完了のみカウント', () => {
    const todos = [
      makeTodo({ id: '1', dueDate: offsetDate(3), completed: false }),
      makeTodo({ id: '2', dueDate: offsetDate(3), completed: true }),
      makeTodo({ id: '3', dueDate: offsetDate(10), completed: false }),
    ];
    expect(getCounts(todos).upcoming).toBe(1);
  });
});
