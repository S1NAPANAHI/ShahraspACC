import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { XIcon } from 'lucide-react';
import { useRef } from 'react';

import { CalendarEventForm } from '@/components/ui/CalendarEventForm';
import type { CalendarEvent, CreateCalendarEventInput } from '@/stores/calendarStore';

interface CalendarEventDialogProps {
  open: boolean;
  onClose: () => void;
  event?: CalendarEvent;
  onSave: (input: CreateCalendarEventInput) => void;
  onDelete: (id: string) => void;
}

/**
 * Constrained RTL modal for creating/editing calendar events.
 * Panel: max-w-[580px] max-h-[90vh], bg-[#222222], border 1px #333333,
 * rounded-xl, shadow-2xl, centered overlay with bg-black/60 backdrop-blur.
 * Title/labels right-aligned; close X on the visual left. Single footer at
 * bottom: amber "ذخیره رویداد" + neutral "لغو".
 */
export function CalendarEventDialog({
  open,
  onClose,
  event,
  onSave,
  onDelete: _onDelete,
}: CalendarEventDialogProps) {
  const isEdit = !!event;
  const formRef = useRef<{ submit: () => void } | null>(null);

  return (
    <Dialog
      open={open}
      onOpenChange={isOpen => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        dir="rtl"
        className="max-w-[580px] w-full max-h-[90vh] overflow-y-auto rounded-xl border border-[#333333] bg-[#222222] text-[#F2F2F2] p-6 shadow-2xl"
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between px-0 pb-3 mb-1">
            <DialogHeader className="pb-1">
              <DialogTitle className="text-right text-base font-semibold">
                {isEdit ? 'ویرایش رویداد' : 'رویداد جدید'}
              </DialogTitle>
              <DialogDescription className="text-right text-sm">
                {isEdit
                  ? 'جزئیات رویداد تقویم را ویرایش کنید.'
                  : 'یک رویداد تقویم جدید ایجاد کنید.'}
              </DialogDescription>
            </DialogHeader>
            <DialogClose
              aria-label="بستن"
              className="absolute start-3 top-3"
              render={<Button size="icon-sm" variant="ghost" />}
            >
              <XIcon />
            </DialogClose>
          </div>
          <div className="flex-1 overflow-y-auto pr-2">
            <CalendarEventForm
              ref={formRef}
              event={event}
              onSave={onSave}
              onDelete={_onDelete}
              onClose={onClose}
            />
          </div>
          <div className="border-t border-[#333333] pt-5 mt-6 flex items-center gap-2.5">
            <Button
              type="button"
              onClick={onClose}
              className="h-10 px-4 bg-[#262626] border-[#3A3A3A] rounded-lg text-[#D4D4D4] hover:bg-[#333333] hover:text-[#ECECF1]"
            >
              لغو
            </Button>
            <Button
              type="button"
              onClick={() => formRef.current?.submit()}
              className="h-10 px-5 rounded-lg bg-[#E0A030] text-[#201409] hover:bg-[#d9942d] shadow-sm font-medium"
            >
              ذخیره رویداد
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
