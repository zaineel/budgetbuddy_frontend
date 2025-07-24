"use client";

import { usePlaidLink } from "react-plaid-link";
import { useState, useEffect } from "react";
import type { PlaidLinkSuccess } from "../app/types/plaid";

interface PlaidLinkProps {
  userId: string;
  onSuccess?: () => void;
  className?: string;
}

const PlaidLink: React.FC<PlaidLinkProps> = ({
  userId,
  onSuccess,
  className = "",
}) => {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const createLinkToken = async () => {
      try {
        const response = await fetch("/api/create-link-token", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId }),
        });

        if (!response.ok) {
          throw new Error("Failed to create link token");
        }

        const data = await response.json();
        setLinkToken(data.link_token);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        console.error("Error creating link token:", err);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      createLinkToken();
    }
  }, [userId]);

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess: async (public_token: string, metadata: any) => {
      try {
        setLoading(true);

        const response = await fetch("/api/exchange-public-token", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            public_token,
            userId,
            institutionName: metadata.institution?.name ?? "",
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to exchange token");
        }

        onSuccess?.();
      } catch (err) {
        console.error("Error exchanging token:", err);
        setError(
          err instanceof Error ? err.message : "Failed to connect account"
        );
      } finally {
        setLoading(false);
      }
    },
    onEvent: (eventName: string, metadata: any) => {
      console.log("Plaid event:", eventName, metadata);
    },
    onExit: (err: any, metadata: any) => {
      if (err) {
        console.error("Plaid Link exit error:", err);
        setError("Connection cancelled or failed");
      }
    },
  });

  if (error) {
    return (
      <div className='text-red-600 p-4 border border-red-300 rounded'>
        Error: {error}
      </div>
    );
  }

  return (
    <button
      onClick={() => open()}
      disabled={!ready || loading || !linkToken}
      className={`
        bg-blue-500 hover:bg-blue-700 disabled:bg-gray-400 
        text-white font-bold py-2 px-4 rounded transition-colors
        ${className}
      `}>
      {loading ? "Loading..." : "Connect Bank Account"}
    </button>
  );
};

export default PlaidLink;
