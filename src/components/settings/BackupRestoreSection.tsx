import { useCallback, useEffect, useState } from 'react';
import React from 'react';
import { AlertTriangle, Download } from 'lucide-react';
import { appDataDir } from '@tauri-apps/api/path';
import { backupDatabase, restoreDatabase } from '@/lib/ipc/settings';
import { Button } from '@/components/ui/button';

type Op = 'backup' | 'restore';

interface OpStatus {
  op: Op;
  ok: boolean;
  message: string;
}

const okColor = 'var(--color-success-500)';
const errColor = 'var(--color-danger-500)';

const inputStyle = {
  background: 'var(--color-surface)',
  color: 'var(--color-text-primary)',
  border: '1px solid var(--color-border)',
  borderRadius: '6px',
  padding: '6px 8px',
  fontSize: '12px',
  textAlign: 'left' as const,
};

const btnPrimary = {
  background: '#F59E0B',
  color: '#111317',
  fontWeight: 700,
  borderRadius: 8,
  height: 38,
  border: 'none',
  padding: '0 16px',
  fontSize: '13px',
};

const btnSecondary = {
  background: '#1E1E1E',
  color: '#D4D8E2',
  borderRadius: 8,
  height: 36,
  border: 'none',
  padding: '0 14px',
  fontSize: '12px',
};

const btnDanger = {
  background: 'rgba(239, 68, 68, 0.16)',
  color: '#FCA5A5',
  border: '1px solid rgba(239, 68, 68, 0.4)',
  borderRadius: 8,
  height: 38,
  fontWeight: 600,
  padding: '0 16px',
};

const cardHeader = (icon: React.ReactElement, title: string, subtitle: string) => (
  <div className="flex items-center gap-10 text-right">
    <div className="shrink-0">{icon}</div>
    <div className="flex flex-col items-end">
      <h4 className="text-sm font-semibold leading-none" style={{ color: 'var(--color-text-primary)', margin: 0 }}>
        {title}
      </h4>
      <p className="text-[12px]" style={{ color: '#8E96A8', margin: 0, marginTop: '2px' }}>
        {subtitle}
      </p>
    </div>
  </div>
);

