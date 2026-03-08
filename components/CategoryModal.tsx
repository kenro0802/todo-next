'use client';
import { useState } from 'react';
import type { Category } from '@/types';

interface Props {
  categories: Category[];
  onAdd: (name: string, color: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export default function CategoryModal({ categories, onAdd, onDelete, onClose }: Props) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#4f46e5');

  const handleAdd = () => {
    if (!name.trim()) return;
    onAdd(name.trim(), color);
    setName('');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal" style={{ maxWidth: '380px' }}>
        <div className="modal-header">
          <div className="modal-title">カテゴリ管理</div>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="cat-list">
            {categories.map(cat => (
              <div key={cat.id} className="cat-item">
                <span className="cat-item-color" style={{ background: cat.color }} />
                <span className="cat-item-name">{cat.name}</span>
                <button className="task-action-btn del" title="削除" onClick={() => onDelete(cat.id)}>🗑️</button>
              </div>
            ))}
          </div>
          <div className="cat-add-row">
            <input type="color" className="color-input" value={color} onChange={e => setColor(e.target.value)} />
            <input
              type="text"
              className="form-input"
              placeholder="カテゴリ名"
              value={name}
              style={{ flex: 1 }}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAdd(); }}
            />
            <button className="btn btn-primary" onClick={handleAdd}>追加</button>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>閉じる</button>
        </div>
      </div>
    </div>
  );
}
