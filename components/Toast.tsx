'use client';
import { useState } from 'react';
import type { ToastItem } from '@/types';

interface Props {
  item: ToastItem;
  onDismiss: (id: string) => void;
}

export default function Toast({ item, onDismiss }: Props) {
  const [hiding, setHiding] = useState(false);

  const handleUndo = () => {
    item.undoFn?.();
    setHiding(true);
    setTimeout(() => onDismiss(item.id), 300);
  };

  return (
    <div className={`toast${hiding ? ' hide' : ''}`}>
      <span>{item.msg}</span>
      {item.undoFn && (
        <button className="toast-undo" onClick={handleUndo}>元に戻す</button>
      )}
    </div>
  );
}
