import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Smartphone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

type LoginScreenMode = 'login' | 'two-factor' | 'setup' | 'reset';

async function safeParseJson(res: Response): Promise<Record<string, any> | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export const AdminLoginPage: React.FC = () => {
  const { loginAdmin, setCurrentView, isAdminAuthenticated } = useStore();

  const [mode, setMode] = useState<LoginScreenMode>('login');
  const [authLoading, setAuthLoading] = useState(true);

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // 2FA challenge state
  const [challengeToken, setChallengeToken] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');

  // Password reset state
  const [resetMethod, setResetMethod] = useState<'2fa' | 'token'>('2fa');
  const [resetTokenInput, setResetTokenInput] = useState('');
  const [resetTotpInput, setResetTotpInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [guidanceMessage, setGuidanceMessage] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAdminAuthenticated) {
      setCurrentView('admin');
    }
  }, [isAdminAuthenticated, setCurrentView]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/admin/auth-status', { credentials: 'include' });
        const data = await safeParseJson(res);
        if (res.ok && data?.success && !data.isSetupComplete) {
          setMode('setup');
          if (data.setupEmail) setEmailInput(data.setupEmail);
        }
      } catch {
        // ignore network probe errors on initial mount
      } finally {
        setAuthLoading(false);
      }
    };
    fetchStatus();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!emailInput.trim() || !passwordInput) {
      setErrorMessage('Please enter both your admin email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });

      const data = await safeParseJson(res);
      if (!data) {
        setErrorMessage(
          `Authentication endpoint unavailable (HTTP ${res.status}). Ensure backend API routes are deployed.`
        );
        return;
      }

      if (res.ok && data.success) {
        if (data.requiresTwoFactor && data.challengeToken) {
          setChallengeToken(data.challengeToken);
          setTwoFactorCode('');
          setMode('two-factor');
          setSuccessMessage(data.message || 'Enter your 6-digit authenticator code.');
          return;
        }
        if (data.token) {
          setSuccessMessage('Authentication successful! Loading admin dashboard...');
          setTimeout(() => {
            loginAdmin({
              token: data.token,
              csrfToken: data.csrfToken || '',
              email: data.email || emailInput.trim(),
              role: data.role || 'super_admin',
              twoFactorEnabled: Boolean(data.twoFactorEnabled),
              mustConfigure2FA: Boolean(data.mustConfigure2FA),
            });
          }, 300);
        }
      } else if (data.requiresSetup) {
        setMode('setup');
        setErrorMessage(data.message || 'Please complete initial password setup.');
      } else {
        setErrorMessage(data.message || 'Invalid email or password.');
      }
    } catch {
      setErrorMessage('Network or server error while connecting to authentication service.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!twoFactorCode.trim()) {
      setErrorMessage('Please enter your 6-digit authenticator code or backup recovery code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/login/verify-2fa', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeToken,
          code: twoFactorCode.trim(),
        }),
      });
      const data = await safeParseJson(res);
      if (res.ok && data?.success && data.token) {
        setSuccessMessage('Two-factor authentication verified! Loading dashboard...');
        setTimeout(() => {
          loginAdmin({
            token: data.token,
            csrfToken: data.csrfToken || '',
            email: data.email || emailInput.trim(),
            role: data.role || 'super_admin',
            twoFactorEnabled: Boolean(data.twoFactorEnabled),
          });
        }, 300);
      } else {
        setErrorMessage(data?.message || `Invalid verification code (HTTP ${res.status}).`);
      }
    } catch {
      setErrorMessage('Network error during 2FA verification.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (passwordInput.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
          confirmPassword: confirmPasswordInput,
        }),
      });

      const data = await safeParseJson(res);
      if (res.ok && data?.success && data.token) {
        setSuccessMessage('Admin account secured and activated! Redirecting...');
        setTimeout(() => {
          loginAdmin({
            token: data.token,
            csrfToken: data.csrfToken || '',
            email: data.email || emailInput.trim(),
            role: data.role || 'super_admin',
            twoFactorEnabled: false,
          });
        }, 400);
      } else {
        setErrorMessage(data?.message || `Failed to complete setup (HTTP ${res.status}).`);
      }
    } catch {
      setErrorMessage('Server error while saving admin password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenForgotPassword = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setMode('reset');
    try {
      const res = await fetch('/api/admin/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput.trim() }),
      });
      const data = await safeParseJson(res);
      if (data?.message) setGuidanceMessage(data.message);
    } catch {
      // ignore
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (newPasswordInput.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint =
        resetMethod === '2fa' ? '/api/admin/reset-password-with-2fa' : '/api/admin/reset-password';
      const bodyPayload =
        resetMethod === '2fa'
          ? {
              email: emailInput.trim(),
              totpCode: resetTotpInput.trim(),
              newPassword: newPasswordInput,
            }
          : {
              email: emailInput.trim(),
              resetToken: resetTokenInput.trim(),
              newPassword: newPasswordInput,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });
      const data = await safeParseJson(res);
      if (res.ok && data?.success) {
        setSuccessMessage(data.message || 'Password updated! You can now log in.');
        setPasswordInput('');
        setNewPasswordInput('');
        setResetTotpInput('');
        setResetTokenInput('');
        setTimeout(() => setMode('login'), 900);
      } else {
        setErrorMessage(data?.message || `Unable to reset password (HTTP ${res.status}).`);
      }
    } catch {
      setErrorMessage('Network error resetting password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 sm:py-20">
      <div className="w-full max-w-md space-y-6">
        <div>
          <button
            onClick={() => setCurrentView('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0D3022] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Storefront</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-[#0D3022] text-[#C59B27] flex items-center justify-center mx-auto shadow-xs border border-[#1A4532]">
              {mode === 'two-factor' ? <Smartphone className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#C59B27]">
              KARAKAROM MART Security
            </div>
            <h1 className="font-serif text-2xl font-bold text-slate-900">
              {mode === 'setup'
                ? 'Initial Admin Security Setup'
                : mode === 'two-factor'
                ? 'Two-Factor Verification'
                : mode === 'reset'
                ? 'Reset Admin Password'
                : 'Admin Portal Login'}
            </h1>
            <p className="text-xs text-slate-500">
              Authorized access restricted to verified store administrators
            </p>
          </div>

          {!authLoading && mode === 'setup' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <KeyRound className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>Account Password Setup Required</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Set a strong password (minimum 8 characters) to activate and encrypt the administrator account.
              </p>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Email</label>
                <div className="relative">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter administrator email"
                    autoComplete="username"
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                    required
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">Admin Password</label>
                  <button
                    type="button"
                    onClick={handleOpenForgotPassword}
                    className="text-[11px] font-semibold text-[#0D3022] hover:underline"
                  >
                    Forgot / Reset Password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter your secure password..."
                    autoComplete="current-password"
                    className="w-full pl-9 pr-10 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                    required
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#0D3022] hover:bg-[#114232] text-[#FAF7F2] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Verifying Credentials...</span>
                ) : (
                  <>
                    <span>Log In to Dashboard</span>
                    <ArrowRight className="w-4 h-4 text-[#C59B27]" />
                  </>
                )}
              </button>
            </form>
          )}

          {mode === 'two-factor' && (
            <form onSubmit={handleVerifyTwoFactor} className="space-y-4">
              <div className="p-3 bg-[#FAF7F2] border border-[#E6DEC8] rounded-xl text-xs text-slate-700">
                Enter the 6-digit code from your authenticator app or a one-time backup recovery code for <strong>{emailInput}</strong>.
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Authenticator or Recovery Code
                </label>
                <input
                  type="text"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  placeholder="123456 or KM-XXXX-XXXX"
                  autoFocus
                  className="w-full px-3.5 py-2.5 text-sm font-mono tracking-wider text-center bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                  required
                />
              </div>

              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && !errorMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#0D3022] hover:bg-[#114232] text-[#FAF7F2] text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? <span>Verifying...</span> : <span>Verify &amp; Open Dashboard</span>}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className="w-full py-2 text-xs text-slate-500 hover:text-slate-800"
              >
                Back to Password Login
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
              {guidanceMessage && (
                <div className="p-3 bg-[#FAF7F2] border border-[#E6DEC8] rounded-xl text-[11px] text-slate-700 leading-relaxed">
                  {guidanceMessage}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl font-semibold">
                <button
                  type="button"
                  onClick={() => setResetMethod('2fa')}
                  className={`py-1.5 rounded-lg ${resetMethod === '2fa' ? 'bg-[#0D3022] text-white' : 'text-slate-600'}`}
                >
                  Via 2FA App Code
                </button>
                <button
                  type="button"
                  onClick={() => setResetMethod('token')}
                  className={`py-1.5 rounded-lg ${resetMethod === 'token' ? 'bg-[#0D3022] text-white' : 'text-slate-600'}`}
                >
                  Via Super Admin Token
                </button>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Admin Email</label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter your admin email"
                  required
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-slate-300 rounded-xl"
                />
              </div>

              {resetMethod === '2fa' ? (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">6-Digit Authenticator Code</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={resetTotpInput}
                    onChange={(e) => setResetTotpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    required
                    className="w-full px-3.5 py-2.5 font-mono tracking-widest bg-[#FAF7F2] border border-slate-300 rounded-xl"
                  />
                </div>
              ) : (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">One-Time Reset Token</label>
                  <input
                    type="text"
                    value={resetTokenInput}
                    onChange={(e) => setResetTokenInput(e.target.value)}
                    placeholder="KMR-..."
                    required
                    className="w-full px-3.5 py-2.5 font-mono bg-[#FAF7F2] border border-slate-300 rounded-xl"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">New Password (Min 8 characters)</label>
                <input
                  type="password"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="Enter strong new password"
                  required
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-slate-300 rounded-xl"
                />
              </div>

              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#0D3022] hover:bg-[#114232] text-white font-bold rounded-xl disabled:opacity-50"
              >
                {isSubmitting ? 'Resetting Password...' : 'Reset Admin Password'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className="w-full py-2 text-slate-500 hover:text-slate-800"
              >
                Back to Login
              </button>
            </form>
          )}

          {mode === 'setup' && (
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Configured Owner Email</label>
                <input
                  type="email"
                  value={emailInput}
                  disabled
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-100 border border-slate-300 rounded-xl text-slate-600 cursor-not-allowed font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Choose Secure Password <span className="text-slate-400 font-normal">(Min 8 characters)</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter new password..."
                    className="w-full pl-9 pr-10 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                    required
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter password to confirm..."
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                    required
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#0D3022] hover:bg-[#114232] text-[#FAF7F2] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? <span>Saving &amp; Encrypting...</span> : <span>Set Password &amp; Activate Admin Account</span>}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C59B27]" />
            <span>scrypt Encrypted · 2FA TOTP · Auto-Expiring Sessions</span>
          </div>
        </div>
      </div>
    </div>
  );
};
