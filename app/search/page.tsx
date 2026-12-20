import {Search as SearchIcon} from 'lucide-react';
import {searchTmdb} from './searcher';
import {TitleCard} from '@/components/title-card';
import {SearchNavigation} from '@/components/search-navigation';

export default async function Search({searchParams}:{searchParams:Promise<{q?:string}>}) {
  const q=(await searchParams).q?.trim()||'';
  const results=await searchTmdb(q);
  return <main className="wrap min-h-[65vh] py-6 sm:py-12">
    <SearchNavigation/>
    <h1 className="display mb-5 text-3xl font-extrabold sm:text-4xl">Search</h1>
    <form action="/search" className="mb-8 flex max-w-2xl gap-2">
      <input name="q" defaultValue={q} aria-label="Search movies, shows and anime"
        placeholder="Movies, shows, anime..." className="input min-w-0"/>
      <button type="submit" className="btn shrink-0" aria-label="Search"><SearchIcon size={19}/><span className="hidden sm:inline">Search</span></button>
    </form>
    {q&&!results.length?<p className="text-zinc-400">No matching titles found.</p>:
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-4 md:grid-cols-5 lg:grid-cols-6">
        {results.map((x:any)=><TitleCard key={`${x.media_type}-${x.id}`} item={x}/>)}
      </div>}
  </main>;
}
