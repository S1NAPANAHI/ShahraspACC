import { PlusIcon } from 'lucide-react';

export interface ProductEditorHeaderProps {
  mode: 'add' | 'view' | 'edit';
  productName?: string;
}

const headerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: '24px',
} as const;

const titleGroupStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
} as const;

const titleStyle = {
  color: '#F4F4F5',
  fontSize: '20px',
  fontWeight: '700',
  margin: 0,
  letterSpacing: '-0.02em',
} as const;

const subtitleStyle = { color: '#A1A1AA', fontSize: '13px', margin: 0 } as const;

export default function ProductEditorHeader({ mode, productName }: ProductEditorHeaderProps) {
  const title =
    mode === 'add'
      ? 'ثبت محصول / خدمت جدید'
      : mode === 'edit'
        ? 'ویرایش محصول / خدمت'
        : 'مشاهده جزئیات';
  const subtitle =
    mode === 'add'
      ? 'اطلاعات کالا یا خدمت را برای ثبت در SHAHRASP وارد کنید'
      : mode === 'edit'
        ? productName
          ? `ویرایش «${productName}» — تغییرات را اعمال کنید`
          : 'ویرایش مشخصات کالا یا خدمت'
        : productName
          ? `مشاهده جزئیات «${productName}»`
          : 'مشاهده جزئیات کالا یا خدمت';

  return (
    <div style={headerStyle}>
      <div style={titleGroupStyle}>
        <h1 style={titleStyle}>{title}</h1>
        <p style={subtitleStyle}>{subtitle}</p>
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button type="button" style={{ ...cancelBtnStyle }}>
          بازگشت
        </button>
        {mode === 'view' ? (
          <button type="button" style={{ ...editBtnStyle }}>
            ویرایش محصول
          </button>
        ) : (
          <button type="button" style={{ ...addBtnStyle }}>
            <PlusIcon className="size-5" style={{ width: 16, height: 16 }} />
            افزودن محصول/خدمت جدید
          </button>
        )}
      </div>
    </div>
  );
}

const cancelBtnStyle = {
  background: 'transparent',
  color: '#A1A1AA',
  borderRadius: '10px',
  padding: '10px 18px',
  fontSize: '14px',
  fontWeight: '600',
  border: '1px solid rgba(255,255,255,0.10)',
  cursor: 'pointer',
} as const;

const editBtnStyle = {
  background: 'transparent',
  color: '#F59E0B',
  borderRadius: '10px',
  padding: '10px 18px',
  fontSize: '14px',
  fontWeight: '700',
  border: '1px solid rgba(245,158,11,0.45)',
  cursor: 'pointer',
} as const;

const addBtnStyle = {
  background: '#F59E0B',
  color: '#0B0C0E',
  borderRadius: '10px',
  padding: '10px 20px',
  fontSize: '14px',
  fontWeight: '700',
  border: 'none',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
} as const;
