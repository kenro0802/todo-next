import type { SortType, ViewType } from '@/types';

interface Props {
  sort: SortType;
  onSortChange: (v: SortType) => void;
  prioFilter: string;
  onPrioFilterChange: (v: string) => void;
  view: ViewType;
  onViewChange: (v: ViewType) => void;
}

export default function FilterBar({ sort, onSortChange, prioFilter, onPrioFilterChange, view, onViewChange }: Props) {
  return (
    <div id="filterbar">
      <span className="filter-label">並び替え:</span>
      <select className="filter-select" value={sort} onChange={e => onSortChange(e.target.value as SortType)}>
        <option value="custom">カスタム順</option>
        <option value="created">作成日</option>
        <option value="priority">優先度</option>
        <option value="dueDate">期日</option>
        <option value="title">タイトル</option>
      </select>
      <span className="filter-label" style={{ marginLeft: '8px' }}>優先度:</span>
      <select className="filter-select" value={prioFilter} onChange={e => onPrioFilterChange(e.target.value)}>
        <option value="all">すべて</option>
        <option value="high">高</option>
        <option value="medium">中</option>
        <option value="low">低</option>
      </select>
      <span className="sep" />
      <div className="view-toggle">
        <button className={`view-btn${view === 'list' ? ' active' : ''}`} onClick={() => onViewChange('list')}>☰</button>
        <button className={`view-btn${view === 'grid' ? ' active' : ''}`} onClick={() => onViewChange('grid')}>⊞</button>
      </div>
    </div>
  );
}
