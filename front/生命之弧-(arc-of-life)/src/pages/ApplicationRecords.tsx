import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../auth/AuthContext';

type Application = {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  rejection_reason: string | null;
  pets?: {
    id: string;
    name: string;
    image_url: string | null;
    status: string;
  } | null;
};

type ApplicationResponse = {
  data: Application[];
  stats: {
    total: number;
    pending: number;
  };
};

const statusText = {
  pending: '审核中',
  approved: '已通过',
  rejected: '未通过',
};

export default function ApplicationRecords() {
  const navigate = useNavigate();
  const { authenticatedFetch } = useAuth();
  const [result, setResult] = useState<ApplicationResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadApplications = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await authenticatedFetch('/api/applications/my');
        const data = await response.json();
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载申请记录失败');
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, [authenticatedFetch]);

  return (
    <div className="bg-background min-h-screen text-on-surface pb-32">
      <header className="sticky top-0 z-40 bg-surface-container-lowest border-b border-surface-variant/30">
        <div className="flex justify-between items-center px-4 h-16 w-full">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="transition-colors duration-200 active:opacity-70 text-on-surface">
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="text-lg font-bold text-on-surface">申请记录</h1>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6">
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant/30 flex flex-col gap-1">
            <span className="text-sm text-on-surface-variant">全部申请</span>
            <span className="text-2xl font-bold text-primary">{result?.stats.total || 0}</span>
          </div>
          <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant/30 flex flex-col gap-1">
            <span className="text-sm text-on-surface-variant">审核中</span>
            <span className="text-2xl font-bold text-primary-container">{result?.stats.pending || 0}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-on-surface">最近申请</h2>
          <span className="text-xs text-on-surface-variant">共 {result?.stats.total || 0} 条记录</span>
        </div>

        {loading ? <p className="text-on-surface-variant">正在加载申请记录...</p> : null}
        {error ? <p className="text-error mb-4">{error}</p> : null}

        <div className="space-y-4">
          {result?.data.map((item) => (
            <div key={item.id} className="bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-surface-container flex flex-col gap-2 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                {item.pets?.image_url ? (
                  <img alt={item.pets.name} className="w-16 h-16 rounded-xl object-cover" src={item.pets.image_url} />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-primary-container/20 flex items-center justify-center text-primary-container">
                    <span className="material-symbols-outlined text-3xl">pets</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-on-surface truncate">{item.pets?.name || '未知宠物'}</h3>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                      item.status === 'approved'
                        ? 'bg-secondary-container/30 text-secondary border-secondary/20'
                        : item.status === 'rejected'
                          ? 'bg-zinc-100 text-zinc-500 border-zinc-200'
                          : 'bg-orange-50 text-primary-container border-primary-container/20'
                    }`}>
                      {statusText[item.status]}
                    </span>
                  </div>
                  <p className="text-sm text-on-surface-variant mt-1">提交日期: {new Date(item.created_at).toLocaleString()}</p>
                </div>
              </div>
              {item.rejection_reason ? <p className="text-xs text-error ml-20">原因：{item.rejection_reason}</p> : null}
            </div>
          ))}
        </div>

        {!loading && !result?.data.length ? <p className="text-on-surface-variant">你还没有提交过领养申请。</p> : null}
      </main>

      <BottomNav />
    </div>
  );
}
