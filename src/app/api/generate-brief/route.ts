import { NextResponse } from "next/server";
import { generateObject } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { z } from "zod";

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

const briefSchema = z.object({
  summary: z.string().describe("A concise 2-3 sentence summary of the project idea"),
  targetUsers: z.string().describe("Description of target users and their needs"),
  coreFeatures: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
    })
  ).describe("Core features of the application"),
  techStack: z.array(
    z.object({
      category: z.string(),
      items: z.array(z.string()),
    })
  ).describe("Recommended tech stack with categories"),
  pages: z.array(
    z.object({
      path: z.string(),
      name: z.string(),
      description: z.string(),
    })
  ).describe("Pages/routes the application should have"),
  dataModel: z.object({
    entities: z.array(
      z.object({
        name: z.string(),
        fields: z.array(
          z.object({
            name: z.string(),
            type: z.string(),
          })
        ),
      })
    ).describe("Data model entities and their fields"),
    relationships: z.array(
      z.object({
        from: z.string(),
        to: z.string(),
        type: z.string(),
      })
    ).describe("Relationships between entities"),
  }),
  buildPhases: z.array(
    z.object({
      phase: z.string(),
      tasks: z.array(z.string()),
    })
  ).describe("Build phases with tasks"),
  risks: z.array(
    z.object({
      risk: z.string(),
      mitigation: z.string(),
    })
  ).describe("Potential risks and mitigations"),
  starterPrompt: z.string().describe("A detailed prompt engineers can use to start building"),
});

export async function POST(request: Request) {
  try {
    const { idea } = await request.json();

    if (!idea || typeof idea !== "string") {
      return NextResponse.json(
        { error: "Please provide a project idea" },
        { status: 400 }
      );
    }

    const { object } = await generateObject({
      model: openrouter("openai/gpt-4o"),
      schema: briefSchema,
      prompt: `You are an expert product manager and software architect. Analyze the following app idea and produce a detailed project brief.

Idea: "${idea}"

Generate a comprehensive project brief covering: summary, target users, core features, tech stack recommendations, pages/routes, data model (entities + relationships), build phases, risks, and a starter prompt for engineers.`,
    });

    return NextResponse.json({ brief: object });
  } catch (error) {
    console.error("Generate brief error:", error);
    return NextResponse.json(
      { error: "Failed to generate brief. Please try again." },
      { status: 500 }
    );
  }
}
