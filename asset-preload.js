// Local, versioned resource preloading. Official VFX exports are not bundled yet.
export async function preloadAssets(onProgress=()=>{}){
 const response=await fetch('./asset-manifest.json',{cache:'no-cache'});if(!response.ok)throw Error('Asset manifest unavailable');
 const manifest=await response.json(),cache=typeof caches!=='undefined'?await caches.open('magic-lab-assets-v8'):null;
 const paths=[...new Set(manifest.assets||[])];let done=0;const failed=[];
 for(const path of paths){try{const url=new URL(path,location.href).href;let res=cache?await cache.match(url):null;if(!res){res=await fetch(url);if(!res.ok)throw Error(String(res.status));if(cache)await cache.put(url,res.clone());}await res.arrayBuffer();}catch(e){failed.push(path);}finally{done++;onProgress(done,paths.length,path);}}
 return {manifest,failed};
}
