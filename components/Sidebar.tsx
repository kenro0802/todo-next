import type { ReactNode } from 'react';
import type { Todo, Category, FilterType } from '@/types';

interface Props {
  counts: { all: number; today: number; upcoming: number; overdue: number; completed: number };
  categories: Category[];
  todos: Todo[];
  filter: FilterType;
  catFilter: string | null;
  onFilterChange: (f: FilterType) => void;
  onCatFilterChange: (id: string | null) => void;
  onManageCategories: () => void;
  stats: { total: number; done: number; overdue: number; high: number };
  progressPct: number;
}

const OverdueIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" style={{ color: '#ef4444', flexShrink: 0 }}>
    <path d="M12 2L1 21h22L12 2zm0 3.5L21 20H3L12 5.5zm-1 5.5v5h2v-5h-2zm0 7v2h2v-2h-2z" />
  </svg>
);

const NAV_ITEMS: { filter: FilterType; icon: ReactNode; label: string; key: keyof ReturnType<() => { all: number; today: number; upcoming: number; overdue: number; completed: number }> }[] = [
  { filter: 'all', icon: '📋', label: 'すべて', key: 'all' },
  { filter: 'today', icon: '☀️', label: '今日', key: 'today' },
  { filter: 'upcoming', icon: '📅', label: '近日中', key: 'upcoming' },
  { filter: 'overdue', icon: <OverdueIcon />, label: '期限切れ', key: 'overdue' },
  { filter: 'completed', icon: '✅', label: '完了済み', key: 'completed' },
];

export default function Sidebar({
  counts, categories, todos, filter, catFilter,
  onFilterChange, onCatFilterChange, onManageCategories,
  stats, progressPct,
}: Props) {
  return (
    <nav id="sidebar">
      <div className="sidebar-logo">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
        </svg>
        TodoFlow
      </div>

      <div className="progress-section">
        <div className="progress-label">
          <span>今日の進捗</span>
          <span>{progressPct}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="nav-section">
        <div className="nav-label">フィルター</div>
        {NAV_ITEMS.map(item => (
          <div
            key={item.filter}
            className={`nav-item${!catFilter && filter === item.filter ? ' active' : ''}`}
            data-filter={item.filter}
            onClick={() => onFilterChange(item.filter)}
          >
            <span className="nav-icon" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{item.icon}</span>
            {item.label}
            <span className="nav-badge">{counts[item.key]}</span>
          </div>
        ))}
      </div>

      <div className="nav-section" id="cat-nav-section">
        <div className="nav-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingRight: '4px' }}>
          カテゴリ
          <button
            className="icon-btn"
            title="カテゴリ管理"
            style={{ width: '22px', height: '22px', fontSize: '13px' }}
            onClick={onManageCategories}
          >＋</button>
        </div>
        <div id="cat-nav-list">
          {categories.map(cat => {
            const count = todos.filter(x => x.category === cat.id && !x.completed).length;
            return (
              <div
                key={cat.id}
                className={`nav-item${catFilter === cat.id ? ' active' : ''}`}
                onClick={() => onCatFilterChange(catFilter === cat.id ? null : cat.id)}
              >
                <span className="cat-dot" style={{ background: cat.color }} />
                {cat.name}
                <span className="nav-badge">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="stats-section">
        <div className="stats-title">統計</div>
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-num">{stats.total}</div><div className="stat-desc">合計</div></div>
          <div className="stat-card"><div className="stat-num">{stats.done}</div><div className="stat-desc">完了</div></div>
          <div className="stat-card"><div className="stat-num">{stats.overdue}</div><div className="stat-desc">期限切れ</div></div>
          <div className="stat-card"><div className="stat-num">{stats.high}</div><div className="stat-desc">高優先度</div></div>
        </div>
      </div>
    </nav>
  );
}
