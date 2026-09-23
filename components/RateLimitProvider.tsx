'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import RateLimitModal from './RateLimitModal';

interface RateLimitContextType {
  triggerWarning: (warningCount?: number, isBanned?: boolean) => void;
  warningCount: number;
  isBanned: boolean;
}

const RateLimitContext = createContext<RateLimitContextType>({
  triggerWarning: () => {},
  warningCount: 0,
  isBanned: false,
});

export function useRateLimit() {
  return useContext(RateLimitContext);
}

export function RateLimitProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [warningCount, setWarningCount] = useState(0);
  const [isBanned, setIsBanned] = useState(false);
  const [retrySeconds, setRetrySeconds] = useState(60);

  // Sync state from localStorage on mount
  useEffect(() => {
    try {
      const storedWarnings = parseInt(localStorage.getItem('gk_ratelimit_warnings') || '0', 10);
      const storedBanned = localStorage.getItem('gk_ratelimit_banned') === 'true';
      if (storedWarnings > 0) setWarningCount(storedWarnings);
      if (storedBanned) {
        setIsBanned(true);
        setIsOpen(true);
      }
    } catch (e) {}
  }, []);

  const triggerWarning = (count?: number, banned?: boolean) => {
    setWarningCount((prev) => {
      const nextCount = typeof count === 'number' ? count : prev + 1;
      const willBan = banned || nextCount > 3;

      try {
        localStorage.setItem('gk_ratelimit_warnings', String(nextCount));
        if (willBan) {
          localStorage.setItem('gk_ratelimit_banned', 'true');
        }
      } catch (e) {}

      if (willBan) {
        setIsBanned(true);
      }
      setIsOpen(true);
      return nextCount;
    });
  };

  // Intercept global fetch on client side
  useEffect(() => {
    const originalFetch = window.fetch;

    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args);

        // Check if response is 429
        if (response.status === 429) {
          const warningsHeader = response.headers.get('X-RateLimit-Warnings');
          const bannedHeader = response.headers.get('X-RateLimit-Banned');
          const count = warningsHeader ? parseInt(warningsHeader, 10) : undefined;
          const banned = bannedHeader === 'true';

          triggerWarning(count, banned);
        }

        return response;
      } catch (err) {
        return Promise.reject(err);
      }
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return (
    <RateLimitContext.Provider value={{ triggerWarning, warningCount, isBanned }}>
      {children}
      <RateLimitModal
        isOpen={isOpen}
        warningCount={warningCount}
        isBanned={isBanned}
        onClose={() => !isBanned && setIsOpen(false)}
        retryAfterSeconds={retrySeconds}
      />
    </RateLimitContext.Provider>
  );
}
