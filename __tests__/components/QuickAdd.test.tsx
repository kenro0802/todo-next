import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuickAdd from '@/components/QuickAdd';

describe('QuickAdd', () => {
  describe('タスクの追加', () => {
    it('テキストを入力してEnterを押すとonAddが呼ばれる', async () => {
      const user = userEvent.setup();
      const onAdd = jest.fn();
      render(<QuickAdd quickPrio="high" onQuickPrioChange={jest.fn()} onAdd={onAdd} />);

      const input = screen.getByPlaceholderText(/タスクをすばやく追加/);
      await user.type(input, '新タスク{Enter}');

      expect(onAdd).toHaveBeenCalledWith('新タスク');
    });

    it('Enter後に入力欄がクリアされる', async () => {
      const user = userEvent.setup();
      render(<QuickAdd quickPrio="high" onQuickPrioChange={jest.fn()} onAdd={jest.fn()} />);

      const input = screen.getByPlaceholderText(/タスクをすばやく追加/);
      await user.type(input, 'テスト{Enter}');

      expect(input).toHaveValue('');
    });

    it('空文字でEnterを押してもonAddが呼ばれない', async () => {
      const user = userEvent.setup();
      const onAdd = jest.fn();
      render(<QuickAdd quickPrio="high" onQuickPrioChange={jest.fn()} onAdd={onAdd} />);

      const input = screen.getByPlaceholderText(/タスクをすばやく追加/);
      await user.type(input, '{Enter}');

      expect(onAdd).not.toHaveBeenCalled();
    });

    it('スペースのみの入力はonAddが呼ばれない', async () => {
      const user = userEvent.setup();
      const onAdd = jest.fn();
      render(<QuickAdd quickPrio="high" onQuickPrioChange={jest.fn()} onAdd={onAdd} />);

      const input = screen.getByPlaceholderText(/タスクをすばやく追加/);
      await user.type(input, '   {Enter}');

      expect(onAdd).not.toHaveBeenCalled();
    });
  });

  describe('優先度の選択', () => {
    it('初期状態で指定した優先度ドットにselectedクラスが付く', () => {
      render(<QuickAdd quickPrio="medium" onQuickPrioChange={jest.fn()} onAdd={jest.fn()} />);
      const mediumDot = document.querySelector('.prio-dot.medium');
      expect(mediumDot).toHaveClass('selected');
    });

    it('低優先度ドットをクリックするとonQuickPrioChangeが"low"で呼ばれる', () => {
      const onQuickPrioChange = jest.fn();
      render(<QuickAdd quickPrio="high" onQuickPrioChange={onQuickPrioChange} onAdd={jest.fn()} />);
      const lowDot = document.querySelector('.prio-dot.low')!;
      fireEvent.click(lowDot);
      expect(onQuickPrioChange).toHaveBeenCalledWith('low');
    });

    it('高優先度ドットをクリックするとonQuickPrioChangeが"high"で呼ばれる', () => {
      const onQuickPrioChange = jest.fn();
      render(<QuickAdd quickPrio="low" onQuickPrioChange={onQuickPrioChange} onAdd={jest.fn()} />);
      const highDot = document.querySelector('.prio-dot.high')!;
      fireEvent.click(highDot);
      expect(onQuickPrioChange).toHaveBeenCalledWith('high');
    });
  });
});
