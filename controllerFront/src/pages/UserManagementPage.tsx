import { useEffect, useMemo, useState } from 'react';
import AdminShell from '../layout/AdminShell';
import { useAdminAuth } from '../auth/AdminAuthContext';
import StatCard from '../components/StatCard';
import StatusTabs from '../components/StatusTabs';
import Modal from '../components/Modal';

type UserItem = {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  status: string;
  phone: string | null;
  city: string | null;
  created_at: string;
};

type UserListResponse = {
  data: UserItem[];
  stats: {
    total: number;
    active: number;
    disabled: number;
    admins: number;
  };
};

const emptyForm = {
  email: '',
  password: '',
  full_name: '',
  role: 'user',
  status: 'active',
  phone: '',
  city: '',
};

export default function UserManagementPage() {
  const { authenticatedFetch } = useAdminAuth();
  const [items, setItems] = useState<UserItem[]>([]);
  const [stats, setStats] = useState<UserListResponse['stats']>({ total: 0, active: 0, disabled: 0, admins: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<UserItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [passwordTarget, setPasswordTarget] = useState<UserItem | null>(null);
  const [nextPassword, setNextPassword] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    setError('');

    try {
      const query = new URLSearchParams({ search, status });
      const response = await authenticatedFetch(`/api/admin/users?${query.toString()}`);
      const data = (await response.json()) as UserListResponse;
      setItems(data.data);
      setStats(data.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [search, status]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (user: UserItem) => {
    setEditing(user);
    setForm({
      email: user.email || '',
      password: '',
      full_name: user.full_name || '',
      role: user.role || 'user',
      status: user.status || 'active',
      phone: user.phone || '',
      city: user.city || '',
    });
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setEditing(null);
  };

  const submitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        email: form.email,
        password: form.password || undefined,
        full_name: form.full_name,
        role: form.role,
        status: form.status,
        phone: form.phone,
        city: form.city,
      };

      const url = editing ? `/api/admin/users/${editing.id}` : '/api/admin/users';
      const method = editing ? 'PATCH' : 'POST';
      const response = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || '保存用户失败');
      }

      closeModal();
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存用户失败');
    } finally {
      setSubmitting(false);
    }
  };

  const removeUser = async (user: UserItem) => {
    const confirmed = window.confirm(`确认删除用户“${user.email}”吗？`);
    if (!confirmed) return;

    try {
      const response = await authenticatedFetch(`/api/admin/users/${user.id}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || '删除用户失败');
      }
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除用户失败');
    }
  };

  const resetPassword = async () => {
    if (!passwordTarget || nextPassword.length < 6) {
      setError('新密码至少 6 位');
      return;
    }

    try {
      const response = await authenticatedFetch(`/api/admin/users/${passwordTarget.id}/password`, {
        method: 'PATCH',
        body: JSON.stringify({ password: nextPassword }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || '重置密码失败');
      }

      setPasswordTarget(null);
      setNextPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '重置密码失败');
    }
  };

  const statCards = useMemo(
    () => [
      { title: '用户总数', value: stats.total, icon: 'group', tone: 'default' as const },
      { title: '正常用户', value: stats.active, icon: 'verified_user', tone: 'success' as const },
      { title: '停用账号', value: stats.disabled, icon: 'person_off', tone: 'danger' as const },
      { title: '管理员角色', value: stats.admins, icon: 'admin_panel_settings', tone: 'warning' as const },
    ],
    [stats],
  );

  return (
    <AdminShell
      title="用户管理"
      actions={
        <button onClick={openCreate} className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-bold shadow-lg shadow-primary/20 hover:opacity-90">
          创建用户
        </button>
      }
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <StatCard key={card.title} {...card} />
          ))}
        </div>

        <section className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 space-y-5">
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
            <div className="flex-1 max-w-xl">
              <div className="flex items-center bg-slate-100 rounded-full px-4 py-3">
                <span className="material-symbols-outlined text-slate-400 mr-2">search</span>
                <input className="bg-transparent outline-none border-none w-full" placeholder="搜索姓名、邮箱、手机号..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <StatusTabs
              value={status}
              onChange={setStatus}
              options={[
                { label: '全部', value: 'all' },
                { label: '正常', value: 'active' },
                { label: '停用', value: 'disabled' },
                { label: '管理员', value: 'admin' },
              ]}
            />
          </div>

          {error ? <p className="text-sm text-error font-medium">{error}</p> : null}

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-200">
                  <th className="py-3 pr-4">用户</th>
                  <th className="py-3 pr-4">角色</th>
                  <th className="py-3 pr-4">状态</th>
                  <th className="py-3 pr-4">城市</th>
                  <th className="py-3 pr-4">注册时间</th>
                  <th className="py-3">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td className="py-8 text-slate-500" colSpan={6}>正在加载用户列表...</td></tr>
                ) : items.length === 0 ? (
                  <tr><td className="py-8 text-slate-500" colSpan={6}>暂无符合条件的用户</td></tr>
                ) : (
                  items.map((user) => (
                    <tr key={user.id} className="border-b border-slate-100">
                      <td className="py-4 pr-4">
                        <div>
                          <p className="font-bold text-on-surface">{user.full_name || '未命名用户'}</p>
                          <p className="text-slate-500">{user.email}</p>
                          <p className="text-slate-400 text-xs">{user.phone || '未填写手机号'}</p>
                        </div>
                      </td>
                      <td className="py-4 pr-4">{user.role}</td>
                      <td className="py-4 pr-4"><span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-700">{user.status}</span></td>
                      <td className="py-4 pr-4">{user.city || '-'}</td>
                      <td className="py-4 pr-4">{new Date(user.created_at).toLocaleDateString()}</td>
                      <td className="py-4">
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => openEdit(user)} className="px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">编辑</button>
                          <button onClick={() => { setPasswordTarget(user); setNextPassword(''); }} className="px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">重置密码</button>
                          <button onClick={() => removeUser(user)} className="px-3 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">删除</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <Modal open={open} title={editing ? '编辑用户' : '创建用户'} onClose={closeModal}>
        <form onSubmit={submitForm} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">邮箱</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" required />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">姓名</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </label>
            {!editing ? (
              <label className="space-y-2">
                <span className="text-sm font-semibold text-slate-600">初始密码</span>
                <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" required />
              </label>
            ) : null}
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">手机号</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">角色</span>
              <select className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">状态</span>
              <select className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">active</option>
                <option value="disabled">disabled</option>
              </select>
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-600">城市</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </label>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={closeModal} className="px-5 py-3 rounded-lg border border-slate-200">取消</button>
            <button type="submit" disabled={submitting} className="px-5 py-3 rounded-lg bg-primary text-on-primary font-bold">{submitting ? '保存中...' : editing ? '保存修改' : '创建用户'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(passwordTarget)} title="重置用户密码" onClose={() => setPasswordTarget(null)}>
        <div className="space-y-4">
          <p className="text-sm text-slate-600">为用户 {passwordTarget?.email} 设置一个新密码。</p>
          <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={nextPassword} onChange={(e) => setNextPassword(e.target.value)} type="password" placeholder="请输入新密码，至少 6 位" />
          <div className="flex justify-end gap-3">
            <button onClick={() => setPasswordTarget(null)} className="px-5 py-3 rounded-lg border border-slate-200">取消</button>
            <button onClick={resetPassword} className="px-5 py-3 rounded-lg bg-primary text-on-primary font-bold">确认重置</button>
          </div>
        </div>
      </Modal>
    </AdminShell>
  );
}
