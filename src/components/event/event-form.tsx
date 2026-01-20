"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Member = {
  id: string;
  name: string;
  color: string;
};

type EventFormData = {
  id?: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  isAllDay: boolean;
  visibility: "public" | "busy";
  memberId: string;
};

type EventFormProps = {
  members: Member[];
  initialData?: EventFormData;
  onDelete?: () => void;
};

const defaultFormData: EventFormData = {
  title: "",
  description: "",
  startDate: new Date().toISOString().split("T")[0],
  endDate: new Date().toISOString().split("T")[0],
  startTime: "09:00",
  endTime: "10:00",
  isAllDay: false,
  visibility: "public",
  memberId: "",
};

export function EventForm({ members, initialData, onDelete }: EventFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<EventFormData>(
    initialData || { ...defaultFormData, memberId: members[0]?.id || "" }
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!initialData?.id;
  const isMultiDay = formData.startDate !== formData.endDate;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Validate dates
      if (formData.endDate < formData.startDate) {
        throw new Error("終了日は開始日以降を指定してください");
      }

      let startDateTime: Date;
      let endDateTime: Date | null;

      if (formData.isAllDay) {
        // All-day event: start at 00:00, end at 23:59:59 of end date
        startDateTime = new Date(`${formData.startDate}T00:00:00`);
        endDateTime = new Date(`${formData.endDate}T23:59:59`);
      } else if (isMultiDay) {
        // Multi-day with times
        startDateTime = new Date(`${formData.startDate}T${formData.startTime}:00`);
        endDateTime = new Date(`${formData.endDate}T${formData.endTime}:00`);
      } else {
        // Single day with times
        startDateTime = new Date(`${formData.startDate}T${formData.startTime}:00`);
        endDateTime = new Date(`${formData.startDate}T${formData.endTime}:00`);
      }

      const payload = {
        title: formData.title,
        description: formData.description || null,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime?.toISOString() || null,
        isAllDay: formData.isAllDay,
        visibility: formData.visibility,
        memberId: formData.memberId,
      };

      const url = isEditing ? `/api/events/${initialData.id}` : "/api/events";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save event");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">タイトル</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="予定のタイトル"
          required
        />
      </div>

      {/* Member */}
      <div className="space-y-2">
        <Label>対象メンバー</Label>
        <div className="flex flex-wrap gap-2">
          {members.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => setFormData({ ...formData, memberId: member.id })}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium text-white transition-opacity",
                formData.memberId === member.id ? "opacity-100 ring-2 ring-offset-2" : "opacity-50"
              )}
              style={{ backgroundColor: member.color }}
            >
              {member.name}
            </button>
          ))}
        </div>
      </div>

      {/* Date Range */}
      <div className="space-y-2">
        <Label>日程</Label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="mb-1 block text-xs text-gray-500">開始日</span>
            <Input
              type="date"
              value={formData.startDate}
              onChange={(e) => {
                const newStartDate = e.target.value;
                setFormData({
                  ...formData,
                  startDate: newStartDate,
                  // If end date is before new start date, update it
                  endDate: formData.endDate < newStartDate ? newStartDate : formData.endDate,
                });
              }}
              required
            />
          </div>
          <div>
            <span className="mb-1 block text-xs text-gray-500">終了日</span>
            <Input
              type="date"
              value={formData.endDate}
              min={formData.startDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              required
            />
          </div>
        </div>
        {isMultiDay && (
          <p className="text-xs text-blue-600">
            {Math.ceil((new Date(formData.endDate).getTime() - new Date(formData.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1}日間
          </p>
        )}
      </div>

      {/* All Day Toggle */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="isAllDay"
          checked={formData.isAllDay}
          onChange={(e) => setFormData({ ...formData, isAllDay: e.target.checked })}
          className="size-5 rounded border-gray-300"
        />
        <Label htmlFor="isAllDay" className="cursor-pointer">
          終日
        </Label>
      </div>

      {/* Time (only show if not all-day) */}
      {!formData.isAllDay && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="startTime">
              {isMultiDay ? "開始日の時間" : "開始時間"}
            </Label>
            <Input
              id="startTime"
              type="time"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="endTime">
              {isMultiDay ? "終了日の時間" : "終了時間"}
            </Label>
            <Input
              id="endTime"
              type="time"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            />
          </div>
        </div>
      )}

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">メモ</Label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="詳細やメモを入力"
          rows={3}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      {/* Visibility */}
      <div className="space-y-2">
        <Label>公開範囲</Label>
        <div className="space-y-2">
          <label className="flex items-center gap-3">
            <input
              type="radio"
              name="visibility"
              value="public"
              checked={formData.visibility === "public"}
              onChange={() => setFormData({ ...formData, visibility: "public" })}
              className="size-4"
            />
            <span className="text-sm">家族に公開</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="radio"
              name="visibility"
              value="busy"
              checked={formData.visibility === "busy"}
              onChange={() => setFormData({ ...formData, visibility: "busy" })}
              className="size-4"
            />
            <span className="text-sm">予定ありのみ表示（詳細非公開）</span>
          </label>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3 pt-4">
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "保存中..." : isEditing ? "更新" : "保存"}
        </Button>
        {isEditing && onDelete && (
          <Button
            type="button"
            variant="destructive"
            className="w-full"
            onClick={onDelete}
          >
            削除
          </Button>
        )}
      </div>
    </form>
  );
}
