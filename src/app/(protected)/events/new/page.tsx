"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { EventForm } from "@/components/event/event-form";
import { Button } from "@/components/ui/button";

type Member = {
  id: string;
  name: string;
  color: string;
};

export default function NewEventPage() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/members")
      .then((res) => res.json())
      .then((data) => {
        setMembers(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="min-h-dvh bg-gray-50">
        <header className="flex items-center gap-4 bg-white px-4 py-4 shadow-sm">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ChevronLeft className="size-5" />
          </Button>
          <h1 className="text-xl font-bold">新規予定</h1>
        </header>
        <main className="p-4">
          <div className="rounded-xl bg-white p-6 text-center shadow-sm">
            <p className="text-gray-600">
              先に設定から家族メンバーを追加してください。
            </p>
            <Button
              className="mt-4"
              onClick={() => router.push("/settings")}
            >
              設定へ移動
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-gray-50">
      {/* Header */}
      <header className="flex items-center gap-4 bg-white px-4 py-4 shadow-sm">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ChevronLeft className="size-5" />
        </Button>
        <h1 className="text-xl font-bold">新規予定</h1>
      </header>

      {/* Form */}
      <main className="p-4">
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <EventForm members={members} />
        </div>
      </main>
    </div>
  );
}
