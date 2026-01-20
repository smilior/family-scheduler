"use client";

import Link from "next/link";
import { Clock, Lock, Calendar } from "lucide-react";

type EventCardProps = {
  id: string;
  title: string;
  startTime: Date;
  endTime?: Date | null;
  isAllDay: boolean;
  visibility: "public" | "busy";
  memberName: string;
  memberColor: string;
};

function formatTime(date: Date): string {
  return date.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString("ja-JP", {
    month: "short",
    day: "numeric",
  });
}

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

export function EventCard({
  id,
  title,
  startTime,
  endTime,
  isAllDay,
  visibility,
  memberName,
  memberColor,
}: EventCardProps) {
  const isBusy = visibility === "busy";
  const isMultiDay = endTime && !isSameDay(startTime, endTime);

  return (
    <Link
      href={`/events/${id}`}
      className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm transition-colors hover:bg-gray-50 active:bg-gray-100"
    >
      {/* Time */}
      <div className="w-14 shrink-0 text-center">
        {isAllDay ? (
          <span className="text-sm font-medium text-gray-600">終日</span>
        ) : (
          <span className="text-sm font-medium text-gray-900">
            {formatTime(startTime)}
          </span>
        )}
      </div>

      {/* Color bar */}
      <div
        className="h-12 w-1 shrink-0 rounded-full"
        style={{ backgroundColor: memberColor }}
      />

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className="shrink-0 rounded px-1.5 py-0.5 text-xs font-medium text-white"
            style={{ backgroundColor: memberColor }}
          >
            {memberName}
          </span>
          {isBusy && <Lock className="size-3 text-gray-400" />}
        </div>
        <p className="mt-1 truncate font-medium text-gray-900">
          {isBusy ? "予定あり" : title}
        </p>

        {/* Date/Time info */}
        {isMultiDay ? (
          <div className="mt-0.5 flex items-center gap-1 text-xs text-blue-600">
            <Calendar className="size-3" />
            <span>
              {formatShortDate(startTime)} - {formatShortDate(endTime)}
            </span>
          </div>
        ) : !isAllDay && endTime && (
          <div className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
            <Clock className="size-3" />
            <span>
              {formatTime(startTime)} - {formatTime(endTime)}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
