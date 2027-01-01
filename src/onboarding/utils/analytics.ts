const API = 'http://localhost:3001/api/v1';

export type EventName =
  | 'landing_viewed'
  | 'landing_cta_clicked'
  | 'questionnaire_started'
  | 'question_viewed'
  | 'question_answered'
  | 'question_back_clicked'
  | 'questionnaire_abandoned'
  | 'questionnaire_submitted'
  | 'result_viewed'
  | 'result_tier_overridden'
  | 'result_restart_clicked'
  | 'result_report_requested'
  | 'result_cta_clicked'
  | 'signup_viewed'
  | 'signup_submitted'
  | 'signup_failed'
  | 'otp_viewed'
  | 'otp_verified'
  | 'otp_failed'
  | 'otp_resent'
  | 'otp_abandoned'
  | 'license_viewed'
  | 'license_submitted'
  | 'license_validated'
  | 'license_validation_failed'
  | 'provisioning_started'
  | 'provisioning_completed'
  | 'provisioning_failed'
  | 'provisioning_retried'
  | 'app_first_viewed'
  | 'onboarding_task_viewed'
  | 'onboarding_task_completed';

let qsid: string | null = null;
let eventQueue: any[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;

export function setQsid(id: string) {
  qsid = id;
}

export function track(event: EventName, properties: Record<string, any> = {}) {
  const envelope = {
    event_id: crypto.randomUUID(),
    event_name: event,
    occurred_at: new Date().toISOString(),
    source: 'client',
    qsid,
    user_id: null,
    session_id: qsid,
    app_version: '0.1.0',
    platform: 'web',
    locale: 'fa-IR',
    is_internal: false,
    properties,
  };
  eventQueue.push(envelope);
  if (eventQueue.length >= 20) flush();
  else if (!flushTimer) flushTimer = setTimeout(flush, 2000);
}

function flush() {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (eventQueue.length === 0) return;
  const batch = eventQueue.splice(0);
  fetch(`${API}/analytics/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ events: batch }),
  }).catch(() => {});
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
}
