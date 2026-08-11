"use client";

import { useEffect, useRef, useState } from "react";
import { collection, deleteDoc, doc, getDocs, setDoc } from "firebase/firestore";
import { firestore } from "../lib/firebase";
import { useAuth } from "../providers/AuthProvider";

export function useCloudCollection<T extends { id: string }>(name:string, seed:T[], scope:"user"|"shared"="user", ownerUid?:string){
  const {user}=useAuth();
  const profileUid=ownerUid||user?.uid||"guest";
  const key=scope==="shared"?`hc-shared-${name}`:`hc-${profileUid}-${name}`;
  const seedRef=useRef(seed);
  const [items,setItems]=useState<T[]>(seed);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");

  useEffect(()=>{
    let active=true;
    (async()=>{
      try{
        setLoading(true);setError("");
        const local=window.localStorage.getItem(key);
        if((!user||user.demo)&&local&&active)setItems(JSON.parse(local) as T[]);
        if(firestore&&user&&!user.demo){
          const ref=scope==="shared"?collection(firestore,name):collection(firestore,"users",profileUid,name);
          const snap=await getDocs(ref);
          if(active)setItems(snap.empty?(scope==="shared"?seedRef.current:[]):snap.docs.map(d=>({id:d.id,...d.data()} as T)));
        }
      }catch{if(active)setError("We could not load your saved information. Please try again.");}
      finally{if(active)setLoading(false);}
    })();
    return()=>{active=false};
  },[key,name,profileUid,scope,user]);

  const save=async(next:T[])=>{
    const previous=items;setItems(next);setError("");setSaving(true);
    if(!user||user.demo)window.localStorage.setItem(key,JSON.stringify(next));
    if(firestore&&user&&!user.demo){
      const db=firestore;
      const removed=items.filter(existing=>!next.some(item=>item.id===existing.id));
      try{await Promise.all([
        ...next.map(item=>scope==="shared"?setDoc(doc(db,name,item.id),item):setDoc(doc(db,"users",profileUid,name,item.id),item)),
        ...removed.map(item=>scope==="shared"?deleteDoc(doc(db,name,item.id)):deleteDoc(doc(db,"users",profileUid,name,item.id)))
      ]);}
      catch{
        setItems(previous);
        setError("We could not save this information. Please check your connection and try again.");
        setSaving(false);
        throw new Error("Firestore save failed");
      }
    }
    setSaving(false);
  };
  return {items,save,loading,saving,error};
}
