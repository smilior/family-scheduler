import { NextResponse, NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { event, familyMember } from "@/lib/db/schema";
import { eq, and, gte, lte, or, inArray } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  const date = searchParams.get("date"); // Single date query for multi-day events
  const memberId = searchParams.get("memberId");

  // Get all members created by this user
  const userMembers = await db
    .select({ id: familyMember.id })
    .from(familyMember)
    .where(eq(familyMember.createdBy, session.user.id));

  const memberIds = userMembers.map((m) => m.id);

  if (memberIds.length === 0) {
    return NextResponse.json([]);
  }

  // Base query
  let query = db
    .select({
      id: event.id,
      title: event.title,
      description: event.description,
      startTime: event.startTime,
      endTime: event.endTime,
      isAllDay: event.isAllDay,
      visibility: event.visibility,
      memberId: event.memberId,
      createdBy: event.createdBy,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
      memberName: familyMember.name,
      memberColor: familyMember.color,
    })
    .from(event)
    .innerJoin(familyMember, eq(event.memberId, familyMember.id))
    .where(inArray(event.memberId, memberIds))
    .$dynamic();

  // Single date query - find events that span this date
  if (date) {
    const queryDate = new Date(date);
    const dayStart = new Date(queryDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(queryDate);
    dayEnd.setHours(23, 59, 59, 999);

    // Event spans the date if:
    // startTime <= dayEnd AND (endTime >= dayStart OR endTime is null AND startTime >= dayStart)
    query = query.where(
      and(
        lte(event.startTime, dayEnd),
        or(
          gte(event.endTime, dayStart),
          and(
            eq(event.endTime, null as unknown as Date),
            gte(event.startTime, dayStart)
          )
        )
      )
    );
  } else {
    // Range query - find events that overlap with the range
    if (start && end) {
      const rangeStart = new Date(start);
      const rangeEnd = new Date(end);

      // Event overlaps if:
      // startTime <= rangeEnd AND (endTime >= rangeStart OR endTime is null)
      query = query.where(
        and(
          lte(event.startTime, rangeEnd),
          or(
            gte(event.endTime, rangeStart),
            eq(event.endTime, null as unknown as Date)
          )
        )
      );
    } else if (start) {
      query = query.where(gte(event.startTime, new Date(start)));
    } else if (end) {
      query = query.where(lte(event.startTime, new Date(end)));
    }
  }

  if (memberId) {
    query = query.where(eq(event.memberId, memberId));
  }

  const events = await query;

  return NextResponse.json(events);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, description, startTime, endTime, isAllDay, visibility, memberId } = body;

  if (!title || !startTime || !memberId) {
    return NextResponse.json(
      { error: "Title, startTime, and memberId are required" },
      { status: 400 }
    );
  }

  // Verify the member belongs to this user
  const member = await db
    .select()
    .from(familyMember)
    .where(
      and(
        eq(familyMember.id, memberId),
        eq(familyMember.createdBy, session.user.id)
      )
    )
    .get();

  if (!member) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  const id = crypto.randomUUID();
  const now = new Date();

  await db.insert(event).values({
    id,
    title,
    description: description || null,
    startTime: new Date(startTime),
    endTime: endTime ? new Date(endTime) : null,
    isAllDay: isAllDay || false,
    visibility: visibility || "public",
    memberId,
    createdBy: session.user.id,
    createdAt: now,
    updatedAt: now,
  });

  const newEvent = await db
    .select({
      id: event.id,
      title: event.title,
      description: event.description,
      startTime: event.startTime,
      endTime: event.endTime,
      isAllDay: event.isAllDay,
      visibility: event.visibility,
      memberId: event.memberId,
      createdBy: event.createdBy,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
      memberName: familyMember.name,
      memberColor: familyMember.color,
    })
    .from(event)
    .innerJoin(familyMember, eq(event.memberId, familyMember.id))
    .where(eq(event.id, id))
    .get();

  return NextResponse.json(newEvent, { status: 201 });
}
