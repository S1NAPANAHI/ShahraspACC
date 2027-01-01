import * as React from 'react';
import { forwardRef, useImperativeHandle } from 'react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DateInput } from '@/components/ui/DateInput';
import { cn } from '@/lib/utils';

import type {
  CalendarEvent,
  CalendarEventType,
  CreateCalendarEventInput,
} from '@/stores/calendarStore';

const COLOR_PRESETS: { value: string; label: string }[] = [
  { value: '#1A56DB', label: 'آبی' },
  { value: '#6B21A8', label: 'بنفش' },
  { value: '#DB2777', label: 'صورتی' },
  { value: '#B45309', label: 'نارنجی' },
  { value: '#B91C1C', label: 'قرمز' },
  { value: '#047857', label: 'سبز' },
];

const COLOR_SWATCH: Record<string, string> = {
  '#1A56DB': 'bg-blue-600',
  '#6B21A8': 'bg-purple-700',
  '#DB2777': 'bg-pink-600',
  '#B45309': 'bg-orange-700',
  '#B91C1C': 'bg-red-600',
  '#047857': 'bg-emerald-700',
};

const TYPE_LABELS: Record<CalendarEventType, string> = {
  entry: 'ورود',
  invoice: 'فاکتور',
  expense: 'هزینه',
  cheque: 'چک',
  tax: 'مالیات',
  custom: 'سفارشی',
};

const TYPE_OPTIONS: { value: CalendarEventType; label: string }[] = [
  { value: 'entry', label: TYPE_LABELS.entry },
  { value: 'invoice', label: TYPE_LABELS.invoice },
  { value: 'expense', label: TYPE_LABELS.expense },
  { value: 'cheque', label: TYPE_LABELS.cheque },
  { value: 'tax', label: TYPE_LABELS.tax },
  { value: 'custom', label: TYPE_LABELS.custom },
];

const RECURRING_OPTIONS: {
  value: CreateCalendarEventInput['recurring'];
  label: string;
}[] = [
  { value: 'none', label: 'هیچکدام' },
  { value: 'daily', label: 'روزانه' },
  { value: 'weekly', label: 'هفتهگی' },
  { value: 'monthly', label: 'ماهانه' },
  { value: 'yearly', label: 'سالانه' },
];

const EMPTY_FORM: CreateCalendarEventInput = {
  title: '',
  description: '',
  date: '',
  startTime: null,
  endTime: null,
  type: 'custom',
  recurring: 'none',
  color: COLOR_PRESETS[0].value,
  linkedId: '',
};

const INPUT_CLASS =
  'h-10 w-full px-3 bg-[#1A1A1A] border border-[#3A3A3A] rounded-lg text-sm text-[#F2F2F2] focus:border-[#E0A030] focus:ring-0 transition-colors';
const LABEL_CLASS =
  'text-right text-xs font-medium text-[#9A9A9A] mb-1.5 block font-heading';

export interface CalendarEventFormRef {
  submit: () => void;
}

interface CalendarEventFormProps {
  event?: CalendarEvent;
  onSave: (input: CreateCalendarEventInput) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const CalendarEventForm = forwardRef<
  CalendarEventFormRef,
  CalendarEventFormProps
>(({
  event,
  onSave,
  onDelete: _onDelete,
  onClose: _onClose,
}, ref) => {
  const [form, setForm] = React.useState<CreateCalendarEventInput>(() => ({
    ...EMPTY_FORM,
  }));
  const [error, setError] = React.useState('');

  const submitForm = React.useCallback(() => {
    setError('');
    if (!form.title.trim()) {
      setError('عنوان الزامی است.');
      return false;
    }
    onSave(form);
    return true;
  }, [form, onSave]);

  const handleSubmit = React.useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      submitForm();
    },
    [submitForm]
  );

  useImperativeHandle(ref, () => ({
    submit: submitForm,
  }));

  React.useEffect(() => {
    if (event) {
      setForm({
        title: event.title,
        description: event.description ?? '',
        date: event.date,
        startTime: event.startTime ?? null,
        endTime: event.endTime ?? null,
        type: event.type,
        recurring: event.recurring,
        color: event.color,
        linkedId: event.linkedId ?? '',
      });
    } else {
      setForm({ ...EMPTY_FORM });
    }
    setError('');
  }, [event]);

  const dateValue = React.useMemo(() => {
    if (!form.date) return null;
    const [y, m, d] = form.date.split('-').map(Number);
    return new Date(y, m - 1, d);
  }, [form.date]);

  const activeColor = React.useMemo(
    () => COLOR_PRESETS.find(c => c.value === form.color),
    [form.color]
  );

