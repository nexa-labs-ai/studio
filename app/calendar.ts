import { Entry, reminders } from "./model";
function escapeText(s: string) {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/[,;]/g, (value) => "\\" + value);
}
const plain = (s: string) => s.replaceAll("-", "").replaceAll(":", "");
export function calendarFile(e: Entry, preferences: string[]) {
  const event = e.kind === "meeting";
  const alarms = event ? ["P1D", "PT15M"] : ["P1D"];
  const start = event
    ? "DTSTART;TZID=" +
      e.timezone +
      ":" +
      plain(e.due!) +
      "T" +
      plain(e.at!) +
      "00"
    : "DTSTART;VALUE=DATE:" + plain(e.due!);
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nexa Labs.ai//Studio//EN",
    "BEGIN:VEVENT",
    "UID:" + e.id + "@nexa-labs-ai.local",
    "DTSTAMP:" + plain(new Date().toISOString().slice(0, 19)) + "Z",
    "SUMMARY:" + escapeText(e.title),
    start,
    event
      ? "DURATION:PT" + Math.round(Number(e.duration)) + "M"
      : "DURATION:P1D",
    "DESCRIPTION:" + escapeText([e.body, e.url].filter(Boolean).join("\n")),
    ...(e.url ? ["URL:" + e.url] : []),
    ...(preferences.includes(reminders[event ? 0 : 1])
      ? alarms.flatMap((a) => [
          "BEGIN:VALARM",
          "TRIGGER:-" + a,
          "ACTION:DISPLAY",
          "DESCRIPTION:" + escapeText(e.title),
          "END:VALARM",
        ])
      : []),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(body);
}
