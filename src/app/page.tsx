import Link from "next/link";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Calendar, Users, Lock, MessageSquare } from "lucide-react";

export default async function HomePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="mb-8 flex size-20 items-center justify-center rounded-2xl bg-blue-500 text-white shadow-lg">
          <Calendar className="size-10" />
        </div>

        <h1 className="mb-2 text-center text-3xl font-bold text-gray-900">
          Family Scheduler
        </h1>

        <p className="mb-8 text-center text-lg text-gray-600">
          家族の予定を
          <br />
          もっとスムーズに
        </p>

        {/* Features */}
        <div className="mb-10 w-full max-w-sm space-y-4">
          <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Users className="size-5" />
            </div>
            <div>
              <p className="font-medium text-gray-900">家族で予定を共有</p>
              <p className="text-sm text-gray-500">メンバー別の色分けで一目瞭然</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-600">
              <Lock className="size-5" />
            </div>
            <div>
              <p className="font-medium text-gray-900">プライバシー配慮</p>
              <p className="text-sm text-gray-500">詳細を隠す設定も可能</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
              <MessageSquare className="size-5" />
            </div>
            <div>
              <p className="font-medium text-gray-900">スムーズな情報共有</p>
              <p className="text-sm text-gray-500">予定に関するメモを一元管理</p>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <div className="w-full max-w-sm">
          {session ? (
            <Button asChild className="h-14 w-full text-lg" size="lg">
              <Link href="/dashboard">ダッシュボードへ</Link>
            </Button>
          ) : (
            <Button asChild className="h-14 w-full text-lg" size="lg">
              <Link href="/login">Googleでログイン</Link>
            </Button>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="pb-8 pt-4 text-center text-sm text-gray-400">
        Family Scheduler - 家族専用
      </footer>
    </div>
  );
}
