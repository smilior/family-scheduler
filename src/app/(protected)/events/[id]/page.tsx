import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { event, familyMember } from "@/lib/db/schema";
import { eq, and, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Clock, User, Eye, Edit, Lock, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

function formatDate(date: Date): string {
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function getDaysDiff(start: Date, end: Date): number {
  const diffTime = end.getTime() - start.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const { id } = await params;

  // Get all members created by this user
  const userMembers = await db
    .select({ id: familyMember.id })
    .from(familyMember)
    .where(eq(familyMember.createdBy, session!.user.id));

  const memberIds = userMembers.map((m) => m.id);

  const eventData = await db
    .select({
      id: event.id,
      title: event.title,
      description: event.description,
      startTime: event.startTime,
      endTime: event.endTime,
      isAllDay: event.isAllDay,
      visibility: event.visibility,
      memberId: event.memberId,
      memberName: familyMember.name,
      memberColor: familyMember.color,
    })
    .from(event)
    .innerJoin(familyMember, eq(event.memberId, familyMember.id))
    .where(and(eq(event.id, id), inArray(event.memberId, memberIds)))
    .get();

  if (!eventData) {
    notFound();
  }

  const isBusy = eventData.visibility === "busy";
  const isMultiDay = eventData.endTime && !isSameDay(eventData.startTime, eventData.endTime);
  const daysDiff = eventData.endTime ? getDaysDiff(eventData.startTime, eventData.endTime) : 1;

  return (
    <div className="min-h-dvh bg-gray-50">
      {/* Header */}
      <header className="flex items-center justify-between bg-white px-4 py-4 shadow-sm">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ChevronLeft className="size-5" />
            </Link>
          </Button>
          <h1 className="text-xl font-bold">予定詳細</h1>
        </div>
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/events/${id}/edit`}>
            <Edit className="size-5" />
          </Link>
        </Button>
      </header>

      {/* Content */}
      <main className="p-4">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          {/* Title */}
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <span
                className="rounded px-2 py-1 text-xs font-medium text-white"
                style={{ backgroundColor: eventData.memberColor }}
              >
                {eventData.memberName}
              </span>
              {isBusy && <Lock className="size-4 text-gray-400" />}
            </div>
            <h2 className="mt-2 text-2xl font-bold text-gray-900">
              {isBusy ? "予定あり" : eventData.title}
            </h2>
          </div>

          {/* Date & Time */}
          <div className="mb-4 space-y-3">
            {isMultiDay ? (
              <>
                <div className="flex items-center gap-3 text-gray-600">
                  <Calendar className="size-5" />
                  <div>
                    <p className="font-medium text-blue-600">
                      {daysDiff}日間
                    </p>
                    <p className="text-sm">
                      {formatDate(eventData.startTime)}
                      {!eventData.isAllDay && ` ${formatTime(eventData.startTime)}`}
                    </p>
                    <p className="text-sm">
                      〜 {formatDate(eventData.endTime!)}
                      {!eventData.isAllDay && ` ${formatTime(eventData.endTime!)}`}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3 text-gray-600">
                <Clock className="size-5" />
                <div>
                  <p className="font-medium">{formatDate(eventData.startTime)}</p>
                  {eventData.isAllDay ? (
                    <p className="text-sm text-gray-500">終日</p>
                  ) : (
                    <p className="text-sm text-gray-500">
                      {formatTime(eventData.startTime)}
                      {eventData.endTime && ` - ${formatTime(eventData.endTime)}`}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 text-gray-600">
              <User className="size-5" />
              <span>{eventData.memberName}</span>
            </div>

            <div className="flex items-center gap-3 text-gray-600">
              <Eye className="size-5" />
              <span>
                {eventData.visibility === "public"
                  ? "家族に公開"
                  : "予定ありのみ表示"}
              </span>
            </div>
          </div>

          {/* Description */}
          {eventData.description && !isBusy && (
            <div className="border-t pt-4">
              <h3 className="mb-2 text-sm font-medium text-gray-500">メモ</h3>
              <p className="whitespace-pre-wrap text-gray-700">
                {eventData.description}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
