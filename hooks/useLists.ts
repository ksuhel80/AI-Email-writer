"use client";

import { useState, useCallback } from "react";
import { ContactList } from "@/types";
import { toast } from "sonner";

export function useLists() {
  const [lists, setLists] = useState<ContactList[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLists = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/lists");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setLists(data);
    } catch (error: any) {
      console.error("Failed to fetch lists:", error);
      toast.error(error.message || "Failed to fetch lists");
    } finally {
      setLoading(false);
    }
  }, []);

  const createList = useCallback(async (data: Partial<ContactList>) => {
    setLoading(true);
    try {
      const res = await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("List created successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to create list:", error);
      toast.error(error.message || "Failed to create list");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateList = useCallback(async (id: string, data: Partial<ContactList>) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/lists/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("List updated successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to update list:", error);
      toast.error(error.message || "Failed to update list");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteList = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/lists/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("List deleted successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to delete list:", error);
      toast.error(error.message || "Failed to delete list");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    lists,
    loading,
    fetchLists,
    createList,
    updateList,
    deleteList,
  };
}