  const setField = React.useCallback(
    <K extends keyof CreateCalendarEventInput>(key: K, value: CreateCalendarEventInput[K]) => {
      setForm(prev => ({ ...prev, [key]: value }));
    },
    []
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 dir-rtl">
      {error && <p className="mb-2 text-xs text-[#F87171] text-right">{error}</p>}
      <div className="col-span-full">
        <Label className={LABEL_CLASS}>عنوان *</Label>
        <Input
          value={form.title}
          onChange={e => setField('title', e.target.value)}
          className={INPUT_CLASS}
          placeholder="عنوان رویداد"
        />
      </div>

      {/* Row 2: نوع + رنگ */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className={LABEL_CLASS}>نوع</Label>          <Select
            value={form.type}
            onValueChange={value => {
              if (value == null) return;
              setField('type', value);
            }}
          >
            <SelectTrigger className={INPUT_CLASS}>
              <SelectValue>{TYPE_LABELS[form.type]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {TYPE_OPTIONS.map(o => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className={LABEL_CLASS}>رنگ</Label>
          <Select
            value={form.color}
            onValueChange={value => {
              if (value == null) return;
              setField('color', value);
            }}
          >
            <SelectTrigger className={INPUT_CLASS}>
              <SelectValue className="flex items-center gap-1.5 justify-end">
                {activeColor ? (
                  <>
                    <span
                      className={cn(
                        'h-3 w-3 rounded-full border border-[#3A3A3A]',
                        COLOR_SWATCH[activeColor.value]
                      )}
                      aria-hidden="true"
                    />
                    <span className="text-[11px] text-[#9A9A9A]">
                      {activeColor.label}
                    </span>
                  </>
                ) : (
                  form.color
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {COLOR_PRESETS.map(c => (
                <SelectItem key={c.value} value={c.value} className="flex items-center gap-2">
                  <span
                    className={cn('h-3 w-3 rounded-full border border-[#3A3A3A]', COLOR_SWATCH[c.value])}
                    aria-hidden="true"
                  />
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 3: تاریخ (DateInput) */}
      <div>
        <DateInput
          label="تاریخ"
          value={dateValue}
          onChange={date => {
            if (!date) {
              setField('date', '');
              return;
            }
            const iso =
              date.getFullYear() +
              '-' +
              String(date.getMonth() + 1).padStart(2, '0') +
              '-' +
              String(date.getDate()).padStart(2, '0');
            setField('date', iso);
          }}
          disabled={false}
        />
      </div>

      {/* Row 4: زمان شروع + زمان پایان */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className={LABEL_CLASS}>زمان شروع</Label>
          <Input
            type="text"
            value={form.startTime ?? ''}
            onChange={e => setField('startTime', e.target.value || null)}
            className={INPUT_CLASS}
            placeholder="۱۲:۰۰"
            inputMode="text"
          />
        </div>
        <div>
          <Label className={LABEL_CLASS}>زمان پایان</Label>
          <Input
            type="text"
            value={form.endTime ?? ''}
            onChange={e => setField('endTime', e.target.value || null)}
            className={INPUT_CLASS}
            placeholder="۱۲:۰۰"
            inputMode="text"
          />
        </div>
      </div>

      {/* Row 5: تکرار */}
      <div>
        <Label className={LABEL_CLASS}>تکرار</Label>
        <Select
          value={form.recurring}
          onValueChange={value => {
            if (value == null) return;
            setField('recurring', value);
          }}
        >
          <SelectTrigger className={INPUT_CLASS}>
            <SelectValue>
              {RECURRING_OPTIONS.find(o => o.value === form.recurring)?.label}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {RECURRING_OPTIONS.map(o => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Row 6: شناسه رکورد مرتبط */}
      <div>
        <Label className={LABEL_CLASS}>شناسه رکورد مرتبط</Label>
        <Input
          value={form.linkedId ?? ''}
          onChange={e => setField('linkedId', e.target.value || null)}
          className={INPUT_CLASS}
          placeholder="شناسه سند، فاکتور یا چک مرتبط (اختیاری)"
        />
      </div>

      {/* Row 7: توضیحات */}
      <div>
        <Label className={LABEL_CLASS}>توضیحات</Label>
        <textarea
          value={form.description ?? ''}
          onChange={e => setField('description', e.target.value)}
          rows={3}
          className={cn(INPUT_CLASS, 'resize-none min-h-[80px] text-right')}
          placeholder="توضیحات اختیاری"
        />
      </div>
    </form>
  );
});

CalendarEventForm.displayName = 'CalendarEventForm';
