"use client";

import { EventCard } from "./event-card";
import { Calendar } from "lucide-react";

export type EventData = {
  id: string;
  title: string;
  description: string | null;
  startTime: Date;
  endTime: Date | null;
  isAllDay: boolean;
  visibility: "public" | "busy";
  memberId: string;
  memberName: string;
  memberColor: string;
};

type EventListProps = {
  events: EventData[];
  emptyMessage?: string;
};

export function EventList({ events, emptyMessage = "予定なし" }: EventListProps) {
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
        <Calendar className="mb-2 size-12" />
        <p>{emptyMessage}</p>
      </div>
    );
  }

  // Sort events by time
  const sortedEvents = [...events].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  return (
    <div className="space-y-3">
      {sortedEvents.map((event) => (
        <EventCard
          key={event.id}
          id={event.id}
          title={event.title}
          startTime={new Date(event.startTime)}
          endTime={event.endTime ? new Date(event.endTime) : null}
          isAllDay={event.isAllDay}
          visibility={event.visibility}
          memberName={event.memberName}
          memberColor={event.memberColor}
        />
      ))}
    </div>
  );
}
