"use strict";
const CACHE_NAME="katro-anime-shell-v2";
const APP_FILES=[
  "./",
  "./index.html",
  "./anime.html",
  "./season.html",
  "./watch.html",
  "./catalog-anime.html",
  "./discover.html",
  "./anime-data.js",
  "./season-data.js",
  "./anime-search.js",
  "./mal.js",
  "./config.js",
  "./manifest.webmanifest",
  "./icon.svg"
];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=="GET"||url.origin!==self.location.origin)return;
  event.respondWith(caches.match(request).then(cached=>{
    return cached || fetch(request).then(response=>{
      if(response&&response.ok){
        const copy=response.clone();
        caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));
      }
      return response;
    });
  }));
});