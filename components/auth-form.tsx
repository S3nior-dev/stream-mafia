'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {createClient} from '@/lib/supabase/browser';
import Link from 'next/link';

export function AuthForm({mode}:{mode:'login'|'register'}){
 const router=useRouter();
 const[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();setBusy(true);setError('');
  try{
   const form=new FormData(e.currentTarget),supabase=createClient();
   const email=String(form.get('email')),password=String(form.get('password'));
   if(mode==='register'){
    const{error}=await supabase.auth.signUp({email,password,options:{data:{username:String(form.get('username'))},emailRedirectTo:`${location.origin}/auth/callback`}});
    if(error)throw error;setError('Check your email to confirm your account.');
   }else{
    const{error}=await supabase.auth.signInWithPassword({email,password});
    if(error)throw error;router.push('/');
   }
  }catch(err){setError(err instanceof Error?err.message:'Unable to authenticate')}finally{setBusy(false)}
 }
 return <form onSubmit={submit} className="grid gap-4">
  {mode==='register'&&<label className="text-sm">Username<input required minLength={3} name="username" className="input mt-2"/></label>}
  <label className="text-sm">Email<input required type="email" name="email" className="input mt-2"/></label>
  <label className="text-sm">Password<input required minLength={8} type="password" name="password" className="input mt-2"/></label>
  <button className="btn w-full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}</button>
  {error&&<p role="status" className="text-sm text-red-300">{error}</p>}
  <p className="text-sm text-zinc-400">{mode==='login'?<>New here? <Link className="text-white underline" href="/register">Create account</Link> · <Link className="text-white underline" href="/forgot-password">Forgot password?</Link></>:<>Already registered? <Link className="text-white underline" href="/login">Sign in</Link></>}</p>
 </form>
}
