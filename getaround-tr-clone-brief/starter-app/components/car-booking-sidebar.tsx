"use client";

import { today, type DateValue } from "@internationalized/date";
import * as Popover from "@radix-ui/react-popover";
import { CalendarDays, Check, Smile, Zap } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { RangeValue } from "react-aria-components";
import { formatCurrency } from "../lib/i18n";
import { calculateBookingQuote } from "../lib/pricing";
import type { Vehicle } from "../lib/vehicles";
import { RangeCalendar } from "./ui/calendar-rac";

const TIME_SLOTS = Array.from({ length: 48 }).map((_, index) => {
  const hour = String(Math.floor(index / 2)).padStart(2, "0");
  const minute = index % 2 === 0 ? "00" : "30";
  return `${hour}:${minute}`;
});

const dateDisplay = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

function formatRangeDay(value: DateValue) {
  return dateDisplay.format(value.toDate("Europe/Istanbul"));
}

export function CarBookingSidebar({ vehicle }: { vehicle: Vehicle }) {
  const minDate = today("Europe/Istanbul");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [range, setRange] = useState<RangeValue<DateValue>>(() => ({
    start: minDate.add({ days: 2 }),
    end: minDate.add({ days: 4 }),
  }));
  const [pickupTime, setPickupTime] = useState("09:00");
  const [returnTime, setReturnTime] = useState("10:00");

  const quote = useMemo(() => {
    const startsAt = new Date(`${range.start.toString()}T${pickupTime}:00+03:00`);
    const endsAt = new Date(`${range.end.toString()}T${returnTime}:00+03:00`);
    const safeEndsAt =
      endsAt.getTime() > startsAt.getTime()
        ? endsAt
        : new Date(startsAt.getTime() + 24 * 3_600_000);
    return calculateBookingQuote({
      vehicle,
      startsAt,
      endsAt: safeEndsAt,
      protectionPlan: "STANDARD",
    });
  }, [vehicle, range, pickupTime, returnTime]);

  const bookingParams = new URLSearchParams({
    vehicle: vehicle.id,
    pickupDate: range.start.toString(),
    pickupTime,
    returnDate: range.end.toString(),
    returnTime,
  });

  const directBookingHref = `/booking?${bookingParams.toString()}`;
  const mileageStepHref = `/booking?${bookingParams.toString()}&step=mileage`;

  return (
    <aside className="detail-sidebar">
      <div className="booking-panel detail-booking-card">
        <span className="booking-dates-label">DATES</span>

        <Popover.Root open={calendarOpen} onOpenChange={setCalendarOpen}>
          <div className="detail-date-rows">
            <div className="detail-date-row">
              <Popover.Trigger asChild>
                <button type="button" className="detail-date-btn">
                  <CalendarDays aria-hidden="true" />
                  <span>{formatRangeDay(range.start)}</span>
                </button>
              </Popover.Trigger>
              <select
                aria-label="Pickup time"
                className="detail-time-select"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="detail-date-row">
              <button
                type="button"
                className="detail-date-btn"
                onClick={() => setCalendarOpen(true)}
              >
                <CalendarDays aria-hidden="true" />
                <span>{formatRangeDay(range.end)}</span>
              </button>
              <select
                aria-label="Return time"
                className="detail-time-select"
                value={returnTime}
                onChange={(e) => setReturnTime(e.target.value)}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Popover.Portal>
            <Popover.Content
              className="date-popover detail-range-popover"
              align="end"
              sideOffset={8}
            >
              <RangeCalendar
                aria-label="Rental dates"
                visibleDuration={{ months: 2 }}
                value={range}
                minValue={minDate}
                onChange={(next) => {
                  setRange(next);
                  if (next.start && next.end) setCalendarOpen(false);
                }}
              />
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        <div className="detail-price-summary">
          <div className="detail-price-numbers">
            {quote.multiDaySavings > 0 && (
              <del>{formatCurrency(quote.originalRentalAmount)}</del>
            )}
            <strong>{formatCurrency(quote.totalAmount)}</strong>
          </div>
          <span>
            For {quote.billableDays} {quote.billableDays === 1 ? "day" : "days"} ·{" "}
            {formatCurrency(vehicle.hourlyPrice)}/hr avg
          </span>
        </div>

        <Link className="button button-lime detail-book-btn" href={directBookingHref}>
          {vehicle.instantBook && <Zap aria-hidden="true" />}
          Book
        </Link>
      </div>

      <div className="free-cancellation-box">
        <Smile aria-hidden="true" />
        <div>
          <strong>Free cancellation</strong>
          <span>Up to {vehicle.freeCancellationHours} hours before your rental starts</span>
        </div>
      </div>

      <div className="detail-included-box">
        <h3>Included in the price</h3>
        <ul>
          <li>
            <Check aria-hidden="true" />
            <div>
              <strong>{quote.includedKm} km included</strong>
              <Link href={mileageStepHref} className="inline-trust-link">
                Add extra kilometers
              </Link>
            </div>
          </li>
          <li>
            <Check aria-hidden="true" />
            <span>Comprehensive vehicle and passenger insurance included</span>
          </li>
          <li>
            <Check aria-hidden="true" />
            <span>24/7 roadside assistance</span>
          </li>
          <li>
            <Check aria-hidden="true" />
            <span>Free secondary drivers</span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
