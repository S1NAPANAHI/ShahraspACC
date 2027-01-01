import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

interface ProvisioningStep {
  id: string;
  label_fa: string;
  status: 'pending' | 'provisioning' | 'done' | 'failed';
}

interface WorkspaceStatus {
  status: 'pending' | 'provisioning' | 'ready' | 'failed';
  steps?: ProvisioningStep[];
}

export default function ProvisioningScreen() {
  const [status, setStatus] = useState<'pending' | 'provisioning' | 'ready' | 'failed'>('pending');
  const [steps, setSteps] = useState<ProvisioningStep[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    let timeoutId: NodeJS.Timeout | null = null;

    async function poll() {
      try {
        const res = await fetch('http://localhost:3001/api/v1/workspace/status');
        if (!res.ok) throw new Error('Failed to fetch status');
        const d: WorkspaceStatus = await res.json();
        if (cancelled) return;
        setStatus(d.status);
        if (d.steps && d.steps.length > 0) {
          setSteps(d.steps);
        }
        if (d.status === 'ready' || d.status === 'failed') return;
      } catch {
        if (cancelled) return;
      }

      // Retry with exponential backoff, max 30s total
      timeoutId = setTimeout(poll, 2000);
    }

    // Start provisioning
    async function startProvisioning() {
      try {
        const res = await fetch('http://localhost:3001/api/v1/workspace/provision', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + btoa(JSON.stringify({ user_id: 'u_1' })),
          },
        });
        if (!res.ok) throw new Error('Failed to start provisioning');
        setStatus('provisioning');
        poll();
      } catch {
        if (cancelled) return;
        setStatus('failed');
        setError('خطا در شروع فرآیند آماده‌سازی. لطفاً مجدداً تلاش کنید.');
      }
    }

    startProvisioning();

    // 30 second timeout
    const timeoutTimer = setTimeout(() => {
      if (!cancelled && status !== 'ready') {
        setStatus('failed');
        setError('زمان انتظار به پایان رسید. لطفاً مجدداً تلاش کنید.');
      }
    }, 30000);

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
      clearTimeout(timeoutTimer);
    };
  }, [status]);

  function getStatusIcon(stepStatus: ProvisioningStep['status']) {
    switch (stepStatus) {
      case 'done':
        return (
          <span className="text-[var(--color-success-500)]" aria-hidden="true">
            ✓
          </span>
        );
      case 'provisioning':
        return <Spinner className="size-5 text-[var(--color-warning-500)]" aria-hidden="true" />;
      default:
        return (
          <span className="text-[var(--color-text-muted)]" aria-hidden="true">
            ○
          </span>
        );
    }
  }

  function getStatusLabel(stepStatus: ProvisioningStep['status']) {
    switch (stepStatus) {
      case 'done':
        return 'انجام شده';
      case 'provisioning':
        return 'در حال انجام';
      default:
        return 'در انتظار';
    }
  }

  return (
    <div className="mx-auto max-w-[560px] px-[var(--gutter-mobile)] py-[var(--space-10)] text-center">
      <div className="mb-[var(--space-4)] flex justify-center">
        <Spinner className="size-12 text-[var(--color-primary-500)]" aria-hidden="true" />
      </div>
      <h1 className="text-[var(--text-h1)] mb-[var(--space-2)]">
        در حال آماده‌سازی فضای کاری شما…
      </h1>
      <p className="text-[var(--color-text-muted)] mb-[var(--space-8)] text-[var(--text-body-sm)]">
        معمولاً کمتر از ۳۰ ثانیه طول می‌کشد.
      </p>

      {steps.length > 0 && (
        <div className="mb-[var(--space-8)] text-start bg-[var(--color-surface)] rounded-[var(--radius-md)] p-[var(--space-4)] shadow-[var(--shadow-1)]">
          {steps.map(st => (
            <div
              key={st.id}
              className="flex items-center gap-[var(--space-3)] p-[var(--space-2)]"
              role="status"
              aria-label={`${st.label_fa}: ${getStatusLabel(st.status)}`}
            >
              <span className="shrink-0 size-6 flex items-center justify-center">
                {getStatusIcon(st.status)}
              </span>
              <span className="text-[var(--text-body)]">{st.label_fa}</span>
              <span className="ms-auto text-[var(--text-caption)] text-[var(--color-text-muted)]">
                {getStatusLabel(st.status)}
              </span>
            </div>
          ))}
        </div>
      )}

      {status === 'ready' && (
        <p className="mb-[var(--space-6)] text-[var(--color-success-700)] font-medium">
          فضای کاری شما آماده است!
        </p>
      )}

      {(status === 'failed' || error) && (
        <>
          {error && (
            <p
              className="mb-[var(--space-4)] text-[var(--color-danger-700)] text-[var(--text-body-sm)]"
              role="alert"
            >
              {error}
            </p>
          )}
          <Button
            variant="outline"
            size="lg"
            onClick={() => window.location.reload()}
            className="w-full"
            style={{ height: '52px' }}
          >
            تلاش مجدد
          </Button>
        </>
      )}
    </div>
  );
}
