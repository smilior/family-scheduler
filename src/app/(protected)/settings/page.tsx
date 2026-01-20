"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit2, Trash2, LogOut, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Member = {
  id: string;
  name: string;
  color: string;
};

const DEFAULT_COLORS = [
  "#3B82F6", // blue
  "#EF4444", // red
  "#EC4899", // pink
  "#22C55E", // green
  "#F59E0B", // amber
  "#8B5CF6", // violet
];

export default function SettingsPage() {
  const { data: session } = useSession();
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberColor, setNewMemberColor] = useState(DEFAULT_COLORS[0]);

  const fetchMembers = async () => {
    try {
      const res = await fetch("/api/members");
      const data = await res.json();
      setMembers(data);
    } catch (error) {
      console.error("Failed to fetch members:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleAddMember = async () => {
    if (!newMemberName.trim()) return;

    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newMemberName,
          color: newMemberColor,
        }),
      });

      if (res.ok) {
        setNewMemberName("");
        setNewMemberColor(DEFAULT_COLORS[members.length % DEFAULT_COLORS.length]);
        setIsAdding(false);
        fetchMembers();
      }
    } catch (error) {
      console.error("Failed to add member:", error);
    }
  };

  const handleUpdateMember = async () => {
    if (!editingMember) return;

    try {
      const res = await fetch(`/api/members/${editingMember.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingMember.name,
          color: editingMember.color,
        }),
      });

      if (res.ok) {
        setEditingMember(null);
        fetchMembers();
      }
    } catch (error) {
      console.error("Failed to update member:", error);
    }
  };

  const handleDeleteMember = async (id: string) => {
    if (!confirm("このメンバーを削除しますか？関連する予定も削除されます。")) return;

    try {
      const res = await fetch(`/api/members/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchMembers();
      }
    } catch (error) {
      console.error("Failed to delete member:", error);
    }
  };

  return (
    <div className="min-h-dvh bg-gray-50">
      {/* Header */}
      <header className="bg-white px-4 pb-4 pt-6 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">設定</h1>
      </header>

      <main className="space-y-4 p-4">
        {/* Account Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">アカウント</CardTitle>
          </CardHeader>
          <CardContent>
            {session?.user && (
              <div className="flex items-center gap-4">
                {session.user.image && (
                  <img
                    src={session.user.image}
                    alt=""
                    className="size-12 rounded-full"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{session.user.name}</p>
                  <p className="truncate text-sm text-gray-500">
                    {session.user.email}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Family Members */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">家族メンバー</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <div className="flex justify-center py-4">
                <div className="size-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              </div>
            ) : (
              <>
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 rounded-lg border p-3"
                  >
                    {editingMember?.id === member.id ? (
                      <>
                        <div
                          className="size-8 shrink-0 rounded-full"
                          style={{ backgroundColor: editingMember.color }}
                        />
                        <Input
                          value={editingMember.name}
                          onChange={(e) =>
                            setEditingMember({
                              ...editingMember,
                              name: e.target.value,
                            })
                          }
                          className="flex-1"
                        />
                        <div className="flex gap-1">
                          {DEFAULT_COLORS.map((color) => (
                            <button
                              key={color}
                              onClick={() =>
                                setEditingMember({ ...editingMember, color })
                              }
                              className={cn(
                                "size-6 rounded-full border-2",
                                editingMember.color === color
                                  ? "border-gray-800"
                                  : "border-transparent"
                              )}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={handleUpdateMember}
                        >
                          <Check className="size-4 text-green-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setEditingMember(null)}
                        >
                          <X className="size-4 text-gray-400" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <div
                          className="size-8 shrink-0 rounded-full"
                          style={{ backgroundColor: member.color }}
                        />
                        <span className="flex-1 font-medium">{member.name}</span>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setEditingMember(member)}
                        >
                          <Edit2 className="size-4 text-gray-400" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => handleDeleteMember(member.id)}
                        >
                          <Trash2 className="size-4 text-red-400" />
                        </Button>
                      </>
                    )}
                  </div>
                ))}

                {/* Add Member Form */}
                {isAdding ? (
                  <div className="space-y-3 rounded-lg border border-dashed p-3">
                    <div className="space-y-2">
                      <Label>名前</Label>
                      <Input
                        value={newMemberName}
                        onChange={(e) => setNewMemberName(e.target.value)}
                        placeholder="メンバー名"
                        autoFocus
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>色</Label>
                      <div className="flex gap-2">
                        {DEFAULT_COLORS.map((color) => (
                          <button
                            key={color}
                            onClick={() => setNewMemberColor(color)}
                            className={cn(
                              "size-8 rounded-full border-2",
                              newMemberColor === color
                                ? "border-gray-800"
                                : "border-transparent"
                            )}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleAddMember} className="flex-1">
                        追加
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsAdding(false);
                          setNewMemberName("");
                        }}
                      >
                        キャンセル
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setIsAdding(true);
                      setNewMemberColor(
                        DEFAULT_COLORS[members.length % DEFAULT_COLORS.length]
                      );
                    }}
                  >
                    <Plus className="mr-2 size-4" />
                    メンバーを追加
                  </Button>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Logout */}
        <Button
          variant="outline"
          className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => signOut()}
        >
          <LogOut className="mr-2 size-4" />
          ログアウト
        </Button>
      </main>
    </div>
  );
}
