import { FormEvent, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../auth/AdminAuthContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = (location.state as { from?: string } | null)?.from || '/pets';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-container-low flex items-center justify-center p-4">
      <main className="w-full max-w-[1200px] grid grid-cols-1 md:grid-cols-2 bg-surface-container-lowest rounded-xl shadow-2xl overflow-hidden border border-black/5">
        <div className="hidden md:flex flex-col justify-between p-12 bg-primary relative overflow-hidden text-on-primary">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-2xl">pets</span>
              </div>
              <span className="text-2xl font-extrabold tracking-tight">生命之弧</span>
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-bold leading-tight mb-6">赋能每一个生命的旅程</h1>
            <p className="text-lg font-medium max-w-sm text-white/80">通过生命之弧管理套件，高效管理宠物领养、申请及您的社区。</p>
          </div>
          <div className="text-sm text-white/70 font-medium">仅限授权管理员访问</div>
        </div>

        <div className="p-8 md:p-16 flex flex-col justify-center bg-surface-container-lowest">
          <div className="mb-10">
            <h2 className="text-on-surface text-3xl font-extrabold mb-2">欢迎回来</h2>
            <p className="text-on-surface-variant font-medium">请输入您的管理员凭据。</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-bold text-on-surface-variant">邮箱</label>
              <input className="w-full px-4 py-3.5 bg-surface-container rounded-lg outline-none" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@arcoflife.org" type="email" required />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-on-surface-variant">密码</label>
              <input className="w-full px-4 py-3.5 bg-surface-container rounded-lg outline-none" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="请输入密码" type="password" required />
            </div>

            {error ? <p className="text-sm text-error font-medium">{error}</p> : null}

            <button className="w-full py-4 bg-primary text-on-primary font-bold rounded-lg hover:opacity-90 transition-all" type="submit" disabled={submitting}>
              {submitting ? '登录中...' : '登录控制台'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
