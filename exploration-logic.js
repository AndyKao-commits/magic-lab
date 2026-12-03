export const LEVEL={spawn:{x:0,z:8},home:{x:0,z:-7},chest:{x:7,z:-1.8},alert:4.8,attack:1.9,leash:7,alertMs:850,counterRange:18,counterMs:950,windupMs:700,cooldown:3100,speed:.85,returnSpeed:1.35,radius:.32,obstacles:[{x:7,z:0,r:1.2},{x:7,z:-1.8,r:.65},{x:0,z:-10,r:2.2},{x:3.8,z:3,hx:.4,hz:2.1},{x:-4,z:-3,hx:.45,hz:3}]};
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function blocked(p,r=LEVEL.radius,level=LEVEL){if(level.water&&Math.abs(p.z)<level.water.hz+r){const safe=(x,w)=>Math.abs(p.x-x)<=w-r;if(!safe(level.water.corridorX,level.water.corridorHalf)&&!(level.frozen&&safe(0,level.water.iceHalf)))return true;}if(Math.hypot(p.x,p.z)>15.5-r)return true;return level.obstacles.some(o=>o.r?dist(p,o)<o.r+r:Math.abs(p.x-o.x)<o.hx+r&&Math.abs(p.z-o.z)<o.hz+r);}
export function move(p,dx,dz,r=LEVEL.radius,level=LEVEL){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12));let q={x:p.x,z:p.z};for(let i=0;i<n;i++){const x={x:q.x+dx/n,z:q.z};if(!blocked(x,r,level))q=x;const z={x:q.x,z:q.z+dz/n};if(!blocked(z,r,level))q=z;}return q;}
export function createGuard(level=LEVEL){return {x:level.home.x,z:level.home.z,state:'idle',until:0,nextAttack:0,rearm:0,trail:[],counter:false,provokedAt:-Infinity};}
export function stepGuard(g,p,dt,now,provoked=false,level=LEVEL){const c=level;let hit=false;if(provoked)g.provokedAt=now;const fresh=now-g.provokedAt<1200;const d=dist(g,p),away=dist(p,c.home),edge=dist(g,c.home);
 if(g.state!=='idle'&&g.state!=='return'&&!g.counter&&(away>c.leash||edge>=c.leash-.05)){g.state='return';g.until=0;}
 if(g.state==='return'){let budget=c.returnSpeed*dt;while(budget>1e-6){const target=g.trail.length?g.trail[g.trail.length-1]:c.home,n=dist(g,target);if(n<=budget){g.x=target.x;g.z=target.z;budget-=n;if(g.trail.length){g.trail.pop();continue;}g.state='idle';g.counter=false;g.provokedAt=-Infinity;g.rearm=now+900;break;}g.x+=(target.x-g.x)/n*budget;g.z+=(target.z-g.z)/n*budget;break;}return false;}
 if(g.state==='idle'){if(now>=g.rearm&&((away<=c.leash&&d<=c.alert)||(fresh&&d<=c.counterRange))){g.counter=away>c.leash;g.state='alert';g.until=now+c.alertMs;}return false;}
 if(g.state==='alert'){if(now>=g.until){if(g.counter){g.state='counter';g.until=now+c.counterMs;}else g.state='chase';}return false;}if(g.state==='counter'){if(now>=g.until){g.counter=false;g.state='return';g.nextAttack=now+c.cooldown;return d<=c.counterRange?'ranged':false;}return false;}
 if(g.state==='windup'){if(now>=g.until){hit=d<=c.attack+.3;g.state='chase';g.nextAttack=now+c.cooldown;}return hit;}
 if(d<=c.attack+.025){if(now>=g.nextAttack){g.state='windup';g.until=now+c.windupMs;}return false;}
 const s=Math.min(d-c.attack,c.speed*dt),q=move(g,(p.x-g.x)/d*s,(p.z-g.z)/d*s,.36,c);if(dist(q,c.home)>=c.leash-.05){g.state='return';}else{if(dist(g,q)>.0001){g.trail.push({x:g.x,z:g.z});g.x=q.x;g.z=q.z;}}return false;}
export function canOpen(p,level=LEVEL){return dist(p,level.chest)<=1.65&&(!level.water||p.z<-level.water.hz);}

export function createCourtyard(){return {...LEVEL,spawn:{x:0,z:9},home:{x:8,z:0},chest:{x:1.7,z:-4.8},exit:{x:0,z:-11},alert:3.8,leash:6,water:{hz:3.5,corridorX:8,corridorHalf:1.65,iceHalf:1.7},frozen:false,obstacles:[{x:1.7,z:-4.8,r:.6},{x:1.7,z:-3.9,hx:1.05,hz:.18}]};}
export function freezeWater(level,p){if(!level.water||level.frozen||Math.abs(p.x)>2.6||p.z<3.5||p.z>6.5)return false;level.frozen=true;return true;}
