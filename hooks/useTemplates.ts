"use client";

import { useState, useCallback } from "react";
import { EmailTemplate } from "@/types";
import { toast } from "sonner";

export function useTemplates() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/templates");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setTemplates(data);
    } catch (error: any) {
      console.error("Failed to fetch templates:", error);
      toast.error(error.message || "Failed to fetch templates");
    } finally {
      setLoading(false);
    }
  }, []);

  const createTemplate = useCallback(async (data: Partial<EmailTemplate>) => {
    setLoading(true);
    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Template created successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to create template:", error);
      toast.error(error.message || "Failed to create template");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTemplate = useCallback(async (id: string, data: Partial<EmailTemplate>) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/templates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Template updated successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to update template:", error);
      toast.error(error.message || "Failed to update template");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteTemplate = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/templates/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Template deleted successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to delete template:", error);
      toast.error(error.message || "Failed to delete template");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    templates,
    loading,
    fetchTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
  };
}
