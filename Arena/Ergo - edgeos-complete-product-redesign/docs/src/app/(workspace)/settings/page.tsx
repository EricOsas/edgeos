import { PageHeader, Badge } from "@/components/ui";
import { SettingsWorkspace } from "@/components/settings-workspace";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<Badge>Workspace preferences</Badge>}
        title="Settings"
        description="Adjust the theme, give each product area its own accent, and set how data is displayed. Changes apply immediately and are saved in this browser."
      />
      <SettingsWorkspace />
    </div>
  );
}
