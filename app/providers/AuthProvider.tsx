"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { firebaseAuth, firebaseConfigured, firestore } from "../lib/firebase";
import type { PlatformUser, UserRole } from "../types/platform";

type AuthContextValue = {
  user: PlatformUser | null;
  loading: boolean;
  firebaseReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const demoAccounts: Record<string, { password: string; user: PlatformUser }> = {
  "senior@healthconnect.demo": { password: "Senior123!", user: { uid:"demo-senior",name:"Margaret Reed",email:"senior@healthconnect.demo",role:"senior",demo:true } },
  "volunteer@healthconnect.demo": { password: "Volunteer123!", user: { uid:"demo-volunteer",name:"Maya Patel",email:"volunteer@healthconnect.demo",role:"volunteer",demo:true } },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,setUser]=useState<PlatformUser|null>(null);
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    const cached=window.localStorage.getItem("hc-demo-user");
    if(cached) setUser(JSON.parse(cached) as PlatformUser);
    if(!firebaseAuth){setLoading(false);return;}
    return onAuthStateChanged(firebaseAuth,async authUser=>{
      if(!authUser){setLoading(false);return;}
      let role:UserRole="senior"; let name=authUser.displayName||"HealthConnect Member";
      if(firestore){
        const profile=await getDoc(doc(firestore,"users",authUser.uid));
        if(profile.exists()){role=profile.data().role as UserRole;name=profile.data().name||name;}
      }
      setUser({uid:authUser.uid,email:authUser.email||"",name,role});setLoading(false);
    });
  },[]);

  const login=async(email:string,password:string)=>{
    const demo=demoAccounts[email.toLowerCase()];
    if(demo){
      if(password!==demo.password) throw new Error("That demo password does not match.");
      setUser(demo.user);window.localStorage.setItem("hc-demo-user",JSON.stringify(demo.user));return;
    }
    if(!firebaseAuth) throw new Error("Firebase is not configured yet. Please use a demo account.");
    await signInWithEmailAndPassword(firebaseAuth,email,password);
  };
  const logout=async()=>{window.localStorage.removeItem("hc-demo-user");if(firebaseAuth)await signOut(firebaseAuth);setUser(null)};
  return <AuthContext.Provider value={{user,loading,login,logout,firebaseReady:firebaseConfigured}}>{children}</AuthContext.Provider>;
}

export function useAuth(){
  const value=useContext(AuthContext);
  if(!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
