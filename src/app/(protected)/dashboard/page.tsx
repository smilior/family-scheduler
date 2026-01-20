import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { event, familyMember } from "@/lib/db/schema";
import { eq, and, gte, lt, inArray } from "drizzle-orm";
import { EventList, type EventData } from "@/components/event/event-list";
import { FabButton } from "@/components/event/fab-button";

function formatDate(date: Date): string {
  return date.toLocaleDateString("ja-JP", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Get today's date range
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Get all members created by this user
  const userMembers = await db
    .select({ id: familyMember.id })
    .from(familyMember)
    .where(eq(familyMember.createdBy, session!.user.id));

  const memberIds = userMembers.map((m) => m.id);

  let todayEvents: EventData[] = [];

  if (memberIds.length > 0) {
    const events = await db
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
      .where(
        and(
          inArray(event.memberId, memberIds),
          gte(event.startTime, today),
          lt(event.startTime, tomorrow)
        )
      );

    todayEvents = events as EventData[];
  }

  return (
    <div className="min-h-dvh bg-gray-50">
      {/* Header */}
      <header className="bg-white px-4 pb-4 pt-6 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">{formatDate(today)}</h1>
        <p className="mt-1 text-sm text-gray-500">
          今日の予定: {todayEvents.length}件
        </p>
      </header>

      {/* Event List */}
      <main className="p-4">
        {memberIds.length === 0 ? (
          <div className="rounded-xl bg-white p-6 text-center shadow-sm">
            <p className="text-gray-600">
              まずは設定から家族メンバーを追加してください。
            </p>
          </div>
        ) : (
          <EventList events={todayEvents} emptyMessage="今日の予定はありません" />
        )}
      </main>

      {/* FAB */}
      {memberIds.length > 0 && <FabButton />}
    </div>
  );
}
