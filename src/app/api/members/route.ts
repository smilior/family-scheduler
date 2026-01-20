import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { familyMember } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const members = await db
    .select()
    .from(familyMember)
    .where(eq(familyMember.createdBy, session.user.id));

  return NextResponse.json(members);
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { name, color, userId } = body;

  if (!name || !color) {
    return NextResponse.json(
      { error: "Name and color are required" },
      { status: 400 }
    );
  }

  const id = crypto.randomUUID();
  const now = new Date();

  await db.insert(familyMember).values({
    id,
    name,
    color,
    userId: userId || null,
    createdBy: session.user.id,
    createdAt: now,
    updatedAt: now,
  });

  const newMember = await db
    .select()
    .from(familyMember)
    .where(eq(familyMember.id, id))
    .get();

  return NextResponse.json(newMember, { status: 201 });
}
