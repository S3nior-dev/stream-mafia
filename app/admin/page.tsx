import Link from 'next/link';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {AdminImporter} from '@/components/admin-importer';
import {EpisodeSourceManager} from '@/components/episode-source-manager';

export default async function Admin({searchParams}:{searchParams:Promise<{content?:string}>}){
 const db=await createClient();
 const{data:{user}}=await db.auth.getUser();
 if(!user)redirect('/login');
 const{data:profile}=await db.from('profiles').select('role,account_status').eq('id',user.id).single();
 if(profile?.role!=='admin'||profile.account_status!=='active')redirect('/');
 const params=await searchParams;
 const [{count:users},{count:contents},{count:videos},{data:rows}]=await Promise.all([
  db.from('profiles').select('*',{count:'exact',head:true}),
  db.from('content').select('*',{count:'exact',head:true}),
  db.from('video_servers').select('*',{count:'exact',head:true}),
  db.from('content').select('id,title,content_type,status,tmdb_id').order('created_at',{ascending:false}).limit(8)
 ]);
 let selected:any=null;
 if(params.content){const{data}=await db.from('content').select('id,title,content_type,status,video_servers(id,server_name,embed_url,is_default,is_enabled,display_order),seasons(id,season_number,name,episodes(id,episode_number,name,video_servers(id,server_name,embed_url,is_default,is_enabled,display_order)))').eq('id',params.content).maybeSingle();selected=data}
 return <main className="wrap min-h-[70vh] py-12">
  <div className="mb-10 flex items-end justify-between"><div><p className="admin-label mb-2">Stream Mafia control room</p><h1 className="display text-4xl font-extrabold">Admin</h1></div><Link className="btn btn-secondary" href="/">View site</Link></div>
  <div className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-4">{[['Users',users],['Titles',contents],['Video sources',videos],['Status','Ready']].map(([name,value])=><div key={String(name)} className="rounded-lg border border-white/10 bg-panel p-5"><p className="text-sm text-zinc-400">{name}</p><p className="display mt-2 text-3xl font-bold">{value??0}</p></div>)}</div>
  <div className="grid gap-10 lg:grid-cols-[1.2fr_.8fr]"><section className="rounded-xl border border-white/10 bg-[#0d0e12] p-6"><p className="admin-label mb-3">Content management</p><h2 className="display mb-5 text-2xl font-bold">Import from TMDB</h2><AdminImporter contentId={selected?.content_type==='movie'?selected.id:undefined}/>{selected?.content_type==='tv'&&<EpisodeSourceManager seasons={selected.seasons||[]}/>}</section><section><p className="admin-label mb-3">Library</p><h2 className="display mb-5 text-2xl font-bold">Recently added</h2><Link className="mb-3 inline-flex btn btn-secondary" href="/admin/content">Open content library</Link><div className="grid gap-2">{rows?.map(x=><Link key={x.id} href={`/admin?content=${x.id}`} className="flex justify-between gap-3 rounded bg-panel p-4 hover:bg-white/10"><span className="truncate">{x.title}</span><span className="text-xs text-zinc-400">{x.content_type} · {x.status}</span></Link>)}</div></section></div>
  {selected?.content_type==='movie'&&<section className="mt-8 rounded-xl border border-white/10 p-6"><p className="admin-label mb-2">Current sources · {selected.title}</p>{selected.video_servers?.length?<div className="grid gap-2">{selected.video_servers.map((src:any)=><div key={src.id} className="flex items-center justify-between gap-4 rounded bg-panel p-3 text-sm"><span className="truncate">{src.server_name} · {src.embed_url}</span><span className={src.is_enabled?'text-emerald-300':'text-zinc-500'}>{src.is_enabled?'Enabled':'Disabled'}</span></div>)}</div>:<p className="text-sm text-zinc-400">No video servers saved yet.</p>}</section>}
  <section className="mt-12 rounded-xl border border-white/10 p-6"><p className="admin-label mb-3">Provider allowlist</p><p className="text-sm text-zinc-300">Video sources only play from administrator-approved HTTPS domains.</p><Link href="/admin/settings" className="btn btn-secondary mt-4">Manage trusted domains</Link></section>
 </main>
}
