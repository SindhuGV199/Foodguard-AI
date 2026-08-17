import React, { createContext, useContext, useState, useEffect } from "react";
import { User, getMe, loginUser, registerUser, getProfile, FullProfile } from "../services/api";

interface AuthContextType {
  user: User | null;
  profile: FullProfile | null;
  demoUserId: number | null;
  activeProfileName: string;
  isLoading: boolean;
  login: (e: string, p: string) => Promise<void>;
  register: (n: string, e: string, p: string) => Promise<void>;
  logout: () => void;
  setDemoUser: (id: number | null) => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<FullProfile | null>(null);
  const [demoUserId, setDemoUserId] = useState<number | null>(null); // null means logged in user or guest
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshProfile = async () => {
    try {
      const data = await getProfile();
      setProfile(data.profile);
    } catch (e) {
      setProfile(null);
    }
  };

  useEffect(() => {
    async function initAuth() {
      setIsLoading(true);
      const currentUser = await getMe();
      if (currentUser) {
        setUser(currentUser);
        await refreshProfile();
      }
      setIsLoading(false);
    }
    initAuth();
  }, []);

  const login = async (e: string, p: string) => {
    const res = await loginUser(e, p);
    setUser(res.user);
    setDemoUserId(null);
    await refreshProfile();
  };

  const register = async (n: string, e: string, p: string) => {
    const res = await registerUser(n, e, p);
    setUser(res.user);
    setDemoUserId(null);
    await refreshProfile();
  };

  const logout = () => {
    localStorage.removeItem("foodguard_token");
    setUser(null);
    setProfile(null);
    setDemoUserId(null);
  };

  const setDemoUser = (id: number | null) => {
    setDemoUserId(id);
  };

  let activeProfileName = "Guest Profile";
  if (demoUserId === 1) {
    activeProfileName = "Alex Rivera (Peanut & Milk Allergy, Vegan)";
  } else if (demoUserId === 2) {
    activeProfileName = "Jordan Lee (No Allergies, Balanced)";
  } else if (user) {
    activeProfileName = user.name;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        demoUserId,
        activeProfileName,
        isLoading,
        login,
        register,
        logout,
        setDemoUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
