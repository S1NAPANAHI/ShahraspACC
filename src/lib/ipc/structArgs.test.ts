import { beforeEach, describe, expect, it, vi } from 'vitest';

const { invokeMock } = vi.hoisted(() => ({ invokeMock: vi.fn() }));
vi.mock('./invoke', () => ({ invoke: invokeMock }));

import { setProfileModules } from './profile';
import { changePassword } from './onboarding-auth';
import {
  getFiscalPeriods,
  getCurrentFiscalPeriod,
  openFiscalPeriod,
  closeFiscalPeriod,
  reopenFiscalPeriod,
  isDateInOpenPeriod,
} from './fiscalPeriod';
import {
  createNotification,
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  dismissNotification,
} from './notifications';
import {
  upsertDocumentNumberingSequence,
  getDocumentNumberingSequences,
  previewDocumentNumber,
} from './document_numbering';
import { normalizePersian } from './persian';
import { rialToToman, tomanToRial } from './rialToman';

describe('Tauri struct-parameter envelope', () => {
  beforeEach(() => invokeMock.mockReset());

  it('wraps set_profile_modules under input', async () => {
    invokeMock.mockResolvedValue(undefined);
    await setProfileModules('p1', ['calendar', 'invoices']);
    expect(invokeMock).toHaveBeenCalledWith('set_profile_modules', {
      input: { profile_id: 'p1', modules: ['calendar', 'invoices'] },
    });
  });

  it('wraps onboarding_change_password under params', async () => {
    invokeMock.mockResolvedValue({ success: true });
    await changePassword('u1', 'old', 'new');
    expect(invokeMock).toHaveBeenCalledWith('onboarding_change_password', {
      params: { user_id: 'u1', current_password: 'old', new_password: 'new' },
    });
  });

  it('wraps fiscal-period commands under input', async () => {
    invokeMock.mockResolvedValue([]);
    await getFiscalPeriods({ profile_id: 'p1' });
    expect(invokeMock).toHaveBeenLastCalledWith('get_fiscal_periods', {
      input: { profile_id: 'p1' },
    });

    invokeMock.mockClear();
    await openFiscalPeriod({ profile_id: 'p1', start_date: '2026-01-01', end_date: '2026-12-31' });
    expect(invokeMock).toHaveBeenCalledWith('open_fiscal_period', {
      input: { profile_id: 'p1', start_date: '2026-01-01', end_date: '2026-12-31' },
    });

    invokeMock.mockClear();
    await closeFiscalPeriod({ profile_id: 'p1', reason: 'year end' });
    expect(invokeMock).toHaveBeenCalledWith('close_fiscal_period', {
      input: { profile_id: 'p1', reason: 'year end' },
    });

    invokeMock.mockClear();
    await reopenFiscalPeriod({ period_id: 'per1' });
    expect(invokeMock).toHaveBeenCalledWith('reopen_fiscal_period', {
      input: { period_id: 'per1' },
    });

    invokeMock.mockClear();
    await getCurrentFiscalPeriod({ profile_id: 'p1' });
    expect(invokeMock).toHaveBeenCalledWith('get_current_fiscal_period', {
      input: { profile_id: 'p1' },
    });

    invokeMock.mockClear();
    await isDateInOpenPeriod({ profile_id: 'p1', date: '2026-12-26' });
    expect(invokeMock).toHaveBeenCalledWith('is_date_in_open_period', {
      input: { profile_id: 'p1', date: '2026-12-26' },
    });
  });

  it('wraps notification commands under input', async () => {
    invokeMock.mockResolvedValue({});
    await createNotification({
      profile_id: 'p1',
      type: 'info',
      title: 't',
      message: null,
      timestamp: null,
      action_type: null,
      action_label: null,
      dismissible: true,
    });
    expect(invokeMock).toHaveBeenLastCalledWith('create_notification', {
      input: {
        profile_id: 'p1',
        type: 'info',
        title: 't',
        message: null,
        timestamp: null,
        action_type: null,
        action_label: null,
        dismissible: true,
      },
    });

    invokeMock.mockClear();
    await listNotifications({ profile_id: 'p1' });
    expect(invokeMock).toHaveBeenCalledWith('list_notifications', {
      input: { profile_id: 'p1' },
    });

    invokeMock.mockClear();
    await markNotificationRead({ notification_id: 'n1' });
    expect(invokeMock).toHaveBeenCalledWith('mark_notification_read', {
      input: { notification_id: 'n1' },
    });

    invokeMock.mockClear();
    await markAllNotificationsRead({ profile_id: 'p1' });
    expect(invokeMock).toHaveBeenCalledWith('mark_all_notifications_read', {
      input: { profile_id: 'p1' },
    });

    invokeMock.mockClear();
    await dismissNotification({ notification_id: 'n1' });
    expect(invokeMock).toHaveBeenCalledWith('dismiss_notification', {
      input: { notification_id: 'n1' },
    });
  });

  it('wraps document numbering commands under input', async () => {
    invokeMock.mockResolvedValue({});
    await upsertDocumentNumberingSequence({
      document_type: 'document',
      period_key: 'never',
      pattern: 'DOC-{seq:06}',
      reset_policy: 'never',
    });
    expect(invokeMock).toHaveBeenLastCalledWith('upsert_document_numbering_sequence', {
      input: {
        document_type: 'document',
        period_key: 'never',
        pattern: 'DOC-{seq:06}',
        reset_policy: 'never',
      },
    });

    invokeMock.mockClear();
    await getDocumentNumberingSequences('document');
    expect(invokeMock).toHaveBeenCalledWith('get_document_numbering_sequences', {
      input: { document_type: 'document' },
    });

    invokeMock.mockClear();
    await getDocumentNumberingSequences();
    expect(invokeMock).toHaveBeenCalledWith('get_document_numbering_sequences', {
      input: {},
    });

    invokeMock.mockClear();
    await previewDocumentNumber('document', '2026-12-26');
    expect(invokeMock).toHaveBeenCalledWith('preview_document_number', {
      input: { document_type: 'document', document_date: '2026-12-26' },
    });
  });

  it('wraps Persian normalization and Rial/Toman conversion under input', async () => {
    invokeMock.mockResolvedValue('کتاب');
    await normalizePersian('كتاب');
    expect(invokeMock).toHaveBeenCalledWith('normalize_persian', {
      input: { text: 'كتاب' },
    });

    invokeMock.mockClear();
    await rialToToman(10_000);
    expect(invokeMock).toHaveBeenCalledWith('rial_to_toman', {
      input: { rials: 10_000 },
    });

    invokeMock.mockClear();
    await tomanToRial(1_000);
    expect(invokeMock).toHaveBeenCalledWith('toman_to_rial', {
      input: { tomans: 1_000 },
    });
  });
});