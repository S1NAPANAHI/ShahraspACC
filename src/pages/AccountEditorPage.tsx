import { useCallback, useEffect, useState } from 'react';
import { useMatch, useNavigate, useParams } from 'react-router-dom';
import { useAccountsStore } from '@/stores/accountsStore';
import AccountEditorForm from '@/components/accounts/AccountEditorForm';
import AccountEditorView from '@/components/accounts/AccountEditorView';
import type { Account, AccountInput } from '@/types/account';
import commonConstants from '@/components/shell/commonConstants';

type Mode = 'add' | 'view' | 'edit';

const ERROR_BANNER = {
  color: commonConstants.RED_TEXT,
  background: commonConstants.RED_BG,
  border: `1px solid ${commonConstants.RED_TEXT}`,
  borderRadius: '10px',
  padding: '12px 16px',
} as const;

export default function AccountEditorPage() {
  const { getOne, create, update, loading } = useAccountsStore();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const editMatch = useMatch('/accounts/:id/edit');

  const mode: Mode = !id ? 'add' : editMatch ? 'edit' : 'view';
  const [account, setAccount] = useState<Account | null>(null);
  const [accountLoading, setAccountLoading] = useState(Boolean(id));
  const [accountError, setAccountError] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!id) {
      setAccount(null);
      setAccountError('');
      setAccountLoading(false);
      return;
    }
    let cancelled = false;
    setAccount(null);
    setAccountError('');
    setAccountLoading(true);
    void getOne(id)
      .then(found => {
        if (cancelled) return;
        setAccount(found);
        if (!found) setAccountError('حساب پیدا نشد');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setAccountError(String(err));
      })
      .finally(() => {
        if (!cancelled) setAccountLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, getOne]);

  const handleSave = useCallback(
    async (input: AccountInput) => {
      setSaveError('');
      try {
        if ('id' in input) {
          await update(input);
        } else {
          await create(input);
        }
        navigate('/chart-of-accounts');
      } catch (err) {
        setSaveError(String(err));
      }
    },
    [create, update, navigate]
  );

  const handleCancel = useCallback(() => {
    navigate('/chart-of-accounts');
  }, [navigate]);

  const handleEdit = useCallback(() => {
    if (id) navigate(`/accounts/${id}/edit`);
  }, [id, navigate]);

  if (accountLoading && !account) {
    return <p style={{ color: commonConstants.MUTED }}>در حال بارگذاری…</p>;
  }
  if (accountError) {
    return <p style={ERROR_BANNER}>خطا: {accountError}</p>;
  }
  if (saveError) {
    return <p style={ERROR_BANNER}>خطا: {saveError}</p>;
  }

  const showView = mode === 'view';

  return (
    <div
      className="min-h-screen"
      dir="rtl"
      lang="fa"
      style={{ ...commonConstants.pageTextStyle, overflowY: showView ? 'hidden' : 'auto' }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        <div className="w-full px-6 py-8">
          {showView && account ? (
            <AccountEditorView account={account} onEdit={handleEdit} onBack={handleCancel} />
          ) : (
            <AccountEditorForm
              mode={mode === 'edit' ? 'edit' : 'add'}
              initial={account}
              busy={accountLoading || loading}
              onSave={handleSave}
              onCancel={handleCancel}
            />
          )}
        </div>
      </div>
    </div>
  );
}
