'use client';
import {useRef} from 'react';
import Link from 'next/link';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import {TitleCard} from './title-card';
import type {Title} from '@/lib/types';

export function TitleRail({title,items,href}:{title:string;items:Title[];href?:string}) {
  const ref=useRef<HTMLDivElement>(null);
  if(!items.length)return null;
  return <section className="mb-10">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="display text-xl font-bold sm:text-2xl">{title}</h2>
      <div className="flex items-center gap-2">
        {href&&<Link href={href} prefetch={false} className="mr-1 whitespace-nowrap text-sm text-zinc-300 hover:text-white">Browse more</Link>}
        <button aria-label={`Scroll ${title} left`} onClick={()=>ref.current?.scrollBy({left:-650,behavior:'smooth'})} className="hidden rounded-full bg-white/10 p-2 hover:bg-white/20 sm:block"><ChevronLeft size={18}/></button>
        <button aria-label={`Scroll ${title} right`} onClick={()=>ref.current?.scrollBy({left:650,behavior:'smooth'})} className="hidden rounded-full bg-white/10 p-2 hover:bg-white/20 sm:block"><ChevronRight size={18}/></button>
      </div>
    </div>
    <div ref={ref} className="rail flex gap-3 overflow-x-auto pb-3 sm:gap-4">
      {items.map(x=><TitleCard key={`${x.media_type||'movie'}-${x.id}`} item={x} rail/>)}
    </div>
  </section>;
}
