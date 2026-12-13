import 'server-only';
const base='https://api.themoviedb.org/3';
export async function tmdb<T>(path:string, params:Record<string,string|number|undefined>={}) { const key=process.env.TMDB_API_KEY;if(!key) return null;const url=new URL(base+path);for(const [k,v] of Object.entries(params))if(v!==undefined)url.searchParams.set(k,String(v));url.searchParams.set('api_key',key);const res=await fetch(url,{next:{revalidate:3600}});if(!res.ok)throw new Error(`TMDB request failed (${res.status})`);return await res.json() as T }
export async function discover(path:string,params:Record<string,string|number|undefined>={}){try{const d=await tmdb<{results:any[]}>(path,params);return d?.results??[]}catch{return []}}
