// Tile centers are integral. A diagonal must clear both neighboring sides.
export function route(start, goal, open) {
  const queue = [{x: Math.round(start.x), y: Math.round(start.y)}], seen = new Set();
  for (const p of queue) {
    if (p.x === goal.x && p.y === goal.y) {
      const path = [];
      for (let n = p; n.parent; n = n.parent) path.unshift({x:n.x,y:n.y});
      return path;
    }
    for (let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
      const x=p.x+i,y=p.y+j,key=x+","+y;
      if (seen.has(key) || !open(x,y) || !open(x,p.y) || !open(p.x,y)) continue;
      seen.add(key);
      queue.push({x,y,parent:p});
    }
  }
  return null;
}

export function slide(p,dx,dy,open) {
  for(const [axis,d] of [["x",dx],["y",dy]]) {
    const next={...p,[axis]:p[axis]+d};
    if ([-.23,.23].every(i=>[-.21,.21].every(j=>open(Math.round(next.x+i),Math.round(next.y+j)))))
      p[axis]+=d;
  }
}