export default function BackupRestoreSection() {
  const [backupPath, setBackupPath] = useState('');
  const [backupDir, setBackupDir] = useState('');
  const [restorePath, setRestorePath] = useState('');
  const [opStatus, setOpStatus] = useState<OpStatus | null>(null);
  const [confirmingRestore, setConfirmingRestore] = useState(false);
  const [pendingOp, setPendingOp] = useState<Op | null>(null);

  const pending = pendingOp !== null;

  useEffect(() => {
    let cancelled = false;
    appDataDir()
      .then(dir => {
        if (cancelled) return;
        const backupFolder = `${dir}/backups`;
        setBackupDir(backupFolder);
        const stamp = new Date()
          .toLocaleString('sv-SE')
          .replace(/[ :]/g, ch => (ch === ' ' ? '_' : '-'));
        setBackupPath(`${backupFolder}/ledger-${stamp}.db`);
      })
      .catch(() => {
        // appDataDir unavailable outside Tauri — leave inputs empty
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleBackup = useCallback(async () => {
    if (!backupPath) return;
    setPendingOp('backup');
    setOpStatus(null);
    try {
      await backupDatabase(backupPath);
      setOpStatus({ op: 'backup', ok: true, message: 'پشتیبان با موفقیت ذخیره شد' });
    } catch (err) {
      setOpStatus({
        op: 'backup',
        ok: false,
        message: err instanceof Error ? err.message : 'خطای نامشخص در پشتیبان‌گیری',
      });
    } finally {
      setPendingOp(null);
    }
  }, [backupPath]);

  const handleRestore = useCallback(async () => {
    if (!restorePath) return;
    setPendingOp('restore');
    setConfirmingRestore(false);
    try {
      await restoreDatabase(restorePath);
      setOpStatus({ op: 'restore', ok: true, message: 'بازگردانی با موفقیت انجام شد' });
    } catch (err) {
      setOpStatus({
        op: 'restore',
        ok: false,
        message: err instanceof Error ? err.message : 'خطای نامشخص در بازگردانی',
      });
    } finally {
      setPendingOp(null);
    }
  }, [restorePath]);

  return (
    <section id="settings-backup-restore" dir="rtl">
      {/* Backup card */}
      <div className="space-y-3">
        {cardHeader(
          <Download className="size-5 shrink-0" style={{ color: '#F59E0B' }} />,
          'پشتیبان‌گیری پایگاه داده',
          'یک نسخه پشتیبان کامل از فایل پایگاه داده محلی تهیه کنید.'
        )}

        {/* Status row */}
        <div className="flex flex-col lg:flex-row gap-3 lg:gap-6 items-end lg:items-center text-right">
          <div className="flex flex-col items-end gap-1">
            <span className="text-[12px]" style={{ color: '#8E96A8' }}>
              آخرین پشتیبان
            </span>
            <span className="text-sm font-medium" style={{ color: '#F4F5F7' }}>
              ۱۴۰۵/۱۰/۱۰ — ۰۱:۳۰
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[12px]" style={{ color: '#8E96A8' }}>
              مسیر ذخیره‌سازی
            </span>
            <div className="flex items-end gap-2">
              <span
                className="text-xs font-mono"
                dir="ltr"
                style={{
                  color: '#CBD5E1',
                  background: 'rgba(255,255,255,0.06)',
                  padding: '4px 8px',
                  borderRadius: 6,
                  textAlign: 'left',
                }}
              >
                {backupDir || '…/backups/'}
              </span>
              <Button
                onClick={() => {}}
                disabled
                style={btnSecondary}
              >
                انتخاب پوشه
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-2 lg:gap-4 items-end lg:items-center justify-end lg:justify-start">
          <Button
            onClick={handleBackup}
            disabled={pending || !backupPath}
            loading={pendingOp === 'backup'}
            style={btnPrimary}
          >
            پشتیبان‌گیری
          </Button>
        </div>
      </div>

      {/* Restore — danger zone */}
      <div
        className="mt-6 space-y-3"
        style={{
          background: '#1A1E27',
          border: '1px solid rgba(239, 68, 68, 0.25)',
          borderRadius: 12,
          padding: '18px 20px',
        }}
      >
        {cardHeader(
          <AlertTriangle className="size-5 shrink-0" style={{ color: '#EF4444' }} />,
          'بازگردانی پایگاه داده',
          'هشدار: فایل پشتیبان جایگزین داده‌های فعلی می‌شود و این عملیات قابل بازگشت نیست.'
        )}

        {/* Input row */}
        <div className="flex flex-col lg:flex-row gap-2 lg:gap-3 items-end lg:items-center text-right">
          <div className="flex flex-col items-end gap-1 min-w-[120px]">
            <label className="text-[12px] font-medium" style={{ color: '#8E96A8' }}>
              مسیر فایل پشتیبان
            </label>
          </div>
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={restorePath}
              onChange={e => setRestorePath(e.target.value)}
              dir="ltr"
              placeholder="مسیر فایل .db را انتخاب یا وارد کنید"
              className="w-full text-sm"
              style={inputStyle}
            />
          </div>
          <Button
            onClick={() => {}}
            disabled
            style={btnSecondary}
          >
            انتخاب فایل
          </Button>
        </div>

        <div className="flex flex-col lg:flex-row gap-2 lg:gap-4 items-end lg:items-center justify-end lg:justify-start pt-2">
          <Button
            onClick={() => setConfirmingRestore(true)}
            disabled={pending || !restorePath}
            loading={pendingOp === 'restore'}
            style={btnDanger}
          >
            بازگردانی
          </Button>
        </div>

        {confirmingRestore && (
          <div className="flex gap-2 justify-end pt-3">
            <Button
              onClick={handleRestore}
              disabled={pending}
              loading={pendingOp === 'restore'}
              style={btnDanger}
            >
              بله، بازیابی شود
            </Button>
            <Button
              onClick={() => setConfirmingRestore(false)}
              style={btnSecondary}
            >
              لغو
            </Button>
          </div>
        )}
      </div>

      {opStatus && (
        <p className="mt-3 text-xs font-mono" style={{ color: opStatus.ok ? okColor : errColor }}>
          {opStatus.ok ? '✓' : '✗'} {opStatus.message}
        </p>
      )}
    </section>
  );
}
