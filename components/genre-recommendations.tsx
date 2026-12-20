import {discover} from '@/lib/tmdb';
import {withAvailability} from '@/lib/catalog';
import {TitleRail} from './title-rail';
import type {MediaType,Title} from '@/lib/types';

export async function GenreRecommendations({genre,type,exclude}:{genre?:number;type:MediaType;exclude:number}) {
  if(!genre)return null;
  const results:Title[]=await discover(`/discover/${type}`,{with_genres:genre,sort_by:'popularity.desc'});
  const items=await withAvailability(results.filter(x=>x.id!==exclude),type);
  return <TitleRail title={type==='movie'?'More movies like this':'More shows like this'} items={items} mobileGrid
    href={`/browse/${type}?genre=${genre}`}/>;
}
