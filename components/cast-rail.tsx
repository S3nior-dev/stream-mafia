'use client';
import {useState} from 'react';
import Image from 'next/image';
import {img} from '@/lib/types';

type CastMember={id:number;name:string;character?:string;profile_path?:string|null};
export function CastRail({cast}:{cast:CastMember[]}) {
  const [expanded,setExpanded]=useState(false);
  if(!cast.length)return null;
  return <section className="wrap py-8 sm:py-10">
    <div className="mb-5 flex items-center justify-between gap-3">
      <h2 className="display text-xl font-bold sm:text-2xl">Cast</h2>
      {cast.length>12&&<button onClick={()=>setExpanded(!expanded)} className="text-sm text-zinc-300 hover:text-white">
        {expanded?'Show less':'View all cast'}
      </button>}
    </div>
    <div className="rail flex gap-3 overflow-x-auto pb-3 sm:gap-4">
      {(expanded?cast:cast.slice(0,12)).map(member=><div key={member.id} className="w-[100px] shrink-0 text-sm sm:w-32">
        <div className="relative mb-2 aspect-[2/3] overflow-hidden rounded bg-panel">
          <Image src={img(member.profile_path)} alt="" fill sizes="(max-width: 639px) 100px, 128px" className="object-cover"/>
        </div>
        <p className="font-semibold">{member.name}</p>
        <p className="text-xs text-zinc-400">{member.character}</p>
      </div>)}
    </div>
  </section>;
}
