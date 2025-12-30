import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type EvaluateRequest, type EvaluateResponse, type GameSession, type Case, type User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// ============================================
// GAME SESSION HOOKS
// ============================================

export function useSession() {
  return useQuery({
    queryKey: [api.session.current.path],
    queryFn: async () => {
      const res = await fetch(api.session.current.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch session");
      // api.session.current returns nullable
      return (await res.json()) as GameSession | null;
    },
    retry: false,
  });
}

export function useStartSession() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.session.start.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error("Failed to start session");
      return (await res.json()) as GameSession;
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.session.current.path], data);
      toast({
        title: "Simulation Initialized",
        description: "Medical session active. Patient data loaded.",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "System Failure",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}

// ============================================
// CASES HOOKS
// ============================================

export function useNextCase() {
  return useQuery({
    queryKey: [api.cases.next.path],
    queryFn: async () => {
      const res = await fetch(api.cases.next.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch next case");
      return (await res.json()) as Case | null;
    },
  });
}

export function useCase(id: number) {
  return useQuery({
    queryKey: [api.cases.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.cases.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch case");
      return (await res.json()) as Case;
    },
    enabled: !!id,
  });
}

// ============================================
// GAMEPLAY HOOKS
// ============================================

export function useEvaluate() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: EvaluateRequest) => {
      const res = await fetch(api.game.evaluate.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Evaluation failed");
      }
      return (await res.json()) as EvaluateResponse;
    },
    onSuccess: () => {
      // Invalidate session to update score/progress
      queryClient.invalidateQueries({ queryKey: [api.session.current.path] });
    },
    onError: (error) => {
      toast({
        title: "Action Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}

// ============================================
// USER HOOKS
// ============================================

export function useUser() {
  return useQuery({
    queryKey: [api.user.me.path],
    queryFn: async () => {
      const res = await fetch(api.user.me.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch user");
      return (await res.json()) as User;
    },
    retry: false,
  });
}
