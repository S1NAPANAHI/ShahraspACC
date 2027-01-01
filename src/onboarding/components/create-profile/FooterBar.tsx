import { Check } from 'lucide-react';
export function FooterBar({
  isCreating,
  onCancel,
  onCreate,
}: {
  isCreating: boolean;
  onCancel: () => void;
  onCreate: () => void;
}) {
  return (
    <div
      className="mx-auto w-full max-w-[760px] mt-4 rounded-2xl px-5 py-3.5 flex items-center justify-between gap-3"
      style={{
        background:
          'linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.025) 100%)',
        backdropFilter: 'blur(24px) saturate(150%)',
        WebkitBackdropFilter: 'blur(24px) saturate(150%)',
        border: '1px solid rgba(255,255,255,0.10)',
        boxShadow: '0 12px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.14)',
      }}
    >
      <span className="text-[11px] text-white/40">فقط روی همین دستگاه ذخیره می‌شود</span>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          disabled={isCreating}
          className="h-10 px-5 rounded-xl bg-white/[0.04] border border-white/[0.10] text-sm text-white/75 hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-50"
        >
          انصراف
        </button>
        <button
          type="button"
          onClick={onCreate}
          disabled={isCreating}
          className={`h-10 px-6 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-[0_6px_20px_rgba(245,158,11,0.28)] transition-all ${!isCreating ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950' : 'bg-white/[0.12] text-white/60 cursor-not-allowed'}`}
        >
          {isCreating ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-950/40 border-t-zinc-950" />
          ) : (
            <Check className="w-4 h-4" />
          )}
          <span>{isCreating ? 'در حال ایجاد...' : 'ایجاد و ورود'}</span>
        </button>
      </div>
    </div>
  );
}
