import UserDashboardComponent from "@/components/page/UserDashboardComponent";


export const metadata = {
  title: "Dashboard | Khazen Cafe",
  description: "Manage your account and view recent orders.",
};

export default function DashboardPage() {
  return <UserDashboardComponent />;
}