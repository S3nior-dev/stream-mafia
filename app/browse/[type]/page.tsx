import {notFound} from 'next/navigation';
import Link from 'next/link';
import {discover} from '@/lib/tmdb';
import {withAvailability} from '@/lib/catalog';
import {TitleCard} from '@/components/title-card';
import type {Title,MediaType} from '@/lib/types';

export default async function Browse({params,searchParams}:{
  params:Promise<{type:string}>;searchParams:Promise<{page?:string;genre?:string;sort?:string}>
}) {
  const {type}=await params;
  if(!['movie','tv','anime','all'].includes(type))notFound();
  const query=await searchParams;
  const page=Math.max(1,Math.min(500,Math.floor(Number(query.page)||1)));
  const genre=Number(query.genre)||0;
  const sort=query.sort==='top'?'top':query.sort==='trending'?'trending':'popular';
  let results:Title[];
  if(type==='all') {
    results=(await discover('/trending/all/week',{page})).filter((x:Title)=>x.media_type==='movie'||x.media_type==='tv');
  } else {
    const mode:MediaType=type==='anime'?'tv':type as MediaType;
    if(type==='anime'||genre>0) {
      results=await discover(`/discover/${mode}`,{
        page,sort_by:sort==='top'?'vote_average.desc':'popularity.desc',
        ...(type==='anime'?{with_origin_country:'JP',with_genres:genre?`16,${genre}`:16}:genre?{with_genres:genre}:{}),
        ...(sort==='top'?{ 'vote_count.gte':100 }:{})
      });
    } else {
      const endpoint=sort==='top'?`/${mode}/top_rated`:sort==='trending'?`/trending/${mode}/week`:`/${mode}/popular`;
      results=await discover(endpoint,{page});
    }
    results=await withAvailability(results.map(x=>({...x,media_type:mode})),mode);
  }
  if(type==='all') {
    const [movies,shows]=await Promise.all([
      withAvailability(results.filter(x=>x.media_type==='movie'),'movie'),
      withAvailability(results.filter(x=>x.media_type==='tv'),'tv')
    ]);
    const available=new Set([...movies,...shows].filter(x=>x.available).map(x=>`${x.media_type}-${x.id}`));
    results=results.map(x=>({...x,available:available.has(`${x.media_type}-${x.id}`)}));
  }
  function href(n:number) {
    const p=new URLSearchParams({page:String(n)});
    if(genre)p.set('genre',String(genre));
    if(sort!=='popular')p.set('sort',sort);
    return `/browse/${type}?${p}`;
  }
  const title=type==='movie'?'Movies':type==='tv'?'TV shows':type==='anime'?'Anime':'Trending';
  return <main className="wrap min-h-[65vh] py-8 sm:py-12">
    <p className="admin-label mb-3">Explore Stream Mafia</p>
    <h1 className="display mb-6 text-3xl font-extrabold sm:text-4xl">{title}{genre?' · Genre collection':''}</h1>
    {type!=='all'&&<form className="mb-6 flex flex-wrap gap-3">
      {genre>0&&<input type="hidden" name="genre" value={genre}/>}
      <label className="text-sm text-zinc-300">Sort
        <select name="sort" defaultValue={sort} className="input ml-2 w-auto">
          <option value="popular">Popular</option><option value="top">Top rated</option><option value="trending">Trending</option>
        </select>
      </label>
      <button className="btn btn-secondary">Apply</button>
    </form>}
    {results.length?<div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-4 md:grid-cols-5 lg:grid-cols-6">
      {results.map(x=><TitleCard key={`${x.media_type}-${x.id}`} item={x}/>)}
    </div>:<p className="text-zinc-400">No titles are available for this collection.</p>}
    <nav aria-label="Collection pages" className="mt-8 flex items-center gap-4">
      {page>1&&<Link className="btn btn-secondary" href={href(page-1)}>Previous</Link>}
      <span className="text-sm text-zinc-400">Page {page}</span>
      {results.length>=20&&page<500&&<Link className="btn btn-secondary" href={href(page+1)}>Next</Link>}
    </nav>
  </main>;
}
