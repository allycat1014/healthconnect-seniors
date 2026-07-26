"use client";

import { useEffect, useState } from "react";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { firestore } from "../lib/firebase";
import { useAuth } from "../providers/AuthProvider";

export function useCloudCollection<T extends { id: string }>(name:string, seed:T[], scope:"user"|"shared"="user"){
  const {user}=useAuth();
  const key=scope==="shared"?`hc-shared-${name}`:`hc-${user?.uid||"guest"}-${name}`;
  const [items,setItems]=useState<T[]>(seed);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");

  useEffect(()=>{
    let active=true;
    (async()=>{
      try{
        const local=window.localStorage.getItem(key);
        if(local&&active)setItems(JSON.parse(local) as T[]);
        if(firestore&&user&&!user.demo){
          const ref=scope==="shared"?collection(firestore,name):collection(firestore,"users",user.uid,name);
          const snap=await getDocs(ref);
          if(!snap.empty&&active)setItems(snap.docs.map(d=>d.data() as T));
        }
      }catch{if(active)setError("We could not load your saved information. Please try again.");}
      finally{if(active)setLoading(false);}
    })();
    return()=>{active=false};
  },[key,name,scope,user]);

  const save=async(next:T[])=>{
    setItems(next);window.localStorage.setItem(key,JSON.stringify(next));
    if(firestore&&user&&!user.demo){
      const db=firestore;
      try{await Promise.all(next.map(item=>scope==="shared"?setDoc(doc(db,name,item.id),item):setDoc(doc(db,"users",user.uid,name,item.id),item)));}
      catch{setError("Saved on this device. Cloud sync will retry when available.");}
    }
  };
  return {items,save,loading,error};
}
