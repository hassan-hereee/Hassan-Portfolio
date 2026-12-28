"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { projects } from "@/data/projects";

type Source = "initial" | "featured" | "gallery" | "work" | "scroll";
type Choice = { index: number; source: Source };
type Selection = Choice & { choose: (index: number, source: Source) => void };

const SelectionContext = createContext<Selection | null>(null);

// Shared by the opening, the work section and the gallery. The root layout
// survives case study navigation, so Back restores the same project.
export function ProjectSelection({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<Choice>({ index: 0, source: "initial" });
  const choose = useCallback((index: number, source: Source) => {
    const next = (index + projects.length) % projects.length;
    setChoice(previous => {
      if (source === "scroll" && (previous.source === "featured" || previous.source === "gallery")) {
        return previous;
      }
      return previous.index === next && previous.source === source ? previous : { index: next, source };
    });
  }, []);
  return <SelectionContext.Provider value={{ ...choice, choose }}>{children}</SelectionContext.Provider>;
}

export function useProjectSelection() {
  const selection = useContext(SelectionContext);
  if (!selection) throw new Error("Project gallery requires ProjectSelection");
  return selection;
}
