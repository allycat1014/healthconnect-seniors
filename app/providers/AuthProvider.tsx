"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { firebaseAuth, firebaseConfigured, firestore } from "../lib/firebase";
import type { PlatformUser, UserRole } from "../types/platform";

type AuthContextValue = {
  user: PlatformUser | null;
  loading: boolean;
  firebaseReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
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
  const [authError,setAuthError]=useState("");

  useEffect(()=>{
    const cached=window.localStorage.getItem("hc-demo-user");
    let demoUser:PlatformUser|null=null;
    if(cached){
      try{demoUser=JSON.parse(cached) as PlatformUser;setUser(demoUser)}
      catch{window.localStorage.removeItem("hc-demo-user")}
    }
    if(!firebaseAuth){setLoading(false);return;}
    return onAuthStateChanged(firebaseAuth,async authUser=>{
      if(!authUser){if(!demoUser)setUser(null);setLoading(false);return;}
      let role:UserRole="senior"; let name=authUser.displayName||"HealthConnect Member";
      try{
        if(firestore){
          const profile=await getDoc(doc(firestore,"users",authUser.uid));
          if(profile.exists()){role=profile.data().role as UserRole;name=profile.data().name||name;}
        }
        setAuthError("");
      }catch{
        setAuthError("You are signed in, but we could not load your profile. Your saved tools may be temporarily unavailable.");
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
  const signup=async(name:string,email:string,password:string)=>{
    if(!firebaseAuth||!firestore) throw new Error("Firebase is not configured yet. Please use a demo account.");
    const credential=await createUserWithEmailAndPassword(firebaseAuth,email,password);
    await updateProfile(credential.user,{displayName:name});
    await setDoc(doc(firestore,"users",credential.user.uid),{
      name,
      email:credential.user.email,
      role:"senior",
      createdAt:serverTimestamp(),
    });
    setUser({uid:credential.user.uid,email:credential.user.email||email,name,role:"senior"});
  };
  const logout=async()=>{window.localStorage.removeItem("hc-demo-user");if(firebaseAuth)await signOut(firebaseAuth);setUser(null)};
  return <AuthContext.Provider value={{user,loading,login,signup,logout,firebaseReady:firebaseConfigured}}>
    {authError&&<div className="form-error global-auth-error" role="alert">{authError}</div>}
    {children}
  </AuthContext.Provider>;
}

export function useAuth(){
  const value=useContext(AuthContext);
  if(!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
