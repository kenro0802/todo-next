interface Props {
  viewTitle: string;
  search: string;
  onSearchChange: (v: string) => void;
  onAddClick: () => void;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
}

export default function TopBar({ viewTitle, search, onSearchChange, onAddClick, theme, onThemeToggle }: Props) {
  return (
    <div id="topbar">
      <div id="view-title">{viewTitle}</div>
      <div className="search-wrap">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          id="search-input"
          placeholder="検索… (/)"
          value={search}
          onChange={e => onSearchChange(e.target.value)}
        />
      </div>
      <button className="btn btn-primary" onClick={onAddClick}>
        ＋ 追加{' '}
        <kbd style={{ fontSize: '10px', opacity: 0.7, background: 'rgba(255,255,255,.2)', padding: '0 4px', borderRadius: '3px' }}>N</kbd>
      </button>
      <button className="icon-btn" title="ダークモード切替" onClick={onThemeToggle}>
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
    </div>
  );
}
