import type { SettingsFieldDescriptor } from "../../lib/types";
import { isTabId, type TabId } from "./settingsTabs";

// Section to settings tab; sections without a web tab are not searchable.
export const SECTION_TO_TAB: Record<string, TabId> = {
  session: "session",
  sandbox: "sandbox",
  worktree: "worktree",
  theme: "theme",
  sound: "sound",
  tmux: "tmux",
  systemd: "systemd",
  updates: "updates",
  serve: "updates",
  logging: "logging",
  web: "notifications",
  acp: "structured-view",
};

/** The tab that renders a field: its `web_tab` when the dashboard knows it, else its section's. */
export function tabOf(d: Pick<SettingsFieldDescriptor, "section" | "web_tab">): TabId | undefined {
  return isTabId(d.web_tab) ? d.web_tab : SECTION_TO_TAB[d.section];
}

/** Names of `section` fields rendered on `tab`. */
export function fieldsOnTab(schema: SettingsFieldDescriptor[], section: string, tab: TabId): string[] {
  return schema.filter((d) => d.section === section && tabOf(d) === tab).map((d) => d.field);
}

export interface SettingsSearchHit {
  section: string;
  field: string;
  tab: TabId;
  label: string;
  description: string;
  category: string;
  advanced: boolean;
  /** Text the fuzzy filter matches against: label, the summary a row shows, section, field. */
  searchText: string;
}

// Mirrors what SchemaSection renders: no `local_only` fields or tab-less sections.
export function buildSettingsSearchIndex(schema: SettingsFieldDescriptor[]): SettingsSearchHit[] {
  const hits: SettingsSearchHit[] = [];
  for (const d of schema) {
    if (d.web_write.policy === "local_only") continue;
    const tab = tabOf(d);
    if (!tab) continue;
    hits.push({
      section: d.section,
      field: d.field,
      tab,
      label: d.label,
      description: d.description,
      category: d.category,
      advanced: d.advanced,
      searchText: `${d.label} ${d.summary ?? ""} ${d.section} ${d.field}`,
    });
  }
  return hits;
}
