import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";

export function useCurrentUser() {
  const { identity, login, clear, isLoginSuccess } = useInternetIdentity();

  const principalId = identity?.getPrincipal().toString() ?? null;
  const isAuthenticated = !!identity;

  return {
    identity,
    principalId,
    isAuthenticated,
    isLoginSuccess,
    login,
    logout: clear,
  };
}

export function useGetOrCreateUser() {
  const { actor, isFetching: actorFetching } = useActor(createActor);
  const { principalId, isAuthenticated } = useCurrentUser();

  return useQuery({
    queryKey: ["user", principalId],
    queryFn: async () => {
      if (!actor || !principalId) return null;
      return actor.getOrCreateUser(principalId);
    },
    enabled: !!actor && !actorFetching && isAuthenticated && !!principalId,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { logout } = useCurrentUser();

  return async () => {
    await logout();
    queryClient.clear();
  };
}
