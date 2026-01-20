import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { event, familyMember } from "@/lib/db/schema";
import { eq, and, inArray } from "drizzle-orm";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  // Get all members created by this user
  const userMembers = await db
    .select({ id: familyMember.id })
    .from(familyMember)
    .where(eq(familyMember.createdBy, session.user.id));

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
      createdBy: event.createdBy,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
      memberName: familyMember.name,
      memberColor: familyMember.color,
    })
    .from(event)
    .innerJoin(familyMember, eq(event.memberId, familyMember.id))
    .where(and(eq(event.id, id), inArray(event.memberId, memberIds)))
    .get();

  if (!eventData) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  return NextResponse.json(eventData);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { title, description, startTime, endTime, isAllDay, visibility, memberId } = body;

  // Get all members created by this user
  const userMembers = await db
    .select({ id: familyMember.id })
    .from(familyMember)
    .where(eq(familyMember.createdBy, session.user.id));

  const memberIds = userMembers.map((m) => m.id);

  const existingEvent = await db
    .select()
    .from(event)
    .where(and(eq(event.id, id), inArray(event.memberId, memberIds)))
    .get();

  if (!existingEvent) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  // If memberId is being changed, verify the new member belongs to this user
  if (memberId && !memberIds.includes(memberId)) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  await db
    .update(event)
    .set({
      title: title || existingEvent.title,
      description: description !== undefined ? description : existingEvent.description,
      startTime: startTime ? new Date(startTime) : existingEvent.startTime,
      endTime: endTime !== undefined ? (endTime ? new Date(endTime) : null) : existingEvent.endTime,
      isAllDay: isAllDay !== undefined ? isAllDay : existingEvent.isAllDay,
      visibility: visibility || existingEvent.visibility,
      memberId: memberId || existingEvent.memberId,
      updatedAt: new Date(),
    })
    .where(eq(event.id, id));

  const updatedEvent = await db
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

  return NextResponse.json(updatedEvent);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  // Get all members created by this user
  const userMembers = await db
    .select({ id: familyMember.id })
    .from(familyMember)
    .where(eq(familyMember.createdBy, session.user.id));

  const memberIds = userMembers.map((m) => m.id);

  const existingEvent = await db
    .select()
    .from(event)
    .where(and(eq(event.id, id), inArray(event.memberId, memberIds)))
    .get();

  if (!existingEvent) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  await db.delete(event).where(eq(event.id, id));

  return NextResponse.json({ success: true });
}
