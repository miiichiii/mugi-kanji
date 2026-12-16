// Offline free writing: compare a finished character, never a live trace.
// Same 0..1000 coordinates and 24 arc-length samples as MugiStrokes' memory
// judge. Fit only one translation and uniform scale for the entire character.
window.MugiFreeJudge = (() => {
  'use strict';
  const dist = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
  const valid = p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])
    && p[0]>=0 && p[0]<=1000 && p[1]>=0 && p[1]<=1000;

  function bounds(lines) {
    let left=1000, top=1000, right=0, bottom=0;
    for(const line of lines) for(const [x,y] of line) {
      left=Math.min(left,x); right=Math.max(right,x);
      top=Math.min(top,y); bottom=Math.max(bottom,y);
    }
    return {x:(left+right)/2,y:(top+bottom)/2,size:Math.max(right-left,bottom-top)};
  }

  // Remove repeated touches and small finger wiggles before measuring length.
  // Bound the work even for a long scribble. Keep corners, including reversals.
  function sample(line,from,to) {
    const scale=to.size/from.size;
    const path=[];
    let walk=0;
    for(let i=0;i<line.length;i++) {
      const [x,y]=line[i], p=[(x-from.x)*scale+to.x,(y-from.y)*scale+to.y];
      const step=path.length?dist(path[path.length-1],p):0;
      if(i && step<12 && i<line.length-1) continue;
      walk+=step;
      if(walk>6000) return null;
      path.push(p);
    }
    // Smooth only densely sampled sections. Sparse pen turns, endpoints
    // and deliberate reversals stay in place.
    for(let i=1,prev=path[0];i<path.length-1;i++) {
      const p=path[i], next=path[i+1];
      if(dist(prev,p)<42 && dist(p,next)<42) {
        path[i]=[(prev[0]+2*p[0]+next[0])/4,(prev[1]+2*p[1]+next[1])/4];
      }
      prev=p;
    }
    const points=[path[0]];
    function simplify(start,end) {
      const a=path[start], b=path[end], dx=b[0]-a[0], dy=b[1]-a[1];
      let max=17, split=0, furthest=0;
      for(let i=start+1;i<end;i++) {
        const x=path[i][0]-a[0], y=path[i][1]-a[1];
        // Distance to a segment alone would erase a back-and-forth scribble.
        const t=Math.max(furthest,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy||1)));
        furthest=t;
        const d=Math.hypot(x-t*dx,y-t*dy);
        if(d>max) {max=d;split=i;}
      }
      if(split) {simplify(start,split);simplify(split,end);}
      else if(dist(a,b)>0) points.push(b);
    }
    simplify(0,path.length-1);
    const length=[0];
    for(let i=1;i<points.length;i++) length.push(length[i-1]+dist(points[i-1],points[i]));
    const len=length[length.length-1], p=[points[0]];
    if(!len) return {len};
    for(let k=1,i=1;k<23;k++) {
      const at=k*len/23;
      while(length[i]<at) i++;
      const t=(at-length[i-1])/(length[i]-length[i-1]), a=points[i-1], b=points[i];
      p.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
    }
    p.push(points[points.length-1]);
    // Displacement from the start/end chord isolates the bend even if
    // the entire stroke is tilted or offset. A straight line is not く.
    const bend=p.map(([x,y],i)=>[
      x-p[0][0]-(p[23][0]-p[0][0])*i/23,
      y-p[0][1]-(p[23][1]-p[0][1])*i/23
    ]);
    return {len,p,bend,straight:dist(p[0],p[23])/len};
  }

  // Compare directed paths, not just their endpoints. Chords spanning a
  // quarter stroke tolerate rounded corners and changes of writing speed.
  function match(user,model) {
    const a=user.p,b=model.p;
    let error=0, dot=0, weight=0, curve=0, projection=0;
    for(let i=0;i<24;i++) {
      error+=dist(a[i],b[i]);
      const [x,y]=model.bend[i];
      curve+=x*x+y*y;
      projection+=x*user.bend[i][0]+y*user.bend[i][1];
      if(i<6) continue;
      const ux=a[i][0]-a[i-6][0], uy=a[i][1]-a[i-6][1];
      const tx=b[i][0]-b[i-6][0], ty=b[i][1]-b[i-6][1];
      dot+=ux*tx+uy*ty;
      weight+=Math.hypot(ux,uy)*Math.hypot(tx,ty);
    }
    const avg=error/24, alignment=dot/(weight||1);
    const end=Math.max(dist(a[0],b[0]),dist(a[23],b[23]));
    const ratio=user.len/model.len, small=model.len<200;
    const cost=avg+70*(1-alignment)+45*Math.abs(Math.log(ratio));
    // Keep the memory judge's outer spatial limits. Give short flicks
    // freedom to simplify, without accepting arbitrary marks in their place.
    const bent=curve>=24*85*85;
    const ok=avg<Math.min(180,118+model.len*.1) && end<Math.min(270,165+model.len*.16)
      && (!bent || projection>.34*curve)
      && ratio>(small ? .3 : .37) && ratio<(small ? 2.65 : 2.05)
      && alignment>(small ? .15 : model.straight>.9 ? .52 : .25)
      && user.straight>model.straight-(small ? .46 : .32)
      && (!bent || user.straight<model.straight+.34);
    return {ok,cost};
  }

  // Only call it a stroke order problem if the same ink fits as a whole
  // in a different order. Do not mistake an unrelated glyph for a swap.
  function wrongOrder(ink,model,direct) {
    const pairs=[];
    for(let i=0;i<ink.length;i++) for(let j=0;j<model.length;j++) {
      const fit=i===j?direct[i]:match(ink[i],model[j]);
      if(fit.ok) pairs.push({i,j,cost:fit.cost});
    }
    const used=new Set(), best=[];
    for(const pair of pairs.sort((a,b)=>a.cost-b.cost)) {
      if(best[pair.i] || used.has(pair.j)) continue;
      best[pair.i]=pair;
      used.add(pair.j);
    }
    if(used.size!==ink.length) return null;
    const first=best.findIndex((pair,i)=>pair.j!==i);
    if(first<0) return null;
    let gain=0, changed=0;
    best.forEach(({j,cost},i)=>{if(i!==j) {gain+=direct[i].cost-cost;changed++;}});
    return gain>35*changed ? first+1 : null;
  }

  function near(a,b,limit) {
    for(let i=0;i<24;i++) for(let j=0;j<24;j++) {
      const x=a[i][0]-b[j][0], y=a[i][1]-b[j][1];
      if(x*x+y*y<limit*limit) return true;
    }
    return false;
  }

  // Two passes over one line cannot replace separate strokes. Conversely,
  // where strokes meet, allow a small gap but not a detached piece.
  function lostLayout(ch,ink,model) {
    if(ch==='未' || ch==='二') {
      const width=s=>s.p[23][0]-s.p[0][0];
      if(width(ink[0])>width(ink[1])*1.08) return true; // 未 vs 末
    }
    for(let i=1;i<ink.length;i++) for(let j=0;j<i;j++) {
      let actual=0, expected=0;
      for(let k=0;k<24;k+=3) {
        actual+=dist(ink[i].p[k],ink[j].p[k]);
        expected+=dist(model[i].p[k],model[j].p[k]);
      }
      if(actual<Math.min(8*39,expected*.31)) return true;
      if(near(model[i].p,model[j].p,24) && !near(ink[i].p,ink[j].p,120)) return true;
    }
    return false;
  }

  // With only one stroke, shape hinges on a distinctive turn. Require
  // both arms of く, the rightward sweep of し and the final loop of る.
  function missingTurn(ch,p) {
    if(ch==='く' || ch==='ぐ') {
      const left=Math.min(...p.map(q=>q[0]));
      return Math.min(p[0][0],p[23][0])-left<86 || p[12][0]>left+122;
    }
    if(ch==='し') return p[23][0]-p[15][0]<135 || p[23][1]-p[17][1]>75;
    if(ch==='る') return p[23][0]-Math.min(...p.slice(17).map(q=>q[0]))<60;
    return false;
  }

  function assess(ch,lines) {
    const template=window.MugiStrokes?.get?.(ch);
    const expected=Array.isArray(template)?template.length:0;
    const actual=Array.isArray(lines)?lines.length:0;
    const verdict=(reason,stroke=null)=>({ok:reason==='ok',reason,expected,actual,stroke});
    if(!expected) return verdict('unavailable');
    if(!actual) return verdict('empty');
    if(actual!==expected) return verdict('count');
    for(let i=0;i<actual;i++) {
      const s=lines[i];
      if(!Array.isArray(s) || s.length<2) return verdict('short',i+1);
      for(const p of s) if(!valid(p)) return verdict('shape',i+1);
      if(bounds([s]).size<12) return verdict('short',i+1);
    }
    const box=bounds(lines), target=bounds(template);
    if(box.size<180) return verdict('short');
    const ink=lines.map(s=>sample(s,box,target)), model=template.map(s=>sample(s,target,target));
    const bad=ink.findIndex(s=>!s || !s.len);
    if(bad>=0) return verdict(ink[bad]?'short':'shape',bad+1);

    const direct=ink.map((s,i)=>match(s,model[i]));
    const order=wrongOrder(ink,model,direct);
    if(order) return verdict('order',order);
    let direction=null, shape=null, total=0;
    for(let i=0;i<actual;i++) {
      const s=ink[i], fit=direct[i];
      total+=fit.cost;
      if(fit.ok && fit.cost<65) continue;
      const reverse=match({...s,p:s.p.slice().reverse(),bend:s.bend.slice().reverse()},model[i]);
      if(reverse.ok && reverse.cost+60<fit.cost) {
        if(!direction) direction=i+1;
      } else if(!fit.ok) {
        if(shape) return verdict('shape');
        shape=i+1;
      }
    }
    if(shape) return verdict('shape',direction ? null : shape);
    if(direction) return verdict('direction',direction);
    if(missingTurn(ch,ink[0].p)) return verdict('shape',1);
    if(total/actual>118 || lostLayout(ch,ink,model)) return verdict('shape');
    return verdict('ok');
  }
  return Object.freeze({assess});
})();
