import { useEffect, useMemo, useState } from 'react';
import AdminShell from '../layout/AdminShell';
import { useAdminAuth } from '../auth/AdminAuthContext';
import StatCard from '../components/StatCard';
import StatusTabs from '../components/StatusTabs';
import Modal from '../components/Modal';

type ApplicationItem = {
  id: string;
  status: string;
  applicant_name: string | null;
  contact_info: string | null;
  motivation: string | null;
  living_environment: string | null;
  housing_type: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  created_at: string;
  pets?: {
    id: string;
    name: string;
    breed: string | null;
    image_url: string | null;
    type: string | null;
    status: string;
  } | null;
  users?: {
    id: string;
    full_name: string | null;
    email: string | null;
    role: string | null;
    status: string | null;
  } | null;
};

type ApplicationListResponse = {
  data: ApplicationItem[];
  stats: {
    total: number;
    pending: number;
    reviewing: number;
    approved: number;
    rejected: number;
  };
};

export default function ApplicationReviewPage() {
  const { authenticatedFetch } = useAdminAuth();
  const [items, setItems] = useState<ApplicationItem[]>([]);
  const [stats, setStats] = useState<ApplicationListResponse['stats']>({ total: 0, pending: 0, reviewing: 0, approved: 0, rejected: 0 });
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeItem, setActiveItem] = useState<ApplicationItem | null>(null);
  const [note, setNote] = useState('');
  const [submittingStatus, setSubmittingStatus] = useState<string>('');

  const loadApplications = async () => {
    setLoading(true);
    setError('');

    try {
      const query = new URLSearchParams({ search, status });
      const response = await authenticatedFetch(`/api/admin/applications?${query.toString()}`);
      const data = (await response.json()) as ApplicationListResponse;
      setItems(data.data);
      setStats(data.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载申请列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [search, status]);

  const updateStatus = async (nextStatus: string) => {
    if (!activeItem) return;
    setSubmittingStatus(nextStatus);
    setError('');

    try {
      const response = await authenticatedFetch(`/api/admin/applications/${activeItem.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus, review_note: note }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || '更新申请状态失败');
      }

      setActiveItem(null);
      setNote('');
      await loadApplications();
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新申请状态失败');
    } finally {
      setSubmittingStatus('');
    }
  };

  const statCards = useMemo(
    () => [
      { title: '申请总数', value: stats.total, icon: 'assignment', tone: 'default' as const },
      { title: '待审核', value: stats.pending, icon: 'hourglass_empty', tone: 'warning' as const },
      { title: '审核中', value: stats.reviewing, icon: 'manage_search', tone: 'default' as const },
      { title: '已通过', value: stats.approved, icon: 'verified', tone: 'success' as const },
    ],
    [stats],
  );

  return (
    <AdminShell title="申请审核">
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
                <input className="bg-transparent outline-none border-none w-full" placeholder="搜索申请人、联系方式、申请内容..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            <StatusTabs
              value={status}
              onChange={setStatus}
              options={[
                { label: '全部', value: 'all' },
                { label: '待审核', value: 'pending' },
                { label: '审核中', value: 'reviewing' },
                { label: '已通过', value: 'approved' },
                { label: '已拒绝', value: 'rejected' },
              ]}
            />
          </div>

          {error ? <p className="text-sm text-error font-medium">{error}</p> : null}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {loading ? (
              <p className="text-slate-500">正在加载申请列表...</p>
            ) : items.length === 0 ? (
              <p className="text-slate-500">暂无符合条件的申请</p>
            ) : (
              items.map((item) => (
                <article key={item.id} className="rounded-xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-bold text-on-surface">{item.applicant_name || item.users?.full_name || '未命名申请人'}</p>
                      <p className="text-sm text-slate-500">{item.contact_info || item.users?.email || '未填写联系方式'}</p>
                    </div>
                    <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-700">{item.status}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm text-slate-600">
                    <div>
                      <p className="font-semibold text-slate-500">申请宠物</p>
                      <p>{item.pets?.name || '-'}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-500">居住环境</p>
                      <p>{item.living_environment || item.housing_type || '-'}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="font-semibold text-slate-500">申请原因</p>
                      <p className="line-clamp-3">{item.motivation || '暂无说明'}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button onClick={() => { setActiveItem(item); setNote(item.review_note || ''); }} className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">查看详情</button>
                    <button onClick={() => { setActiveItem(item); setNote(item.review_note || ''); }} className="px-4 py-2 rounded-lg bg-primary text-on-primary font-semibold hover:opacity-90">审核处理</button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>

      <Modal open={Boolean(activeItem)} title="申请审核详情" onClose={() => setActiveItem(null)}>
        {activeItem ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 font-semibold">申请人</p>
                <p className="font-medium">{activeItem.applicant_name || activeItem.users?.full_name || '-'}</p>
              </div>
              <div>
                <p className="text-slate-500 font-semibold">联系方式</p>
                <p className="font-medium">{activeItem.contact_info || activeItem.users?.email || '-'}</p>
              </div>
              <div>
                <p className="text-slate-500 font-semibold">申请宠物</p>
                <p className="font-medium">{activeItem.pets?.name || '-'}</p>
              </div>
              <div>
                <p className="text-slate-500 font-semibold">居住环境</p>
                <p className="font-medium">{activeItem.living_environment || activeItem.housing_type || '-'}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-slate-500 font-semibold">申请原因</p>
                <p className="font-medium whitespace-pre-wrap">{activeItem.motivation || '暂无说明'}</p>
              </div>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-slate-600">审核备注</span>
              <textarea className="w-full rounded-lg border border-slate-200 px-4 py-3 min-h-28" value={note} onChange={(e) => setNote(e.target.value)} placeholder="填写审核意见..." />
            </label>

            <div className="flex flex-wrap justify-end gap-3">
              <button onClick={() => updateStatus('reviewing')} disabled={Boolean(submittingStatus)} className="px-4 py-3 rounded-lg border border-slate-200">转为审核中</button>
              <button onClick={() => updateStatus('rejected')} disabled={Boolean(submittingStatus)} className="px-4 py-3 rounded-lg border border-red-200 text-red-600">{submittingStatus === 'rejected' ? '处理中...' : '拒绝申请'}</button>
              <button onClick={() => updateStatus('approved')} disabled={Boolean(submittingStatus)} className="px-4 py-3 rounded-lg bg-primary text-on-primary font-bold">{submittingStatus === 'approved' ? '处理中...' : '通过申请'}</button>
            </div>
          </div>
        ) : null}
      </Modal>
    </AdminShell>
  );
}
