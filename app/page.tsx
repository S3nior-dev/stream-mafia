import Link from 'next/link';
import {Play,Info,ShieldCheck} from 'lucide-react';
import {discover} from '@/lib/tmdb';
import {withAvailability} from '@/lib/catalog';
import {TitleRail} from '@/components/title-rail';
import {createClient} from '@/lib/supabase/server';
import {img,label,type Title} from '@/lib/types';

async function featuredTitle():Promise<Title|null> {
  try {
    const db=await createClient();
    const {data}=await db.from('homepage_featured')
      .select('content:content(tmdb_id,content_type,title,overview,poster_path,backdrop_path,release_date,rating)')
      .order('display_order').limit(1).maybeSingle();
    const item=data?.content as any;
    return item?{...item,id:Number(item.tmdb_id),media_type:item.content_type,vote_average:Number(item.rating)}:null;
  } catch {return null}
}

export default async function Home() {
  const [trend,movies,shows,top,featured]=await Promise.all([
    discover('/trending/all/week'),discover('/movie/popular'),discover('/tv/popular'),
    discover('/movie/top_rated'),featuredTitle()
  ]);
  const [trendMovies,trendShows,m,s,t]=await Promise.all([
    withAvailability(trend.filter((x:Title)=>x.media_type==='movie'),'movie'),
    withAvailability(trend.filter((x:Title)=>x.media_type==='tv'),'tv'),
    withAvailability(movies,'movie'),withAvailability(shows,'tv'),withAvailability(top,'movie')
  ]);
  const byKey=new Map<string,Title>([...trendMovies,...trendShows].map(x=>[`${x.media_type}-${x.id}`,x] as const));
  const trending:Title[]=trend.map((x:Title)=>byKey.get(`${x.media_type}-${x.id}`)).filter(Boolean).slice(0,14) as Title[];
  const selected:Title=featured||trending.find(x=>x.backdrop_path)||m[0]||s[0]||
    {id:0,title:'Stories worth staying in for',overview:'Discover your next favorite movie, series, or anime.',media_type:'movie' as const};
  const detail=selected.id?`/${selected.media_type||'movie'}/${selected.id}`:'/browse/movie';
  const canPlay=selected.available&&selected.media_type==='movie';
  return <main>
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 backdrop" style={{backgroundImage:selected.backdrop_path?`url(${img(selected.backdrop_path,'w1280')})`:undefined}}/>
      <div className="absolute inset-0 bg-gradient-to-r from-[#090a0d] via-[#090a0d]/60 to-transparent"/>
      <div className="absolute inset-0 bg-gradient-to-t from-[#090a0d] via-transparent to-black/20"/>
      <div className="wrap relative flex min-h-[370px] items-end pb-8 pt-16 sm:min-h-[610px] sm:pb-16 sm:pt-24">
        <div className="max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[.16em] text-red-300">Stream Mafia · Discover</p>
          <h1 className="display mb-3 text-3xl font-extrabold leading-tight sm:text-6xl">{label(selected)}</h1>
          <div className="mb-3 flex gap-3 text-sm text-zinc-300">
            <span>{(selected.release_date||selected.first_air_date||'').slice(0,4)}</span>
            {selected.vote_average?<span>★ {selected.vote_average.toFixed(1)}</span>:null}
            {selected.available&&<span className="flex items-center gap-1 text-emerald-300"><ShieldCheck size={14}/> Ready to watch</span>}
          </div>
          <p className="mb-5 line-clamp-3 max-w-xl text-sm leading-6 text-zinc-200 sm:mb-7 sm:text-base sm:leading-7">{selected.overview}</p>
          <div className="flex gap-3">
            <Link prefetch={false} className="btn" href={canPlay?`/watch/movie/${selected.id}`:detail}>
              <Play size={18} fill="currentColor"/>{canPlay?'Watch now':'Explore title'}
            </Link>
            {selected.id>0&&<Link prefetch={false} className="btn btn-secondary" href={detail}><Info size={18}/> More info</Link>}
          </div>
        </div>
      </div>
    </section>
    <div className="wrap">
      <TitleRail title="Trending this week" items={trending} href="/browse/all"/>
      <TitleRail title="Popular movies" items={m} href="/browse/movie"/>
      <TitleRail title="Popular series" items={s} href="/browse/tv"/>
      <TitleRail title="Top rated films" items={t} href="/browse/movie?sort=top"/>
    </div>
  </main>;
}
