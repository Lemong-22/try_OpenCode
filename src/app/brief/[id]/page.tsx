"use client";

import { use, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Copy, Check, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { EditableSection } from "@/components/brief/editable-section";
import { DataModelDiagram } from "@/components/DataModelDiagram";
import { useBriefs } from "@/lib/store";
import type { ProjectBrief } from "@/lib/types";
import { toast } from "sonner";

export default function BriefPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { briefs, updateBrief, deleteBrief } = useBriefs();
  const [copied, setCopied] = useState(false);

  const brief = briefs.find((b: ProjectBrief) => b.id === id) ?? null;

  const handleUpdate = useCallback(
    (key: keyof ProjectBrief, value: string) => {
      if (!brief) return;
      updateBrief(id, { [key]: value });
      toast.success("Saved");
    },
    [brief, id, updateBrief]
  );

  async function copyStarterPrompt() {
    if (!brief) return;
    try {
      await navigator.clipboard.writeText(brief.starterPrompt);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  }

  function handleDelete() {
    if (!brief) return;
    deleteBrief(id);
    toast.success("Brief deleted");
    router.push("/");
  }

  if (!brief) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-md">
        <h2 className="text-2xl font-bold mb-2">Brief not found</h2>
        <p className="text-muted-foreground mb-6">
          This project brief doesn&apos;t exist or has been deleted.
        </p>
        <Button asChild>
          <Link href="/">Create a new brief</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-8 animate-fade-up">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/">
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {brief.idea.length > 50
                  ? brief.idea.slice(0, 50) + "..."
                  : brief.idea}
              </h1>
              <p className="text-sm text-muted-foreground">
                Created {new Date(brief.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleDelete}>
              <Trash2 className="size-3.5 mr-1" /> Delete
            </Button>
          </div>
        </div>

        <Separator />

        <EditableSection
          label="Summary"
          value={brief.summary}
          onSave={(v) => handleUpdate("summary", v)}
        />

        <Separator />

        <EditableSection
          label="Target Users"
          value={brief.targetUsers}
          onSave={(v) => handleUpdate("targetUsers", v)}
        />

        <Separator />

        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Core Features
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {brief.coreFeatures.map((feature, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{feature.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Tech Stack
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {brief.techStack.map((category, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{category.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {category.items.map((item, j) => (
                      <Badge key={j} variant="secondary">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Pages & Routes
          </h3>
          <div className="space-y-3">
            {brief.pages.map((page, i) => (
              <Card key={i}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <code className="text-sm font-mono text-primary">
                      {page.path}
                    </code>
                    <p className="text-sm font-medium mt-0.5">{page.name}</p>
                  </div>
                  <p className="text-sm text-muted-foreground max-w-xs text-right">
                    {page.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Data Model
          </h3>
          <DataModelDiagram
            entities={brief.dataModel.entities}
            relationships={brief.dataModel.relationships}
          />
        </section>

        <Separator />

        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Build Phases
          </h3>
          <div className="space-y-4">
            {brief.buildPhases.map((phase, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{i + 1}</Badge>
                    <CardTitle className="text-base">{phase.phase}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1.5">
                    {phase.tasks.map((task, j) => (
                      <li key={j} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="mt-1.5 size-1.5 rounded-full bg-muted-foreground shrink-0" />
                        {task}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Risks & Mitigations
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {brief.risks.map((item, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-destructive">
                    {item.risk}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {item.mitigation}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Starter Prompt
            </h3>
            <Button variant="outline" size="sm" onClick={copyStarterPrompt}>
              {copied ? (
                <Check className="size-3.5 mr-1" />
              ) : (
                <Copy className="size-3.5 mr-1" />
              )}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <Card>
            <CardContent className="p-4">
              <pre className="text-xs leading-5 whitespace-pre-wrap font-mono text-muted-foreground">
                {brief.starterPrompt}
              </pre>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
