import 'server-only';
import {createClient} from '@/lib/supabase/server';
import type {Title,MediaType} from './types';

export async function withAvailability(list:Title[],kind:MediaType):Promise<Title[]> {
  if(!list.length)return [];
  let ids=new Set<number>();
  try {
    const db=await createClient();
    // Join only titles with enabled sources. Avoid returning entire season catalogs.
    const relation=kind==='movie'?'tmdb_id,video_servers!inner(id)':'tmdb_id,seasons!inner(episodes!inner(video_servers!inner(id)))';
    const sourceFilter=kind==='movie'?'video_servers.is_enabled':'seasons.episodes.video_servers.is_enabled';
    const {data,error}=await db.from('content').select(relation)
      .eq('content_type',kind).eq('status','published').eq(sourceFilter,true).in('tmdb_id',list.map(x=>x.id));
    if(!error)ids=new Set((data||[]).map((row:any)=>Number(row.tmdb_id)));
  } catch {}
  return list.map(x=>({...x,media_type:kind,available:ids.has(x.id)}));
}
