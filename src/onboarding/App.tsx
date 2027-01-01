import { useState } from 'react';
import './styles/tokens.css';
import { useProfileStore } from '@/stores/profileStore';
import LandingScreen from './screens/LandingScreen';
import CreateProfileScreen from './screens/CreateProfileScreen';
import ProfileLoginScreen from './components/ProfileLoginScreen';
import ForgotPasswordModal from './components/ForgotPasswordModal';
import ResetPasswordModal from './components/ResetPasswordModal';
import { devLogin } from '@/lib/ipc/onboarding-auth';
import { getErrorMessage } from './utils/errors';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';

export default function App() {
  const setProfile = useProfileStore(s => s.setProfile);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loginProfile, setLoginProfile] = useState<{ profile: any } | null>(null);
  const [forgotPassword, setForgotPassword] = useState<{ username: string } | null>(null);
  const [resetPassword, setResetPassword] = useState<{ username: string; token: string } | null>(
    null
  );

  function handleCreateProfileSuccess(profile: OnboardingProfile) {
    setShowCreateForm(false);
    localStorage.setItem('onboarding_completed', 'true');
    localStorage.setItem('last_profile_id', profile.id);
    setProfile(profile);
  }

  function handleProfileSelect(profile: {
    id: string;
    username: string;
    business_name: string;
    is_dev_mode: boolean;
    coa_template?: string;
  }) {
    if (profile.is_dev_mode) {
      const select = async () => {
        try {
          const result = await devLogin('شرکت نمونه SHAHRASP');
          localStorage.setItem('dev_mode', 'true');
          localStorage.setItem('user_token', result.token);
          localStorage.setItem('onboarding_completed', 'true');
          localStorage.setItem('last_profile_id', profile.id);
          setProfile(result.profile);
        } catch (error) {
          console.error('Profile select failed:', error);
          alert('خطا در انتخاب پروفایل: ' + getErrorMessage(error));
        }
      };
      select();
    } else {
      setLoginProfile({ profile });
    }
  }

  function handlePasswordSuccess(profile: any) {
    localStorage.setItem('user_token', 'user-token');
    localStorage.setItem('onboarding_completed', 'true');
    localStorage.setItem('last_profile_id', profile.id);
    setProfile(profile);
    setLoginProfile(null);
  }

  function handleForgotPassword(username: string) {
    setLoginProfile(null);
    setForgotPassword({ username });
  }

  function handleSecurityAnswersSuccess(username: string, token: string) {
    setForgotPassword(null);
    setResetPassword({ username, token });
  }

  function handleResetPasswordSuccess() {
    setResetPassword(null);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#090A0C]">
      {!loginProfile && !showCreateForm && (
        <LandingScreen
          onCreateProfile={() => setShowCreateForm(true)}
          onProfileSelect={handleProfileSelect}
        />
      )}
      <CreateProfileScreen
        isOpen={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onSuccess={handleCreateProfileSuccess}
      />
      <ProfileLoginScreen
        key={loginProfile ? loginProfile.profile.id : 'login-none'}
        isOpen={!!loginProfile}
        profile={loginProfile?.profile || null}
        onClose={() => setLoginProfile(null)}
        onSuccess={handlePasswordSuccess}
        onForgotPassword={handleForgotPassword}
      />
      <ForgotPasswordModal
        isOpen={!!forgotPassword}
        username={forgotPassword?.username || null}
        onClose={() => setForgotPassword(null)}
        onSuccess={handleSecurityAnswersSuccess}
      />
      <ResetPasswordModal
        isOpen={!!resetPassword}
        username={resetPassword?.username || null}
        resetToken={resetPassword?.token || null}
        onClose={() => setResetPassword(null)}
        onSuccess={handleResetPasswordSuccess}
      />
    </div>
  );
}
