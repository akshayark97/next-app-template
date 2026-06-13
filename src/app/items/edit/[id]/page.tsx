import { notFound } from "next/navigation";
import ItemEditor from "@/components/item-editor";
import { getItemById } from "@/lib/data/items";
import { stackServerApp } from "@/stack/server";

interface EditItemPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditItemPage({ params }: EditItemPageProps) {
  const { id } = await params;
  await stackServerApp.getUser({ or: "redirect" });

  const item = id !== "new" ? await getItemById(+id) : null;
  if (id !== "new" && !item) notFound();

  return (
    <ItemEditor
      initialTitle={item?.title}
      initialContent={item?.content}
      isEditing={id !== "new"}
      itemId={id}
    />
  );
}
