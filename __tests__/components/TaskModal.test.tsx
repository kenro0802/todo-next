import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskModal from '@/components/TaskModal';
import type { Todo, Category } from '@/types';

const makeTodo = (overrides?: Partial<Todo>): Todo => ({
  id: 'todo-1',
  title: '既存タスク',
  desc: '詳細テキスト',
  priority: 'high',
  dueDate: '2025-06-01',
  category: 'cat1',
  completed: false,
  createdAt: '2024-01-01T00:00:00.000Z',
  completedAt: null,
  order: 0,
  ...overrides,
});

const CATS: Category[] = [
  { id: 'cat1', name: '仕事', color: '#4f46e5' },
  { id: 'cat2', name: '個人', color: '#22c55e' },
];

describe('TaskModal', () => {
  describe('新規追加モード (editId=null)', () => {
    it('モーダルタイトルが「タスクを追加」', () => {
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={jest.fn()} onClose={jest.fn()} />);
      expect(screen.getByText('タスクを追加')).toBeInTheDocument();
    });

    it('フォームが空の状態で表示される', () => {
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={jest.fn()} onClose={jest.fn()} />);
      expect(screen.getByPlaceholderText('タスクのタイトル')).toHaveValue('');
      expect(screen.getByPlaceholderText('詳細メモ（任意）')).toHaveValue('');
    });

    it('カテゴリの選択肢が表示される', () => {
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={jest.fn()} onClose={jest.fn()} />);
      expect(screen.getByText('仕事')).toBeInTheDocument();
      expect(screen.getByText('個人')).toBeInTheDocument();
    });
  });

  describe('編集モード (editId指定)', () => {
    it('モーダルタイトルが「タスクを編集」', () => {
      const todo = makeTodo();
      render(<TaskModal editId="todo-1" todos={[todo]} categories={CATS} onSave={jest.fn()} onClose={jest.fn()} />);
      expect(screen.getByText('タスクを編集')).toBeInTheDocument();
    });

    it('既存のタイトルが入力済みで表示される', () => {
      const todo = makeTodo({ title: '既存のタスク名' });
      render(<TaskModal editId="todo-1" todos={[todo]} categories={CATS} onSave={jest.fn()} onClose={jest.fn()} />);
      expect(screen.getByPlaceholderText('タスクのタイトル')).toHaveValue('既存のタスク名');
    });

    it('既存の詳細テキストが入力済みで表示される', () => {
      const todo = makeTodo({ desc: 'メモ内容' });
      render(<TaskModal editId="todo-1" todos={[todo]} categories={CATS} onSave={jest.fn()} onClose={jest.fn()} />);
      expect(screen.getByPlaceholderText('詳細メモ（任意）')).toHaveValue('メモ内容');
    });
  });

  describe('保存', () => {
    it('タイトルを入力して保存するとonSaveが正しいデータで呼ばれる', async () => {
      const user = userEvent.setup();
      const onSave = jest.fn();
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={onSave} onClose={jest.fn()} />);

      await user.type(screen.getByPlaceholderText('タスクのタイトル'), '新しいタスク');
      fireEvent.click(screen.getByText('保存'));

      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ title: '新しいタスク' })
      );
    });

    it('タイトルが空のとき保存してもonSaveが呼ばれない', () => {
      const onSave = jest.fn();
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={onSave} onClose={jest.fn()} />);
      fireEvent.click(screen.getByText('保存'));
      expect(onSave).not.toHaveBeenCalled();
    });

    it('タイトルの前後の空白がトリミングされる', async () => {
      const user = userEvent.setup();
      const onSave = jest.fn();
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={onSave} onClose={jest.fn()} />);

      await user.type(screen.getByPlaceholderText('タスクのタイトル'), '  スペースあり  ');
      fireEvent.click(screen.getByText('保存'));

      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'スペースあり' })
      );
    });

    it('優先度ボタンを選択するとonSaveにその値が渡される', async () => {
      const user = userEvent.setup();
      const onSave = jest.fn();
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={onSave} onClose={jest.fn()} />);

      await user.type(screen.getByPlaceholderText('タスクのタイトル'), 'テスト');
      fireEvent.click(screen.getByText('🟢 低'));
      fireEvent.click(screen.getByText('保存'));

      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ priority: 'low' })
      );
    });

    it('Enterキーで保存できる', async () => {
      const user = userEvent.setup();
      const onSave = jest.fn();
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={onSave} onClose={jest.fn()} />);

      const input = screen.getByPlaceholderText('タスクのタイトル');
      await user.type(input, 'Enterで追加');
      fireEvent.keyDown(input, { key: 'Enter' });

      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Enterで追加' })
      );
    });
  });

  describe('キャンセル・閉じる', () => {
    it('キャンセルボタンでonCloseが呼ばれる', () => {
      const onClose = jest.fn();
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={jest.fn()} onClose={onClose} />);
      fireEvent.click(screen.getByText('キャンセル'));
      expect(onClose).toHaveBeenCalled();
    });

    it('×ボタンでonCloseが呼ばれる', () => {
      const onClose = jest.fn();
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={jest.fn()} onClose={onClose} />);
      fireEvent.click(screen.getByText('✕'));
      expect(onClose).toHaveBeenCalled();
    });

    it('バックドロップクリックでonCloseが呼ばれる', () => {
      const onClose = jest.fn();
      render(<TaskModal editId={null} todos={[]} categories={CATS} onSave={jest.fn()} onClose={onClose} />);
      const backdrop = document.querySelector('.modal-backdrop')!;
      fireEvent.click(backdrop);
      expect(onClose).toHaveBeenCalled();
    });
  });
});
