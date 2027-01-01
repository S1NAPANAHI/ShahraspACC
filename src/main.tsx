import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { AppRouter } from './router';
import OnboardingApp from './onboarding/App';
import { useProfileStore } from './stores/profileStore';
import { getProfile } from './lib/ipc/onboarding';
import { MOCK_ENABLED } from './lib/ipc/invoke';
import './index.css';

function Root() {
  const profile = useProfileStore(s => s.profile);
  const setProfile = useProfileStore(s => s.setProfile);

  useEffect(() => {
    const lastProfileId = localStorage.getItem('last_profile_id') || undefined;
    getProfile(lastProfileId)
      .then((p: any) => {
        if (p) setProfile(p);
      })
      .catch(() => {
        // No profile yet; stay on onboarding
      });
  }, [setProfile]);

  if (!profile) return <OnboardingApp />;
  return <AppRouter />;
}

async function bootstrap() {
  if (MOCK_ENABLED) {
    const { seedMockData } = await import('./lib/mock/seed');
    await seedMockData();
  }
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <Root />
    </React.StrictMode>
  );
}

void bootstrap();
