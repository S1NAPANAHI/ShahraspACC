import { useCallback } from 'react';
import { useSetting } from './useSetting';
import { SectionSaveBar } from './SectionSaveBar';

const CONTROL_STYLE: React.CSSProperties = {
  background: '#1E1E1E',
  color: '#F4F5F7',
  border: '1px solid transparent',
  borderRadius: '10px',
  paddingInline: '12px',
  height: '42px',
  fontSize: '14px',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
  textAlign: 'right',
  width: '100%',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  color: 'var(--fs-text-secondary)',
  fontSize: '13px',
  fontWeight: 500,
};

const HELPER_STYLE: React.CSSProperties = {
  margin: '8px 0 0',
  color: 'var(--fs-text-muted)',
  fontSize: '12px',
  lineHeight: 1.7,
};

interface CategoriesSectionProps {
  profile: { id: string };
}

export default function CategoriesSection({ profile }: CategoriesSectionProps) {
  const category = useSetting('categories:default', profile.id, 'عمومی');

  const handleSave = useCallback(() => {
    category.save();
  }, [category]);

  const handleReset = useCallback(() => {
    category.reset();
  }, [category]);

  return (
    <section dir="rtl" id="settings-categories">
      <div className="space-y-3">
        <div>
          <label htmlFor="cat-default" style={LABEL_STYLE}>
            دسته‌بندی پیش‌فرض
          </label>
          <input
            id="cat-default"
            value={category.value}
            onChange={e => category.setValue(e.target.value)}
            placeholder="عمومی"
            style={CONTROL_STYLE}
          />
          <p style={HELPER_STYLE}>
            تنظیم سراسری دسته‌بندی در نسخه بعد؛ فعلاً مقدار پیش‌فرض ذخیره می‌شود.
          </p>
        </div>
      </div>
      <SectionSaveBar
        dirty={category.dirty}
        saved={category.saved}
        pending={category.pending}
        error={category.error}
        onSave={handleSave}
        onReset={handleReset}
      />
    </section>
  );
}