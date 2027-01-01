// OneUI Switcher • SpringBoard / jinsb
(function(){
  const type="SBFluidSwitcherItemContainer";
  const identity=[1,0,0,1,0,0];
  let fast=false, active=false, stop, records=[], size, depth, radius;
  const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<0.0001);
  function setting(k,d,min,max){
    const n=pref(k);
    return n==null||!isFinite(Number(n))?d:Math.min(max,Math.max(min,Number(n)));
  }
  function restore(r){
    try{
      if(same(r.page.transform(),r.last)) r.page.setTransform_(identity);
      if(r.layer.cornerRadius()===r.round){
        r.layer.setCornerRadius_(r.old);
        r.page.setClipsToBounds_(r.clip);
      }
    }catch(e){log("OneUI cleanup",String(e));}
  }
  function reset(){
    active=false;
    if(stop) stop();
    stop=null;
    records.forEach(restore);
    records=[];
  }
  function refresh(){
    if(!active) return;
    try{
      records.forEach(r=>r.live=false);
      for(const card of views(type)){
        const win=card.window();
        if(!win||card.isHidden()) continue;
        const page=card.call("_pageView");
        if(!page) continue;
        const b=page.bounds(), w=win.bounds();
        if(b[2]<100||b[3]<100||w[2]<=0) continue;
        const p=page.convertPoint_toView_([b[0]+b[2]/2,b[1]+b[3]/2],win);
        if(!p||!isFinite(p[0])) continue;
        const x=(p[0]-w[0])/w[2]-.5;
        if(Math.abs(x)>1.25) continue;
        let r=records.find(item=>item.page.isEqual_(page));
        const t=page.transform();
        if(!same(t,identity)&&(!r||!same(t,r.last))) continue;
        if(!r){
          const layer=page.layer();
          r={page,layer,old:layer.cornerRadius(),clip:page.clipsToBounds(),last:identity};
          records.push(r);
        }
        r.live=true;
        // Leave card positions and gestures under SpringBoard's control.
        const factor=size-depth*Math.min(1,Math.abs(x)*1.5);
        const s=Math.round(factor*100)/100;
        const target=[s,0,0,s,0,0];
        if(!same(t,target)){ page.setTransform_(target); r.last=target; }
        const round=Math.round(radius/s);
        if(r.round!==round){
          page.layer().setCornerRadius_(round);
          r.round=round;
          page.setClipsToBounds_(true);
        }
      }
      records=records.filter(r=>{if(!r.live) restore(r); return r.live;});
      if(fast!==Boolean(records.length)){
        fast=!fast;
        if(stop){stop();stop=every(fast?0.12:0.5,refresh);}
      }
    }catch(e){log("OneUI Switcher",String(e));reset();}
  }
  function start(on){
    reset();
    if(!on) return;
    size=setting("size",92,75,100)/100;
    depth=setting("depth",9,0,20)/100;
    radius=setting("radius",38,12,64);
    active=true;
    refresh();
    if(active) stop=every(fast?0.12:0.5,refresh);
  }
  onSwitch(start);
  onPrefs(()=>{if(active) start(true);});
  start(true);
})();
