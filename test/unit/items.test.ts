import type { CurrentUser } from "@stackframe/stack";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { summarizeArticle } from "@/ai/summarize";
import { createItem, deleteItem, updateItem } from "@/app/actions/items";
import redis from "@/cache";
import * as authz from "@/db/authz";
import db from "@/db/index";
import { items } from "@/db/schema";
import { stackServerApp } from "@/stack/server";

vi.mock("@/db/index");
vi.mock("@/stack/server");
vi.mock("@/db/authz");
vi.mock("@/cache");
vi.mock("@/ai/summarize");
vi.mock("@/db/sync-user");

describe("Item Actions", () => {
  const mockUser = {
    id: "user-123",
    displayName: null,
    primaryEmail: "test@example.com",
    primaryEmailVerified: true,
    profileImageUrl: null,
    signedUpAt: new Date(),
    clientMetadata: {},
    clientReadOnlyMetadata: {},
    hasPassword: false,
    emailAuthEnabled: false,
    otpAuthEnabled: false,
    passkeyAuthEnabled: false,
    isMultiFactorRequired: false,
    isAnonymous: false,
    oauthProviders: [],
    toClientJson: () => ({}) as unknown,
  } as unknown as CurrentUser;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(stackServerApp.getUser).mockResolvedValue(mockUser);
    vi.mocked(summarizeArticle).mockResolvedValue("Test summary");
    vi.mocked(redis.del).mockResolvedValue(1);
  });

  describe("createItem", () => {
    it("should create an item when user is authenticated", async () => {
      vi.mocked(db.insert).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: 1 }]),
        }),
      } as unknown as ReturnType<typeof db.insert>);

      const itemData = {
        title: "Test Item",
        content: "Test content",
        authorId: mockUser.id,
        imageUrl: "https://example.com/image.jpg",
      };

      const result = await createItem(itemData as any);

      expect(result).toEqual({
        success: true,
        message: "Item created",
        data: { id: 1 },
      });
      expect(db.insert).toHaveBeenCalledWith(items);
      expect(redis.del).toHaveBeenCalledWith("items:all");
    });

    it("should throw error when user is not authenticated", async () => {
      vi.mocked(stackServerApp.getUser).mockResolvedValue(null);

      const itemData = {
        title: "Test Item",
        content: "Test content",
        authorId: "user-123",
      };

      await expect(createItem(itemData as any)).rejects.toThrow("Unauthorized");
      expect(db.insert).not.toHaveBeenCalled();
    });

    it("should handle creation without optional imageUrl", async () => {
      vi.mocked(db.insert).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: 1 }]),
        }),
      } as unknown as ReturnType<typeof db.insert>);

      const itemData = {
        title: "Test Item",
        content: "Test content",
        authorId: mockUser.id,
      };

      const result = await createItem(itemData as any);

      expect(result).toEqual({
        success: true,
        message: "Item created",
        data: { id: 1 },
      });
      expect(db.insert).toHaveBeenCalledWith(items);
    });
  });

  describe("updateItem", () => {
    beforeEach(() => {
      vi.mocked(authz.authorizeUserToEditItem).mockResolvedValue(true);
    });

    it("should update an item when user is authorized", async () => {
      const mockUpdate = vi.fn().mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue({ id: 1 }),
        }),
      });
      vi.mocked(db.update).mockReturnValue({
        set: mockUpdate.mockReturnValue({
          where: vi.fn().mockResolvedValue({ id: 1 }),
        }),
      } as unknown as ReturnType<typeof db.update>);

      const updateData = {
        title: "Updated Title",
        content: "Updated content",
        imageUrl: "https://example.com/new-image.jpg",
      };

      const result = await updateItem("1", updateData);

      expect(result).toEqual({ success: true, message: "Item 1 updated" });
      expect(authz.authorizeUserToEditItem).toHaveBeenCalledWith(
        mockUser.id,
        1,
      );
      expect(db.update).toHaveBeenCalledWith(items);
    });

    it("should throw error when user is not authenticated", async () => {
      vi.mocked(stackServerApp.getUser).mockResolvedValue(null);

      await expect(updateItem("1", { title: "New Title" })).rejects.toThrow(
        "Unauthorized",
      );
      expect(db.update).not.toHaveBeenCalled();
    });

    it("should throw error when user is not authorized to edit", async () => {
      vi.mocked(authz.authorizeUserToEditItem).mockResolvedValue(false);

      await expect(updateItem("1", { title: "New Title" })).rejects.toThrow(
        "Forbidden",
      );
      expect(db.update).not.toHaveBeenCalled();
    });
  });

  describe("deleteItem", () => {
    beforeEach(() => {
      vi.mocked(authz.authorizeUserToEditItem).mockResolvedValue(true);
    });

    it("should delete an item when user is authorized", async () => {
      const mockDelete = vi
        .fn()
        .mockReturnValue({ where: vi.fn().mockResolvedValue({ id: 1 }) });
      vi.mocked(db.delete).mockReturnValue({
        where: mockDelete,
      } as unknown as ReturnType<typeof db.delete>);

      const result = await deleteItem("1");

      expect(result).toEqual({ success: true, message: "Item 1 deleted" });
      expect(authz.authorizeUserToEditItem).toHaveBeenCalledWith(
        mockUser.id,
        1,
      );
      expect(db.delete).toHaveBeenCalledWith(items);
    });

    it("should throw error when user is not authenticated", async () => {
      vi.mocked(stackServerApp.getUser).mockResolvedValue(null);

      await expect(deleteItem("1")).rejects.toThrow("Unauthorized");
      expect(db.delete).not.toHaveBeenCalled();
    });

    it("should throw error when user is not authorized to delete", async () => {
      vi.mocked(authz.authorizeUserToEditItem).mockResolvedValue(false);

      await expect(deleteItem("1")).rejects.toThrow("Forbidden");
      expect(db.delete).not.toHaveBeenCalled();
    });
  });
});
