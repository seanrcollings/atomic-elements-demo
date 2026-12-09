import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { DismissableBanner, Flex } from "@atomicjolt/atomic-elements";

// Atomic Elements has no toast component, so this stacks DismissableBanners
// in a fixed corner and auto-dismisses them.

type Variant = "info" | "success" | "warning" | "error";

interface Notice {
  id: number;
  variant: Variant;
  message: ReactNode;
}

const ICONS = {
  info: "info",
  success: "check_circle",
  warning: "warning",
  error: "error",
} as const;

type Notify = (message: ReactNode, variant?: Variant) => void;

const NotifyContext = createContext<Notify>(() => {});

export function useNotify(): Notify {
  return useContext(NotifyContext);
}

let nextId = 1;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([]);

  const dismiss = useCallback((id: number) => {
    setNotices((all) => all.filter((n) => n.id !== id));
  }, []);

  const notify = useCallback<Notify>(
    (message, variant = "info") => {
      const id = nextId++;
      setNotices((all) => [...all, { id, variant, message }]);
      setTimeout(() => dismiss(id), 5000);
    },
    [dismiss],
  );

  const value = useMemo(() => notify, [notify]);

  return (
    <NotifyContext.Provider value={value}>
      {children}
      <Flex
        $direction="column"
        $gap="2"
        $position="fixed"
        $bottom="16px"
        $right="16px"
        $width="380px"
        role="status"
        aria-live="polite"
        style={{ zIndex: 1000 }}
      >
        {notices.map((n) => (
          <DismissableBanner
            key={n.id}
            variant={n.variant}
            icon={ICONS[n.variant]}
            onDismiss={() => dismiss(n.id)}
          >
            {n.message}
          </DismissableBanner>
        ))}
      </Flex>
    </NotifyContext.Provider>
  );
}
