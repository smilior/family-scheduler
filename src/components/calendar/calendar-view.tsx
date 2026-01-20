"use client";

import { useState, useMemo, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Member = {
  id: string;
  name: string;
  color: string;
};

type Event = {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date | null;
  memberId: string;
  memberName: string;
  memberColor: string;
  visibility: "public" | "busy";
};

type CalendarViewProps = {
  members: Member[];
  events: Event[];
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onMonthChange: (year: number, month: number) => void;
};

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

function eventSpansDate(event: Event, date: Date): boolean {
  const start = new Date(event.startTime);
  start.setHours(0, 0, 0, 0);

  const end = event.endTime ? new Date(event.endTime) : new Date(event.startTime);
  end.setHours(23, 59, 59, 999);

  const checkDate = new Date(date);
  checkDate.setHours(12, 0, 0, 0);

  return checkDate >= start && checkDate <= end;
}

export function CalendarView({
  members,
  events,
  selectedDate,
  onSelectDate,
  onMonthChange,
}: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const date = new Date(selectedDate);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  // Default: all members selected
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set());

  // Update selected members when members list changes
  useEffect(() => {
    if (members.length > 0 && selectedMembers.size === 0) {
      setSelectedMembers(new Set(members.map((m) => m.id)));
    }
  }, [members, selectedMembers.size]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const days: (Date | null)[] = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  }, [year, month]);

  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter((event) => selectedMembers.has(event.memberId));
  }, [events, selectedMembers]);

  // Get unique member colors for events on a specific day
  const getEventColorsForDay = (date: Date): string[] => {
    const dayEvents = filteredEvents.filter((event) => eventSpansDate(event, date));
    const uniqueColors = [...new Set(dayEvents.map((e) => e.memberColor))];
    return uniqueColors;
  };

  const handlePrevMonth = () => {
    const newMonth = new Date(year, month - 1, 1);
    setCurrentMonth(newMonth);
    onMonthChange(newMonth.getFullYear(), newMonth.getMonth());
  };

  const handleNextMonth = () => {
    const newMonth = new Date(year, month + 1, 1);
    setCurrentMonth(newMonth);
    onMonthChange(newMonth.getFullYear(), newMonth.getMonth());
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    onSelectDate(today);
    onMonthChange(today.getFullYear(), today.getMonth());
  };

  const toggleMember = (memberId: string) => {
    const newSet = new Set(selectedMembers);
    if (newSet.has(memberId)) {
      if (newSet.size > 1) {
        newSet.delete(memberId);
      }
    } else {
      newSet.add(memberId);
    }
    setSelectedMembers(newSet);
  };

  return (
    <div className="space-y-3">
      {/* Month Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrevMonth}
          className="flex size-9 items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 active:bg-gray-200"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div className="flex items-center gap-3">
          <span className="text-lg font-semibold text-gray-900">
            {year}年{month + 1}月
          </span>
          <button
            onClick={handleToday}
            className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-200"
          >
            今日
          </button>
        </div>
        <button
          onClick={handleNextMonth}
          className="flex size-9 items-center justify-center rounded-full text-gray-600 transition-colors hover:bg-gray-100 active:bg-gray-200"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      {/* Member Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {members.map((member) => {
          const isSelected = selectedMembers.has(member.id);
          return (
            <button
              key={member.id}
              onClick={() => toggleMember(member.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all",
                isSelected
                  ? "text-white shadow-sm"
                  : "bg-gray-100 text-gray-400"
              )}
              style={isSelected ? { backgroundColor: member.color } : {}}
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  isSelected ? "bg-white/80" : ""
                )}
                style={!isSelected ? { backgroundColor: member.color } : {}}
              />
              {member.name}
            </button>
          );
        })}
      </div>

      {/* Calendar Grid */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Weekday Headers */}
        <div className="grid grid-cols-7 bg-gray-50/80">
          {WEEKDAYS.map((day, index) => (
            <div
              key={day}
              className={cn(
                "py-2.5 text-center text-xs font-medium",
                index === 0 && "text-red-400",
                index === 6 && "text-blue-400",
                index !== 0 && index !== 6 && "text-gray-400"
              )}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7">
          {calendarDays.map((date, index) => {
            if (!date) {
              return (
                <div
                  key={`empty-${index}`}
                  className="h-16 border-t border-gray-50 bg-gray-50/30"
                />
              );
            }

            const isSelected = isSameDay(date, selectedDate);
            const isTodayDate = isToday(date);
            const dayOfWeek = date.getDay();
            const eventColors = getEventColorsForDay(date);

            return (
              <button
                key={date.toISOString()}
                onClick={() => onSelectDate(date)}
                className={cn(
                  "relative flex h-16 flex-col items-center border-t border-gray-50 pt-2 transition-colors",
                  isSelected && "bg-blue-50",
                  !isSelected && "hover:bg-gray-50 active:bg-gray-100"
                )}
              >
                {/* Date Number */}
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full text-sm transition-colors",
                    isSelected && "bg-blue-500 font-semibold text-white",
                    !isSelected && isTodayDate && "bg-blue-100 font-semibold text-blue-600",
                    !isSelected && !isTodayDate && dayOfWeek === 0 && "text-red-500",
                    !isSelected && !isTodayDate && dayOfWeek === 6 && "text-blue-500",
                    !isSelected && !isTodayDate && dayOfWeek !== 0 && dayOfWeek !== 6 && "text-gray-700"
                  )}
                >
                  {date.getDate()}
                </span>

                {/* Event Color Lines */}
                {eventColors.length > 0 && (
                  <div className="mt-1.5 flex w-full flex-col gap-1 px-1">
                    {eventColors.slice(0, 3).map((color, i) => (
                      <div
                        key={i}
                        className="h-1 w-full rounded-full"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                    {eventColors.length > 3 && (
                      <div className="text-center text-[8px] text-gray-400">
                        +{eventColors.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
