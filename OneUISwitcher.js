// OneUI Switcher 0.4 — modify deck layout only. No live view mutations or snapshots.
(function(){
  const deck="SBDeckSwitcherModifier";
  let enabled=false,ready=false,scale=.60,anchors=null,button=null,stop=null;
  let resolving=false,diagnosed=false,armed=0,busy=false,session=0;
  function warn(e){
    if(!diagnosed){log("OneUI Switcher",String(e));diagnosed=true;}
  }
  // Preserve SpringBoard's own stops, including the unequal first and last gaps.
  // Binary search also accommodates builds that reverse the progress axis.
  function position(self,count,p){
    if(!anchors||anchors.count!==count) anchors={count,values:[]};
    const v=anchors.values;
    function at(i){
      if(v[i]===undefined) v[i]=Number(self.scrollProgressForIndex_(i));
      return v[i];
    }
    let lo=0,hi=count-1;
    const dir=at(hi)>at(lo)?1:-1;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if((p-at(mid))*dir>=0) lo=mid;
      else hi=mid;
    }
    const span=at(hi)-at(lo);
    if(!Number.isFinite(span)||Math.abs(span)<1e-8) throw Error("Unusable deck scroll stops");
    return lo+Math.max(-.4,Math.min(1.4,(p-at(lo))/span));
  }
  function offset(self,orig,index,count,p){
    if(resolving||!enabled||!ready||!Number.isInteger(index)||!Number.isInteger(count)||
       index<0||index>=count||count>4096||!Number.isFinite(p)) return orig();
    try{
      resolving=true;
      const focus=count===1?0:position(self,count,p);
      const x=(focus-index)*device.width*(scale+.085);
      if(Number.isFinite(x)) return x;
    }catch(e){warn(e);}finally{resolving=false;}
    return orig();
  }
  const spacing=hook(deck,"leadingOffsetForIndex:displayItemsCount:scrollProgress:",offset);
  const sizing=spacing&&hook(deck,"scaleForIndex:",(self,orig,i)=>{
    if(!enabled||!ready) return orig();
    return scale;
  });
  ready=!!(spacing&&sizing);
  if(!ready) log("OneUI Switcher","Deck hooks unavailable. Keeping native layout.");
  function unmount(){
    session++;
    armed=0; busy=false; anchors=null;
    if(button){const old=button;button=null;old.removeFromSuperview();}
  }
  function title(t){button.setTitle_forSegmentAtIndex_(t,0);}
  function clearRecents(manager){
    const layouts=manager.recentAppLayouts();
    if(!Array.isArray(layouts)) throw Error("Unsupported Recents list");
    const queue=[];
    const keep=String(pref("keepBundle")||"").trim().toLowerCase();
    for(const layout of layouts){
      try{
        let items=layout.allItems();
        if(items&&!Array.isArray(items)) items=items.allObjects();
        if(!Array.isArray(items)||items.length!==1) continue;
        const item=items[0],id=item.bundleIdentifier();
        if(typeof id!=="string"||!id||/jinsb|terminus|springboard/i.test(id)||id.toLowerCase()===keep) continue;
        queue.push(item);
      }catch(e){warn(e);}
    }
    const token=session;
    busy=true;
    function next(){
      if(!enabled||token!==session||!button) return;
      try{
        if(!queue.length||!manager.isAnySwitcherVisible()||!button.window()){
          busy=false;title("Clear All");return;
        }
        title("Clearing…");
        anchors=null;
        manager.deleteAppLayoutForDisplayItem_(queue.shift());
        after(.14,next);
      }catch(e){busy=false;title("Unavailable");warn(e);}
    }
    next();
  }
  function poll(){
    if(!enabled) return;
    try{
      const manager=cls("SBMainSwitcherControllerCoordinator").sharedInstance();
      if(!manager||!manager.isAnySwitcherVisible()){unmount();return;}
      if(button&&!button.window()) unmount();
      if(!button){
        const card=views("SBFluidSwitcherItemContainer").find(c=>c.window()&&!c.isHidden()&&c.alpha()>.5);
        if(!card) return;
        const win=card.window(),b=win.bounds(),W=b[2],H=b[3];
        if(W>=H) return;
        // A single segment records a completed tap, even between timer ticks.
        const control=cls("UISegmentedControl").alloc().initWithItems_(["Clear All"]);
        control.setFrame_([(W-152)/2,H*.875,152,44]);
        control.setSelectedSegmentIndex_(-1);
        control.setBackgroundColor_(cls("UIColor").secondarySystemBackgroundColor());
        control.layer().setCornerRadius_(22);
        control.setClipsToBounds_(true);
        whenGone(control,"setHidden:",1);
        win.addSubview_(control);
        button=control;
      }
      const now=Date.now();
      if(armed&&now>armed){armed=0;title("Clear All");}
      if(button.selectedSegmentIndex()===0){
        button.setSelectedSegmentIndex_(-1);
        if(busy) return;
        if(!armed){armed=now+3000;title("Tap to confirm");}
        else {armed=0;clearRecents(manager);}
      }
    }catch(e){warn(e);unmount();if(stop)stop();stop=null;}
  }
  function start(on){
    enabled=false;
    if(stop)stop();
    stop=null;unmount();diagnosed=false;
    scale=Math.max(.50,Math.min(.66,(Number(pref("previewWidth"))||60)/100));
    enabled=!!on;
    if(enabled){stop=every(.22,poll);poll();}
  }
  onSwitch(start);
  onPrefs(()=>{if(enabled)start(true);});
  start(true);
})();
