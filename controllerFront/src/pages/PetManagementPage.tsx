import { useEffect, useMemo, useState } from 'react';
import AdminShell from '../layout/AdminShell';
import { useAdminAuth } from '../auth/AdminAuthContext';
import StatCard from '../components/StatCard';
import StatusTabs from '../components/StatusTabs';
import Modal from '../components/Modal';

type Pet = {
  id: string;
  name: string;
  breed: string | null;
  type: string | null;
  age_text: string | null;
  gender: string | null;
  status: string;
  location: string | null;
  image_url: string | null;
  story: string | null;
  characteristics: string[] | null;
  health_status: { summary?: string | null; medical_history?: string | null; last_checkup?: string | null } | null;
  weight_text?: string | null;
  created_at?: string;
};

type PetListResponse = {
  data: Pet[];
  stats: {
    total: number;
    available: number;
    pending: number;
    adopted: number;
  };
};

const emptyPetForm = {
  name: '',
  breed: '',
  type: 'dog',
  age_text: '',
  gender: 'unknown',
  status: 'available',
  location: '',
  image_url: '',
  weight_text: '',
  characteristics: '',
  health_summary: '',
  medical_history: '',
  story: '',
};

export default function PetManagementPage() {
  const { authenticatedFetch } = useAdminAuth();
  const [items, setItems] = useState<Pet[]>([]);
  const [stats, setStats] = useState<PetListResponse['stats']>({ total: 0, available: 0, pending: 0, adopted: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState<Pet | null>(null);
  const [form, setForm] = useState(emptyPetForm);

  const loadPets = async () => {
    setLoading(true);
    setError('');

    try {
      const query = new URLSearchParams({ search, status });
      const response = await authenticatedFetch(`/api/admin/pets?${query.toString()}`);
      const data = (await response.json()) as PetListResponse;
      setItems(data.data);
      setStats(data.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载宠物列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPets();
  }, [search, status]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyPetForm);
    setOpen(true);
  };

  const openEdit = (pet: Pet) => {
    setEditing(pet);
    setForm({
      name: pet.name || '',
      breed: pet.breed || '',
      type: pet.type || 'dog',
      age_text: pet.age_text || '',
      gender: pet.gender || 'unknown',
      status: pet.status || 'available',
      location: pet.location || '',
      image_url: pet.image_url || '',
      weight_text: pet.weight_text || '',
      characteristics: pet.characteristics?.join('、') || '',
      health_summary: pet.health_status?.summary || '',
      medical_history: pet.health_status?.medical_history || '',
      story: pet.story || '',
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
        ...form,
        characteristics: form.characteristics
          .split(/[、,，]/)
          .map((item) => item.trim())
          .filter(Boolean),
        health_status: {
          summary: form.health_summary.trim() || null,
          medical_history: form.medical_history.trim() || null,
        },
      };

      const url = editing ? `/api/admin/pets/${editing.id}` : '/api/admin/pets';
      const method = editing ? 'PUT' : 'POST';
      const response = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || '保存宠物失败');
      }

      closeModal();
      await loadPets();
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存宠物失败');
    } finally {
      setSubmitting(false);
    }
  };

  const removePet = async (pet: Pet) => {
    const confirmed = window.confirm(`确认删除宠物“${pet.name}”吗？`);
    if (!confirmed) return;

    try {
      const response = await authenticatedFetch(`/api/admin/pets/${pet.id}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || '删除宠物失败');
      }
      await loadPets();
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除宠物失败');
    }
  };

  const statCards = useMemo(
    () => [
      { title: '宠物总数', value: stats.total, icon: 'pets', tone: 'default' as const },
      { title: '可领养', value: stats.available, icon: 'favorite', tone: 'success' as const },
      { title: '待处理', value: stats.pending, icon: 'schedule', tone: 'warning' as const },
      { title: '已领养', value: stats.adopted, icon: 'task_alt', tone: 'danger' as const },
    ],
    [stats],
  );

  return (
    <AdminShell
      title="上传宠物信息"
      actions={
        <button onClick={openCreate} className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-bold shadow-lg shadow-primary/20 hover:opacity-90">
          新增宠物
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
                <input
                  className="bg-transparent outline-none border-none w-full"
                  placeholder="搜索宠物姓名、品种、地区..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>
            <StatusTabs
              value={status}
              onChange={setStatus}
              options={[
                { label: '全部', value: 'all' },
                { label: '可领养', value: 'available' },
                { label: '待处理', value: 'pending' },
                { label: '已领养', value: 'adopted' },
              ]}
            />
          </div>

          {error ? <p className="text-sm text-error font-medium">{error}</p> : null}

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-200">
                  <th className="py-3 pr-4">宠物</th>
                  <th className="py-3 pr-4">类别</th>
                  <th className="py-3 pr-4">年龄</th>
                  <th className="py-3 pr-4">位置</th>
                  <th className="py-3 pr-4">状态</th>
                  <th className="py-3">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="py-8 text-slate-500" colSpan={6}>正在加载宠物列表...</td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td className="py-8 text-slate-500" colSpan={6}>暂无符合条件的宠物数据</td>
                  </tr>
                ) : (
                  items.map((pet) => (
                    <tr key={pet.id} className="border-b border-slate-100 align-top">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="w-14 h-14 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center">
                            {pet.image_url ? <img src={pet.image_url} alt={pet.name} className="w-full h-full object-cover" /> : <span className="material-symbols-outlined text-slate-400">pets</span>}
                          </div>
                          <div>
                            <p className="font-bold text-on-surface">{pet.name}</p>
                            <p className="text-slate-500">{pet.breed || '未填写品种'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 pr-4">{pet.type || '-'}</td>
                      <td className="py-4 pr-4">{pet.age_text || '-'}</td>
                      <td className="py-4 pr-4">{pet.location || '-'}</td>
                      <td className="py-4 pr-4">
                        <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-700">{pet.status}</span>
                      </td>
                      <td className="py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(pet)} className="px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">编辑</button>
                          <button onClick={() => removePet(pet)} className="px-3 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">删除</button>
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

      <Modal open={open} title={editing ? '编辑宠物信息' : '新增宠物信息'} onClose={closeModal}>
        <form onSubmit={submitForm} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">宠物姓名</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">品种</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })} />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">类型</span>
              <select className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="dog">犬</option>
                <option value="cat">猫</option>
                <option value="other">其他</option>
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">状态</span>
              <select className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="available">available</option>
                <option value="pending">pending</option>
                <option value="adopted">adopted</option>
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">年龄</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.age_text} onChange={(e) => setForm({ ...form, age_text: e.target.value })} placeholder="如：1岁6个月" />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">性别</span>
              <select className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">公</option>
                <option value="female">母</option>
                <option value="unknown">未知</option>
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-600">体重</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.weight_text} onChange={(e) => setForm({ ...form, weight_text: e.target.value })} placeholder="如：10kg" />
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-600">图片 URL</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-600">所在地</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-600">宠物特征</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.characteristics} onChange={(e) => setForm({ ...form, characteristics: e.target.value })} placeholder="聪明警觉、爱散步、性格独立" />
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-600">健康状态摘要</span>
              <input className="w-full rounded-lg border border-slate-200 px-4 py-3" value={form.health_summary} onChange={(e) => setForm({ ...form, health_summary: e.target.value })} placeholder="如：已驱虫、已接种" />
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-600">补充医疗信息</span>
              <textarea className="w-full rounded-lg border border-slate-200 px-4 py-3 min-h-24" value={form.medical_history} onChange={(e) => setForm({ ...form, medical_history: e.target.value })} />
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-sm font-semibold text-slate-600">宠物故事</span>
              <textarea className="w-full rounded-lg border border-slate-200 px-4 py-3 min-h-32" value={form.story} onChange={(e) => setForm({ ...form, story: e.target.value })} />
            </label>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={closeModal} className="px-5 py-3 rounded-lg border border-slate-200">取消</button>
            <button type="submit" disabled={submitting} className="px-5 py-3 rounded-lg bg-primary text-on-primary font-bold">
              {submitting ? '保存中...' : editing ? '保存修改' : '创建宠物'}
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
