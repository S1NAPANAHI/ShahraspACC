import type { ComponentType } from 'react';
import { Check } from 'lucide-react';
interface TemplateCardProps {
  id: string;
  label: string;
  description: string;
  Icon: ComponentType<{ className?: string }>;
  tint: string;
  selected: boolean;
  onSelect: () => void;
}
export function TemplateCard({
  id,
  label,
  description,
  Icon,
  tint,
  selected,
  onSelect,
}: TemplateCardProps) {
  return (
    <button
      type="button"
      key={id}
      onClick={onSelect}
      className={`relative text-right rounded-2xl p-4 cursor-pointer transition-all duration-150 border ${
        selected
          ? 'bg-amber-500/[0.08] border-amber-400/70 shadow-[0_0_0_1px_rgba(245,158,11,0.25),0_8px_24px_rgba(245,158,11,0.08)]'
          : 'bg-white/[0.03] border-white/[0.08] hover:border-white/20 hover:bg-white/[0.05]'
      }`}
    >
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${tint}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-white">{label}</span>
        {selected && (
          <span className="w-4 h-4 rounded-full bg-amber-400 text-zinc-950 flex items-center justify-center">
            <Check className="w-2.5 h-2.5" strokeWidth={3} />
          </span>
        )}
      </div>
      <p className="text-[11px] text-white/45 mt-1">{description}</p>
    </button>
  );
}
