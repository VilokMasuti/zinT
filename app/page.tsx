import PageShell from "@/app/components/layout/PageShell";
import Sidebar from "@/app/components/layout/Sidebar";
import Topbar from "@/app/components/layout/Topbar";
import ManageTeamCard from "@/app/components/team/ManageTeamCard";
import CreditAllocationCard from "@/app/components/credits/CreditAllocationCard";
import Toast from "@/app/components/ui/Toast";

// server component. cards + toast are client cause they read the store, rest is plain html
export default function Home() {
  return (
    <PageShell>
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <Topbar />
          <main className="flex flex-col gap-6 p-3 sm:p-6">
            <ManageTeamCard />
            <CreditAllocationCard />
          </main>
        </div>
      </div>
      <Toast />
    </PageShell>
  );
}
