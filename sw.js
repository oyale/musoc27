// Cada versión contiene el programa y la interfaz en el mismo documento.
const files = {"index.html": "fnD8LtQrlC3DY41KWKX428DTaLhuF06N+fA1raksnQ4=", "manifest.webmanifest": "+s2UwwMPvVn6FnZLsePJEXsPmybM5jipbIRfNhDnNjY=", "icon-192.png": "9dXMX0tKDMSDSAPR76G2/sK8keCqyKpi5RRCM91ih94=", "icon-512.png": "Mxxnu2Pv1339TIZs6vq/sALsRZ0hro9aZN2x1Ij3gAk="};
const prefix = "musoc27:" + self.registration.scope + ":";
const version = prefix + "5e66b19de27a67f3cdce5722c5fd3cb5d62bb1a5dc78608cc1d3d70098166898";
const local = file => new URL(file, self.registration.scope).href;

self.addEventListener("install", event => event.waitUntil((async () => {
    const entries = await Promise.all(Object.entries(files).map(async ([file, digest]) => {
        const response = await fetch(local(file), {cache:"no-store", redirect:"error"});
        if (!response.ok) throw Error(file);
        const hash = await crypto.subtle.digest("SHA-256", await response.clone().arrayBuffer());
        if (btoa(String.fromCharCode(...new Uint8Array(hash))) !== digest) throw Error(file);
        return [local(file), response];
    }));
    const cache = await caches.open(version);
    await Promise.all(entries.map(([url,response]) => cache.put(url,response)));
})()));

self.addEventListener("message", event => {
    if (event.data === "activate") event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", event => event.waitUntil((async () => {
    await self.clients.claim();
    for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
})()));

self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;
    const url = new URL(event.request.url);
    url.search = "";
    url.hash = "";
    if(event.request.mode==="navigate" && url.href.startsWith(local("f/"))){
        const match=/^(pelicula|actividad|localidad|pase)-([a-z0-9-]+)\.html$/.exec(url.href.slice(local("f/").length));
        if(match){
            event.respondWith(Response.redirect(local("./#"+match[1]+"/"+match[2]),302));
            return;
        }
    }
    const resource = url.href === local("./") ? "index.html" :
        Object.keys(files).find(file => local(file) === url.href);
    if (resource) event.respondWith(caches.open(version).then(async cache =>
        await cache.match(local(resource)) || fetch(event.request)));
});
