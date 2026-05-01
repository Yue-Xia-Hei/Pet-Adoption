import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../auth/AuthContext';

type Pet = {
  id: string;
  name: string;
  type: string;
  breed: string | null;
  age_text: string | null;
  image_url: string | null;
  location: string | null;
  characteristics: string[] | null;
};

export default function Discover() {
  const { authenticatedFetch } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [type, setType] = useState<'all' | '狗狗' | '猫咪'>('all');
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    const loadPets = async () => {
      setLoading(true);
      setError('');
      try {
        const query = new URLSearchParams();
        query.set('type', type);
        const response = await authenticatedFetch(`/api/pets?${query.toString()}`);
        const result = await response.json();
        setPets(result.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载宠物失败');
      } finally {
        setLoading(false);
      }
    };

    loadPets();
  }, [authenticatedFetch, type]);

  const filteredPets = useMemo(() => {
    const value = keyword.trim().toLowerCase();
    if (!value) return pets;
    return pets.filter((pet) => `${pet.name} ${pet.breed || ''} ${pet.location || ''}`.toLowerCase().includes(value));
  }, [pets, keyword]);

  return (
    <div className="bg-background text-on-background min-h-screen pb-32">
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 bg-[#fff1eb] tonal-shift-no-border">
        <div className="flex items-center justify-between px-6 h-16 w-full">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#9c4600]">pets</span>
            <h1 className="font-['Source_Han_Sans'] text-2xl font-black text-[#9c4600] tracking-tight">生命之弧</h1>
          </div>
          <Link to="/profile" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#fff1eb] transition-colors active:scale-95">
            <span className="material-symbols-outlined text-on-surface-variant">person</span>
          </Link>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 pt-24">
        <section className="mb-8">
          <div className="relative group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-outline">search</span>
            </div>
            <input
              className="w-full h-14 pl-12 pr-4 bg-surface-container-highest border-none rounded-xl focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all placeholder:text-outline outline-none"
              placeholder="寻找你的毛孩子..."
              type="text"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
          </div>
        </section>

        <section className="mb-8 overflow-x-auto no-scrollbar">
          <div className="flex gap-4">
            {['all', '狗狗', '猫咪'].map((item) => {
              const active = type === item;
              return (
                <button
                  key={item}
                  onClick={() => setType(item as 'all' | '狗狗' | '猫咪')}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full whitespace-nowrap transition-transform active:scale-95 ${
                    active ? 'bg-primary text-on-primary shadow-lg shadow-primary/20' : 'bg-surface-container-high text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">{item === '猫咪' ? 'potted_plant' : 'pets'}</span>
                  <span className="font-medium text-sm">{item === 'all' ? '全部' : item}</span>
                </button>
              );
            })}
          </div>
        </section>

        {loading ? <p className="text-on-surface-variant">正在加载宠物数据...</p> : null}
        {error ? <p className="text-error mb-4">{error}</p> : null}

        <div className="grid grid-cols-2 gap-4">
          {filteredPets.map((pet, index) => (
            <Link key={pet.id} to={`/pet/${pet.id}`} className={`group ${index % 3 === 2 ? 'translate-y-4' : ''}`}>
              <div className="bg-surface-container-lowest rounded-xl overflow-hidden active:scale-[0.98] transition-all duration-300 h-full">
                <div className="h-48 w-full relative bg-surface-container-highest">
                  {pet.image_url ? (
                    <img className="w-full h-full object-cover rounded-t-lg" src={pet.image_url} alt={pet.name} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-outline">
                      <span className="material-symbols-outlined text-4xl">pets</span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-bold text-on-surface mb-1">{pet.name}</h3>
                  <p className="text-on-surface-variant text-xs mb-3">{pet.breed || pet.type} · {pet.age_text || '年龄未知'}</p>
                  <div className="flex gap-1 flex-wrap">
                    {(pet.characteristics || []).slice(0, 2).map((item) => (
                      <span key={item} className="px-2 py-0.5 bg-secondary-container text-on-secondary-container text-[10px] rounded-sm">{item}</span>
                    ))}
                    {pet.location ? <span className="px-2 py-0.5 bg-tertiary-container text-on-tertiary-container text-[10px] rounded-sm">{pet.location}</span> : null}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {!loading && !filteredPets.length ? <p className="text-on-surface-variant mt-6">没有找到符合条件的宠物。</p> : null}

        <div className="h-10"></div>
      </main>

      <BottomNav />
    </div>
  );
}
