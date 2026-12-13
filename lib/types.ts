export type MediaType='movie'|'tv';
export type Title={id:number;media_type?:MediaType;title?:string;name?:string;original_title?:string;overview?:string;poster_path?:string|null;backdrop_path?:string|null;release_date?:string;first_air_date?:string;vote_average?:number;genre_ids?:number[];genres?:{id:number;name:string}[];runtime?:number;available?:boolean;contentId?:string};
export const label=(x:Title)=>x.title||x.name||'Untitled';
export const year=(x:Title)=>(x.release_date||x.first_air_date||'').slice(0,4);
export const img=(path?:string|null,size='w500')=>path?`https://image.tmdb.org/t/p/${size}${path}`:'/poster-fallback.svg';
