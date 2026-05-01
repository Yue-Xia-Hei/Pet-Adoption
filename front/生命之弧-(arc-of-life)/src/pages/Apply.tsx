import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

type Pet = {
  id: string;
  name: string;
};

export default function Apply() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { authenticatedFetch, user } = useAuth();
  const [pet, setPet] = useState<Pet | null>(null);
  const [form, setForm] = useState({
    applicant_name: user?.full_name || '',
    contact_info: user?.email || '',
    motivation: '',
    living_environment: '',
    agreement_signed: false,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadPet = async () => {
      if (!id) return;
      try {
        const response = await authenticatedFetch(`/api/pets/${id}`);
        const data = await response.json();
        setPet({ id: data.id, name: data.name });
      } catch (err) {
        setError(err instanceof Error ? err.message : '加载宠物信息失败');
      }
    };

    loadPet();
  }, [authenticatedFetch, id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const response = await authenticatedFetch('/api/applications', {
        method: 'POST',
        body: JSON.stringify({
          pet_id: id,
          ...form,
        }),
      });

      const result = await response.json();
      setSuccess(result.message || '申请提交成功');
      setTimeout(() => navigate('/applications'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : '提交申请失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-32">
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 bg-[#fff1eb] dark:bg-stone-900 tonal-shift-no-border">
        <div className="flex items-center justify-between px-6 h-16 w-full">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#9c4600]">pets</span>
            <h1 className="font-['Source_Han_Sans'] text-2xl font-black text-[#9c4600] dark:text-orange-500 tracking-tight">生命之弧</h1>
          </div>
          <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#fff1eb] transition-colors active:scale-95 transition-transform">
            <span className="material-symbols-outlined text-stone-500">close</span>
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto pt-24 px-6">
        <section className="mb-10">
          <h2 className="text-[2.75rem] leading-tight font-black text-primary tracking-tight mb-2">领养申请</h2>
          <p className="text-on-surface-variant text-lg font-medium leading-relaxed">为 {pet?.name || '这只宠物'} 填写申请信息，提交后我们会尽快审核。</p>
        </section>

        <form className="space-y-8" onSubmit={handleSubmit}>
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_4px_24px_rgba(156,70,0,0.04)]">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">person_edit</span>
              </div>
              <h3 className="text-xl font-bold text-on-surface">基本信息</h3>
            </div>
            <div className="space-y-6">
              <div className="relative">
                <label className="block text-xs font-bold text-primary mb-2 ml-1 tracking-widest uppercase">申请人姓名</label>
                <input
                  className="w-full bg-surface-container-highest border-none rounded-lg px-4 py-4 focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all placeholder:text-outline outline-none"
                  placeholder="请输入真实姓名"
                  type="text"
                  value={form.applicant_name}
                  onChange={(event) => setForm((current) => ({ ...current, applicant_name: event.target.value }))}
                  required
                />
              </div>
              <div className="relative">
                <label className="block text-xs font-bold text-primary mb-2 ml-1 tracking-widest uppercase">联系方式</label>
                <input
                  className="w-full bg-surface-container-highest border-none rounded-lg px-4 py-4 focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all placeholder:text-outline outline-none"
                  placeholder="手机号码或邮箱"
                  type="text"
                  value={form.contact_info}
                  onChange={(event) => setForm((current) => ({ ...current, contact_info: event.target.value }))}
                  required
                />
              </div>
            </div>
          </div>

          <div className="bg-surface-container-low rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
                <span className="material-symbols-outlined text-secondary">favorite</span>
              </div>
              <h3 className="text-xl font-bold text-on-surface">领养动机</h3>
            </div>
            <div className="relative">
              <textarea
                className="w-full bg-surface-container-lowest border-none rounded-lg px-4 py-4 focus:ring-2 focus:ring-primary transition-all placeholder:text-outline resize-none outline-none"
                placeholder="请分享您想领养这只宠物的原因..."
                rows={4}
                value={form.motivation}
                onChange={(event) => setForm((current) => ({ ...current, motivation: event.target.value }))}
                required
              ></textarea>
            </div>
          </div>

          <div className="bg-surface-container-highest rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
                <span className="material-symbols-outlined text-tertiary">home</span>
              </div>
              <h3 className="text-xl font-bold text-on-surface">家庭环境</h3>
            </div>
            <div className="relative mb-4">
              <textarea
                className="w-full bg-surface-container-lowest border-none rounded-lg px-4 py-4 focus:ring-2 focus:ring-primary transition-all placeholder:text-outline resize-none outline-none"
                placeholder="描述一下宠物的未来生活环境（面积、同住人员等）"
                rows={4}
                value={form.living_environment}
                onChange={(event) => setForm((current) => ({ ...current, living_environment: event.target.value }))}
                required
              ></textarea>
            </div>
          </div>

          <div className="flex items-start gap-3 px-2">
            <div className="mt-1">
              <input
                className="rounded text-primary focus:ring-primary-container bg-surface-container border-outline-variant w-4 h-4"
                id="terms"
                type="checkbox"
                checked={form.agreement_signed}
                onChange={(event) => setForm((current) => ({ ...current, agreement_signed: event.target.checked }))}
                required
              />
            </div>
            <label className="text-sm text-on-surface-variant leading-relaxed" htmlFor="terms">
              我已阅读并同意 <span className="text-primary font-bold">领养协议</span>，承诺科学喂养，不离不弃，接受定期回访。
            </label>
          </div>

          {error ? <p className="text-error font-medium px-2">{error}</p> : null}
          {success ? <p className="text-secondary font-medium px-2">{success}</p> : null}

          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-surface/80 backdrop-blur-xl px-6 pb-10 pt-4 z-40">
            <div className="w-full">
              <button type="submit" disabled={submitting} className="w-full bg-primary text-on-primary py-4 rounded-full text-lg font-bold shadow-[0_8px_32px_rgba(156,70,0,0.24)] hover:bg-primary-dim active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-60">
                <span>{submitting ? '提交中...' : '提交申请'}</span>
                <span className="material-symbols-outlined">send</span>
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
