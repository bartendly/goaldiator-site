import {spawn} from "node:child_process";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {once} from "node:events";
import assert from "node:assert/strict";

const profile=await mkdtemp(join(tmpdir(),"goaldiator-test-"));
const chrome=spawn(process.env.CHROMIUM_BIN ?? "chromium",[
  "--headless","--disable-gpu","--no-sandbox","--remote-debugging-port=0",
  `--user-data-dir=${profile}`,"about:blank"
],{stdio:["ignore","ignore","pipe"]});
let ws;
try {
  const endpoint=await new Promise((resolve,reject)=>{
    const t=setTimeout(()=>reject(new Error("Chromium startup timed out")),12000);
    chrome.on("error",e=>{clearTimeout(t);reject(e)});
    chrome.on("exit",code=>{clearTimeout(t);reject(new Error("Chromium exited: "+code))});
    chrome.stderr.on("data",b=>{const m=b.toString().match(/DevTools listening on (ws:\/\/[^/]+)\//);
      if(m){clearTimeout(t);resolve(m[1].replace("ws:","http:"))}});
  });
  const targets=await (await fetch(endpoint+"/json/list")).json();
  ws=new WebSocket(targets.find(t=>t.type==="page").webSocketDebuggerUrl);
  await once(ws,"open");
  const entry = process.env.GOALDIATOR_URL || new URL(process.env.GOALDIATOR_LANG === "en" ? "./en/index.html" : "./index.html",import.meta.url).href;
  const english = process.env.GOALDIATOR_LANG === "en";
  let seq=0; const pending=new Map(), listeners=new Map();
  ws.addEventListener("message",ev=>{
    const m=JSON.parse(ev.data);
    if(m.id){const f=pending.get(m.id);pending.delete(m.id);m.error?f.reject(m.error):f.resolve(m.result)}
    else if(listeners.has(m.method)){const f=listeners.get(m.method);listeners.delete(m.method);f()}
  });
  const call=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));
  });
  const event=method=>new Promise(r=>listeners.set(method,r));
  await call("Page.enable");
  for(const width of [320,390,768,1440]){
    await call("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:false});
    const loaded=event("Page.loadEventFired");
    const url=new URL(entry); url.searchParams.set("width",width); url.searchParams.set("qa",Date.now());
    await call("Page.navigate",{url:url.href});
    await loaded;
    const r=await call("Runtime.evaluate",{awaitPromise:true,returnByValue:true,expression:`(async()=>{
      await Promise.all([...document.images].map(i=>{i.loading="eager";return i.decode()}));
      await document.fonts.ready;
      const links=[...document.querySelectorAll("a[href]")];
      document.querySelector(".skip").focus();
      const skipFocus=document.activeElement.classList.contains("skip");
      const desktopNav=document.querySelector("nav a[href='#jeu']");
      const visible=getComputedStyle(desktopNav).display!=="none";
      if(visible)desktopNav.click();
      const rail=document.querySelector(".gallery");
      const railIsCorrect=innerWidth<691 ? rail.scrollWidth>rail.clientWidth : rail.scrollWidth===rail.clientWidth;
      const fullScreens=[...rail.querySelectorAll("img")].length===3 && [...rail.querySelectorAll("img")].every(i=>Math.abs(i.naturalWidth/i.naturalHeight-i.clientWidth/i.clientHeight)<0.02);
      const story=document.querySelector(".touchline");
      const art=[...document.querySelectorAll(".editorial")];
      const guide=document.querySelectorAll(".steps li").length===3 && !!story?.innerText.includes(${JSON.stringify(english ? "calling it a masterstroke" : "il appelle ça du flair")}) && art.length===2 &&
        art.every(i=>i.naturalWidth===Number(i.width) || Math.abs(i.naturalWidth/i.naturalHeight-i.clientWidth/i.clientHeight)<0.02);
      const light=getComputedStyle(document.body).backgroundColor==="rgb(255, 255, 255)";
      const versionedStyle=[...document.styleSheets].some(s=>s.href?.endsWith("/site-v2.css"));
      return {guide,light,versionedStyle,railIsCorrect,fullScreens,width:innerWidth,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,
      images:document.images.length,font:document.fonts.check('800 32px "Barlow Condensed"'),skipFocus,
      section:!visible||location.hash==="#jeu",
      anchors:links.filter(a=>a.getAttribute("href").startsWith("#")).every(a=>document.getElementById(a.hash.slice(1))),
      badge:document.querySelectorAll('a.store img[src$="app-store-${english ? 'en' : 'fr'}.svg"]').length,
      store:links.filter(a=>a.href==="https://apps.apple.com/app/goaldiator/id6846737903").length,
      web:links.filter(a=>a.href==="https://http--goaldiator--wlzdp4jtjgjw.code.run/").length,
      privacy:links.filter(a=>a.href==="https://http--goaldiator--wlzdp4jtjgjw.code.run/privacy").length};
    })()`});
    if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));
    assert.deepEqual(r.result.value,{guide:true,light:true,versionedStyle:true,railIsCorrect:true,fullScreens:true,width,overflow:false,images:8,font:true,skipFocus:true,section:true,anchors:true,badge:1,store:1,web:1,privacy:1});
    console.log(`${width}px: layout, artwork, keyboard skip, anchors, and CTAs verified`);
  }
} finally {
  ws?.close();
  chrome.kill();
  if(chrome.exitCode===null)await once(chrome,"exit").catch(()=>{});
  await rm(profile,{recursive:true,force:true});
}
