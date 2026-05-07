# AI Project Planner — Implementation Plan

## Routes

| Route | Purpose |
|---|---|
| `/` | Landing page with hero + idea input form |
| `/brief/[id]` | View/edit a generated brief (persisted in localStorage) |
| `/api/generate-brief` | POST endpoint — uses AI SDK + OpenRouter to generate structured brief |

No database — briefs stored in `localStorage` with a unique ID.

---

## Component Tree

```
Layout (root)
├── ThemeProvider (next-themes)
├── SiteHeader
└── Toaster (sonner)

/ (Home Page)
├── HeroSection
└── IdeaInput (textarea + submit button)
    └── LoadingSkeleton (during generation)

/brief/[id] (Brief Page)
├── BriefHeader (title, copy starter prompt button)
├── EditableSection (reusable — label + edit toggle)
│   ├── SummarySection
│   ├── TargetUsersSection
│   ├── CoreFeaturesSection
│   ├── TechStackSection
│   ├── PagesRoutesSection
│   ├── DataModelSection
│   │   └── DataModelDiagram (ReactFlow visualization)
│   ├── BuildPhasesSection
│   └── RisksSection
└── StarterPromptCard (copyable code block)
```

---

## Data Flow

```
User types idea → Submit → POST /api/generate-brief
  → AI SDK (generateObject) with OpenRouter
  → Returns structured ProjectBrief JSON
  → Stored in localStorage with uuid
  → Redirect to /brief/[id]
  → User can edit sections inline → auto-saves to localStorage
```

---

## AI SDK Structured Output Schema

```typescript
interface ProjectBrief {
  id: string;
  idea: string;
  summary: string;
  targetUsers: string;
  coreFeatures: { name: string; description: string }[];
  techStack: { category: string; items: string[] }[];
  pages: { path: string; name: string; description: string }[];
  dataModel: {
    entities: { name: string; fields: { name: string; type: string }[] }[];
    relationships: { from: string; to: string; type: string }[];
  };
  buildPhases: { phase: string; tasks: string[] }[];
  risks: { risk: string; mitigation: string }[];
  starterPrompt: string;
  createdAt: string;
}
```

---

## ReactFlow Data Model

- Each **entity** → ReactFlow node (custom styled card showing fields)
- Each **relationship** → ReactFlow edge (labeled with relationship type)
- Auto-layout via `dagre` to avoid manual positioning

---

## Packages to Install

| Package | Purpose |
|---|---|
| `ai` `@ai-sdk/openai` | AI SDK + OpenRouter provider |
| `class-variance-authority` `clsx` `tailwind-merge` | shadcn/ui utilities |
| `lucide-react` | Icons |
| `@radix-ui/react-slot` `@radix-ui/react-dialog` `@radix-ui/react-dropdown-menu` `@radix-ui/react-separator` `@radix-ui/react-label` | shadcn/ui primitives |
| `next-themes` | Dark mode |
| `sonner` | Toast notifications |
| `@xyflow/react` | Data model diagram (ReactFlow v12) |
| `dagre` | Auto-layout for ReactFlow |
| `uuid` | Brief ID generation |

---

## Implementation Steps

1. **Setup** — Install all npm packages, init shadcn/ui config
2. **Design tokens** — Update `globals.css` with full `@theme inline` tokens from `DESIGN.md`
3. **Core lib** — `lib/utils.ts` (cn helper), `lib/types.ts` (ProjectBrief), `lib/store.ts` (localStorage hook)
4. **shadcn/ui components** — Create Button, Card, Input, Textarea, Badge, Separator, Skeleton, Dialog, Label
5. **Theme + Layout** — ThemeProvider, SiteHeader, update root layout
6. **API route** — `app/api/generate-brief/route.ts` (AI SDK + OpenRouter, `generateObject` with schema)
7. **Home page** — Hero + IdeaInput → generate → store → redirect
8. **Brief page** — `app/brief/[id]/page.tsx` with all editable sections
9. **DataModelDiagram** — ReactFlow component with dagre auto-layout
10. **Error/Loading states** — Error boundary, loading skeletons, toast notifications
11. **Polish** — Responsive, dark mode, copy-to-clipboard
