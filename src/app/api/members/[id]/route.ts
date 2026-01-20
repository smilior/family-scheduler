import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { familyMember } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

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
  const { name, color } = body;

  const existingMember = await db
    .select()
    .from(familyMember)
    .where(
      and(
        eq(familyMember.id, id),
        eq(familyMember.createdBy, session.user.id)
      )
    )
    .get();

  if (!existingMember) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  await db
    .update(familyMember)
    .set({
      name: name || existingMember.name,
      color: color || existingMember.color,
      updatedAt: new Date(),
    })
    .where(eq(familyMember.id, id));

  const updatedMember = await db
    .select()
    .from(familyMember)
    .where(eq(familyMember.id, id))
    .get();

  return NextResponse.json(updatedMember);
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

  const existingMember = await db
    .select()
    .from(familyMember)
    .where(
      and(
        eq(familyMember.id, id),
        eq(familyMember.createdBy, session.user.id)
      )
    )
    .get();

  if (!existingMember) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  await db.delete(familyMember).where(eq(familyMember.id, id));

  return NextResponse.json({ success: true });
}
