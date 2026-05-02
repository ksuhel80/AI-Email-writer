"use client";

import { useState, useCallback } from "react";
import { Campaign } from "@/types";
import { toast } from "sonner";

export function useCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/campaigns");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setCampaigns(data);
    } catch (error: any) {
      console.error("Failed to fetch campaigns:", error);
      toast.error(error.message || "Failed to fetch campaigns");
    } finally {
      setLoading(false);
    }
  }, []);

  const createCampaign = useCallback(async (data: Partial<Campaign>) => {
    setLoading(true);
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Campaign created successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to create campaign:", error);
      toast.error(error.message || "Failed to create campaign");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateCampaign = useCallback(async (id: string, data: Partial<Campaign>) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/campaigns/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Campaign updated successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to update campaign:", error);
      toast.error(error.message || "Failed to update campaign");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteCampaign = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/campaigns/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      toast.success("Campaign deleted successfully");
      return result;
    } catch (error: any) {
      console.error("Failed to delete campaign:", error);
      toast.error(error.message || "Failed to delete campaign");
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    campaigns,
    loading,
    fetchCampaigns,
    createCampaign,
    updateCampaign,
    deleteCampaign,
  };
}
