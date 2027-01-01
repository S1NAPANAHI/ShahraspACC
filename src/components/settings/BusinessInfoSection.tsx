import { useCallback } from 'react';
import { Building2 } from 'lucide-react';
import { useSetting } from './useSetting';
import { SectionSaveBar } from './SectionSaveBar';
import commonConstants from '@/components/shell/commonConstants';

const INPUT_STYLE: React.CSSProperties = {
  width: '100%',
  height: '42px',
  padding: '0 12px',
  background: '#1E1E1E',
  color: '#F4F4F5',
  border: '1px solid #323640',
  borderRadius: '8px',
  fontSize: '14px',
};

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  color: '#D4D4D8',
  fontSize: '13px',
  fontWeight: 500,
};

interface BusinessInfoSectionProps {
  profile: { id: string; business_name: string };
}

export default function BusinessInfoSection({ profile }: BusinessInfoSectionProps) {
  const businessName = useSetting('business-info:business_name', profile?.id ?? '', profile.business_name ?? '');
  const nationalId = useSetting('business-info:national_id', profile?.id ?? '', '');
  const phone = useSetting('business-info:phone', profile?.id ?? '', '');
  const website = useSetting('business-info:website', profile?.id ?? '', '');
  const address = useSetting('business-info:address', profile?.id ?? '', '');
  const footerNote = useSetting('business-info:footer_note', profile?.id ?? '', '');

  const handleSave = useCallback(() => {
    businessName.save();
    nationalId.save();
    phone.save();
    website.save();
    address.save();
    footerNote.save();
  }, [businessName, nationalId, phone, website, address, footerNote]);

  const handleReset = useCallback(() => {
    businessName.reset();
    nationalId.reset();
    phone.reset();
    website.reset();
    address.reset();
    footerNote.reset();
  }, [businessName, nationalId, phone, website, address, footerNote]);

  const anyPending = businessName.pending || nationalId.pending || phone.pending || website.pending || address.pending || footerNote.pending;
  const anyError = businessName.error || nationalId.error || phone.error || website.error || address.error || footerNote.error;
  const anyDirty = businessName.dirty || nationalId.dirty || phone.dirty || website.dirty || address.dirty || footerNote.dirty;
  const anySaved = businessName.saved && nationalId.saved && phone.saved && website.saved && address.saved && footerNote.saved;

  return (
    <section
      dir="rtl"
      id="settings-business-info"
      style={{
        background: '#2D2D2D',
        borderRadius: '14px',
        padding: '24px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
        <Building2 className="size-4 shrink-0" aria-hidden="true" style={{ color: commonConstants.MUTED }} />
        <h3 style={{ color: commonConstants.TEXT, fontSize: '15px', fontWeight: 600, margin: 0 }}>
          اطلاعات کسب‌وکار
        </h3>
      </div>
      <p style={{ color: commonConstants.MUTED, fontSize: '12px', marginBottom: '16px' }}>
        این مقادیر در فاکتور و گزارش‌ها نمایش داده می‌شوند.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px 20px' }}>
        <div>
          <label style={LABEL_STYLE}>نام کسب‌وکار / برند</label>
          <input style={INPUT_STYLE} value={businessName.value} onChange={e => businessName.setValue(e.target.value)} />
        </div>
        <div>
          <label style={LABEL_STYLE}>شناسه ملی / کد اقتصادی</label>
          <input style={INPUT_STYLE} value={nationalId.value} onChange={e => nationalId.setValue(e.target.value)} />
        </div>
        <div>
          <label style={LABEL_STYLE}>شماره تماس</label>
          <input style={INPUT_STYLE} value={phone.value} onChange={e => phone.setValue(e.target.value)} />
        </div>
        <div>
          <label style={LABEL_STYLE}>وب‌سایت (اختیاری)</label>
          <input style={INPUT_STYLE} value={website.value} onChange={e => website.setValue(e.target.value)} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={LABEL_STYLE}>نشانی کامل</label>
          <input style={INPUT_STYLE} value={address.value} onChange={e => address.setValue(e.target.value)} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={LABEL_STYLE}>یادداشت پاورقی فاکتور</label>
          <input style={INPUT_STYLE} value={footerNote.value} onChange={e => footerNote.setValue(e.target.value)} />
        </div>
      </div>

      <div style={{ marginTop: '16px' }}>
        <div style={{ border: '1px dashed #323640', borderRadius: '8px', padding: '12px', color: commonConstants.MUTED, fontSize: '13px', textAlign: 'center' }}>
          لوگوی فاکتور و گزارش‌ها — بارگذاری (به زودی)
        </div>
      </div>

      <SectionSaveBar
        dirty={anyDirty}
        saved={anySaved}
        pending={anyPending}
        error={anyError}
        onSave={handleSave}
        onReset={handleReset}
      />
    </section>
  );
}
