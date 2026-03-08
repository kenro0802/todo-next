import type { MutableRefObject } from 'react';
import type { Todo, Category } from '@/types';
import { daysLeft, fmtDate } from '@/lib/utils';

interface Props {
  todo: Todo;
  categories: Category[];
  dragSrcRef: MutableRefObject<string | null>;
  onToggleComplete: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onReorder: (srcId: string, destId: string) => void;
}

export default function TaskCard({ todo, categories, dragSrcRef, onToggleComplete, onEdit, onDelete, onReorder }: Props) {
  const cat = categories.find(c => c.id === todo.category);
  const dl = daysLeft(todo.dueDate);

  let dueTag: React.ReactNode = null;
  if (todo.dueDate) {
    if (dl === 0) dueTag = <span className="tag due-today">今日</span>;
    else if (dl !== null && dl < 0) dueTag = <span className="tag due-overdue">⚠ {Math.abs(dl)}日超過</span>;
    else if (dl !== null && dl <= 3) dueTag = <span className="tag due-soon">残{dl}日</span>;
    else dueTag = <span className="tag">{fmtDate(todo.dueDate)}</span>;
  }

  const prioLabel: Record<string, string> = { high: '高', medium: '中', low: '低' };
  const prioClass: Record<string, string> = { high: 'prio-high', medium: 'prio-medium', low: 'prio-low' };

  return (
    <div
      className={`task-card${todo.completed ? ' completed-card' : ''}`}
      data-priority={todo.priority}
      draggable
      onDragStart={e => {
        dragSrcRef.current = todo.id;
        setTimeout(() => (e.target as HTMLElement).classList.add('dragging'), 0);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragEnd={e => (e.target as HTMLElement).classList.remove('dragging')}
      onDragOver={e => { e.preventDefault(); (e.currentTarget as HTMLElement).classList.add('drag-over'); }}
      onDragLeave={e => (e.currentTarget as HTMLElement).classList.remove('drag-over')}
      onDrop={e => {
        e.preventDefault();
        (e.currentTarget as HTMLElement).classList.remove('drag-over');
        if (dragSrcRef.current && dragSrcRef.current !== todo.id) {
          onReorder(dragSrcRef.current, todo.id);
        }
      }}
    >
      <div className="drag-handle" title="ドラッグで並べ替え">⠿</div>
      <div
        className={`task-check${todo.completed ? ' checked' : ''}`}
        onClick={e => { e.stopPropagation(); onToggleComplete(todo.id); }}
      >
        {todo.completed ? '✓' : ''}
      </div>
      <div className="task-body">
        <div className="task-title">{todo.title}</div>
        {todo.desc && <div className="task-desc">{todo.desc}</div>}
        <div className="task-meta">
          <span className={`tag ${prioClass[todo.priority]}`}>{prioLabel[todo.priority]}</span>
          {dueTag}
          {cat && (
            <span className="tag">
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: cat.color, display: 'inline-block' }} />
              {' '}{cat.name}
            </span>
          )}
        </div>
      </div>
      <div className="task-actions">
        <button
          className="task-action-btn"
          title="編集"
          onClick={e => { e.stopPropagation(); onEdit(todo.id); }}
        >✏️</button>
        <button
          className="task-action-btn del"
          title="削除"
          onClick={e => { e.stopPropagation(); onDelete(todo.id); }}
        >🗑️</button>
      </div>
    </div>
  );
}
