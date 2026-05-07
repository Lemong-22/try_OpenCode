"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useBriefs } from "@/lib/store";
import { toast } from "sonner";

export default function HomePage() {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { addBrief } = useBriefs();

  async function handleSubmit() {
    if (!idea.trim()) {
      toast.error("Please describe your project idea");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/generate-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: idea.trim() }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to generate brief");
      }

      const data = await res.json();
      const id = uuidv4();
      const brief = {
        id,
        idea: idea.trim(),
        ...data.brief,
        createdAt: new Date().toISOString(),
      };

      addBrief(brief);
      toast.success("Project brief generated!");
      router.push(`/brief/${id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-16 flex flex-col items-center">
      <div className="max-w-2xl mx-auto text-center space-y-8 animate-fade-up">
        <div className="space-y-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10">
            <Sparkles className="size-7 text-primary" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Turn your app idea
            <br />
            <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              into a project brief
            </span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto">
            Describe your app idea and let AI generate a structured project brief
            with features, tech stack, data model, and more.
          </p>
        </div>

        <Card className="text-left">
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <label htmlFor="idea" className="text-sm font-medium">
                What are you building?
              </label>
              <Textarea
                id="idea"
                placeholder="e.g., A habit tracking app that lets users create custom routines, track daily progress with streaks, and visualize their consistency over time with charts..."
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                rows={5}
                className="resize-none"
              />
            </div>
            <Button
              onClick={handleSubmit}
              disabled={loading || !idea.trim()}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  Generate Brief
                  <ArrowRight className="ml-2 size-4" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
