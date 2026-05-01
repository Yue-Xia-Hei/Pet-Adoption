import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    setSubmitting(true);

    try {
      await register({ full_name: fullName, email, password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background px-6 py-10 flex items-center">
      <div className="w-full max-w-md mx-auto bg-surface-container-lowest rounded-[2rem] p-8 shadow-[0_12px_48px_rgba(156,70,0,0.08)]">
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4 text-primary">
            <span className="material-symbols-outlined text-3xl">pets</span>
            <span className="text-2xl font-black tracking-tight">生命之弧</span>
          </div>
          <h1 className="text-4xl font-black text-on-surface tracking-tight mb-2">创建账号</h1>
          <p className="text-on-surface-variant leading-relaxed">注册后即可保存个人资料、提交领养申请，并在 3 天内保持登录。</p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-bold text-primary mb-2">姓名</label>
            <input
              className="w-full rounded-2xl bg-surface-container-highest px-4 py-4 outline-none focus:ring-2 focus:ring-primary"
              type="text"
              placeholder="请输入姓名"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-primary mb-2">邮箱</label>
            <input
              className="w-full rounded-2xl bg-surface-container-highest px-4 py-4 outline-none focus:ring-2 focus:ring-primary"
              type="email"
              placeholder="请输入邮箱"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-primary mb-2">密码</label>
            <input
              className="w-full rounded-2xl bg-surface-container-highest px-4 py-4 outline-none focus:ring-2 focus:ring-primary"
              type="password"
              placeholder="至少 6 位"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-primary mb-2">确认密码</label>
            <input
              className="w-full rounded-2xl bg-surface-container-highest px-4 py-4 outline-none focus:ring-2 focus:ring-primary"
              type="password"
              placeholder="请再次输入密码"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
          </div>

          {error ? <p className="text-sm text-error font-medium">{error}</p> : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary text-on-primary rounded-full py-4 font-bold text-lg shadow-lg shadow-primary/20 disabled:opacity-60"
          >
            {submitting ? '注册中...' : '注册并登录'}
          </button>
        </form>

        <p className="mt-8 text-center text-on-surface-variant">
          已有账号？{' '}
          <Link to="/login" className="text-primary font-bold">
            去登录
          </Link>
        </p>
      </div>
    </div>
  );
}
