import { redirect } from "next/navigation";

// Keep previously shared admin product links working inside the protected workspace.
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect("/admin/products/" + encodeURIComponent(id));
}
