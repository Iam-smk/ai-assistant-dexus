import type { SupportedLanguage } from '../types/assistant';

export function getGreetingPeriod(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getTamilGreetingPeriod(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'காலை வணக்கம்';
  if (hour < 17) return 'மதிய வணக்கம்';
  return 'மாலை வணக்கம்';
}

export function formatCurrentTime(
  language: SupportedLanguage = 'en-IN',
  date: Date = new Date(),
): string {
  try {
    return new Intl.DateTimeFormat(language, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
}

export function formatCurrentDate(
  language: SupportedLanguage = 'en-IN',
  date: Date = new Date(),
): string {
  try {
    return new Intl.DateTimeFormat(language, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

export function formatCurrentDay(
  language: SupportedLanguage = 'en-IN',
  date: Date = new Date(),
): string {
  try {
    return new Intl.DateTimeFormat(language, {
      weekday: 'long',
    }).format(date);
  } catch {
    return date.toLocaleDateString(undefined, { weekday: 'long' });
  }
}

export function formatTomorrowDate(
  language: SupportedLanguage = 'en-IN',
  date: Date = new Date(),
): { dateText: string; dayText: string } {
  const tomorrow = new Date(date.getTime());
  tomorrow.setDate(tomorrow.getDate() + 1);
  return {
    dateText: formatCurrentDate(language, tomorrow),
    dayText: formatCurrentDay(language, tomorrow),
  };
}

export function formatMessageTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}
