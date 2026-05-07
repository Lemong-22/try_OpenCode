export interface ProjectBrief {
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
