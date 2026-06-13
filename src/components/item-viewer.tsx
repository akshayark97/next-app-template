"use client";

import {
  Calendar,
  ChevronRight,
  Edit,
  Eye,
  Home,
  Trash,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { appConfig } from "@/../template.config";
import { deleteItemForm } from "@/app/actions/items";
import { incrementPageViews } from "@/app/actions/pageviews";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ViewerItem {
  title: string;
  author: string | null;
  id: number;
  content: string;
  createdAt: string;
  imageUrl?: string | null;
}

interface ItemViewerProps {
  item: ViewerItem;
  canEdit?: boolean;
}

export default function ItemViewer({ item, canEdit = false }: ItemViewerProps) {
  const [localPageviews, setLocalPageviews] = useState<number | null>(null);

  useEffect(() => {
    async function fetchPageview() {
      if (!appConfig.features.pageViews) return;
      const newCount = await incrementPageViews(item.id);
      setLocalPageviews(newCount ?? null);
    }
    fetchPageview();
  }, [item.id]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
        <Link
          href="/"
          className="flex items-center hover:text-foreground transition-colors"
        >
          <Home className="h-4 w-4 mr-1" />
          Home
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">{item.title}</span>
      </nav>

      <div className="flex justify-between items-start mb-6">
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            {item.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center">
              <User className="h-4 w-4 mr-1" />
              <span>By {item.author ?? "Unknown"}</span>
            </div>
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              <span>{formatDate(item.createdAt)}</span>
            </div>
            <Badge variant="secondary">Item</Badge>
            <div className="ml-3 flex items-center text-sm text-muted-foreground">
              <Eye className="h-4 w-4 mr-1" />
              <span>{localPageviews ? localPageviews : "-"}</span>
              <span className="ml-1">views</span>
            </div>
          </div>
        </div>

        {canEdit && (
          <div className="ml-4 flex items-center gap-2">
            <Link
              href={appConfig.routes.itemEdit(item.id)}
              className="cursor-pointer"
            >
              <Button variant="outline" className="cursor-pointer">
                <Edit className="h-4 w-4 mr-2" />
                Edit Item
              </Button>
            </Link>

            <form action={deleteItemForm}>
              <input type="hidden" name="id" value={String(item.id)} />
              <Button
                type="submit"
                variant="destructive"
                className="ml-2 cursor-pointer"
              >
                <Trash className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </form>
          </div>
        )}
      </div>

      <Card>
        <CardContent className="pt-6">
          {item.imageUrl && (
            <div className="mb-8">
              <div className="relative w-full h-64 md:h-80 rounded-lg overflow-hidden">
                <Image
                  src={item.imageUrl}
                  alt={`Image for ${item.title}`}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </div>
          )}

          <div className="prose prose-stone dark:prose-invert max-w-none">
            <ReactMarkdown>{item.content}</ReactMarkdown>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex justify-between items-center">
        <Link href="/">
          <Button variant="outline">← Back to {appConfig.name}</Button>
        </Link>

        {canEdit && (
          <div className="flex items-center gap-2">
            <Link
              href={appConfig.routes.itemEdit(item.id)}
              className="cursor-pointer"
            >
              <Button className="cursor-pointer">
                <Edit className="h-4 w-4 mr-2" />
                Edit This Item
              </Button>
            </Link>

            <form action={deleteItemForm}>
              <input type="hidden" name="id" value={String(item.id)} />
              <Button
                type="submit"
                variant="destructive"
                className="cursor-pointer"
              >
                <Trash className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
