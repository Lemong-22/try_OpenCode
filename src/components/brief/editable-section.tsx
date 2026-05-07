"use client";

import { useState } from "react";
import { Pencil, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface EditableSectionProps {
  label: string;
  value: string;
  onSave: (value: string) => void;
  className?: string;
}

export function EditableSection({ label, value, onSave, className }: EditableSectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function handleSave() {
    onSave(draft);
    setEditing(false);
  }

  function handleCancel() {
    setDraft(value);
    setEditing(false);
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{label}</h3>
        {!editing && (
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)} className="h-7 px-2">
            <Pencil className="size-3.5 mr-1" />
            Edit
          </Button>
        )}
      </div>
      {editing ? (
        <div className="space-y-2">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave}>
              <Check className="size-3.5 mr-1" /> Save
            </Button>
            <Button size="sm" variant="ghost" onClick={handleCancel}>
              <X className="size-3.5 mr-1" /> Cancel
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-sm leading-7 whitespace-pre-wrap">{value}</p>
      )}
    </div>
  );
}
