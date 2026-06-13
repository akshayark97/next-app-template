import ItemEditor from "@/components/item-editor";
import { stackServerApp } from "@/stack/server";

export default async function NewItemPage() {
  await stackServerApp.getUser({ or: "redirect" });
  return <ItemEditor isEditing={false} />;
}
