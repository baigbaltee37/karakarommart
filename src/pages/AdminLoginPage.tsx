import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, Mail, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AdminLoginPage: React.FC = () => {
  const { loginAdmin, setCurrentView, isAdminAuthenticated } = useStore();

  const [authStatus, setAuthStatus] = useState<{
    email: string;
    isSetupComplete: boolean;
    loading: boolean;
  }>({
    email: 'baigbaltee37@gmail.com',
    isSetupComplete: true,
    loading: true
  });

  const [emailInput, setEmailInput] = useState('baigbaltee37@gmail.com');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already authenticated, redirect to /admin
  useEffect(() => {
    if (isAdminAuthenticated) {
      setCurrentView('admin');
    }
  }, [isAdminAuthenticated, setCurrentView]);

  // Fetch status on mount
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/admin/auth-status');
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setAuthStatus({
              email: data.email || 'baigbaltee37@gmail.com',
              isSetupComplete: !!data.isSetupComplete,
              loading: false
            });
            if (data.email) {
              setEmailInput(data.email);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching auth status:', err);
        setAuthStatus(prev => ({ ...prev, loading: false }));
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput
        })
      });

      const data = await res.json();
      if (res.ok && data.success && data.token) {
        setSuccessMessage('Authentication successful! Loading admin dashboard...');
        setTimeout(() => {
          loginAdmin(data.token, data.email || emailInput.trim());
        }, 500);
      } else {
        if (data.requiresSetup) {
          setAuthStatus(prev => ({ ...prev, isSetupComplete: false }));
          setErrorMessage(data.message || 'Please complete initial password setup.');
        } else {
          setErrorMessage(data.message || 'Invalid email or password. Please try again.');
        }
      }
    } catch {
      setErrorMessage('Network or server error while connecting to authentication service.');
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
      setErrorMessage('Passwords do not match. Please verify.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
          confirmPassword: confirmPasswordInput
        })
      });

      const data = await res.json();
      if (res.ok && data.success && data.token) {
        setSuccessMessage('Admin account secured and activated! Redirecting to dashboard...');
        setTimeout(() => {
          loginAdmin(data.token, data.email || emailInput.trim());
        }, 800);
      } else {
        setErrorMessage(data.message || 'Failed to complete setup.');
      }
    } catch {
      setErrorMessage('Server error while saving admin password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 sm:py-20">
      <div className="w-full max-w-md space-y-6">
        {/* Back Link */}
        <div>
          <button
            onClick={() => setCurrentView('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0D3022] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Storefront</span>
          </button>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-8 shadow-sm space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-[#0D3022] text-[#C59B27] flex items-center justify-center mx-auto shadow-xs border border-[#1A4532]">
              <Lock className="w-6 h-6" />
            </div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#C59B27]">
              KARAKAROM MART Operations
            </div>
            <h1 className="font-serif text-2xl font-bold text-slate-900">
              {authStatus.isSetupComplete ? 'Admin Portal Login' : 'Initial Admin Security Setup'}
            </h1>
            <p className="text-xs text-slate-500">
              Authorized access restricted to store administration
            </p>
          </div>

          {/* First Time Setup Banner if account not initialized */}
          {!authStatus.loading && !authStatus.isSetupComplete && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <KeyRound className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>Account Password Setup Required</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Welcome <strong>{authStatus.email}</strong>. Set your secure password below to activate and encrypt your administrator credentials.
              </p>
            </div>
          )}

          {/* Form */}
          {authStatus.isSetupComplete ? (
            /* STANDARD LOGIN FORM */
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="admin@karakarommart.com"
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                    required
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter your secure password..."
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
                className="w-full py-3 bg-[#0D3022] hover:bg-[#114232] text-[#FAF7F2] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50"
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
          ) : (
            /* FIRST TIME SETUP FORM */
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Configured Admin Email
                </label>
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password
                </label>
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

              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-[#0D3022] hover:bg-[#114232] text-[#FAF7F2] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Saving & Encrypting...</span>
                ) : (
                  <>
                    <span>Set Password & Activate Admin Account</span>
                    <ArrowRight className="w-4 h-4 text-[#C59B27]" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Security Information Footer */}
          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C59B27]" />
            <span>PBKDF2 SHA-512 Encrypted · Sessions Auto-Expire in 24h</span>
          </div>
        </div>
      </div>
    </div>
  );
};
