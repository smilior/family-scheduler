"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { EventForm } from "@/components/event/event-form";
import { Button } from "@/components/ui/button";

type Member = {
  id: string;
  name: string;
  color: string;
};

type EventData = {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string | null;
  isAllDay: boolean;
  visibility: "public" | "busy";
  memberId: string;
};

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

export default function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [eventData, setEventData] = useState<EventData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/members").then((res) => res.json()),
      fetch(`/api/events/${id}`).then((res) => res.json()),
    ])
      .then(([membersData, eventData]) => {
        setMembers(membersData);
        setEventData(eventData);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, [id]);

  const handleDelete = async () => {
    if (!confirm("この予定を削除しますか？")) return;

    try {
      const res = await fetch(`/api/events/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  if (!eventData) {
    return (
      <div className="min-h-dvh bg-gray-50">
        <header className="flex items-center gap-4 bg-white px-4 py-4 shadow-sm">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ChevronLeft className="size-5" />
          </Button>
          <h1 className="text-xl font-bold">予定編集</h1>
        </header>
        <main className="p-4">
          <div className="rounded-xl bg-white p-6 text-center shadow-sm">
            <p className="text-gray-600">予定が見つかりません。</p>
          </div>
        </main>
      </div>
    );
  }

  // Convert event data to form format
  const startDate = new Date(eventData.startTime);
  const endDate = eventData.endTime ? new Date(eventData.endTime) : startDate;
  const isMultiDay = !isSameDay(startDate, endDate);

  const formData = {
    id: eventData.id,
    title: eventData.title,
    description: eventData.description || "",
    startDate: startDate.toISOString().split("T")[0],
    endDate: endDate.toISOString().split("T")[0],
    startTime: startDate.toTimeString().slice(0, 5),
    endTime: isMultiDay
      ? endDate.toTimeString().slice(0, 5)
      : eventData.endTime
        ? endDate.toTimeString().slice(0, 5)
        : "10:00",
    isAllDay: eventData.isAllDay,
    visibility: eventData.visibility,
    memberId: eventData.memberId,
  };

  return (
    <div className="min-h-dvh bg-gray-50">
      {/* Header */}
      <header className="flex items-center gap-4 bg-white px-4 py-4 shadow-sm">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ChevronLeft className="size-5" />
        </Button>
        <h1 className="text-xl font-bold">予定編集</h1>
      </header>

      {/* Form */}
      <main className="p-4">
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <EventForm
            members={members}
            initialData={formData}
            onDelete={handleDelete}
          />
        </div>
      </main>
    </div>
  );
}
