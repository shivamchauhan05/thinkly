import TaskBoard from "@/components/portal/TaskBoard";

export default async function AdminTasks({ searchParams }) {
  const { status } = await searchParams;
  const initialFilter = typeof status === "string" ? status : "";
  return <TaskBoard key={initialFilter} role="admin" initialFilter={initialFilter} />;
}
