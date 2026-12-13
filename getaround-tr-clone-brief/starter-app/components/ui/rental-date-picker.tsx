"use client";

import { parseDate, today, type DateValue } from "@internationalized/date";
import * as Popover from "@radix-ui/react-popover";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useState } from "react";
import type { RangeValue } from "react-aria-components";
import { RangeCalendar } from "./calendar-rac";

const formatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const displayDate = (value: DateValue) => formatter.format(value.toDate("Europe/Istanbul"));

function safeParseDate(value: string | undefined, fallback: DateValue): DateValue {
  if (!value) return fallback;
  try {
    const clean = value.split("T")[0];
    return parseDate(clean);
  } catch {
    return fallback;
  }
}

export function RentalDatePicker({
  initialPickupDate,
  initialReturnDate,
  pickupTime = "10:00",
  returnTime = "10:00",
}: {
  initialPickupDate?: string;
  initialReturnDate?: string;
  pickupTime?: string;
  returnTime?: string;
}) {
  const minDate = today("Europe/Istanbul");
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<RangeValue<DateValue>>(() => {
    const start = safeParseDate(initialPickupDate, minDate.add({ days: 1 }));
    const rawEnd = safeParseDate(initialReturnDate, start.add({ days: 2 }));
    const end = rawEnd.compare(start) < 0 ? start.add({ days: 2 }) : rawEnd;
    return { start, end };
  });

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <div className="rental-date-picker">
        <Popover.Trigger asChild>
          <button className="date-trigger" type="button">
            <CalendarDays aria-hidden="true" />
            <span>
              <small>Pick-up</small>
              <strong>
                {displayDate(range.start)} · {pickupTime}
              </strong>
            </span>
            <ChevronDown aria-hidden="true" />
          </button>
        </Popover.Trigger>
        <button className="date-trigger" type="button" onClick={() => setOpen(true)}>
          <CalendarDays aria-hidden="true" />
          <span>
            <small>Return</small>
            <strong>
              {displayDate(range.end)} · {returnTime}
            </strong>
          </span>
          <ChevronDown aria-hidden="true" />
        </button>
        <input type="hidden" name="pickupDate" value={range.start.toString()} />
        <input type="hidden" name="returnDate" value={range.end.toString()} />
        <input type="hidden" name="pickupTime" value={pickupTime} />
        <input type="hidden" name="returnTime" value={returnTime} />
      </div>
      <Popover.Portal>
        <Popover.Content className="date-popover" align="center" sideOffset={8}>
          <RangeCalendar
            aria-label="Rental period"
            value={range}
            onChange={(next) => {
              setRange(next);
              if (next.start && next.end) setOpen(false);
            }}
            minValue={minDate}
          />
          <Popover.Arrow className="date-popover-arrow" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
