// OneUI Switcher 0.3.0 — one noninteractive canvas per switcher.
(function(){
  let stage,host,rows=[],stop,enabled=false,fast=false,width;
  function drop(){
    if(stage) stage.removeFromSuperview();
    stage=host=null;
    rows=[];
  }
  function clear(){
    enabled=false;
    if(stop) stop();
    stop=null;
    drop();
  }
  function bundle(layout){
    try{return layout.centerItem().bundleIdentifier();}catch(e){}
    try{return layout.allItems()[0].bundleIdentifier();}catch(e){return null;}
  }
  function round(v,n){
    v.layer().setCornerRadius_(n);
    v.setClipsToBounds_(true);
  }

  function layout(items,W,H){
    items.sort((a,b)=>a.x-b.x);
    const mid=W/2;
    let i=items.findIndex(a=>a.x>=mid);
    if(i<0) i=items.length-1;
    let focus=i;
    if(i>0&&items[i].x>mid){
      const l=items[i-1].x,r=items[i].x;
      focus=i-1+(mid-l)/(r-l);
    }
    // Snap small offsets in the native deck, interpolate during swipes.
    const near=Math.round(focus);
    if(Math.abs(items[near].x-mid)<W*.09) focus=near;
    return items.map((a,j)=>{
      const d=j-focus, k=1-.10*Math.min(1,Math.abs(d));
      const w=W*width*k,h=Math.min(H*.62,w*a.aspect);
      const x=mid+d*W*(width+.065);
      return {...a,frame:[x-w/2,H*.50-h/2+a.dy,w,h]};
    }).filter(a=>a.frame[0]<W&&a.frame[0]+a.frame[2]>0);
  }
  function findHost(card,win,W,H,cards){
    // Never mount in a window, live page or individual card.
    let v=card.superview();
    for(let n=0;v&&n<16&&!v.isEqual_(win);n++,v=v.superview()){
      const name=String(v.class().description());
      if(!/Switcher/.test(name)||/ItemContainer|PageView|ScrollView/.test(name)) continue;
      const b=v.bounds();
      if(b[2]>=W*.95&&b[3]>=H*.90&&cards.every(a=>a.card.isDescendantOfView_(v))&&v.alpha()>.5&&!v.isHidden()) return v;
    }
    return null;
  }
  function makeStage(parent,rect){
    const panel=cls("UIView").alloc().initWithFrame_(rect);
    panel.setUserInteractionEnabled_(false);
    panel.setAccessibilityElementsHidden_(true);
    panel.setClipsToBounds_(true);
    panel.setBackgroundColor_(cls("UIColor").colorWithRed_green_blue_alpha_(.064,.089,.15,1));
    whenGone(panel,"setHidden:",1);
    host=parent;
    stage=panel;
  }
  function create(a){
    const copy=a.page.snapshotViewAfterScreenUpdates_(false);
    if(!copy||copy.isEqual_(a.page)||copy.superview()) return null;
    stage.addSubview_(copy);
    let icon;
    try{
      const img=cls("UIImage").call("_applicationIconImageForBundleIdentifier:format:",a.id,2);
      if(img){
        icon=cls("UIImageView").alloc().initWithFrame_([0,0,1,1]);
        icon.setImage_(img);
        stage.addSubview_(icon);
      }
    }catch(e){icon=null;}
    return {id:a.id,page:a.page,copy,icon};
  }
  function render(){
    let win,W,H;
    const items=[];
    for(const card of views("SBFluidSwitcherItemContainer")){
      const window=card.window();
      if(!window||card.isHidden()||card.alpha()<.5) continue;
      if(win&&!win.isEqual_(window)) continue;
      const page=card.call("_pageView");
      if(!page||page.isHidden()||!page.isDescendantOfView_(card)) continue;
      const b=window.bounds(),f=page.convertRect_toView_(page.bounds(),window);
      W=b[2]; H=b[3];
      const x=f[0]+f[2]/2-b[0],y=f[1]+f[3]/2-b[1];
      if(W>=H||Math.abs(x-W/2)>W*1.3) continue;
      if(Math.abs(x-W/2)<W*.38&&(f[2]>.86*W||f[3]>.86*H)) return drop();
      if(!(f[2]>.36*W&&f[2]<.86*W&&f[3]>.32*H&&f[3]<.86*H)) continue;
      const id=bundle(card.appLayout());
      if(!id) continue;
      win=window;
      items.push({card,page,id,x,y,aspect:f[3]/f[2],dy:Math.min(0,y-H*.44)});
    }
    if(!items.some(a=>Math.abs(a.x-W/2)<W*.32&&Math.abs(a.y-H/2)<H*.16)) return drop();
    const cards=layout(items,W,H);
    if(!cards.length) return drop();
    const parent=findHost(cards[0].card,win,W,H,cards);
    if(!parent||!cards.every(a=>a.card.isDescendantOfView_(parent))) return drop();
    const rect=parent.convertRect_fromView_(win.bounds(),win);
    if(host&&!host.isEqual_(parent)) drop();
    if(!stage) makeStage(parent,rect);
    else stage.setFrame_(rect);
    const next=[];
    for(const a of cards){
      const r=rows.find(o=>o.id===a.id&&o.page.isEqual_(a.page))||create(a);
      if(!r) return drop();
      const [x,y,w,h]=a.frame,s=W*.125;
      if(r.key!==a.frame.join()){
        r.copy.setFrame_(a.frame);
        round(r.copy,w*.075);
        if(r.icon){
          r.icon.setFrame_([x+(w-s)/2,y-s/2,s,s]);
          round(r.icon,s*.29);
        }
        r.key=a.frame.join();
      }
      next.push(r);
    }
    for(const r of rows) if(!next.includes(r)){
      r.copy.removeFromSuperview();
      if(r.icon) r.icon.removeFromSuperview();
    }
    rows=next;
    if(!stage.superview()) parent.addSubview_(stage);
  }
  function tick(){
    if(!enabled) return;
    try{
      render();
      if(fast!==!!rows.length){
        fast=!!rows.length;
        if(stop){stop();stop=every(fast ? .075 : .30,tick);}
      }
    }catch(e){clear();log("OneUI Switcher",String(e));}
  }
  function start(on){
    clear();
    if(!on) return;
    width=Math.min(66,Math.max(50,Number(pref("previewWidth"))||60))/100;
    enabled=true;
    tick();
    if(enabled) stop=every(fast ? .075 : .30,tick);
  }
  onSwitch(start);
  onPrefs(()=>{if(enabled) start(true);});
  start(true);
})();
