'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { uid, today, daysLeft } from '@/lib/utils';
import type { Todo, Category, FilterType, SortType, PrioType, ViewType, ToastItem } from '@/types';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import FilterBar from '@/components/FilterBar';
import QuickAdd from '@/components/QuickAdd';
import TaskCard from '@/components/TaskCard';
import TaskModal from '@/components/TaskModal';
import CategoryModal from '@/components/CategoryModal';
import Toast from '@/components/Toast';

function getFiltered(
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

function getCounts(todos: Todo[]) {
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

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [catFilter, setCatFilter] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortType>('custom');
  const [prioFilter, setPrioFilter] = useState('all');
  const [view, setView] = useState<ViewType>('list');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [quickPrio, setQuickPrio] = useState<PrioType>('high');
  const [mounted, setMounted] = useState(false);
  const dragSrcRef = useRef<string | null>(null);

  // Init from localStorage
  useEffect(() => {
    let savedTodos: Todo[] = [];
    let savedCats: Category[] = [];
    try {
      savedTodos = JSON.parse(localStorage.getItem('todos') || '[]');
      savedCats = JSON.parse(localStorage.getItem('categories') || '[]');
    } catch { /* ignore */ }

    if (!savedCats.length) {
      savedCats = [
        { id: uid(), name: '仕事', color: '#4f46e5' },
        { id: uid(), name: '個人', color: '#22c55e' },
        { id: uid(), name: 'アイデア', color: '#f97316' },
      ];
    }

    setTodos(savedTodos);
    setCategories(savedCats);

    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setTheme('dark');
      document.documentElement.dataset.theme = 'dark';
    }

    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos, mounted]);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories, mounted]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : '';
    if (mounted) localStorage.setItem('theme', theme);
  }, [theme, mounted]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setIsCatModalOpen(false);
      }
      if (!inInput) {
        if (e.key === 'n' || e.key === 'N') { e.preventDefault(); openModal(); }
        if (e.key === '/') { e.preventDefault(); (document.getElementById('search-input') as HTMLInputElement | null)?.focus(); }
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addToast = useCallback((msg: string, undoFn?: () => void) => {
    const id = uid();
    setToasts(prev => [...prev, { id, msg, undoFn }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), undoFn ? 4000 : 2500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const openModal = useCallback((id?: string) => {
    setEditId(id ?? null);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditId(null);
  }, []);

  const handleSaveTodo = useCallback((data: Pick<Todo, 'title' | 'desc' | 'priority' | 'dueDate' | 'category'>) => {
    setTodos(prev => {
      if (editId) {
        return prev.map(t => t.id === editId ? { ...t, ...data } : t);
      }
      const newTodo: Todo = {
        id: uid(), ...data,
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
        order: prev.length,
      };
      return [newTodo, ...prev];
    });
    addToast(editId ? 'タスクを更新しました' : 'タスクを追加しました ✓');
    closeModal();
  }, [editId, addToast, closeModal]);

  const handleDeleteTodo = useCallback((id: string) => {
    setTodos(prev => {
      const todo = prev.find(x => x.id === id);
      if (!todo) return prev;
      const next = prev.filter(x => x.id !== id);
      addToast('削除しました', () => setTodos(cur => [todo, ...cur]));
      return next;
    });
  }, [addToast]);

  const handleToggleComplete = useCallback((id: string) => {
    setTodos(prev => prev.map(t =>
      t.id === id
        ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : null }
        : t
    ));
  }, []);

  const handleReorder = useCallback((srcId: string, destId: string) => {
    setTodos(prev => {
      const next = [...prev];
      const si = next.findIndex(x => x.id === srcId);
      const di = next.findIndex(x => x.id === destId);
      if (si < 0 || di < 0) return prev;
      const [item] = next.splice(si, 1);
      next.splice(di, 0, item);
      return next;
    });
  }, []);

  const handleAddCategory = useCallback((name: string, color: string) => {
    setCategories(prev => [...prev, { id: uid(), name, color }]);
  }, []);

  const handleDeleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    setTodos(prev => prev.map(t => t.category === id ? { ...t, category: '' } : t));
  }, []);

  const handleQuickAdd = useCallback((title: string) => {
    setTodos(prev => {
      const newTodo: Todo = {
        id: uid(), title, desc: '', priority: quickPrio,
        dueDate: '', category: '', completed: false,
        createdAt: new Date().toISOString(), completedAt: null, order: prev.length,
      };
      return [newTodo, ...prev];
    });
    addToast('タスクを追加しました ✓');
  }, [quickPrio, addToast]);

  const handleFilterChange = useCallback((f: FilterType) => {
    setFilter(f);
    setCatFilter(null);
  }, []);

  const handleCatFilterChange = useCallback((id: string | null) => {
    setCatFilter(id);
    if (id) setFilter('');
  }, []);

  const filteredTodos = getFiltered(todos, filter, catFilter, search, sort, prioFilter, categories);
  const counts = getCounts(todos);

  const titles: Record<string, string> = {
    all: 'すべてのタスク', today: '今日', upcoming: '近日中', overdue: '期限切れ', completed: '完了済み',
  };
  const viewTitle = catFilter
    ? (categories.find(c => c.id === catFilter)?.name ?? '')
    : (titles[filter] ?? 'すべてのタスク');

  const total = todos.length;
  const done = todos.filter(x => x.completed).length;
  const t = today();
  const todayAll = todos.filter(x => x.dueDate === t).length;
  const todayDone = todos.filter(x => x.dueDate === t && x.completed).length;
  const pct = todayAll
    ? Math.round(todayDone / todayAll * 100)
    : (done && total ? Math.round(done / total * 100) : 0);

  return (
    <>
      <Sidebar
        counts={counts}
        categories={categories}
        todos={todos}
        filter={filter}
        catFilter={catFilter}
        onFilterChange={handleFilterChange}
        onCatFilterChange={handleCatFilterChange}
        onManageCategories={() => setIsCatModalOpen(true)}
        stats={{ total, done, overdue: counts.overdue, high: todos.filter(x => !x.completed && x.priority === 'high').length }}
        progressPct={pct}
      />
      <div id="main">
        <TopBar
          viewTitle={viewTitle}
          search={search}
          onSearchChange={setSearch}
          onAddClick={() => openModal()}
          theme={theme}
          onThemeToggle={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
        />
        <FilterBar
          sort={sort}
          onSortChange={setSort}
          prioFilter={prioFilter}
          onPrioFilterChange={setPrioFilter}
          view={view}
          onViewChange={setView}
        />
        <div id="content">
          <QuickAdd quickPrio={quickPrio} onQuickPrioChange={setQuickPrio} onAdd={handleQuickAdd} />
          <div id="task-list" className={view === 'grid' ? 'grid-view' : ''}>
            {filteredTodos.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">{search ? '🔍' : '✨'}</div>
                <p>{search ? '検索結果がありません' : 'タスクがありません'}</p>
              </div>
            ) : (
              filteredTodos.map(todo => (
                <TaskCard
                  key={todo.id}
                  todo={todo}
                  categories={categories}
                  dragSrcRef={dragSrcRef}
                  onToggleComplete={handleToggleComplete}
                  onEdit={openModal}
                  onDelete={handleDeleteTodo}
                  onReorder={handleReorder}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <TaskModal
          editId={editId}
          todos={todos}
          categories={categories}
          onSave={handleSaveTodo}
          onClose={closeModal}
        />
      )}
      {isCatModalOpen && (
        <CategoryModal
          categories={categories}
          onAdd={handleAddCategory}
          onDelete={handleDeleteCategory}
          onClose={() => setIsCatModalOpen(false)}
        />
      )}
      <div id="toast-container">
        {toasts.map(item => (
          <Toast key={item.id} item={item} onDismiss={dismissToast} />
        ))}
      </div>
    </>
  );
}
