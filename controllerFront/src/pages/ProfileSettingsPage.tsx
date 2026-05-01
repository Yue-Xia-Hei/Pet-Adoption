import { useEffect, useState } from 'react';
import AdminShell from '../layout/AdminShell';
import { useAdminAuth } from '../auth/AdminAuthContext';

type AdminProfileResponse = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  status: string;
  created_at?: string;
};

export default function ProfileSettingsPage() {
  const { admin, authenticatedFetch, setSessionData, session } = useAdminAuth();
  const [profile, setProfile] = useState<AdminProfileResponse | null>(null);
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadProfile = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await authenticatedFetch('/api/admin/profile');
      const data = (await response.json()) as AdminProfileResponse;
      setProfile(data);
      setFullName(data.full_name || '');
      setAvatarUrl(data.avatar_url || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载管理员资料失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingProfile(true);
    setMessage('');
    setError('');

    try {
      const response = await authenticatedFetch('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify({ full_name: fullName, avatar_url: avatarUrl }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || '保存资料失败');
      }

      const data = (await response.json()) as AdminProfileResponse;
      setProfile(data);
      if (session) {
        setSessionData({ ...session, admin: data });
      }
      setMessage('资料保存成功');
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存资料失败');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingPassword(true);
    setMessage('');
    setError('');

    try {
      if (password.length < 6) {
        throw new Error('新密码至少 6 位');
      }
      if (password !== confirmPassword) {
        throw new Error('两次输入的新密码不一致');
      }

      const response = await authenticatedFetch('/api/admin/profile/password', {
        method: 'PUT',
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || '修改密码失败');
      }

      setPassword('');
      setConfirmPassword('');
      setMessage('密码修改成功，请重新登录');
    } catch (err) {
      setError(err instanceof Error ? err.message : '修改密码失败');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AdminShell title="个人账号设置">
      <div className="max-w-5xl mx-auto space-y-6">
        {loading ? <p className="text-slate-500">正在加载管理员资料...</p> : null}
        {error ? <p className="text-sm text-error font-medium">{error}</p> : null}
        {message ? <p className="text-sm text-green-700 font-medium">{message}</p> : null}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-28 h-28 rounded-full bg-orange-100 overflow-hidden flex items-center justify-center text-4xl font-bold text-orange-700">
                  {avatarUrl ? <img src={avatarUrl} alt={profile?.full_name || '管理员头像'} className="w-full h-full object-cover" /> : fullName?.[0] || admin?.full_name?.[0] || 'A'}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-on-surface">{profile?.full_name || admin?.full_name || '管理员'}</h3>
                  <span className="mt-2 inline-flex px-3 py-1 bg-secondary-container text-on-secondary-container text-xs font-bold rounded-full">{profile?.role || admin?.role || 'admin'}</span>
                </div>
                <div className="w-full pt-6 border-t border-slate-100 text-sm space-y-2">
                  <div className="flex justify-between gap-4"><span className="text-slate-500">邮箱</span><span className="font-medium text-right">{profile?.email || admin?.email}</span></div>
                  <div className="flex justify-between gap-4"><span className="text-slate-500">账号状态</span><span className="font-medium text-right">{profile?.status || admin?.status}</span></div>
                  <div className="flex justify-between gap-4"><span className="text-slate-500">创建时间</span><span className="font-medium text-right">{profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '-'}</span></div>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-8 space-y-6">
            <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                <h4 className="font-bold text-on-surface">基本资料</h4>
              </div>
              <form onSubmit={saveProfile} className="p-6 space-y-5">
                <label className="block space-y-2">
                  <span className="text-sm font-semibold text-slate-600">姓名</span>
                  <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </label>
                <label className="block space-y-2">
                  <span className="text-sm font-semibold text-slate-600">头像链接</span>
                  <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />
                </label>
                <div className="flex justify-end">
                  <button type="submit" disabled={savingProfile} className="px-6 py-3 rounded-lg bg-primary text-on-primary font-bold">
                    {savingProfile ? '保存中...' : '保存资料'}
                  </button>
                </div>
              </form>
            </section>

            <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                <h4 className="font-bold text-on-surface">修改登录密码</h4>
              </div>
              <form onSubmit={savePassword} className="p-6 space-y-5">
                <label className="block space-y-2">
                  <span className="text-sm font-semibold text-slate-600">新密码</span>
                  <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="至少 6 位" required />
                </label>
                <label className="block space-y-2">
                  <span className="text-sm font-semibold text-slate-600">确认新密码</span>
                  <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type="password" placeholder="再次输入新密码" required />
                </label>
                <div className="flex justify-end">
                  <button type="submit" disabled={savingPassword} className="px-6 py-3 rounded-lg bg-primary text-on-primary font-bold">
                    {savingPassword ? '提交中...' : '修改密码'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
