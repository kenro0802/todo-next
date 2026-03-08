export interface Todo {
  id: string;
  title: string;
  desc: string;
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  category: string;
  completed: boolean;
  createdAt: string;
  completedAt: string | null;
  order: number;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export type FilterType = 'all' | 'today' | 'upcoming' | 'overdue' | 'completed' | '';
export type SortType = 'custom' | 'created' | 'priority' | 'dueDate' | 'title';
export type PrioType = 'high' | 'medium' | 'low';
export type ViewType = 'list' | 'grid';

export interface ToastItem {
  id: string;
  msg: string;
  undoFn?: () => void;
}
