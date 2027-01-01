import { useState } from 'react';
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

export default function ChangePasswordSection() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');

  return (
    <section
      dir="rtl"
      style={{
        background: '#1B1D22',
        border: '1px solid #2C3038',
        borderRadius: '14px',
        padding: '24px',
      }}
    >
      <h3 style={{ color: commonConstants.TEXT, fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>
        تغییر رمز عبور
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px 20px' }}>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={LABEL_STYLE}>رمز عبور فعلی</label>
          <input type="password" style={INPUT_STYLE} value={current} onChange={e => setCurrent(e.target.value)} />
        </div>
        <div>
          <label style={LABEL_STYLE}>رمز عبور جدید</label>
          <input type="password" style={INPUT_STYLE} value={next} onChange={e => setNext(e.target.value)} />
        </div>
        <div>
          <label style={LABEL_STYLE}>تکرار رمز عبور جدید</label>
          <input type="password" style={INPUT_STYLE} value={confirm} onChange={e => setConfirm(e.target.value)} />
        </div>
      </div>
      <button
        type="button"
        style={{
          ...commonConstants.amberBtnStyle,
          marginTop: '16px',
          alignSelf: 'flex-start',
        }}
      >
        تغییر رمز عبور
      </button>
    </section>
  );
}
