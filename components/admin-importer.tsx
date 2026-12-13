'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {Search,Download,PlusCircle,LoaderCircle,CheckCircle2} from 'lucide-react';
import {importTitle,searchTitles,addSource} from '@/app/admin/actions';

type Result={id:number;media_type:'movie'|'tv';title?:string;name?:string;release_date?:string;first_air_date?:string;vote_average?:number;overview?:string};
export function AdminImporter({contentId}:{contentId?:string}){
 const router=useRouter();
 const[results,setResults]=useState<Result[]>([]),[selected,setSelected]=useState<Result|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 async function search(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMessage('');try{const r=await searchTitles(new FormData(e.currentTarget));setResults(r.results as Result[])}catch(err){setMessage(err instanceof Error?err.message:'TMDB search failed')}finally{setBusy(false)}}
 async function confirmImport(){if(!selected)return;setBusy(true);setMessage('');try{const r=await importTitle(selected.id,selected.media_type);router.push(`/admin?content=${encodeURIComponent(r.id)}`)}catch(err){setMessage(err instanceof Error?err.message:'Import failed')}finally{setBusy(false)}}
 async function source(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMessage('');try{await addSource(new FormData(e.currentTarget));setMessage('Video source saved.');e.currentTarget.reset()}catch(err){setMessage(err instanceof Error?err.message:'Could not save source')}finally{setBusy(false)}}
 return <div className="grid gap-8">
  <form onSubmit={search} className="flex flex-wrap gap-3"><input className="input min-w-60 flex-1" name="q" placeholder="Search TMDB titles" required/><select name="kind" className="input w-auto"><option value="multi">All types</option><option value="movie">Movies</option><option value="tv">TV shows</option></select><button className="btn" disabled={busy}><Search size={17}/> Search</button></form>
  {message&&<p role="status" className="text-sm text-emerald-300">{message}</p>}{busy&&<LoaderCircle className="animate-spin"/>}
  {selected&&<article className="rounded-lg border border-accent/50 bg-panel p-5"><p className="admin-label mb-2">Confirm TMDB import</p><h3 className="text-xl font-bold">{selected.title||selected.name}</h3><p className="my-3 text-sm text-zinc-400">{selected.media_type} · {(selected.release_date||selected.first_air_date||'').slice(0,4)} · ★ {selected.vote_average?.toFixed(1)}</p><p className="mb-4 line-clamp-4 text-sm leading-6 text-zinc-300">{selected.overview}</p><button className="btn" onClick={confirmImport} disabled={busy}><CheckCircle2 size={16}/> Confirm and import</button><button className="ml-3 text-sm text-zinc-400" onClick={()=>setSelected(null)}>Cancel</button></article>}
  <div className="grid gap-2">{results.map(x=><article key={`${x.media_type}-${x.id}`} className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-panel p-4"><div><p className="font-semibold">{x.title||x.name}</p><p className="text-sm text-zinc-400">{x.media_type} · {(x.release_date||x.first_air_date||'').slice(0,4)} · ★ {x.vote_average?.toFixed(1)}</p></div><button className="btn" disabled={busy} onClick={()=>setSelected(x)}><Download size={16}/> Preview</button></article>)}</div>
  {contentId&&<form onSubmit={source} className="grid gap-3 rounded-lg border border-white/10 p-5"><h3 className="font-bold">Add movie video server</h3><input type="hidden" name="owner" value={contentId}/><label className="text-sm">Server name<input required name="server" className="input mt-2" placeholder="Server 1"/></label><label className="text-sm">HTTPS embed URL<input required type="url" name="url" className="input mt-2" placeholder="https://video.example/embed/…"/></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_default"/> Set as default server</label><button className="btn w-fit" disabled={busy}><PlusCircle size={16}/> Save source</button></form>}
 </div>
}
