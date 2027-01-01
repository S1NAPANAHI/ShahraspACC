import React from 'react';
import { useEffect, useState } from 'react';
import { SETTINGS_GROUPS } from '@/components/settings/SettingsNav';
import SettingsNav from '@/components/settings/SettingsNav';
import AccountBusinessTab from '@/components/settings/grouped/AccountBusinessTab';
import FinancialTab from '@/components/settings/grouped/FinancialTab';
import AccountingTab from '@/components/settings/grouped/AccountingTab';
import UsersSecurityTab from '@/components/settings/grouped/UsersSecurityTab';
import DataSystemTab from '@/components/settings/grouped/DataSystemTab';
import { cn } from '@/lib/utils';
import { useProfileStore } from '@/stores/profileStore';

const STORAGE_KEY = 'ledger_settings_tab';
const GROUP_KEYS = new Set(SETTINGS_GROUPS.map(g => g.key));

function resolveInitialKey(): string {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash && GROUP_KEYS.has(hash)) return hash;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && GROUP_KEYS.has(stored)) return stored;
  } catch {}
  return 'account-business';
}

export default function ProfilePage() {
  const profile = useProfileStore(s => s.profile);
  const [activeKey, setActiveKey] = useState<string>(resolveInitialKey);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, activeKey);
    } catch {}
  }, [activeKey]);

  if (!profile) {
    return (
      <section
        dir="rtl"
        aria-label="پروفایل و تنظیمات"
        className="w-full min-h-[calc(100vh-var(--topbar-height))] px-4 py-8 lg:px-8 lg:py-12"
      >
        <p className="text-sm" style={{ color: 'var(--fs-text-secondary)' }}>
          پروفایلی وارد نشده است
        </p>
      </section>
    );
  }

  const renderTab = (_key: string, element: React.ReactElement) => (
    <div key={_key} className={cn(activeKey !== _key && 'hidden')}>
      {element}
    </div>
  );

  return (
    <>
      {/* <main> (from the shell) is the single scroll container. Hide scrollbars
          visually but keep scrolling functional, and keep the left nav sticky so
          it remains in view while content scrolls. */}
      <style>{`
        html, body {
          overflow-x: hidden;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        main {
          overflow-x: hidden;
          overflow-y: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        main::-webkit-scrollbar,
        html::-webkit-scrollbar,
        body::-webkit-scrollbar {
          display: none;
        }
        main:has(.ledger-settings-scroll) {
          height: calc(100dvh - var(--topbar-height));
          overflow-y: auto;
          overflow-x: hidden;
          scrollbar-width: none;
        }
        main:has(.ledger-settings-scroll)::-webkit-scrollbar {
          display: none;
        }
        main:has(.ledger-settings-scroll) > div {
          padding: 0;
        }
      `}</style>
      <section
        dir="rtl"
        aria-label="پروفایل و تنظیمات"
        className="ledger-settings-scroll"
        style={{
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {/* Sidebar: fixed width, sticky while content scrolls — no own scrollbar */}
        <aside
          style={{
            width: '270px',
            flex: '0 0 270px',
            position: 'sticky',
            top: 0,
            alignSelf: 'flex-start',
            maxHeight: '100dvh',
            overflow: 'hidden',
            borderInlineEnd: '1px solid #2C3038',
          }}
        >
          <SettingsNav groups={SETTINGS_GROUPS} activeKey={activeKey} onSelect={setActiveKey} />
        </aside>
        {/* Content: flows naturally; <main> scrolls once. */}
          <div
            style={{
              flex: '1 1 auto',
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
          <div
            style={{
              width: '100%',
              maxWidth: '980px',
              marginInline: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div className="flex flex-col">
              {renderTab('account-business', <AccountBusinessTab profile={profile} />)}
              {renderTab('financial', <FinancialTab profile={profile} />)}
              {renderTab('accounting', <AccountingTab profile={profile} />)}
              {renderTab('users-security', <UsersSecurityTab profile={profile} />)}
              {renderTab('data-system', <DataSystemTab profile={profile} />)}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
