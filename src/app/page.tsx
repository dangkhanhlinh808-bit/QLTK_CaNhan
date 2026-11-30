import { AppShell } from "@/modules/layout/AppShell";
import { ExpenseProvider } from "@/modules/store/ExpenseProvider";

export default function Home() {
  return (
    <ExpenseProvider>
      <AppShell />
    </ExpenseProvider>
  );
}
