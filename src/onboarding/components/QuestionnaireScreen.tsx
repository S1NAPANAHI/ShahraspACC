import { useEffect, useState } from 'react';
import type { NodesMap } from '../types/questionnaire';
import { Button } from '@/components/ui/button';
import { toFaDigits } from '../utils/digits';

interface Props {
  nodes: NodesMap;
  nodeId: string;
  savedAnswer?: string | null;
  progress: { position: number; total: number };
  onAnswer: (nodeId: string, optionId: string, elapsedMs: number) => void;
  onBack: () => void;
  canGoBack: boolean;
}

export default function QuestionnaireScreen({
  nodes,
  nodeId,
  savedAnswer,
  progress,
  onAnswer,
  onBack,
  canGoBack,
}: Props) {
  const node = nodes[nodeId];
  const [selected, setSelected] = useState<string | null>(savedAnswer || null);
  const [startTs] = useState(Date.now());

  useEffect(() => {
    setSelected(savedAnswer || null);
  }, [nodeId, savedAnswer]);

  if (!node) return null;

  const pct = (progress.position / progress.total) * 100;

  function handleSelect(id: string) {
    setSelected(id);
    const elapsed = Date.now() - startTs;
    setTimeout(() => onAnswer(nodeId, id, elapsed), 220);
  }

  return (
    <div className="max-w-[560px] mx-auto px-4 py-6">
      <header className="flex items-center justify-between mb-6">
        {canGoBack ? (
          <Button variant="ghost" onClick={onBack} className="min-h-[48px] min-w-[48px]">
            → بازگشت
          </Button>
        ) : (
          <span />
        )}
        <span className="text-[var(--text-caption)] text-[var(--color-text-secondary)]">
          سؤال {toFaDigits(progress.position)} از {toFaDigits(progress.total)}
        </span>
      </header>

      <div
        className="h-[6px] rounded-full bg-[var(--color-neutral-200)] overflow-hidden mb-8"
        style={{ marginInlineStart: 'auto' }}
      >
        <div
          className="h-full rounded-full bg-[var(--color-primary-500)] transition-[width] duration-[var(--duration-normal)] ease-[var(--ease-standard)]"
          style={{ width: `${pct}%`, marginInlineStart: 'auto' }}
        />
      </div>

      <h2 className="text-[var(--text-h2)] font-semibold mb-6 text-start ">{node.label}</h2>

      {node.helper && (
        <p className="text-[var(--text-body-sm)] text-[var(--color-text-muted)] mb-4">
          {node.helper}
        </p>
      )}

      <div role="radiogroup" aria-label={node.label} className="flex flex-col gap-3">
        {node.options.map(opt => {
          const isSelected = selected === opt.id;
          return (
            <button
              key={opt.id}
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelect(opt.id)}
              className="min-h-[56px] w-full text-start rounded-[var(--radius-md)] border-2 px-4 py-4 transition-all duration-180 ease-[var(--ease-standard)] focus-visible:ring-2 focus-visible:ring-[var(--color-primary-500)]"
              style={{
                borderColor: isSelected
                  ? 'var(--color-selected-border)'
                  : 'var(--color-neutral-200)',
                background: isSelected ? 'var(--color-selected-bg)' : 'var(--color-surface)',
                boxShadow: isSelected ? 'var(--shadow-2)' : 'var(--shadow-1)',
              }}
            >
              <span className="inline-flex items-center gap-3">
                <span
                  className="inline-block w-5 h-5 rounded-full border-2 shrink-0"
                  style={{
                    borderColor: isSelected
                      ? 'var(--color-primary-500)'
                      : 'var(--color-neutral-300)',
                    background: isSelected ? 'var(--color-primary-500)' : 'transparent',
                  }}
                />
                <span className="text-[var(--text-body)] font-medium">{opt.label}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
