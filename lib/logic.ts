import { today, daysLeft } from './utils';
import type { Todo, Category, FilterType, SortType } from '@/types';

export function getFiltered(
  todos: Todo[],
  filter: FilterType,
  catFilter: string | null,
  search: string,
  sort: SortType,
  prioFilter: string,
  categories: Category[],
): Todo[] {
  let list = [...todos];
  const t = today();

  if (catFilter) {
    list = list.filter(x => x.category === catFilter);
  } else {
    switch (filter) {
      case 'today':
        list = list.filter(x => !x.completed && x.dueDate === t);
        break;
      case 'upcoming':
        list = list.filter(x => {
          if (x.completed || !x.dueDate) return false;
          const d = daysLeft(x.dueDate);
          return d !== null && d > 0 && d <= 7;
        });
        break;
      case 'overdue':
        list = list.filter(x => !x.completed && x.dueDate && (daysLeft(x.dueDate) ?? 0) < 0);
        break;
      case 'completed':
        list = list.filter(x => x.completed);
        break;
    }
  }

  if (search) {
    const q = search.toLowerCase();
    list = list.filter(x => {
      const cat = categories.find(c => c.id === x.category);
      return x.title.toLowerCase().includes(q)
        || (x.desc || '').toLowerCase().includes(q)
        || (cat?.name || '').toLowerCase().includes(q);
    });
  }

  if (prioFilter !== 'all') {
    list = list.filter(x => x.priority === prioFilter);
  }

  if (sort !== 'custom') {
    const prioMap: Record<string, number> = { high: 0, medium: 1, low: 2 };
    list.sort((a, b) => {
      switch (sort) {
        case 'created': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'priority': return prioMap[a.priority] - prioMap[b.priority];
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        case 'title': return a.title.localeCompare(b.title, 'ja');
      }
      return 0;
    });
  }

  return list;
}

export function getCounts(todos: Todo[]) {
  const t = today();
  return {
    all: todos.filter(x => !x.completed).length,
    today: todos.filter(x => !x.completed && x.dueDate === t).length,
    upcoming: todos.filter(x => {
      if (x.completed || !x.dueDate) return false;
      const d = daysLeft(x.dueDate);
      return d !== null && d > 0 && d <= 7;
    }).length,
    overdue: todos.filter(x => !x.completed && x.dueDate && (daysLeft(x.dueDate) ?? 0) < 0).length,
    completed: todos.filter(x => x.completed).length,
  };
}
