import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../auth/AuthContext';

type ProfileData = {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  rescued_count: number;
  role: string;
};

export default function Profile() {
  const { authenticatedFetch, logout, user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await authenticatedFetch('/api/users/me');
        const data = await response.json();
        setProfile(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载个人信息失败');
      }
    };

    loadProfile();
  }, [authenticatedFetch]);

  const currentProfile = profile || (user ? { ...user, email: user.email } : null);

  return (
    <div className="text-on-surface min-h-screen bg-background pb-32">
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 bg-[#fff1eb] tonal-shift-no-border">
        <div className="flex items-center justify-between px-6 h-16 w-full">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#9c4600]">pets</span>
            <h1 className="font-['Source_Han_Sans'] headline-lg font-bold text-[#9c4600] text-2xl tracking-tight">生命之弧</h1>
          </div>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#fff1eb] transition-colors active:scale-95">
            <span className="material-symbols-outlined text-[#9c4600]">notifications</span>
          </button>
        </div>
      </header>

      <main className="pt-20 px-6 max-w-md mx-auto">
        {error ? <p className="text-error mt-6">{error}</p> : null}
        <section className="mt-8 mb-12">
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <div className="w-32 h-32 rounded-xl overflow-hidden shadow-2xl rotate-3 bg-surface-container-high p-1">
                {currentProfile?.avatar_url ? (
                  <img alt="用户头像" className="w-full h-full object-cover rounded-lg" src={currentProfile.avatar_url} />
                ) : (
                  <div className="w-full h-full rounded-lg bg-surface-container flex items-center justify-center text-primary text-4xl font-black">
                    {currentProfile?.full_name?.[0] || '我'}
                  </div>
                )}
              </div>
            </div>
            <div className="text-center">
              <h2 className="text-4xl font-black text-on-surface tracking-tight mb-1">{currentProfile?.full_name || '加载中...'}</h2>
              <p className="text-on-surface-variant font-medium opacity-80">{currentProfile?.email || '未填写邮箱'}</p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-4 mb-10">
          <div className="bg-surface-container-low p-6 rounded-lg flex flex-col justify-between aspect-square hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-primary text-3xl">volunteer_activism</span>
            <div>
              <span className="block text-3xl font-bold text-on-surface">{currentProfile?.rescued_count || 0}</span>
              <span className="text-sm text-on-surface-variant">已救助小动物</span>
            </div>
          </div>
          <Link to="/applications" className="bg-secondary-container p-6 rounded-lg flex flex-col justify-between aspect-square hover:opacity-90 transition-opacity">
            <span className="material-symbols-outlined text-on-secondary-container text-3xl">assignment_turned_in</span>
            <div>
              <span className="block text-3xl font-bold text-on-secondary-container">查看</span>
              <span className="text-sm text-on-secondary-container">申请进度</span>
            </div>
          </Link>
        </div>

        <nav className="space-y-4">
          <Link to="/applications" className="group flex items-center justify-between p-5 bg-surface-container-lowest rounded-lg hover:bg-surface-container-high transition-all active:scale-[0.98]">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-surface-container-high rounded-full flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors">
                <span className="material-symbols-outlined">description</span>
              </div>
              <span className="text-lg font-bold text-on-surface">我的领养申请</span>
            </div>
            <span className="material-symbols-outlined text-outline">chevron_right</span>
          </Link>
        </nav>

        <button onClick={logout} className="mt-12 w-full py-4 text-error font-bold tracking-widest text-sm hover:bg-error-container/10 rounded-full transition-colors active:scale-95">
          退出登录
        </button>
      </main>

      <BottomNav />
    </div>
  );
}
