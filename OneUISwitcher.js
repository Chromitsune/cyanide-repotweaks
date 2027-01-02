// OneUI Switcher 0.2.0. Only our own detached copies receive styling.
(function(){
  let rows=[],stop,enabled=false,fast=false,width;
  function remove(r){
    try{r.shell.removeFromSuperview();}catch(e){log("OneUI cleanup",String(e));}
  }
  function clear(){
    enabled=false;
    if(stop) stop();
    stop=null;
    rows.forEach(remove);
    rows=[];
  }
  function bundle(layout){
    try{return layout.centerItem().bundleIdentifier();}catch(e){}
    try{return layout.allItems()[0].bundleIdentifier();}catch(e){return null;}
  }
  function round(v,n){
    v.layer().setCornerRadius_(n);
    v.setClipsToBounds_(true);
  }
  function draw(card,page,id,box,q){
    const copy=page.snapshotViewAfterScreenUpdates_(false);
    if(!copy||copy.isEqual_(page)||copy.superview()) return null;
    const w=box[2],h=box[3],s=w*.18;
    const shell=cls("UIView").alloc().initWithFrame_(box);
    shell.setUserInteractionEnabled_(false);
    shell.setAccessibilityElementsHidden_(true);
    // An opaque inset around the copy conceals the original without editing it.
    shell.setBackgroundColor_(cls("UIColor").colorWithWhite_alpha_(0.105,1));
    round(shell,w*.10);
    shell.addSubview_(copy);
    let icon=null;
    try{
      const img=cls("UIImage").call("_applicationIconImageForBundleIdentifier:format:",id,2);
      if(img){
        icon=cls("UIImageView").alloc().initWithFrame_([(w-s)/2,0,s,s]);
        icon.setImage_(img);
        round(icon,s*.29);
        shell.addSubview_(icon);
      }
    }catch(e){}
    function resize(k){
      const y=(h-h*k)/2;
      copy.setFrame_([(w-w*k)/2,y,w*k,h*k]);
      round(copy,w*k*.075);
      if(icon) icon.setFrame_([(w-s)/2,Math.max(0,y-s/2),s,s]);
    }
    resize(q);
    whenGone(shell,"setHidden:",1);
    card.addSubview_(shell);
    return {card,page,id,shell,resize,q,key:box.join(",")};
  }
  function update(card){
    const win=card.window();
    if(!win||card.isHidden()||card.alpha()<.5) return;
    const screen=win.bounds();
    if(screen[2]>=screen[3]) return;
    const page=card.call("_pageView");
    if(!page||!page.isDescendantOfView_(card)||page.isHidden()) return;
    const b=page.bounds(), f=page.convertRect_toView_(b,win);
    const W=screen[2],H=screen[3],cx=(f[0]+f[2]/2-screen[0])/W;
    // Reject fullscreen, offscreen, and opening / dismissal transitions.
    if(!(f[2]>.37*W&&f[2]<.86*W&&f[3]>.36*H&&f[3]<.86*H&&
         f[1]>screen[1]+.045*H&&f[1]+f[3]<screen[1]+.97*H&&cx>-.35&&cx<1.35)) return;
    const id=bundle(card.appLayout());
    if(!id) return;
    const box=page.convertRect_toView_(b,card);
    if(!(box[2]>0&&box[3]>0)) return;
    const side=Math.min(1,Math.abs(cx-.5)/.65);
    const q=Math.round(100*Math.max(.68,Math.min(.91,width*W/f[2])*(1-.09*side)))/100;
    let r=rows.find(a=>a.id===id&&a.key===box.join(",")&&a.card.isEqual_(card)&&a.page.isEqual_(page));
    if(!r){
      r=draw(card,page,id,box,q);
      if(!r) return;
      rows.push(r);
    }
    if(q!==r.q){r.resize(q);r.q=q;}
    r.live=true;
  }
  function tick(){
    if(!enabled) return;
    try{
      rows.forEach(r=>r.live=false);
      for(const card of views("SBFluidSwitcherItemContainer")) update(card);
      rows=rows.filter(r=>{if(!r.live) remove(r);return r.live;});
      if(fast!==!!rows.length){
        fast=!!rows.length;
        if(stop){stop();stop=every(fast ? .10 : .35,tick);}
      }
    }catch(e){clear();log("OneUI Switcher",String(e));}
  }
  function start(on){
    clear();
    if(!on) return;
    width=Math.min(66,Math.max(50,Number(pref("previewWidth"))||60))/100;
    enabled=true;
    tick();
    if(enabled) stop=every(fast ? .10 : .35,tick);
  }
  onSwitch(start);
  onPrefs(()=>{if(enabled) start(true);});
  start(true);
})();
