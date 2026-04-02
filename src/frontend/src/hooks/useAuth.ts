import { useQueryClient } from "@tanstack/react-query";
import { useInternetIdentity } from "./useInternetIdentity";
import { useGetCallerUserProfile } from "./useQueries";

export function useAuth() {
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading } =
    useGetCallerUserProfile();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";
  const isLoginError = loginStatus === "loginError";
  const isLoginSuccess = loginStatus === "success";

  const logout = async () => {
    await clear();
    queryClient.clear();
  };

  return {
    // Identity and authentication state
    identity,
    principal: identity?.getPrincipal(),
    isAuthenticated,

    // Login state
    loginStatus,
    isLoggingIn,
    isLoginError,
    isLoginSuccess,
    isInitializing,

    // User profile
    userProfile,
    profileLoading,

    // Actions
    login,
    logout,
  };
}
