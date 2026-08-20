"use client";

import { create } from "zustand";
import {
  createSection,
  emptyPage,
  type BlockType,
  type PageConfig,
  type Section,
  type Theme,
} from "@/lib/page-schema";

type Snapshot = PageConfig;
type Device = "desktop" | "tablet" | "mobile";

type EditorState = {
  eventId: string;
  config: PageConfig;
  selectedId: string | null;
  device: Device;
  past: Snapshot[];
  future: Snapshot[];
  dirty: boolean;
  saving: boolean;
  lastSaved: number | null;
  init: (eventId: string, config: PageConfig) => void;
  select: (id: string | null) => void;
  setDevice: (device: Device) => void;
  setSaving: (saving: boolean) => void;
  markSaved: () => void;
  push: (config: PageConfig) => void;
  updateTheme: (partial: Partial<Theme>) => void;
  updateSection: (id: string, patch: Partial<Section>) => void;
  updateProps: (id: string, props: Record<string, unknown>) => void;
  addSection: (type: BlockType, index?: number) => void;
  removeSection: (id: string) => void;
  duplicateSection: (id: string) => void;
  toggleHidden: (id: string) => void;
  moveSection: (from: number, to: number) => void;
  undo: () => void;
  redo: () => void;
};

export const useEditorStore = create<EditorState>((set, get) => ({
  eventId: "",
  config: emptyPage(),
  selectedId: null,
  device: "desktop",
  past: [],
  future: [],
  dirty: false,
  saving: false,
  lastSaved: null,
  init: (eventId, config) =>
    set({
      eventId,
      config,
      selectedId: null,
      past: [],
      future: [],
      dirty: false,
    }),
  select: (id) => set({ selectedId: id || null }),
  setDevice: (device) => set({ device }),
  setSaving: (saving) => set({ saving }),
  markSaved: () => set({ dirty: false, saving: false, lastSaved: Date.now() }),
  push: (config) =>
    set((state) => ({
      past: [...state.past, state.config].slice(-40),
      future: [],
      config,
      dirty: true,
    })),
  updateTheme: (partial) => {
    const { config, push } = get();
    push({ ...config, theme: { ...config.theme, ...partial } });
  },
  updateSection: (id, patch) => {
    const { config, push } = get();
    push({
      ...config,
      sections: config.sections.map((section) =>
        section.id === id ? ({ ...section, ...patch } as Section) : section,
      ),
    });
  },
  updateProps: (id, props) => {
    const { config, push } = get();
    push({
      ...config,
      sections: config.sections.map((section) =>
        section.id === id ? { ...section, props: { ...section.props, ...props } } : section,
      ),
    });
  },
  addSection: (type, index) => {
    const { config, push } = get();
    const section = createSection(type);
    const sections = [...config.sections];
    const at = index ?? sections.length;
    sections.splice(at, 0, section);
    push({ ...config, sections });
    set({ selectedId: section.id });
  },
  removeSection: (id) => {
    const { config, push } = get();
    push({ ...config, sections: config.sections.filter((section) => section.id !== id) });
    set({ selectedId: null });
  },
  duplicateSection: (id) => {
    const { config, push } = get();
    const index = config.sections.findIndex((section) => section.id === id);
    if (index < 0) return;
    const copy = createSection(config.sections[index].type, config.sections[index].props as never);
    const sections = [...config.sections];
    sections.splice(index + 1, 0, copy);
    push({ ...config, sections });
    set({ selectedId: copy.id });
  },
  toggleHidden: (id) => {
    const { config, push } = get();
    push({
      ...config,
      sections: config.sections.map((section) =>
        section.id === id ? { ...section, hidden: !section.hidden } : section,
      ),
    });
  },
  moveSection: (from, to) => {
    const { config, push } = get();
    const sections = [...config.sections];
    const [item] = sections.splice(from, 1);
    sections.splice(to, 0, item);
    push({ ...config, sections });
  },
  undo: () => {
    const { past, config, future } = get();
    const previous = past[past.length - 1];
    if (!previous) return;
    set({
      config: previous,
      past: past.slice(0, -1),
      future: [config, ...future],
      dirty: true,
    });
  },
  redo: () => {
    const { past, config, future } = get();
    const next = future[0];
    if (!next) return;
    set({
      config: next,
      past: [...past, config],
      future: future.slice(1),
      dirty: true,
    });
  },
}));
