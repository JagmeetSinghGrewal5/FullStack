"use client";

import { useAuth } from "../components/AuthContext";
import { useToast } from "../components/ToastContext";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

export function useApiClient() {
  const { accessToken, refreshToken, setTokens, logout } = useAuth();
  const { showError } = useToast();

  async function request<T>(path: string, options: RequestInit = {}, skipAuth = false): Promise<T> {
    const url = `${API_BASE}${path}`;
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };

    if (!skipAuth && accessToken) {
      (headers as any).Authorization = `Bearer ${accessToken}`;
    }

    const doFetch = async (tokenOverride?: string) => {
      const finalHeaders = { ...headers };
      if (!skipAuth && tokenOverride) {
        (finalHeaders as any).Authorization = `Bearer ${tokenOverride}`;
      }
      const res = await fetch(url, {
        ...options,
        headers: finalHeaders,
      });
      return res;
    };

    let res = await doFetch();

    if (res.status === 401 && !skipAuth && refreshToken) {
      try {
        const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });

        if (refreshRes.ok) {
          const refreshData = (await refreshRes.json()) as {
            accessToken: string;
            refreshToken: string;
          };
          setTokens({
            accessToken: refreshData.accessToken,
            refreshToken: refreshData.refreshToken,
          });
          res = await doFetch(refreshData.accessToken);
        } else {
          logout();
          showError("Session expired. Please log in again.");
          throw new Error("Unauthorized");
        }
      } catch (e) {
        logout();
        showError("Session expired. Please log in again.");
        throw e;
      }
    }

    if (!res.ok) {
      const text = await res.text();
      let message = "Request failed";
      try {
        const data = JSON.parse(text);
        message = data.message || message;
      } catch {
        // ignore
      }
      throw new Error(message);
    }

    return (await res.json()) as T;
  }

  return { request };
}

