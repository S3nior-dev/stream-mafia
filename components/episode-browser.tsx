'use client';
import {useState,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {Play,Search} from 'lucide-react';
import {img} from '@/lib/types';

type Episode={id:number;episode_number:number;name:string;overview?:string;still_path?:string|null};
type Season={season_number:number;name:string};
export function EpisodeBrowser({showId,seasons,selected,episodes,available}:{
  showId:string;seasons:Season[];selected:number;episodes:Episode[];available:number[];
}) {
  const router=useRouter();
  const [pending,startTransition]=useTransition();
  const [query,setQuery]=useState('');
  const [limit,setLimit]=useState(2);
  const playable=new Set(available);
  const matches=query?episodes.filter(ep=>ep.episode_number===Number(query)):episodes;
  return <section>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 className="display text-2xl font-bold">Episodes</h2>
      <select aria-label="Select season" value={selected} disabled={pending}
        onChange={e=>startTransition(()=>router.push(`/tv/${showId}?season=${e.target.value}#episodes`,{scroll:false}))}
        className="input w-auto">
        {seasons.map(s=><option key={s.season_number} value={s.season_number}>{s.name||`Season ${s.season_number}`}</option>)}
      </select>
    </div>
    <label className="relative mb-5 block max-w-xs">
      <Search size={17} className="absolute left-3 top-3.5 text-zinc-400"/>
      <input type="search" inputMode="numeric" pattern="[0-9]*" placeholder="Find episode number"
        aria-label="Find episode by number" value={query}
        onChange={e=>{setQuery(e.target.value.replace(/\D/g,''));setLimit(2)}}
        className="input pl-10"/>
    </label>
    <div className="grid gap-3">
      {matches.slice(0,limit).map(ep=><article key={ep.id} className="flex items-center gap-3 rounded-lg bg-panel p-3 sm:gap-4">
        <div className="relative aspect-video w-[92px] shrink-0 overflow-hidden rounded bg-[#191b20] sm:w-40">
          <Image src={img(ep.still_path)} alt="" fill sizes="(max-width: 639px) 92px, 160px" className="object-cover"/>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold sm:text-base">{ep.episode_number}. {ep.name}</p>
          <p className="line-clamp-2 text-xs text-zinc-400 sm:text-sm">{ep.overview}</p>
        </div>
        {playable.has(ep.episode_number)
          ?<Link prefetch={false} className="btn shrink-0" aria-label={`Play episode ${ep.episode_number}`}
              href={`/watch/tv/${showId}?season=${selected}&episode=${ep.episode_number}`}><Play size={16}/><span className="hidden sm:inline">Play</span></Link>
          :<span className="text-xs text-zinc-500">Unavailable</span>}
      </article>)}
      {!matches.length&&<p className="text-sm text-zinc-400">No episode with that number in this season.</p>}
    </div>
    {!query&&matches.length>2&&<button className="btn btn-secondary mt-4"
      onClick={()=>setLimit(limit>=matches.length?2:Math.min(limit+20,matches.length))}>
      {limit>=matches.length?'Show less':'View more episodes'}
    </button>}
  </section>;
}
