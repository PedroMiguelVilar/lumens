import { SimplePage } from "@/components/pages/simple-page";

export default function SettingsRoute() {
  return (
    <SimplePage
      title="Settings"
      subtitle="Workspace and notification preferences"
      cards={[
        { title: "Theme", text: "Terminal Dark enabled. Accent set to Neon Green." },
        { title: "Notifications", text: "Push enabled, email digest every weekday." },
        { title: "Security", text: "2FA active. API key access is read-only." },
      ]}
    />
  );
}
