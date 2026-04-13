import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { ExternalBlob } from "../backend";
import type { Order } from "../types";
import { useCurrentUser } from "./useCurrentUser";

export function useMyOrders() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  const { principalId, isAuthenticated } = useCurrentUser();

  return useQuery<Order[]>({
    queryKey: ["orders", "user", principalId],
    queryFn: async () => {
      if (!actor || !principalId) return [];
      const orders = await actor.getOrdersByUser(principalId);
      return orders as unknown as Order[];
    },
    enabled: !!actor && !actorFetching && isAuthenticated && !!principalId,
  });
}

export function useAllOrders() {
  const { actor, isFetching: actorFetching } = useActor(createActor);

  return useQuery<Order[]>({
    queryKey: ["orders", "all"],
    queryFn: async () => {
      if (!actor) return [];
      const orders = await actor.getAllOrders();
      return orders as unknown as Order[];
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateOrder() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  const { principalId } = useCurrentUser();

  return useMutation({
    mutationFn: async (params: {
      userId: string;
      fileBlob: ExternalBlob;
      fileName: string;
      description: string;
      printColor: string;
      printSide: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createOrder(
        params.userId,
        params.fileBlob,
        params.fileName,
        params.description,
        params.printColor,
        params.printSide,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["orders", "user", principalId],
      });
      queryClient.invalidateQueries({ queryKey: ["orders", "all"] });
    },
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateOrderStatus(orderId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}
