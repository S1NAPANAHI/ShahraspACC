import JalaliDatePicker from '@/components/forms/JalaliDatePicker';
import { Label } from '@/components/ui/label';
import { inputStyle } from '@/components/entry/NewEntryLines';
import { toLocalISODate } from '@/components/entry/entryLines';

export interface NewEntryInfoCardProps {
  date: string;
  setDate: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  reference: string;
  setReference: (value: string) => void;
}

export default function NewEntryInfoCard({
  date,
  setDate,
  description,
  setDescription,
  reference,
  setReference,
}: NewEntryInfoCardProps) {
  return (
    <section
      className="bg-[#121418] border border-white/10 rounded-2xl p-6 mb-6"
      style={{ borderRadius: '20px' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '4px',
            background: '#F59E0B',
            display: 'inline-block',
          }}
        />
        <h3
          style={{
            color: '#F4F4F5',
            fontSize: '17px',
            fontWeight: '700',
            margin: 0,
            letterSpacing: '-0.01em',
          }}
        >
          اطلاعات سند
        </h3>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <JalaliDatePicker
              id="newentry-date"
              label="تاریخ"
              value={date ? new Date(`${date}T00:00:00`) : null}
              onChange={d => setDate(d ? toLocalISODate(d) : '')}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="newentry-description">شرح</Label>
            <input
              id="newentry-description"
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="این سند بابت چیست؟"
              className="px-3 py-2 text-sm w-full"
              style={inputStyle}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="newentry-reference">مرجع</Label>
            <input
              id="newentry-reference"
              type="text"
              value={reference}
              onChange={e => setReference(e.target.value)}
              placeholder="شماره مرجع (اختیاری)"
              className="px-3 py-2 text-sm w-full"
              style={inputStyle}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
