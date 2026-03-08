'use client';
import { useState, useEffect } from 'react';
import type { Todo, Category, PrioType } from '@/types';

interface Props {
  editId: string | null;
  todos: Todo[];
  categories: Category[];
  onSave: (data: Pick<Todo, 'title' | 'desc' | 'priority' | 'dueDate' | 'category'>) => void;
  onClose: () => void;
}

export default function TaskModal({ editId, todos, categories, onSave, onClose }: Props) {
  const todo = editId ? todos.find(x => x.id === editId) : null;
  const [title, setTitle] = useState(todo?.title ?? '');
  const [desc, setDesc] = useState(todo?.desc ?? '');
  const [due, setDue] = useState(todo?.dueDate ?? '');
  const [priority, setPriority] = useState<PrioType>(todo?.priority ?? 'high');
  const [category, setCategory] = useState(todo?.category ?? '');

  useEffect(() => {
    (document.getElementById('f-title') as HTMLInputElement | null)?.focus();
  }, []);

  const handleSave = () => {
    if (!title.trim()) {
      (document.getElementById('f-title') as HTMLInputElement | null)?.focus();
      return;
    }
    onSave({ title: title.trim(), desc, priority, dueDate: due, category });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{editId ? 'タスクを編集' : 'タスクを追加'}</div>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">タイトル *</label>
            <input
              type="text"
              className="form-input"
              id="f-title"
              placeholder="タスクのタイトル"
              value={title}
              onChange={e => setTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSave(); }}
            />
          </div>
          <div className="form-group">
            <label className="form-label">詳細</label>
            <textarea
              className="form-textarea"
              placeholder="詳細メモ（任意）"
              value={desc}
              onChange={e => setDesc(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">優先度</label>
            <div className="prio-picker">
              {(['high', 'medium', 'low'] as PrioType[]).map(p => (
                <button
                  key={p}
                  type="button"
                  className={`prio-btn${priority === p ? ' selected' : ''}`}
                  data-p={p}
                  onClick={() => setPriority(p)}
                >
                  {p === 'high' ? '🔴 高' : p === 'medium' ? '🟠 中' : '🟢 低'}
                </button>
              ))}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">期日</label>
              <input type="date" className="form-input" value={due} onChange={e => setDue(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">カテゴリ</label>
              <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="">なし</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>キャンセル</button>
          <button className="btn btn-primary" onClick={handleSave}>保存</button>
        </div>
      </div>
    </div>
  );
}
