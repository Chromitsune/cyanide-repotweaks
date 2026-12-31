const art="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";
(function(){
  let geometry="", panel, digits=[], previous="", stop, enabled=true;
  const two=n=>("0"+n).slice(-2);
  function time(d,full){
    const h=d.getHours();
    return two(full?h:(h%12||12))+two(d.getMinutes());
  }
  function clear(){
    if(panel) panel.removeFromSuperview();
    panel=null; digits=[]; previous="";
  }
  function label(row,x,y,w,h,pt){
    const l=cls("UILabel").alloc().initWithFrame_([x,y,w,h]);
    l.setTextAlignment_(1);
    l.setTextColor_(cls("UIColor").blackColor());
    l.setFont_(cls("UIFont").boldSystemFontOfSize_(pt));
    row.addSubview_(l);
    return l;
  }
  function mount(){
    const host=views("SBFLockScreenDateView").find(v=>v.window() && v.bounds()[2]>100 && v.bounds()[3]>38);
    if(!host) return;
    const b=host.bounds(), w=b[2];
    const clearance=pref("clearance");
    const top=Math.min(clearance==null?32:Number(clearance),b[3]-38);
    const h=b[3]-top;
    const width=Math.min(w*(Number(pref("size"))||86)/100,4.28*(h-4));
    const s=width/4.28;
    geometry=b.join(",");
    const data=cls("NSData").alloc().initWithBase64EncodedString_options_(art,0);
    const picture=cls("UIImage").imageWithData_(data);
    if(!picture) throw Error("Missing artwork");
    panel=cls("UIView").alloc().initWithFrame_([b[0],b[1]+top,w,h]);
    panel.setBackgroundColor_(cls("UIColor").colorWithRed_green_blue_alpha_(0.045,0.085,0.16,1));
    panel.layer().setCornerRadius_(Math.min(18,h/5));
    const row=cls("UIView").alloc().initWithFrame_([(w-width)/2,(h-s)/2,width,s]);
    row.setUserInteractionEnabled_(false);
    panel.addSubview_(row);
    panel.setUserInteractionEnabled_(false);
    for(let i=0;i<4;i++){
      const x=(i+(i>=2?0.28:0))*s;
      const sprite=cls("UIImageView").alloc().initWithFrame_([x,0,s,s]);
      sprite.setImage_(picture);
      row.addSubview_(sprite);
      digits.push(label(row,x+s*.244,s*.464,s*.50,s*.34,s*.307));
    }
    const colon=label(row,2*s,0,.28*s,s,.38*s);
    colon.setText_(":");
    colon.setTextColor_(cls("UIColor").whiteColor());
    colon.setShadowColor_(cls("UIColor").blackColor());
    colon.setShadowOffset_([1,1]);
    panel.setHidden_(true);
    host.addSubview_(panel);
    whenGone(panel,"setHidden:",1);
  }
  function tick(){
    if(!enabled) return;
    try{
      if(panel && (!panel.window() || panel.superview().bounds().join(",")!==geometry)) clear();
      if(!panel) mount();
      if(!panel) return;
      const t=time(new Date(),pref("format")==="24-hour");
      if(previous===t) return;
      digits.forEach((l,i)=>l.setText_(t[i]));
      panel.setHidden_(false);
      previous=t;
    }catch(e){log("TailsClock",String(e)); clear(); if(stop) stop(); enabled=false;}
  }
  function start(on){
    if(stop) stop();
    stop=null; clear(); enabled=on;
    if(on){tick(); if(enabled) stop=every(1,tick);}
  }
  onSwitch(start);
  onPrefs(()=>{if(enabled) start(true);});
  start(true);
})();
