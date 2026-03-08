import { render, screen, fireEvent } from '@testing-library/react';
import TaskCard from '@/components/TaskCard';
import type { Todo, Category } from '@/types';
import { createRef } from 'react';

const makeTodo = (overrides?: Partial<Todo>): Todo => ({
  id: 'todo-1',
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

const NO_CATS: Category[] = [];

const defaultProps = (todo: Todo, overrides?: object) => ({
  todo,
  categories: NO_CATS,
  dragSrcRef: createRef<string | null>() as React.MutableRefObject<string | null>,
  onToggleComplete: jest.fn(),
  onEdit: jest.fn(),
  onDelete: jest.fn(),
  onReorder: jest.fn(),
  ...overrides,
});

describe('TaskCard', () => {
  describe('表示', () => {
    it('タイトルが表示される', () => {
      render(<TaskCard {...defaultProps(makeTodo({ title: '買い物リスト' }))} />);
      expect(screen.getByText('買い物リスト')).toBeInTheDocument();
    });

    it('詳細テキストが表示される', () => {
      render(<TaskCard {...defaultProps(makeTodo({ desc: '詳細メモ内容' }))} />);
      expect(screen.getByText('詳細メモ内容')).toBeInTheDocument();
    });

    it('詳細が空の場合は詳細要素が存在しない', () => {
      render(<TaskCard {...defaultProps(makeTodo({ desc: '' }))} />);
      expect(screen.queryByText('task-desc')).not.toBeInTheDocument();
    });

    it('高優先度タグが表示される', () => {
      render(<TaskCard {...defaultProps(makeTodo({ priority: 'high' }))} />);
      expect(screen.getByText('高')).toBeInTheDocument();
    });

    it('中優先度タグが表示される', () => {
      render(<TaskCard {...defaultProps(makeTodo({ priority: 'medium' }))} />);
      expect(screen.getByText('中')).toBeInTheDocument();
    });

    it('低優先度タグが表示される', () => {
      render(<TaskCard {...defaultProps(makeTodo({ priority: 'low' }))} />);
      expect(screen.getByText('低')).toBeInTheDocument();
    });

    it('期限切れタグが表示される（過去の日付）', () => {
      render(<TaskCard {...defaultProps(makeTodo({ dueDate: '2020-01-01' }))} />);
      expect(screen.getByText(/日超過/)).toBeInTheDocument();
    });

    it('今日タグが表示される', () => {
      const t = new Date().toISOString().slice(0, 10);
      render(<TaskCard {...defaultProps(makeTodo({ dueDate: t }))} />);
      expect(screen.getByText('今日')).toBeInTheDocument();
    });

    it('3日以内のタグが表示される', () => {
      const d = new Date();
      d.setDate(d.getDate() + 2);
      render(<TaskCard {...defaultProps(makeTodo({ dueDate: d.toISOString().slice(0, 10) }))} />);
      expect(screen.getByText('残2日')).toBeInTheDocument();
    });

    it('カテゴリ名が表示される', () => {
      const cats: Category[] = [{ id: 'cat1', name: '仕事', color: '#4f46e5' }];
      render(<TaskCard {...defaultProps(makeTodo({ category: 'cat1' }), { categories: cats })} />);
      expect(screen.getByText('仕事')).toBeInTheDocument();
    });

    it('完了済みカードにcompleted-cardクラスが付く', () => {
      const { container } = render(<TaskCard {...defaultProps(makeTodo({ completed: true }))} />);
      expect(container.firstChild).toHaveClass('completed-card');
    });

    it('チェックボックスに✓が表示される（完了済み）', () => {
      render(<TaskCard {...defaultProps(makeTodo({ completed: true }))} />);
      expect(screen.getByText('✓')).toBeInTheDocument();
    });
  });

  describe('インタラクション', () => {
    it('チェックボックスクリックでonToggleCompleteが呼ばれる', () => {
      const onToggleComplete = jest.fn();
      const todo = makeTodo({ id: 'todo-abc' });
      render(<TaskCard {...defaultProps(todo, { onToggleComplete })} />);
      const checkbox = document.querySelector('.task-check')!;
      fireEvent.click(checkbox);
      expect(onToggleComplete).toHaveBeenCalledWith('todo-abc');
    });

    it('編集ボタンクリックでonEditが呼ばれる', () => {
      const onEdit = jest.fn();
      const todo = makeTodo({ id: 'todo-edit' });
      render(<TaskCard {...defaultProps(todo, { onEdit })} />);
      fireEvent.click(screen.getByTitle('編集'));
      expect(onEdit).toHaveBeenCalledWith('todo-edit');
    });

    it('削除ボタンクリックでonDeleteが呼ばれる', () => {
      const onDelete = jest.fn();
      const todo = makeTodo({ id: 'todo-del' });
      render(<TaskCard {...defaultProps(todo, { onDelete })} />);
      fireEvent.click(screen.getByTitle('削除'));
      expect(onDelete).toHaveBeenCalledWith('todo-del');
    });
  });
});
