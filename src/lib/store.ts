"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { ProjectBrief } from "./types";

const STORAGE_KEY = "project-briefs";

function getStoredBriefs(): ProjectBrief[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function useBriefs() {
  const [briefs, setBriefs] = useState<ProjectBrief[]>(() => {
    return getStoredBriefs();
  });
  const loaded = true;
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(briefs));
  }, [briefs]);

  const addBrief = useCallback((brief: ProjectBrief) => {
    setBriefs((prev) => [brief, ...prev]);
  }, []);

  const updateBrief = useCallback((id: string, updates: Partial<ProjectBrief>) => {
    setBriefs((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
  }, []);

  const getBrief = useCallback(
    (id: string) => {
      return briefs.find((b) => b.id === id) ?? null;
    },
    [briefs]
  );

  const deleteBrief = useCallback((id: string) => {
    setBriefs((prev) => prev.filter((b) => b.id !== id));
  }, []);

  return { briefs, addBrief, updateBrief, getBrief, deleteBrief, loaded };
}
