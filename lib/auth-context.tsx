"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { authService, UserProfile } from "@/lib/services/auth-service";

interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PUBLIC_ROUTES = ["/login", "/signup"];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setFirebaseUser(fbUser);
        try {
          const idToken = await fbUser.getIdToken();
          setToken(idToken);
          localStorage.setItem("kisan_auth_token", idToken);

          // Fetch user document from Firestore
          const userDocRef = doc(db, "users", fbUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            const data = userDoc.data();
            setUser({
              user_id: fbUser.uid as any,
              email: fbUser.email || data.email || "",
              full_name: data.name || data.full_name || "Farmer",
              mobile: data.phone || data.mobile || "",
              state: data.state || "Maharashtra",
              district: data.district || "Nashik",
              village: data.village || "",
              preferred_language: data.language || data.preferred_language || "HI",
              crops: data.crops || "Red Onion, Tomato",
              farm_size: data.farmSize || data.farm_size || "5 Acres",
            });
          } else {
            // Create default document if missing
            const newProfile = {
              uid: fbUser.uid,
              name: fbUser.displayName || "Farmer",
              email: fbUser.email || "",
              phone: "",
              village: "",
              district: "Nashik",
              state: "Maharashtra",
              crops: "Red Onion, Tomato",
              farmSize: "5 Acres",
              language: "HI",
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userDocRef, newProfile);
            setUser({
              user_id: fbUser.uid as any,
              email: fbUser.email || "",
              full_name: newProfile.name,
              mobile: newProfile.phone,
              state: newProfile.state,
              district: newProfile.district,
              village: newProfile.village,
              preferred_language: newProfile.language,
              crops: newProfile.crops,
              farm_size: newProfile.farmSize,
            });
          }
        } catch (err) {
          console.error("Firebase auth sync notice:", err);
        }
      } else {
        // Fallback to local session check
        const storedToken = localStorage.getItem("kisan_auth_token");
        if (storedToken) {
          try {
            const res = await authService.getMe();
            setUser(res.user);
            setToken(storedToken);
          } catch {
            setUser(null);
            setToken(null);
          }
        } else {
          setUser(null);
          setToken(null);
        }
        setFirebaseUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isLoading && !user && !PUBLIC_ROUTES.includes(pathname)) {
      router.push("/login");
    }
  }, [isLoading, user, pathname, router]);

  const login = async (email: string, password: string) => {
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await credential.user.getIdToken();
      localStorage.setItem("kisan_auth_token", idToken);
      setToken(idToken);

      const userDocRef = doc(db, "users", credential.user.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        const data = userDoc.data();
        setUser({
          user_id: credential.user.uid as any,
          email: credential.user.email || "",
          full_name: data.name || data.full_name || "Farmer",
          mobile: data.phone || data.mobile || "",
          state: data.state || "Maharashtra",
          district: data.district || "Nashik",
          village: data.village || "",
          preferred_language: data.language || data.preferred_language || "HI",
          crops: data.crops || "Red Onion, Tomato",
          farm_size: data.farmSize || data.farm_size || "5 Acres",
        });
      }
      router.push("/");
    } catch {
      // Fallback login via backend API if Firebase Auth fails or credentials not configured
      const res = await authService.login({ email, password });
      if (res.token && res.user) {
        localStorage.setItem("kisan_auth_token", res.token);
        setToken(res.token);
        setUser(res.user);
        router.push("/");
      }
    }
  };

  const signup = async (data: any) => {
    try {
      const credential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const idToken = await credential.user.getIdToken();
      localStorage.setItem("kisan_auth_token", idToken);
      setToken(idToken);

      const userProfile = {
        uid: credential.user.uid,
        name: data.full_name,
        email: data.email,
        phone: data.mobile || "",
        village: data.village || "",
        district: data.district || "Nashik",
        state: data.state || "Maharashtra",
        crops: data.crops || "Red Onion, Tomato",
        farmSize: data.farm_size || "5 Acres",
        language: data.preferred_language || "HI",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, "users", credential.user.uid), userProfile);

      setUser({
        user_id: credential.user.uid as any,
        email: data.email,
        full_name: data.full_name,
        mobile: data.mobile || "",
        state: data.state || "Maharashtra",
        district: data.district || "Nashik",
        village: data.village || "",
        preferred_language: data.preferred_language || "HI",
        crops: data.crops || "Red Onion, Tomato",
        farm_size: data.farm_size || "5 Acres",
      });

      router.push("/");
    } catch {
      // Fallback signup via backend API
      const res = await authService.signup(data);
      if (res.token && res.user) {
        localStorage.setItem("kisan_auth_token", res.token);
        setToken(res.token);
        setUser(res.user);
        router.push("/");
      }
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore
    }
    await authService.logout();
    localStorage.removeItem("kisan_auth_token");
    setToken(null);
    setUser(null);
    setFirebaseUser(null);
    router.push("/login");
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (firebaseUser) {
      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        await updateDoc(userDocRef, {
          name: data.full_name,
          phone: data.mobile,
          state: data.state,
          district: data.district,
          village: data.village,
          crops: data.crops,
          farmSize: data.farm_size,
          language: data.preferred_language,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error("Firestore update notice:", err);
      }
    }

    const res = await authService.updateProfile(data);
    if (res.user) {
      setUser(res.user);
    }
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, token, isLoading, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
