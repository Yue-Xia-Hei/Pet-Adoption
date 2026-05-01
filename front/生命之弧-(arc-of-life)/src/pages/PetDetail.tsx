import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';

type Pet = {
  id: string;
  name: string;
  type: string;
  breed: string | null;
  age_text: string | null;
  gender: string | null;
  weight_text: string | null;
  location: string | null;
  characteristics: string[] | null;
  health_status: { vaccinated?: boolean; dewormed?: boolean; last_checkup?: string } | null;
  story: string | null;
  image_url: string | null;
  status: string;
};

export default function PetDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { authenticatedFetch } = useAuth();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPet = async () => {
      if (!id) return;
      setLoading(true);
      setError('');
      try {
        const response = await authenticatedFetch(`/api/pets/${id}`);
        const data = await response.json();
        setPet(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载宠物详情失败');
      } finally {
        setLoading(false);
      }
    };

    loadPet();
  }, [authenticatedFetch, id]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-on-surface-variant">正在加载宠物详情...</div>;
  }

  if (error || !pet) {
    return <div className="min-h-screen flex items-center justify-center text-error">{error || '宠物不存在'}</div>;
  }

  return (
    <div className="bg-surface text-on-surface antialiased min-h-screen pb-32">
      <nav className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 bg-[#fff1eb] tonal-shift-no-border shadow-none">
        <div className="flex items-center justify-between px-6 h-16 w-full">
          <button onClick={() => navigate(-1)} className="active:scale-95 transition-transform text-[#9c4600]">
            <span className="material-symbols-outlined">arrow_back_ios</span>
          </button>
          <h1 className="font-['Source_Han_Sans'] headline-lg font-bold text-[#9c4600] text-lg">生命之弧</h1>
          <Link to="/discover" className="active:scale-95 transition-transform text-[#9c4600]">
            <span className="material-symbols-outlined">search</span>
          </Link>
        </div>
      </nav>

      <main className="max-w-md mx-auto pt-16">
        <div className="relative w-full h-[442px] overflow-hidden px-4 pt-4">
          {pet.image_url ? (
            <img alt={pet.name} className="w-full h-full object-cover rounded-xl shadow-lg" src={pet.image_url} />
          ) : (
            <div className="w-full h-full rounded-xl shadow-lg bg-surface-container-highest flex items-center justify-center text-outline">
              <span className="material-symbols-outlined text-6xl">pets</span>
            </div>
          )}
        </div>

        <div className="px-6 -mt-8 relative z-10">
          <div className="bg-surface-container-lowest rounded-xl p-8 shadow-[0_8px_32px_rgba(156,70,0,0.08)]">
            <div className="flex justify-between items-end mb-6 gap-4">
              <div>
                <h2 className="text-4xl font-bold text-on-surface tracking-tight mb-1">{pet.name}</h2>
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <span className="material-symbols-outlined text-sm">location_on</span>
                  <span className="text-sm font-medium">{pet.location || '地点待补充'}</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-widest mb-1">{pet.status}</span>
                <span className="text-primary font-bold text-lg">{pet.breed || pet.type}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-8">
              <div className="bg-surface-container-low p-4 rounded-lg flex flex-col items-center justify-center text-center">
                <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-tighter mb-1">年龄</span>
                <span className="text-on-surface font-bold">{pet.age_text || '未知'}</span>
              </div>
              <div className="bg-surface-container-low p-4 rounded-lg flex flex-col items-center justify-center text-center">
                <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-tighter mb-1">性别</span>
                <span className="text-on-surface font-bold">{pet.gender || '未知'}</span>
              </div>
              <div className="bg-surface-container-low p-4 rounded-lg flex flex-col items-center justify-center text-center">
                <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-tighter mb-1">体重</span>
                <span className="text-on-surface font-bold">{pet.weight_text || '未知'}</span>
              </div>
            </div>

            <div className="space-y-6">
              <section>
                <h3 className="text-xs font-black text-outline uppercase tracking-[0.2em] mb-3">性格特征</h3>
                <div className="flex flex-wrap gap-2">
                  {(pet.characteristics || []).map((item) => (
                    <span key={item} className="bg-tertiary-container text-on-tertiary-container px-4 py-1.5 rounded-full text-sm font-medium italic"># {item}</span>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-xs font-black text-outline uppercase tracking-[0.2em] mb-3">健康状况</h3>
                <div className="bg-surface-container-high rounded-lg p-4 flex gap-4 items-center">
                  <div className="bg-secondary p-2 rounded-full text-on-secondary">
                    <span className="material-symbols-outlined">verified_user</span>
                  </div>
                  <div className="flex-1 text-sm text-on-surface-variant">
                    <p className="font-bold text-on-surface">
                      {pet.health_status?.vaccinated ? '已完成免疫' : '免疫状态待确认'}
                      {pet.health_status?.dewormed ? ' · 已驱虫' : ''}
                    </p>
                    <p className="text-xs mt-0.5">最近体检日期: {pet.health_status?.last_checkup || '暂无记录'}</p>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="text-xs font-black text-outline uppercase tracking-[0.2em] mb-3">领养故事</h3>
                <p className="text-on-surface-variant leading-relaxed text-sm">{pet.story || '暂时还没有补充故事。'}</p>
              </section>
            </div>
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 bg-[#fff8f6]/80 backdrop-blur-xl border-t border-orange-100/20 px-6 pt-4 pb-8 flex items-center justify-between gap-4">
        <button className="bg-surface-container-high p-4 rounded-full text-on-surface-variant active:scale-95 transition-transform" onClick={() => navigate('/applications')}>
          <span className="material-symbols-outlined">chat_bubble</span>
        </button>
        <Link to={`/apply/${pet.id}`} className="flex-1 bg-primary text-on-primary font-bold py-4 rounded-full shadow-lg shadow-primary/20 active:scale-[0.98] transition-all text-center">
          立即申请领养
        </Link>
      </footer>
    </div>
  );
}
