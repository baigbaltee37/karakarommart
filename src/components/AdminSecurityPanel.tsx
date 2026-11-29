import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  KeyRound,
  Smartphone,
  Users,
  Activity,
  Lock,
  Unlock,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
  Copy,
  RefreshCw,
  LogOut,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  AdminRole,
  AdminSessionInfo,
  AdminUserSummary,
  AuditLogEntry,
  SecuritySettings,
} from '../types';

const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super Admin',
  product_manager: 'Product Manager',
  order_manager: 'Order Manager',
  viewer: 'Viewer (Read-Only)',
};

export const AdminSecurityPanel: React.FC = () => {
  const {
    adminEmail,
    adminRole,
    adminTwoFactorEnabled,
    setAdminTwoFactorEnabled,
    mustConfigure2FA,
    setMustConfigure2FA,
    adminFetch,
  } = useStore();

  const isSuperAdmin = adminRole === 'super_admin';

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwTotpCode, setPwTotpCode] = useState('');
  const [pwStatus, setPwStatus] = useState<{ type: 'idle' | 'success' | 'error'; text: string }>({ type: 'idle', text: '' });
  const [pwLoading, setPwLoading] = useState(false);

  // Personal 2FA setup / disable state
  const [setupQrDataUrl, setSetupQrDataUrl] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [verifyEnableCode, setVerifyEnableCode] = useState('');
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [disablePw, setDisablePw] = useState('');
  const [disableTotp, setDisableTotp] = useState('');
  const [twoFaStatus, setTwoFaStatus] = useState<{ type: 'idle' | 'success' | 'error'; text: string }>({ type: 'idle', text: '' });
  const [twoFaLoading, setTwoFaLoading] = useState(false);

  // Super Admin Security Overview state
  const [admins, setAdmins] = useState<AdminUserSummary[]>([]);
  const [sessions, setSessions] = useState<AdminSessionInfo[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [recentLogins, setRecentLogins] = useState<AuditLogEntry[]>([]);
  const [failedAttempts, setFailedAttempts] = useState<AuditLogEntry[]>([]);
  const [securityPolicy, setSecurityPolicy] = useState<SecuritySettings>({
    idleTimeoutMinutes: 30,
    sessionMaxHours: 12,
    require2FAForAdmins: false,
    maxFailedAttempts: 5,
    lockoutMinutes: 15,
  });
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewMessage, setOverviewMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Create Admin state
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<AdminRole>('product_manager');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [issuedResetInfo, setIssuedResetInfo] = useState<{ email: string; token: string; expiresAt: string } | null>(null);

  // Audit Log filters
  const [auditFilter, setAuditFilter] = useState<string>('all');
  const [auditSearch, setAuditSearch] = useState('');

  const loadSecurityOverview = useCallback(async () => {
    if (!isSuperAdmin) return;
    setOverviewLoading(true);
    try {
      const res = await adminFetch('/api/admin/security-overview');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setAdmins(data.admins || []);
          setSessions(data.sessions || []);
          setAuditLogs(data.auditLogs || []);
          setRecentLogins(data.recentLogins || []);
          setFailedAttempts(data.failedAttempts || []);
          if (data.securitySettings) setSecurityPolicy(data.securitySettings);
        }
      }
    } catch {
      // ignore
    } finally {
      setOverviewLoading(false);
    }
  }, [isSuperAdmin, adminFetch]);

  useEffect(() => {
    loadSecurityOverview();
  }, [loadSecurityOverview]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwStatus({ type: 'idle', text: '' });

    if (newPassword.length < 8) {
      setPwStatus({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwStatus({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setPwLoading(true);
    try {
      const res = await adminFetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          totpCode: pwTotpCode.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPwStatus({ type: 'success', text: 'Password updated with scrypt encryption. Other sessions revoked.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPwTotpCode('');
        loadSecurityOverview();
      } else {
        setPwStatus({ type: 'error', text: data.message || 'Failed to update password.' });
      }
    } catch {
      setPwStatus({ type: 'error', text: 'Network error updating password.' });
    } finally {
      setPwLoading(false);
    }
  };

  const handleStart2FASetup = async () => {
    setTwoFaStatus({ type: 'idle', text: '' });
    setTwoFaLoading(true);
    try {
      const res = await adminFetch('/api/admin/2fa/setup', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setSetupQrDataUrl(data.qrDataUrl);
        setSetupSecret(data.secret);
        setRecoveryCodes([]);
      } else {
        setTwoFaStatus({ type: 'error', text: data.message || 'Failed to initialize 2FA.' });
      }
    } catch {
      setTwoFaStatus({ type: 'error', text: 'Network error starting 2FA setup.' });
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFaStatus({ type: 'idle', text: '' });
    setTwoFaLoading(true);
    try {
      const res = await adminFetch('/api/admin/2fa/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: verifyEnableCode.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAdminTwoFactorEnabled(true);
        setMustConfigure2FA(false);
        setRecoveryCodes(data.recoveryCodes || []);
        setSetupQrDataUrl('');
        setSetupSecret('');
        setVerifyEnableCode('');
        setTwoFaStatus({ type: 'success', text: 'Authenticator 2FA is now active! Save your recovery codes below.' });
        loadSecurityOverview();
      } else {
        setTwoFaStatus({ type: 'error', text: data.message || 'Invalid verification code.' });
      }
    } catch {
      setTwoFaStatus({ type: 'error', text: 'Network error verifying 2FA.' });
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFaStatus({ type: 'idle', text: '' });
    setTwoFaLoading(true);
    try {
      const res = await adminFetch('/api/admin/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: disablePw,
          totpCode: disableTotp.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAdminTwoFactorEnabled(false);
        setDisablePw('');
        setDisableTotp('');
        setRecoveryCodes([]);
        setTwoFaStatus({ type: 'success', text: 'Two-factor authentication disabled.' });
        loadSecurityOverview();
      } else {
        setTwoFaStatus({ type: 'error', text: data.message || 'Unable to disable 2FA.' });
      }
    } catch {
      setTwoFaStatus({ type: 'error', text: 'Network error disabling 2FA.' });
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setOverviewMessage(null);
    try {
      const res = await adminFetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newAdminName.trim(),
          email: newAdminEmail.trim(),
          role: newAdminRole,
          password: newAdminPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewAdminName('');
        setNewAdminEmail('');
        setNewAdminPassword('');
        setOverviewMessage({ type: 'success', text: `Created admin ${data.admin.email} (${ROLE_LABELS[data.admin.role as AdminRole]}).` });
        loadSecurityOverview();
      } else {
        setOverviewMessage({ type: 'error', text: data.message || 'Failed to create admin user.' });
      }
    } catch {
      setOverviewMessage({ type: 'error', text: 'Network error creating admin user.' });
    }
  };

  const handleUpdateUser = async (id: string, patch: { role?: AdminRole; isActive?: boolean; unlock?: boolean }) => {
    setOverviewMessage(null);
    try {
      const res = await adminFetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOverviewMessage({ type: 'success', text: `Updated administrator ${data.admin.email}.` });
        loadSecurityOverview();
      } else {
        setOverviewMessage({ type: 'error', text: data.message || 'Update failed.' });
      }
    } catch {
      setOverviewMessage({ type: 'error', text: 'Network error updating admin.' });
    }
  };

  const handleDeleteUser = async (id: string, email: string) => {
    if (!confirm(`Remove administrator "${email}" permanently?`)) return;
    setOverviewMessage(null);
    try {
      const res = await adminFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        setOverviewMessage({ type: 'success', text: `Administrator ${email} removed.` });
        loadSecurityOverview();
      } else {
        setOverviewMessage({ type: 'error', text: data.message || 'Delete failed.' });
      }
    } catch {
      setOverviewMessage({ type: 'error', text: 'Network error deleting admin.' });
    }
  };

  const handleIssueResetToken = async (id: string, email: string) => {
    setOverviewMessage(null);
    try {
      const res = await adminFetch(`/api/admin/users/${id}/reset-token`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setIssuedResetInfo({ email, token: data.resetToken, expiresAt: data.expiresAt });
        loadSecurityOverview();
      } else {
        setOverviewMessage({ type: 'error', text: data.message || 'Failed to generate reset token.' });
      }
    } catch {
      setOverviewMessage({ type: 'error', text: 'Network error generating reset token.' });
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    setOverviewMessage(null);
    try {
      const res = await adminFetch(`/api/admin/sessions/${sessionId}/revoke`, { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setOverviewMessage({ type: 'success', text: 'Session revoked immediately.' });
        loadSecurityOverview();
      } else {
        setOverviewMessage({ type: 'error', text: data.message || 'Failed to revoke session.' });
      }
    } catch {
      setOverviewMessage({ type: 'error', text: 'Network error revoking session.' });
    }
  };

  const handleSaveSecurityPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setOverviewMessage(null);
    try {
      const res = await adminFetch('/api/admin/security-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(securityPolicy),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSecurityPolicy(data.securitySettings);
        setOverviewMessage({ type: 'success', text: 'Security policy saved and active immediately.' });
        loadSecurityOverview();
      } else {
        setOverviewMessage({ type: 'error', text: data.message || 'Failed to update security policy.' });
      }
    } catch {
      setOverviewMessage({ type: 'error', text: 'Network error saving security policy.' });
    }
  };

  const filteredLogs = auditLogs.filter((log) => {
    if (auditFilter !== 'all' && log.category !== auditFilter) return false;
    if (auditSearch.trim()) {
      const q = auditSearch.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.actorEmail.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        (log.target || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {mustConfigure2FA && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <div>
            <strong>Mandatory Two-Factor Authentication Policy Active:</strong> Please enroll your authenticator app below to secure your administrator account.
          </div>
        </div>
      )}

      {overviewMessage && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
            overviewMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{overviewMessage.text}</span>
          <button onClick={() => setOverviewMessage(null)} className="text-slate-500 hover:text-black">✕</button>
        </div>
      )}

      {/* Personal Security Controls: 2FA + Change Password */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Authenticator App 2FA */}
        <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-[#C59B27]" />
              <div>
                <h2 className="font-serif text-lg font-bold text-slate-900">Two-Factor Authentication (2FA)</h2>
                <p className="text-[11px] text-slate-500">Google Authenticator, Authy, or 1Password TOTP</p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                adminTwoFactorEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {adminTwoFactorEnabled ? 'Enabled' : 'Not Enabled'}
            </span>
          </div>

          {twoFaStatus.type !== 'idle' && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                twoFaStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              {twoFaStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
              <span>{twoFaStatus.text}</span>
            </div>
          )}

          {recoveryCodes.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900">One-Time Backup Recovery Codes</span>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(recoveryCodes.join('\n'))}
                  className="text-[11px] font-semibold text-[#0D3022] flex items-center gap-1 hover:underline"
                >
                  <Copy className="w-3 h-3" /> Copy All
                </button>
              </div>
              <p className="text-[11px] text-amber-800">
                Save these codes offline. Each code can be used once if you lose access to your authenticator app.
              </p>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                {recoveryCodes.map((code) => (
                  <div key={code} className="bg-white px-2.5 py-1 rounded border border-amber-200 text-center text-slate-800">
                    {code}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!adminTwoFactorEnabled ? (
            !setupQrDataUrl ? (
              <div className="space-y-3 text-xs text-slate-600">
                <p>
                  Protect <strong>{adminEmail}</strong> against stolen passwords by requiring a live 6-digit authenticator code at login and before sensitive security changes.
                </p>
                <button
                  type="button"
                  onClick={handleStart2FASetup}
                  disabled={twoFaLoading}
                  className="px-4 py-2.5 bg-[#0D3022] hover:bg-[#114232] text-[#FAF7F2] text-xs font-bold rounded-xl transition-colors"
                >
                  {twoFaLoading ? 'Generating Secret...' : 'Set Up Authenticator App'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnable2FA} className="space-y-4 text-xs">
                <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#FAF7F2] p-4 rounded-xl border border-[#E6DEC8]">
                  <img src={setupQrDataUrl} alt="Authenticator QR Code" className="w-36 h-36 rounded-lg border border-slate-200 bg-white p-1" />
                  <div className="space-y-2 flex-1 min-w-0">
                    <p className="font-semibold text-slate-800">1. Scan QR Code in your Authenticator App</p>
                    <p className="text-[11px] text-slate-500">Or enter this setup key manually:</p>
                    <div className="p-2 bg-white border border-slate-200 rounded-lg font-mono text-[11px] break-all select-all text-[#0D3022]">
                      {setupSecret}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">2. Enter 6-Digit Verification Code</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={verifyEnableCode}
                      onChange={(e) => setVerifyEnableCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="123456"
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-xl font-mono text-sm tracking-widest bg-[#FAF7F2]"
                      required
                    />
                    <button
                      type="submit"
                      disabled={twoFaLoading || verifyEnableCode.length !== 6}
                      className="px-4 py-2 bg-[#0D3022] text-white font-bold rounded-xl hover:bg-[#114232] disabled:opacity-50"
                    >
                      Verify &amp; Activate
                    </button>
                  </div>
                </div>
              </form>
            )
          ) : (
            <form onSubmit={handleDisable2FA} className="space-y-3 text-xs pt-1">
              <p className="text-slate-600">
                Authenticator 2FA is actively protecting your account. Step-up verification (current password + live 6-digit code) is required to disable it.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="password"
                  value={disablePw}
                  onChange={(e) => setDisablePw(e.target.value)}
                  placeholder="Current password"
                  className="px-3 py-2 border border-slate-300 rounded-xl bg-[#FAF7F2]"
                  required
                />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={disableTotp}
                  onChange={(e) => setDisableTotp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-digit 2FA code"
                  className="px-3 py-2 border border-slate-300 rounded-xl font-mono bg-[#FAF7F2]"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={twoFaLoading}
                className="px-4 py-2 border border-rose-300 text-rose-700 bg-rose-50 hover:bg-rose-100 font-semibold rounded-xl transition-colors"
              >
                Disable 2FA
              </button>
            </form>
          )}
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#C59B27]" />
            <div>
              <h2 className="font-serif text-lg font-bold text-slate-900">Change Your Password</h2>
              <p className="text-[11px] text-slate-500">Uses scrypt key derivation &amp; revokes other active sessions</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-slate-300 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">New Password (Min 8 chars)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-slate-300 rounded-xl"
                />
              </div>
            </div>

            {adminTwoFactorEnabled && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Authenticator 6-Digit Code (Step-Up Verification)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pwTotpCode}
                  onChange={(e) => setPwTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-digit code from app"
                  required
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-slate-300 rounded-xl font-mono tracking-widest"
                />
              </div>
            )}

            {pwStatus.type !== 'idle' && (
              <div
                className={`p-3 rounded-xl border flex items-center gap-2 ${
                  pwStatus.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {pwStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
                <span>{pwStatus.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={pwLoading}
              className="w-full py-2.5 bg-[#0D3022] hover:bg-[#114232] text-[#FAF7F2] font-bold rounded-xl transition-colors disabled:opacity-50"
            >
              {pwLoading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {/* Super Admin Security Operations Center */}
      {isSuperAdmin && (
        <>
          {/* Recent Login Activity & Failed Attempts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#E6DEC8] p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-base font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-700" />
                  <span>Recent Successful Logins</span>
                </h3>
                <button
                  type="button"
                  onClick={loadSecurityOverview}
                  className="text-xs text-slate-500 hover:text-[#0D3022] flex items-center gap-1"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${overviewLoading ? 'animate-spin' : ''}`} /> Refresh
                </button>
              </div>
              <div className="divide-y divide-slate-100 max-h-52 overflow-y-auto text-xs">
                {recentLogins.length === 0 ? (
                  <p className="py-4 text-slate-400 text-center">No login records recorded yet.</p>
                ) : (
                  recentLogins.map((entry) => (
                    <div key={entry.id} className="py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 truncate">{entry.actorEmail}</div>
                        <div className="text-[11px] text-slate-500 truncate">{entry.action} · IP {entry.ip}</div>
                      </div>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E6DEC8] p-5 shadow-xs space-y-3">
              <h3 className="font-serif text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Failed Login &amp; Lockout Alerts</span>
              </h3>
              <div className="divide-y divide-slate-100 max-h-52 overflow-y-auto text-xs">
                {failedAttempts.length === 0 ? (
                  <p className="py-4 text-slate-400 text-center">No failed login attempts or lockouts recorded.</p>
                ) : (
                  failedAttempts.map((entry) => (
                    <div key={entry.id} className="py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-rose-800 truncate">{entry.actorEmail}</div>
                        <div className="text-[11px] text-slate-500 truncate">{entry.details} (IP {entry.ip})</div>
                      </div>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Active Sessions */}
          <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900">Active Admin Sessions ({sessions.length})</h3>
                <p className="text-xs text-slate-500">
                  Sessions expire automatically after {securityPolicy.idleTimeoutMinutes} minutes of inactivity or {securityPolicy.sessionMaxHours} hours total.
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#FAF7F2] text-[11px] uppercase text-slate-500 border-b border-[#E6DEC8]">
                  <tr>
                    <th className="py-2.5 px-3">Administrator</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">IP Address</th>
                    <th className="py-2.5 px-3">Last Activity</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sessions.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 px-3 font-medium">
                        {s.email}{' '}
                        {s.isCurrent && (
                          <span className="ml-1.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                            Current
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">{ROLE_LABELS[s.role]}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">{s.ip}</td>
                      <td className="py-2.5 px-3 text-slate-500">{new Date(s.lastActivityAt).toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRevokeSession(s.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold text-[11px]"
                        >
                          <LogOut className="w-3 h-3" /> Revoke
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Admin Accounts & Role Management */}
          <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 shadow-xs space-y-5">
            <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#C59B27]" />
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900">Admin Accounts &amp; Role Permissions</h3>
                <p className="text-xs text-slate-500">
                  Manage administrator access using least-privilege roles: Super Admin, Product Manager, Order Manager, or Viewer.
                </p>
              </div>
            </div>

            {issuedResetInfo && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-bold text-amber-900">
                  <span>One-Time Password Reset Token for {issuedResetInfo.email}</span>
                  <button onClick={() => setIssuedResetInfo(null)} className="text-slate-500 hover:text-black">✕</button>
                </div>
                <p className="text-[11px] text-amber-800">
                  Valid for 15 minutes until {new Date(issuedResetInfo.expiresAt).toLocaleTimeString()}. Share securely with the admin to reset their password on /admin/login:
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-white px-3 py-1.5 rounded border border-amber-200 font-mono font-bold text-[#0D3022] select-all">
                    {issuedResetInfo.token}
                  </code>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(issuedResetInfo.token)}
                    className="px-3 py-1.5 bg-[#0D3022] text-white rounded-lg font-semibold flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                </div>
              </div>
            )}

            {/* Add Admin Form */}
            <form onSubmit={handleCreateAdmin} className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E6DEC8] grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs items-end">
              <div className="sm:col-span-3">
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="e.g. Ali Raza"
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="manager@karakarommart.com"
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Role</label>
                <select
                  value={newAdminRole}
                  onChange={(e) => setNewAdminRole(e.target.value as AdminRole)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg"
                >
                  <option value="super_admin">Super Admin</option>
                  <option value="product_manager">Product Manager</option>
                  <option value="order_manager">Order Manager</option>
                  <option value="viewer">Viewer</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Initial Password</label>
                <input
                  type="password"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="Min 8 chars"
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full py-2 px-3 bg-[#0D3022] hover:bg-[#114232] text-white font-bold rounded-lg flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C59B27]" /> Add Admin
                </button>
              </div>
            </form>

            {/* Admins List Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#FAF7F2] text-[11px] uppercase text-slate-500 border-b border-[#E6DEC8]">
                  <tr>
                    <th className="py-2.5 px-3">Admin</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">2FA</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {admins.map((adm) => (
                    <tr key={adm.id}>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900">{adm.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{adm.email}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={adm.role}
                          onChange={(e) => handleUpdateUser(adm.id, { role: e.target.value as AdminRole })}
                          className="px-2 py-1 border border-slate-200 rounded-lg bg-white text-xs font-medium"
                        >
                          <option value="super_admin">Super Admin</option>
                          <option value="product_manager">Product Manager</option>
                          <option value="order_manager">Order Manager</option>
                          <option value="viewer">Viewer</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${adm.twoFactorEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {adm.twoFactorEnabled ? 'Enabled' : 'Off'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        {adm.isLocked ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-700">Locked</span>
                        ) : adm.isActive ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700">Active</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200 text-slate-600">Disabled</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right space-x-1.5 whitespace-nowrap">
                        {adm.isLocked && (
                          <button
                            type="button"
                            onClick={() => handleUpdateUser(adm.id, { unlock: true })}
                            className="px-2 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg font-semibold text-[11px]"
                          >
                            <Unlock className="w-3 h-3 inline mr-1" />Unlock
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleIssueResetToken(adm.id, adm.email)}
                          className="px-2 py-1 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg font-semibold text-[11px]"
                          title="Generate 15-minute one-time password reset token"
                        >
                          Reset Token
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateUser(adm.id, { isActive: !adm.isActive })}
                          className="px-2 py-1 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg font-semibold text-[11px]"
                        >
                          {adm.isActive ? 'Disable' : 'Enable'}
                        </button>
                        {adm.email !== adminEmail && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(adm.id, adm.email)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                            title="Delete admin"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Security Policy Settings */}
          <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#C59B27]" />
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900">Authentication &amp; Lockout Policy</h3>
                <p className="text-xs text-slate-500">Configure session timeouts, brute-force lockouts, and mandatory 2FA rules.</p>
              </div>
            </div>

            <form onSubmit={handleSaveSecurityPolicy} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Inactivity Timeout (Minutes)</label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={securityPolicy.idleTimeoutMinutes}
                  onChange={(e) => setSecurityPolicy({ ...securityPolicy, idleTimeoutMinutes: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Max Session Lifetime (Hours)</label>
                <input
                  type="number"
                  min={1}
                  max={72}
                  value={securityPolicy.sessionMaxHours}
                  onChange={(e) => setSecurityPolicy({ ...securityPolicy, sessionMaxHours: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Lockout Threshold (Attempts)</label>
                <input
                  type="number"
                  min={3}
                  max={20}
                  value={securityPolicy.maxFailedAttempts}
                  onChange={(e) => setSecurityPolicy({ ...securityPolicy, maxFailedAttempts: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Lockout Duration (Minutes)</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={securityPolicy.lockoutMinutes}
                  onChange={(e) => setSecurityPolicy({ ...securityPolicy, lockoutMinutes: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-slate-300 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={securityPolicy.require2FAForAdmins}
                    onChange={(e) => setSecurityPolicy({ ...securityPolicy, require2FAForAdmins: e.target.checked })}
                    className="rounded text-[#0D3022]"
                  />
                  <span>Require Authenticator 2FA for all administrators</span>
                </label>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#0D3022] hover:bg-[#114232] text-white font-bold rounded-xl transition-colors"
                >
                  Save Security Policy
                </button>
              </div>
            </form>
          </div>

          {/* Audit & Activity Logs */}
          <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#C59B27]" />
                <div>
                  <h3 className="font-serif text-lg font-bold text-slate-900">Admin Activity &amp; Security Audit Log</h3>
                  <p className="text-xs text-slate-500">Tamper-evident operational trail across logins, 2FA, orders, products, and permissions.</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="text"
                  placeholder="Filter logs..."
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg bg-[#FAF7F2]"
                />
                <select
                  value={auditFilter}
                  onChange={(e) => setAuditFilter(e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="all">All Events</option>
                  <option value="auth">Authentication</option>
                  <option value="security">Security Alerts</option>
                  <option value="product">Products &amp; Photos</option>
                  <option value="order">Orders</option>
                  <option value="admin">Admin &amp; Settings</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto max-h-96 overflow-y-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#FAF7F2] text-[11px] uppercase text-slate-500 border-b border-[#E6DEC8] sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">Timestamp</th>
                    <th className="py-2.5 px-3">Actor</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 px-3">Details</th>
                    <th className="py-2.5 px-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400">No audit events match your filter.</td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/70">
                        <td className="py-2 px-3 whitespace-nowrap text-[11px] text-slate-500">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-2 px-3">
                          <div className="font-medium text-slate-900">{log.actorEmail}</div>
                          <div className="text-[10px] text-slate-400 uppercase">{log.actorRole}</div>
                        </td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.severity === 'critical'
                                ? 'bg-rose-100 text-rose-800'
                                : log.severity === 'warning'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-50 text-emerald-800'
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-[11px] text-slate-600">{log.details}</td>
                        <td className="py-2 px-3 font-mono text-[10px] text-slate-400 whitespace-nowrap">{log.ip}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
