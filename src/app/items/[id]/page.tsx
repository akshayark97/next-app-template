import { notFound, redirect } from "next/navigation";
import ItemViewer from "@/components/item-viewer";
import { authorizeUserToEditItem } from "@/db/authz";
import { getItemById } from "@/lib/data/items";
import { stackServerApp } from "@/stack/server";

interface ViewItemPageProps {
  params: Promise<{ id: string }>;
}

export default async function ViewItemPage({ params }: ViewItemPageProps) {
  const { id } = await params;

  if (id === "new") redirect("/items/edit/new");
  if (Number.isNaN(Number(id))) notFound();

  let canEdit = false;
  try {
    const user = await stackServerApp.getUser();
    if (user) canEdit = await authorizeUserToEditItem(user.id, +id);
  } catch {
    canEdit = false;
  }

  const item = await getItemById(+id);
  if (!item) notFound();

  return <ItemViewer item={item} canEdit={canEdit} />;
}
