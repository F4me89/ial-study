import { useNavigate } from "react-router";
import { Tabs } from "../../components/ui";

/** Progress has two halves: where the student stands, and everything they have done. */
export function ProgressTabs({ value }: { value: "overview" | "history" }) {
  const navigate = useNavigate();
  return (
    <Tabs
      value={value}
      onChange={(v) => navigate(v === "history" ? "/progress/history" : "/progress", { replace: true })}
      tabs={[
        { value: "overview", label: "Overview" },
        { value: "history", label: "History" },
      ]}
    />
  );
}
