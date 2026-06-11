"use client";

import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { RootState } from "@/lib/store";
import { setUser, clearAuth, setLoading } from "@/store/slices/authSlice";

export function useAuth() {
  const { data: session, status } = useSession();
  const dispatch = useDispatch();
  const authState = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (status === "loading") {
      dispatch(setLoading(true));
    } else {
      dispatch(setLoading(false));

      if (session?.user) {
        dispatch(
          setUser({
            id: session.user.id,
            email: session.user.email,
            name: session.user.name,
            role: session.user.role,
            isOnboarded: session.user.isOnboarded,
            adminVerified: session.user.adminVerified,
            adminVerifiedAt: session.user.adminVerifiedAt,
            isTrafficVerified: session.user.isTrafficVerified,
            trafficVerifiedAt: session.user.trafficVerifiedAt,
            isVerified: session.user.isVerified,
          }),
        );
      } else {
        dispatch(clearAuth());
      }
    }
  }, [session, status, dispatch]);

  return {
    user: authState.user,
    isLoading: authState.isLoading || status === "loading",
    isAuthenticated: !!session,
    error: authState.error,
    session,
  };
}
