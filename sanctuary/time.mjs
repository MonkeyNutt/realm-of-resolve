// A server Date sample, when exposed, anchors elapsed time to the monotonic clock.
let anchor, sampled;
export function observe(value){
 const ms=Date.parse(value);
 if(Number.isFinite(ms)){anchor=ms;sampled=performance.now()}
}
let high=0, lastMono=0;
export function resumeClock(s){
  if(Number.isFinite(s?.lastSeen))high=Math.max(high,s.lastSeen);
}
export function now(){
 if(anchor)return anchor+performance.now()-sampled;
 const mono=performance.now();
 high=Math.max(high+(lastMono?mono-lastMono:0),Date.now());
 lastMono=mono;
 return high;
}
