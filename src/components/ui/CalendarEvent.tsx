import type { CalendarEvent } from '../../stores/calendarStore';

export interface CalendarEventProps {
  event: CalendarEvent;
  onClick: (event: CalendarEvent) => void;
}

const DEFAULT_DOT_COLOR = '#1A56DB';

export default function CalendarEvent({ event, onClick }: CalendarEventProps) {
  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={event.title}
      onClick={() => onClick(event)}
      className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-700"
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{ backgroundColor: event.color ?? DEFAULT_DOT_COLOR }}
      />
      <span className="truncate max-w-[120px]">{event.title}</span>
    </span>
  );
}
