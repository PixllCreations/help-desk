"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { getUserWithRoles } from "@/app/actions/home";
import { UserWithRoles } from "@/src/application/services/Auth.service";

export function useUserWithRoles() {
  const { isSignedIn, isLoaded } = useUser();
  const [user, setUser] = useState<UserWithRoles | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUser() {

      if (!isLoaded) {
        return;
      }

      if (!isSignedIn) {
        console.log("🔍 useUserWithRoles: Not signed in, setting user to null");
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        console.log("🔍 useUserWithRoles: Starting to fetch user data");
        setLoading(true);
        setError(null);



        // Get user data with roles (this also ensures user exists in DB)
        const userData = await getUserWithRoles();
        console.log("🔍 useUserWithRoles: Got user data", userData);
        setUser(userData);
      } catch (err) {
        console.error("🔍 useUserWithRoles: Error fetching user", err);
        setError(err instanceof Error ? err.message : "Failed to fetch user data");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [isSignedIn, isLoaded]);

  return {
    user,
    loading,
    error,
    isStaff: user?.isStaff ?? false,
    isLoaded,
    isSignedIn,
  };
}
