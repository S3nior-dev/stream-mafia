import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {tmdb} from '@/lib/tmdb';
import {img} from '@/lib/types';
import {createClient} from '@/lib/supabase/server';
import {EpisodeBrowser} from '@/components/episode-browser';
import {GenreRecommendations} from '@/components/genre-recommendations';

async function availableEpisodes(id:string,season:number):Promise<number[]> {
  try {
    const db=await createClient();
    const {data}=await db.from('seasons')
      .select('episodes(episode_number,video_servers(is_enabled)),content!inner(tmdb_id,content_type,status)')
      .eq('content.tmdb_id',id).eq('content.content_type','tv').eq('content.status','published')
      .eq('season_number',season).maybeSingle();
    return (data?.episodes||[]).filter((ep:any)=>ep.video_servers?.some((v:any)=>v.is_enabled)).map((ep:any)=>ep.episode_number);
  } catch {return []}
}

async function SeasonEpisodes({id,seasons,selected}:{id:string;seasons:any[];selected:number}) {
  const [season,available]=await Promise.all([
    tmdb<any>(`/tv/${id}/season/${selected}`),availableEpisodes(id,selected)
  ]);
  return <EpisodeBrowser showId={id} seasons={seasons} selected={selected}
    episodes={season?.episodes||[]} available={available}/>;
}

export default async function TvDetail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{season?:string}>}) {
  const {id}=await params;
  const show=await tmdb<any>(`/tv/${id}`);
  if(!show)notFound();
  const seasons=(show.seasons||[]).filter((s:any)=>s.season_number>0);
  const requested=Number((await searchParams).season);
  const selected=seasons.find((s:any)=>s.season_number===requested)?.season_number||seasons[0]?.season_number;
  return <main>
    <section className="relative min-h-[360px] sm:min-h-[500px]">
      <div className="absolute inset-0 backdrop" style={{backgroundImage:show.backdrop_path?`url(${img(show.backdrop_path,'w1280')})`:undefined}}/>
      <div className="absolute inset-0 bg-gradient-to-t from-[#090a0d] via-[#090a0d]/75 to-black/10"/>
      <div className="wrap relative flex min-h-[360px] items-end pb-8 pt-16 sm:min-h-[500px] sm:pb-14">
        <div className="max-w-2xl">
          <p className="admin-label mb-3">Series · {show.first_air_date?.slice(0,4)} · ★ {show.vote_average?.toFixed(1)}</p>
          <h1 className="display mb-4 text-3xl font-extrabold sm:text-6xl">{show.name}</h1>
          <p className="mb-4 line-clamp-4 leading-6 text-zinc-200">{show.overview}</p>
          <p className="text-sm text-zinc-300">{show.genres?.map((g:any)=>g.name).join(' · ')} · {show.number_of_seasons} seasons</p>
        </div>
      </div>
    </section>
    <div className="wrap py-8" id="episodes">
      {selected&&<Suspense key={selected} fallback={<div className="h-40 animate-pulse rounded bg-panel" aria-label="Loading episodes"/>}>
        <SeasonEpisodes id={id} seasons={seasons} selected={selected}/>
      </Suspense>}
    </div>
    <div className="wrap pt-6">
      <Suspense fallback={<div className="mb-10 h-48 animate-pulse rounded bg-panel"/>}>
        <GenreRecommendations genre={show.genres?.[0]?.id} type="tv" exclude={Number(id)}/>
      </Suspense>
    </div>
  </main>;
}
