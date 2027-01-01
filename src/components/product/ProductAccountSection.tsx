import AccountSelect from '@/components/forms/AccountSelect';

export interface ProductAccountSectionProps {
  incomeAccountId: string;
  expenseAccountId: string;
  onIncomeAccountChange: (value: string) => void;
  onExpenseAccountChange: (value: string) => void;
  accounts: { value: string; label: string }[];
  incomeAccountError?: string;
  expenseAccountError?: string;
}

export default function ProductAccountSection({
  incomeAccountId,
  expenseAccountId,
  onIncomeAccountChange,
  onExpenseAccountChange,
  accounts,
  incomeAccountError,
  expenseAccountError,
}: ProductAccountSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <AccountSelect
        id="product-income-account"
        label="حساب درآمد"
        value={incomeAccountId}
        accounts={accounts}
        onChange={onIncomeAccountChange}
        error={incomeAccountError}
        required
      />
      <AccountSelect
        id="product-expense-account"
        label="حساب هزینه"
        value={expenseAccountId}
        accounts={accounts}
        onChange={onExpenseAccountChange}
        error={expenseAccountError}
        required
      />
    </div>
  );
}
