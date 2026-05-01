import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Onboarding() {
  const { user } = useAuth();

  return (
    <div className="bg-background text-on-background selection:bg-primary-container selection:text-on-primary-container min-h-screen">
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 flex items-center justify-between px-8 h-20">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-3xl">pets</span>
          <span className="text-2xl font-black text-primary tracking-tight">生命之弧</span>
        </div>
        <div className="px-4 py-2 rounded-full bg-surface-container-high text-sm font-bold text-primary">
          {user?.full_name || '已登录'}
        </div>
      </header>

      <main className="relative min-h-screen flex flex-col max-w-md mx-auto overflow-hidden">
        <div className="relative w-full h-[574px] pt-24 px-6">
          <div className="relative w-full h-full rounded-xl overflow-hidden shadow-2xl">
            <img
              alt="Adorable golden retriever puppy close up"
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAM7vxdJbc7Jq1U-6YLCj9h-XTJ98ulI9tvMMJh-Jkjxji2KKvJt4vsOfy9NDBa5RLeFKhgH1xX2v28V_Sd3cDTmFg6ZEowfap_grNdpCOxwRyXdJbtiL7j-PZDBP2zEQawg3XPF7JyWF8eESiewoNE0z8pXnKfWLpOmFRC45oJELlZmx1vpBZbrwNDJop-tDWpXn1u8gqxwpWHksOCz9Ml5YDg55DgfhMRbn5Ll4fPBi3DrPz3lob_c-Cx2hM-EK-k2syhZ16pMdo"
            />
            <div className="absolute top-6 right-6 bg-secondary/90 backdrop-blur-md text-on-secondary px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
              <span className="text-xs font-bold tracking-widest">待领养</span>
            </div>
          </div>
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-primary/10 rounded-full blur-3xl"></div>
        </div>

        <div className="flex-1 px-8 pt-12 pb-24 relative z-10">
          <div className="space-y-4">
            <span className="inline-block px-3 py-1 bg-surface-container-highest text-primary text-[11px] font-bold tracking-[0.2em] rounded-md uppercase">Welcome to Arc of Life</span>
            <h1 className="text-[3.5rem] font-black leading-[1.1] text-on-surface tracking-tighter">
              {user?.full_name ? `${user.full_name}，` : ''}找到属于你的<br/>
              <span className="text-primary italic">那个TA</span>
            </h1>
            <p className="text-lg text-on-surface-variant font-medium leading-relaxed max-w-[85%]">
              每一份领养都是一个奇迹的开始。<br/>
              在这里，开启领养之旅。
            </p>
          </div>

          <div className="mt-12 flex items-center gap-4">
            <Link to="/discover" className="flex-1 bg-primary hover:bg-primary-dim text-on-primary h-16 rounded-full font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all active:scale-95">
              开始探索
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
            <Link to="/profile" className="w-16 h-16 bg-surface-container-high text-on-surface rounded-full flex items-center justify-center transition-all active:scale-95 hover:bg-surface-container-highest">
              <span className="material-symbols-outlined">person</span>
            </Link>
          </div>
        </div>

        <div className="absolute top-0 right-0 -z-10 w-96 h-96 bg-primary-container/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 left-0 -z-10 w-64 h-64 bg-secondary-container/10 rounded-full blur-[80px]"></div>
      </main>
    </div>
  );
}
