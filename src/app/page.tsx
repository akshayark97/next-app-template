import { ItemCard } from "@/components/ui/item-card";

import { getItems } from "@/lib/data/items";

export default async function Home() {
  const items = await getItems();
  return (
    <div>
      <main className="max-w-2xl mx-auto mt-10 flex flex-col gap-6">
        {items.map(({ title, id, createdAt, author, summary }) => (
          <ItemCard
            title={title}
            author={author ?? "Unknown"}
            date={createdAt}
            summary={summary ?? ""}
            href={`/items/${id}`}
            key={id}
          />
        ))}
      </main>
    </div>
  );
}
