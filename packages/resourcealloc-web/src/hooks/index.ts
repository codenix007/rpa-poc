import { useState, useEffect, useCallback } from 'react';
import type { AxiosResponse } from 'axios';

export function useFetch<T>(fn:()=>Promise<AxiosResponse<T>>, deps:unknown[]=[]) {
  const [data,setData]=useState<T|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState<string|null>(null);
  const load=useCallback(async()=>{
    setLoading(true);setError(null);
    try{setData((await fn()).data);}catch(e){setError((e as Error).message);}
    finally{setLoading(false);}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },deps);
  useEffect(()=>{load();},[load]);
  return {data,loading,error,reload:load};
}
