import { campusClock, type DiscountType } from "@/lib/supabase";

export function discountLabel(type: DiscountType | null, value: number | null): string | null {
  switch (type) {
    case "amount_off":
      return `$${value} off`;
    case "percent_off":
      return `${value}% off`;
    case "free_item":
      return "Free item";
    case "bogo":
      return "Buy one, get one";
    default:
      return null; // no student discount (club night deals)
  }
}

export function distanceLabel(meters: number): string {
  const miles = Math.max(0.1, meters / 1609.34);
  return `${miles.toFixed(1)} mi`;
}

export function timeLeftLabel(endIso: string, nowMs: number): string {
  const mins = Math.max(0, Math.floor((new Date(endIso).getTime() - nowMs) / 60000));
  if (mins < 1) return "Ending now";
  if (mins < 60) return `${mins}m left`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m left`;
}
// Club night dates and times are campus-local strings ("2026-11-10", "18:00"), so format them
// as written, without converting through the phone's timezone.
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function nightDateLabel(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DAYS[weekday]}, ${MONTHS[m - 1]} ${d}`;
}

function clock(time: string): { label: string; half: "AM" | "PM" } {
  const [h, min] = time.split(":").map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return { label: min ? `${hour}:${String(min).padStart(2, "0")}` : `${hour}`, half: h < 12 ? "AM" : "PM" };
}

export function timeWindowLabel(start: string, end: string): string {
  const a = clock(start);
  const b = clock(end);
  return a.half === b.half ? `${a.label}–${b.label} ${b.half}` : `${a.label} ${a.half}–${b.label} ${b.half}`;
}

// When a redemption happened, in campus time: "Today · 12:41 PM", else "Fri, Oct 16".
export function redemptionWhenLabel(redeemedAt: string, nowMs: number): string {
  const at = campusClock(new Date(redeemedAt));
  if (at.date !== campusClock(new Date(nowMs)).date) return nightDateLabel(at.date);
  const { label, half } = clock(at.time);
  return `Today · ${label.includes(":") ? label : `${label}:00`} ${half}`;
}

// Deal card countdown like the canvas: "2:19 left" (hours:minutes).
export function countdownLabel(endIso: string, nowMs: number): string {
  const mins = Math.max(0, Math.floor((new Date(endIso).getTime() - nowMs) / 60000));
  if (mins === 0) return "Ending now";
  if (mins >= 24 * 60) return `${Math.floor(mins / (24 * 60))}d left`; // multi-day deals
  return `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")} left`;
}

// "Until 3 PM" in campus time, for the end of the current live window.
export function untilLabel(endIso: string): string {
  const { label, half } = clock(campusClock(new Date(endIso)).time);
  return `Until ${label} ${half}`;
}

// "11:00" -> "11 AM", "14:30" -> "2:30 PM" (campus-local strings, as written).
export function timeLabel(hhmm: string): string {
  const { label, half } = clock(hhmm);
  return `${label} ${half}`;
}

// Today's opening hours in campus time, like "11 AM – 9 PM"; null when closed all day.
export function hoursTodayLabel(hours: Partial<Record<string, [string, string][]>>, nowMs: number): string | null {
  const periods = hours[campusClock(new Date(nowMs)).weekday] ?? [];
  if (!periods.length) return null;
  return periods.map(([open, close]) => `${timeLabel(open)} – ${timeLabel(close)}`).join(", ");
}

// When a deal runs, for the deal page: "Today, 11 AM – 3 PM" for repeating deals,
// otherwise its end ("Until Nov 30, 3 PM" or "Until 3 PM" today).
export function dealRunsLabel(deal: { active_days: string[] | null; daily_start: string | null; daily_end: string | null; starts_at: string; ends_at: string | null }, nowMs: number): string {
  if (deal.active_days && deal.daily_start && deal.daily_end) return `Runs ${deal.active_days.map((d) => d[0].toUpperCase() + d.slice(1)).join(", ")}, ${timeLabel(deal.daily_start)} – ${timeLabel(deal.daily_end)}`;
  if (!deal.ends_at) return "Runs until the owner ends it";
  const end = campusClock(new Date(deal.ends_at));
  const today = campusClock(new Date(nowMs)).date;
  const start = campusClock(new Date(deal.starts_at));
  if (end.date === today) return start.date === today ? `Runs today, ${timeLabel(start.time)} – ${timeLabel(end.time)}` : `Runs until ${timeLabel(end.time)} today`;
  return `Runs until ${nightDateLabel(end.date)}, ${timeLabel(end.time)}`;
}
