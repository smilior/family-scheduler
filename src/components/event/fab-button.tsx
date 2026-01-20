"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

export function FabButton() {
  return (
    <Link
      href="/events/new"
      className="fixed bottom-20 right-4 z-40 flex size-14 items-center justify-center rounded-full bg-blue-500 text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
    >
      <Plus className="size-7" />
    </Link>
  );
}
