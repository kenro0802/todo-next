'use client';
import { useState } from 'react';
import type { PrioType } from '@/types';

interface Props {
  quickPrio: PrioType;
  onQuickPrioChange: (p: PrioType) => void;
  onAdd: (title: string) => void;
}

export default function QuickAdd({ quickPrio, onQuickPrioChange, onAdd }: Props) {
  const [value, setValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const title = value.trim();
      if (title) { onAdd(title); setValue(''); }
    }
  };

  return (
    <div id="quick-add">
      <span style={{ color: 'var(--text3)', fontSize: '18px' }}>＋</span>
      <input
        type="text"
        id="quick-input"
        placeholder="タスクをすばやく追加… (Enterで確定)"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className="quick-priority">
        {(['high', 'medium', 'low'] as PrioType[]).map(p => (
          <div
            key={p}
            className={`prio-dot ${p}${quickPrio === p ? ' selected' : ''}`}
            title={p === 'high' ? '高優先度' : p === 'medium' ? '中優先度' : '低優先度'}
            onClick={() => onQuickPrioChange(p)}
          />
        ))}
      </div>
    </div>
  );
}
