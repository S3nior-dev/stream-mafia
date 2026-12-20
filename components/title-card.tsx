import Link from 'next/link';
import Image from 'next/image';
import {img,label,year,type Title} from '@/lib/types';

export function TitleCard({item,rail=false,mobileGrid=false,hiddenOnMobile=false}:{item:Title;rail?:boolean;mobileGrid?:boolean;hiddenOnMobile?:boolean}) {
  const type=item.media_type||'movie';
  return <Link prefetch={false} href={`/${type}/${item.id}`}
    className={`group min-w-0 ${hiddenOnMobile?'hidden sm:block':'block'} ${rail?(mobileGrid?'w-full shrink-0 sm:w-[170px] lg:w-[190px]':'w-[42vw] max-w-[190px] shrink-0 sm:w-[170px] lg:w-[190px]'):'w-full'}`}>
    <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-[#191b20]">
      <Image src={img(item.poster_path)} alt={label(item)} fill
        sizes={rail?'(max-width: 639px) 42vw, 190px':'(max-width: 639px) 45vw, (max-width: 1023px) 25vw, 190px'}
        className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"/>
      {item.available&&<span className="absolute left-2 top-2 rounded bg-accent px-2 py-1 text-[10px] font-bold">PLAYABLE</span>}
    </div>
    <div className="pt-2">
      <p className="truncate text-sm font-semibold">{label(item)}</p>
      <p className="mt-0.5 text-xs text-zinc-400">{year(item)} {item.vote_average?`· ★ ${item.vote_average.toFixed(1)}`:''}</p>
    </div>
  </Link>;
}
