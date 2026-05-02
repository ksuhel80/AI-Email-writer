"use client";

import { useState, useCallback } from "react";
import { Contact } from "@/types";
import { toast } from "sonner";

export function useContacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchContacts = useCallback(async (filters?: {
    listId?: string;
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters?.listId) params.append("listId", filters.listId);
      if (filters?.search) params.append("search", filters.search);
      if (filters?.status) params.append("status", filters.status);
      if (filters?.page) params.append("page", filters.page.toString());
      if (filters?.limit) params.append("limit", filters.limit.toString());

      const res = await fetch(`/api/contacts?${params.toString()}`);
      const data = await res.json();
      
      if (data.error) throw new Error(data.error);
      
      setContacts(data.contacts);
      setTotal(data.total);
      setPage(data.page);
    } catch (error: any) {
      console.error("Failed to fetch contacts:", error);
      toast.error(error.message || "Failed to fetch contacts");
    } finally {
      setLoading(false);
    }
  }, []);

  const createContact = useCallback(async (data: Partial<Contact>) => {
    setLoading(true);
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Contact created successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to create contact:", error);
      toast.error(error.message || "Failed to create contact");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateContact = useCallback(async (id: string, data: Partial<Contact>) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/contacts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Contact updated successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to update contact:", error);
      toast.error(error.message || "Failed to update contact");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteContact = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/contacts/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Contact deleted successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to delete contact:", error);
      toast.error(error.message || "Failed to delete contact");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const importContacts = useCallback(async (contacts: Partial<Contact>[], listId?: string) => {
    const toastId = toast.loading(`Importing ${contacts.length} contacts...`);
    setLoading(true);
    try {
      const res = await fetch("/api/contacts/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contacts, listId }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success(`Successfully imported ${result.imported} contacts`, { id: toastId });
      return result;
    } catch (error: any) {
      console.error("Failed to import contacts:", error);
      toast.error(error.message || "Failed to import contacts", { id: toastId });
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    contacts,
    loading,
    total,
    page,
    fetchContacts,
    createContact,
    updateContact,
    deleteContact,
    importContacts,
  };
}
