'use client';
import {useRef,useState} from 'react';
import Link from 'next/link';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import {TitleCard} from './title-card';
import type {Title} from '@/lib/types';

export function TitleRail({title,items,href,mobileGrid=false}:{title:string;items:Title[];href?:string;mobileGrid?:boolean}) {
  const ref=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(4);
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
    <div ref={ref} className={mobileGrid?'rail grid grid-cols-2 gap-x-3 gap-y-5 pb-3 sm:flex sm:gap-4 sm:overflow-x-auto':'rail flex gap-3 overflow-x-auto pb-3 sm:gap-4'}>
      {items.map((x,i)=><TitleCard key={`${x.media_type||'movie'}-${x.id}`} item={x} rail mobileGrid={mobileGrid} hiddenOnMobile={mobileGrid&&i>=visible}/>)}
    </div>
    {mobileGrid&&items.length>visible&&<button className="btn btn-secondary mt-3 sm:hidden"
      onClick={()=>setVisible(n=>n+4)}>View more</button>}
  </section>;
}
