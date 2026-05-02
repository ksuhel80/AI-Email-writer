"use client";

import { useState, useCallback } from "react";
import { Email } from "@/types";
import { toast } from "sonner";

export function useEmails() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);

  const fetchEmails = useCallback(async (filters?: {
    status?: string;
    campaignId?: string;
    contactId?: string;
  }) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append("status", filters.status);
      if (filters?.campaignId) params.append("campaignId", filters.campaignId);
      if (filters?.contactId) params.append("contactId", filters.contactId);

      const res = await fetch(`/api/emails?${params.toString()}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setEmails(data);
    } catch (error: any) {
      console.error("Failed to fetch emails:", error);
      toast.error(error.message || "Failed to fetch emails");
    } finally {
      setLoading(false);
    }
  }, []);

  const generateEmails = useCallback(async (contactIds: string[], templateId: string, customInstructions?: string, campaignId?: string) => {
    const toastId = toast.loading("Generating AI emails...");
    setGenerating(true);
    try {
      const res = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contactIds, templateId, customInstructions, campaignId }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success(`Generated ${result.generated?.length || 0} personalized emails`, { id: toastId });
      return result;
    } catch (error: any) {
      console.error("Failed to generate emails:", error);
      toast.error(error.message || "Failed to generate emails", { id: toastId });
      throw error;
    } finally {
      setGenerating(false);
    }
  }, []);

  const sendEmail = useCallback(async (emailId: string) => {
    const toastId = toast.loading("Sending email...");
    setSending(true);
    try {
      const res = await fetch("/api/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailId }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Email sent successfully", { id: toastId });
      return result;
    } catch (error: any) {
      console.error("Failed to send email:", error);
      toast.error(error.message || "Failed to send email", { id: toastId });
      throw error;
    } finally {
      setSending(false);
    }
  }, []);

  const sendBulk = useCallback(async (emailIds: string[]) => {
    const toastId = toast.loading(`Sending ${emailIds.length} emails...`);
    setSending(true);
    try {
      const res = await fetch("/api/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailIds }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success(`Sent ${result.sent} emails. ${result.failed} failed.`, { id: toastId });
      return result;
    } catch (error: any) {
      console.error("Failed to send bulk emails:", error);
      toast.error(error.message || "Failed to send emails", { id: toastId });
      throw error;
    } finally {
      setSending(false);
    }
  }, []);

  const updateEmail = useCallback(async (id: string, data: Partial<Email>) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/emails/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Email draft updated");
      return result;
    } catch (error: any) {
      console.error("Failed to update email:", error);
      toast.error(error.message || "Failed to update email");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteEmail = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/emails/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Email draft deleted");
      return result;
    } catch (error: any) {
      console.error("Failed to delete email:", error);
      toast.error(error.message || "Failed to delete email");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const createEmail = useCallback(async (data: Partial<Email>) => {
    setLoading(true);
    try {
      const res = await fetch("/api/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      return result;
    } catch (error: any) {
      console.error("Failed to create email:", error);
      toast.error(error.message || "Failed to create email");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const improveEmail = useCallback(async (emailId: string, instruction: string) => {
    const toastId = toast.loading("AI is improving your email...");
    setLoading(true);
    try {
      const res = await fetch("/api/emails/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailId, instruction }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Email improved by AI", { id: toastId });
      return result;
    } catch (error: any) {
      console.error("Failed to improve email:", error);
      toast.error(error.message || "Failed to improve email", { id: toastId });
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const analyzeEmailScore = useCallback(async (subject: string, body: string) => {
    try {
      const res = await fetch("/api/emails/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, body }),
      });
      const result = await res.json();
      if (result.error) {
        if (result.error.includes("Quota Exceeded")) {
          toast.error("AI Limit Reached: Please wait a minute before re-analyzing.");
        }
        throw new Error(result.error);
      }
      return result;
    } catch (error: any) {
      console.error("Failed to analyze email score:", error);
      return null;
    }
  }, []);

  const generateSubjects = useCallback(async (body: string) => {
    const toastId = toast.loading("Generating subject lines...");
    try {
      const res = await fetch("/api/emails/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Subject lines generated", { id: toastId });
      return result;
    } catch (error: any) {
      console.error("Failed to generate subject lines:", error);
      toast.error(error.message || "Failed to generate subject lines", { id: toastId });
      return null;
    }
  }, []);

  return {
    emails,
    loading,
    generating,
    sending,
    fetchEmails,
    createEmail,
    generateEmails,
    sendEmail,
    sendBulk,
    updateEmail,
    deleteEmail,
    improveEmail,
    analyzeEmailScore,
    generateSubjects,
  };
}
