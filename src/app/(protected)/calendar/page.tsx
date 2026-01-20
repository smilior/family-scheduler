"use client";

import { useState, useEffect, useCallback } from "react";
import { CalendarView } from "@/components/calendar/calendar-view";
import { EventList, type EventData } from "@/components/event/event-list";
import { FabButton } from "@/components/event/fab-button";

type Member = {
  id: string;
  name: string;
  color: string;
};

type CalendarEvent = {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date | null;
  memberId: string;
  memberName: string;
  memberColor: string;
  visibility: "public" | "busy";
};

function formatDateHeader(date: Date): string {
  return date.toLocaleDateString("ja-JP", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [members, setMembers] = useState<Member[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [dayEvents, setDayEvents] = useState<EventData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch members
  useEffect(() => {
    fetch("/api/members")
      .then((res) => res.json())
      .then((data) => setMembers(data))
      .catch(console.error);
  }, []);

  // Fetch events for the current month (with buffer for multi-day events)
  const fetchMonthEvents = useCallback(async (year: number, month: number) => {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month + 2, 0);

    const params = new URLSearchParams({
      start: start.toISOString(),
      end: end.toISOString(),
    });

    try {
      const res = await fetch(`/api/events?${params}`);
      const data = await res.json();
      setEvents(
        data.map((e: Record<string, unknown>) => ({
          ...e,
          startTime: new Date(e.startTime as string),
          endTime: e.endTime ? new Date(e.endTime as string) : null,
        }))
      );
    } catch (error) {
      console.error("Failed to fetch events:", error);
    }
  }, []);

  // Fetch day events when selected date changes
  useEffect(() => {
    const fetchDayEvents = async () => {
      setIsLoading(true);
      const dateStr = selectedDate.toISOString().split("T")[0];

      const params = new URLSearchParams({
        date: dateStr,
      });

      try {
        const res = await fetch(`/api/events?${params}`);
        const data = await res.json();
        setDayEvents(
          data.map((e: Record<string, unknown>) => ({
            ...e,
            startTime: new Date(e.startTime as string),
            endTime: e.endTime ? new Date(e.endTime as string) : null,
          }))
        );
      } catch (error) {
        console.error("Failed to fetch day events:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDayEvents();
  }, [selectedDate]);

  // Initial fetch
  useEffect(() => {
    const today = new Date();
    fetchMonthEvents(today.getFullYear(), today.getMonth());
  }, [fetchMonthEvents]);

  const handleMonthChange = (year: number, month: number) => {
    fetchMonthEvents(year, month);
  };

  return (
    <div className="min-h-dvh bg-gray-50">
      {/* Calendar */}
      <div className="bg-white px-4 pb-4 pt-6">
        <CalendarView
          members={members}
          events={events}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          onMonthChange={handleMonthChange}
        />
      </div>

      {/* Selected Day Events */}
      <main className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">
            {formatDateHeader(selectedDate)}
          </h2>
          <span className="text-sm text-gray-400">
            {dayEvents.length > 0 ? `${dayEvents.length}件` : ""}
          </span>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="size-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
          </div>
        ) : members.length === 0 ? (
          <div className="rounded-xl bg-white p-6 text-center shadow-sm">
            <p className="text-sm text-gray-500">
              設定から家族メンバーを追加してください
            </p>
          </div>
        ) : (
          <EventList events={dayEvents} emptyMessage="予定なし" />
        )}
      </main>

      {/* FAB */}
      {members.length > 0 && <FabButton />}
    </div>
  );
}
