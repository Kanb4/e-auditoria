import { ClerkProvider, useAuth, useUser } from "@clerk/clerk-react";
import { type ReactNode, createContext, useContext, useEffect, useState } from "react";

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

interface AuthContextType {
  isLoaded: boolean;
  isSignedIn: boolean | null;
  userId: string | null;
  user: any;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used within AuthProvider");
  return ctx;
}

function AuthProviderInner({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, userId, signOut } = useAuth();
  const { user } = useUser();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isLoaded) setReady(true);
  }, [isLoaded]);

  return (
    <AuthContext.Provider
      value={{
        isLoaded: ready,
        isSignedIn: isSignedIn ?? false,
        userId: userId ?? null,
        user,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  if (!PUBLISHABLE_KEY) {
    return (
      <AuthContext.Provider
        value={{
          isLoaded: true,
          isSignedIn: false,
          userId: null,
          user: null,
          signOut: () => {},
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }

  return (
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      appearance={{
        elements: {
          formButtonPrimary: "bg-emerald-600 hover:bg-emerald-700",
          card: "shadow-xl",
        },
      }}
    >
      <AuthProviderInner>{children}</AuthProviderInner>
    </ClerkProvider>
  );
}