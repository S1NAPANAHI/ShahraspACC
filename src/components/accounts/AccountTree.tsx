import { type CSSProperties, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Account } from '@/types/account';
import commonConstants from '@/components/shell/commonConstants';
import CommonDataTable from '@/components/shell/CommonDataTable';
import { accountTypeLabel, TYPE_CONFIG } from './accountsConstants';

export interface AccountTreeProps {
  /** Flat account list (already filtered by the page); rendered as a table. */
  accounts: Account[];
  /** Kept for interface compatibility; the page pre-filters before passing accounts. */
  search?: string;
  /** Kept for interface compatibility; the page pre-filters before passing accounts. */
  typeFilter?: string;
  /** Callback to open the account view page. */
  onView?: (id: string) => void;
  /** Edit handler for the row's pencil action. */
  onEdit?: (id: string) => void;
  /** Delete handler for the row's trash action; the caller owns the confirmation dialog. */
  onDelete?: (id: string) => void;
}

export function filterAccounts(accounts: Account[], search: string, typeFilter: string): Account[] {
  const q = search.trim().toLowerCase();
  return accounts.filter(account => {
    const matchesSearch =
      !q || account.code.toLowerCase().includes(q) || account.name.toLowerCase().includes(q);
    const matchesType = typeFilter === 'all' || account.account_type === typeFilter;
    return matchesSearch && matchesType;
  });
}

const sortByCode = (accounts: Account[]): Account[] =>
  [...accounts].sort((a, b) => a.code.localeCompare(b.code));

const codeCellStyle: CSSProperties = {
  fontSize: '12px',
  fontVariantNumeric: 'tabular-nums',
  fontFamily: "'JetBrains Mono', Consolas, monospace",
  color: '#A1A1AA',
  background: 'rgba(255,255,255,0.04)',
  padding: '2px 8px',
  borderRadius: '6px',
  letterSpacing: '0.05em',
  whiteSpace: 'nowrap',
};

const typeBadgeStyle = (bg: string, text: string): CSSProperties => ({
  fontSize: '12px',
  fontWeight: '600',
  padding: '2px 8px',
  borderRadius: '6px',
  background: bg,
  color: text,
  whiteSpace: 'nowrap',
});

const statusBadgeStyle: CSSProperties = {
  fontSize: '12px',
  fontWeight: '600',
  padding: '2px 8px',
  borderRadius: '6px',
  background: commonConstants.EMERALD_BG,
  color: commonConstants.EMERALD_TEXT,
  whiteSpace: 'nowrap',
};

export default function AccountTree({ accounts, onView, onEdit, onDelete }: AccountTreeProps) {
  const navigate = useNavigate();

  const handleView = useCallback(
    (id: string) => {
      if (onView) {
        onView(id);
      } else {
        navigate(`/accounts/${id}/view`);
      }
    },
    [navigate, onView]
  );

  const sorted = useMemo(() => sortByCode(accounts), [accounts]);

  const columns = [
    {
      key: 'code',
      label: 'کد حساب',
      align: 'end' as const,
      cell: (row: Account) => (
        <span dir="ltr" style={codeCellStyle}>
          {row.code}
        </span>
      ),
    },
    {
      key: 'name',
      label: 'نام حساب',
      align: 'end' as const,
      cell: (row: Account) => (
        <span
          style={{
            fontWeight: '500',
            color: '#E4E4E7',
            fontSize: '14px',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
          onClick={() => handleView(row.id)}
          role="button"
          tabIndex={0}
          aria-label={`${row.code} — ${row.name}`}
        >
          {row.name}
        </span>
      ),
    },
    {
      key: 'type',
      label: 'نوع حساب',
      align: 'center' as const,
      cell: (row: Account) => {
        const type = TYPE_CONFIG[row.account_type] ?? TYPE_CONFIG.asset;
        return (
          <span style={typeBadgeStyle(type.bg, type.text)}>
            {accountTypeLabel(row.account_type)}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'وضعیت',
      align: 'center' as const,
      cell: () => <span style={statusBadgeStyle}>فعال</span>,
    },
  ];

  return (
    <CommonDataTable
      rows={sorted}
      columns={columns}
      actions={{
        edit: (row: Account) => {
          if (onEdit) onEdit(row.id);
        },
        delete: (id: string) => {
          if (onDelete) onDelete(id);
        },
        rowId: (row: Account) => row.id,
      }}
    />
  );
}
