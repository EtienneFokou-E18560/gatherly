"use client";

import type { ReactNode } from "react";
import { FONT_OPTIONS } from "@/lib/constants";
import {
  BLOCK_LABELS,
  type BlockPropsMap,
  type BlockType,
  type FaqItem,
  type RegistryItem,
  type ScheduleItem,
} from "@/lib/page-schema";
import { useEditorStore } from "@/stores/editor-store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

export function PropertiesPanel() {
  const config = useEditorStore((s) => s.config);
  const selectedId = useEditorStore((s) => s.selectedId);
  const updateTheme = useEditorStore((s) => s.updateTheme);
  const updateProps = useEditorStore((s) => s.updateProps);
  const updateSection = useEditorStore((s) => s.updateSection);
  const removeSection = useEditorStore((s) => s.removeSection);
  const duplicateSection = useEditorStore((s) => s.duplicateSection);
  const toggleHidden = useEditorStore((s) => s.toggleHidden);

  const section = config.sections.find((item) => item.id === selectedId);

  return (
    <aside className="flex h-full w-full flex-col overflow-y-auto border-l bg-card p-4 text-sm">
      <h2 className="mb-4 text-xs tracking-[0.2em] uppercase text-muted-foreground">
        {section ? BLOCK_LABELS[section.type] : "Theme"}
      </h2>

      {!section ? (
        <div className="space-y-3">
          {(
            [
              ["primary", "Primary"],
              ["secondary", "Secondary"],
              ["accent", "Accent"],
              ["background", "Background"],
              ["text", "Text"],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} label={label}>
              <Input
                type="color"
                value={config.theme[key]}
                onChange={(event) => updateTheme({ [key]: event.target.value })}
              />
            </Field>
          ))}
          <Field label="Heading font">
            <select
              className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm"
              value={config.theme.headingFont}
              onChange={(event) => updateTheme({ headingFont: event.target.value })}
            >
              {FONT_OPTIONS.map((font) => (
                <option key={font}>{font}</option>
              ))}
            </select>
          </Field>
          <Field label="Body font">
            <select
              className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm"
              value={config.theme.bodyFont}
              onChange={(event) => updateTheme({ bodyFont: event.target.value })}
            >
              {FONT_OPTIONS.map((font) => (
                <option key={font}>{font}</option>
              ))}
            </select>
          </Field>
          <Field label="Button style">
            <select
              className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm"
              value={config.theme.buttonStyle}
              onChange={(event) =>
                updateTheme({ buttonStyle: event.target.value as typeof config.theme.buttonStyle })
              }
            >
              <option value="solid">Solid</option>
              <option value="outline">Outline</option>
              <option value="pill">Pill</option>
            </select>
          </Field>
          <Field label="Corners">
            <select
              className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm"
              value={config.theme.borderRadius}
              onChange={(event) =>
                updateTheme({
                  borderRadius: event.target.value as typeof config.theme.borderRadius,
                })
              }
            >
              <option value="none">None</option>
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
              <option value="full">Full</option>
            </select>
          </Field>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span>Visible</span>
            <Switch checked={!section.hidden} onCheckedChange={() => toggleHidden(section.id)} />
          </div>
          <SectionFields
            type={section.type}
            props={section.props}
            onChange={(props) => updateProps(section.id, props)}
          />
          <Field label="Section background">
            <Input
              type="color"
              value={section.style?.backgroundColor || config.theme.background}
              onChange={(event) =>
                updateSection(section.id, {
                  style: { ...section.style, backgroundColor: event.target.value },
                })
              }
            />
          </Field>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => duplicateSection(section.id)}>
              Duplicate
            </Button>
            <Button size="sm" variant="destructive" onClick={() => removeSection(section.id)}>
              Delete
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}

function SectionFields({
  type,
  props,
  onChange,
}: {
  type: BlockType;
  props: BlockPropsMap[BlockType];
  onChange: (props: Record<string, unknown>) => void;
}) {
  switch (type) {
    case "hero": {
      const value = props as BlockPropsMap["hero"];
      return (
        <>
          <Field label="Kicker">
            <Input value={value.kicker || ""} onChange={(e) => onChange({ kicker: e.target.value })} />
          </Field>
          <Field label="Title">
            <Input value={value.title} onChange={(e) => onChange({ title: e.target.value })} />
          </Field>
          <Field label="Subtitle">
            <Textarea value={value.subtitle || ""} onChange={(e) => onChange({ subtitle: e.target.value })} />
          </Field>
          <Field label="Date line">
            <Input value={value.dateLine || ""} onChange={(e) => onChange({ dateLine: e.target.value })} />
          </Field>
          <Field label="Image URL">
            <Input value={value.imageUrl || ""} onChange={(e) => onChange({ imageUrl: e.target.value })} />
          </Field>
          <Field label="Overlay">
            <Input
              type="number"
              min={0}
              max={1}
              step={0.05}
              value={value.overlay ?? 0.35}
              onChange={(e) => onChange({ overlay: Number(e.target.value) })}
            />
          </Field>
        </>
      );
    }
    case "heading": {
      const value = props as BlockPropsMap["heading"];
      return (
        <>
          <Field label="Text">
            <Input value={value.text} onChange={(e) => onChange({ text: e.target.value })} />
          </Field>
          <Field label="Level">
            <select
              className="h-8 w-full rounded-lg border px-2"
              value={value.level}
              onChange={(e) => onChange({ level: Number(e.target.value) })}
            >
              <option value={1}>H1</option>
              <option value={2}>H2</option>
              <option value={3}>H3</option>
            </select>
          </Field>
        </>
      );
    }
    case "text":
    case "dress_code":
    case "transportation": {
      const value = props as { text: string; heading?: string };
      return (
        <>
          {"heading" in value ? (
            <Field label="Heading">
              <Input value={value.heading || ""} onChange={(e) => onChange({ heading: e.target.value })} />
            </Field>
          ) : null}
          <Field label="Text">
            <Textarea rows={6} value={value.text} onChange={(e) => onChange({ text: e.target.value })} />
          </Field>
        </>
      );
    }
    case "image": {
      const value = props as BlockPropsMap["image"];
      return (
        <>
          <Field label="Image URL">
            <Input value={value.url} onChange={(e) => onChange({ url: e.target.value })} />
          </Field>
          <Field label="Alt text">
            <Input value={value.alt || ""} onChange={(e) => onChange({ alt: e.target.value })} />
          </Field>
        </>
      );
    }
    case "gallery": {
      const value = props as BlockPropsMap["gallery"];
      return (
        <Field label="Image URLs (one per line)">
          <Textarea
            rows={6}
            value={value.urls.join("\n")}
            onChange={(e) =>
              onChange({ urls: e.target.value.split("\n").map((line) => line.trim()).filter(Boolean) })
            }
          />
        </Field>
      );
    }
    case "button": {
      const value = props as BlockPropsMap["button"];
      return (
        <>
          <Field label="Label">
            <Input value={value.label} onChange={(e) => onChange({ label: e.target.value })} />
          </Field>
          <Field label="Link">
            <Input value={value.href} onChange={(e) => onChange({ href: e.target.value })} />
          </Field>
        </>
      );
    }
    case "spacer": {
      const value = props as BlockPropsMap["spacer"];
      return (
        <Field label="Height">
          <Input
            type="number"
            value={value.height}
            onChange={(e) => onChange({ height: Number(e.target.value) })}
          />
        </Field>
      );
    }
    case "event_details":
    case "rsvp":
    case "countdown":
    case "contact":
    case "location": {
      const value = props as Record<string, string>;
      return (
        <>
          {Object.keys(value)
            .filter((key) => typeof value[key] === "string")
            .map((key) => (
              <Field key={key} label={key}>
                <Input value={value[key] || ""} onChange={(e) => onChange({ [key]: e.target.value })} />
              </Field>
            ))}
        </>
      );
    }
    case "schedule": {
      const value = props as BlockPropsMap["schedule"];
      return (
        <>
          <Field label="Heading">
            <Input value={value.heading || ""} onChange={(e) => onChange({ heading: e.target.value })} />
          </Field>
          <Field label="Items (time | title)">
            <Textarea
              rows={6}
              value={value.items.map((item) => `${item.time} | ${item.title}`).join("\n")}
              onChange={(e) =>
                onChange({
                  items: e.target.value
                    .split("\n")
                    .filter(Boolean)
                    .map((line) => {
                      const [time, ...rest] = line.split("|");
                      return { time: time.trim(), title: rest.join("|").trim() } satisfies ScheduleItem;
                    }),
                })
              }
            />
          </Field>
        </>
      );
    }
    case "faq": {
      const value = props as BlockPropsMap["faq"];
      return (
        <Field label="FAQ (question | answer)">
          <Textarea
            rows={8}
            value={value.items.map((item) => `${item.question} | ${item.answer}`).join("\n")}
            onChange={(e) =>
              onChange({
                items: e.target.value
                  .split("\n")
                  .filter(Boolean)
                  .map((line) => {
                    const [question, ...rest] = line.split("|");
                    return {
                      question: question.trim(),
                      answer: rest.join("|").trim(),
                    } satisfies FaqItem;
                  }),
              })
            }
          />
        </Field>
      );
    }
    case "registry": {
      const value = props as BlockPropsMap["registry"];
      return (
        <Field label="Links (name | url)">
          <Textarea
            rows={5}
            value={value.items.map((item) => `${item.name} | ${item.url}`).join("\n")}
            onChange={(e) =>
              onChange({
                items: e.target.value
                  .split("\n")
                  .filter(Boolean)
                  .map((line) => {
                    const [name, ...rest] = line.split("|");
                    return { name: name.trim(), url: rest.join("|").trim() } satisfies RegistryItem;
                  }),
              })
            }
          />
        </Field>
      );
    }
    case "hosts": {
      const value = props as BlockPropsMap["hosts"];
      return (
        <Field label="Hosts (name | role)">
          <Textarea
            rows={5}
            value={value.items.map((item) => `${item.name} | ${item.role || ""}`).join("\n")}
            onChange={(e) =>
              onChange({
                items: e.target.value
                  .split("\n")
                  .filter(Boolean)
                  .map((line) => {
                    const [name, ...rest] = line.split("|");
                    return { name: name.trim(), role: rest.join("|").trim() };
                  }),
              })
            }
          />
        </Field>
      );
    }
    case "accommodation": {
      const value = props as BlockPropsMap["accommodation"];
      return (
        <Field label="Hotels (name | address | url)">
          <Textarea
            rows={5}
            value={value.items.map((item) => `${item.name} | ${item.address || ""} | ${item.url || ""}`).join("\n")}
            onChange={(e) =>
              onChange({
                items: e.target.value
                  .split("\n")
                  .filter(Boolean)
                  .map((line) => {
                    const [name, address, url] = line.split("|");
                    return {
                      name: name?.trim() || "Hotel",
                      address: address?.trim(),
                      url: url?.trim(),
                    };
                  }),
              })
            }
          />
        </Field>
      );
    }
    default:
      return <p className="text-muted-foreground">Select a section to edit it.</p>;
  }
}
