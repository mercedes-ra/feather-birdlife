"use strict";
const E = window.evidence;
const byId = id => document.getElementById(id);
const metric = byId("metric"), activity = byId("activity"), windowSelect = byId("window");
const canvas = byId("plot"), cx = canvas.getContext("2d");
const titles = {Total:"All activities",Civil:"Small civil aircraft",Jet:"Jets",BombingJet:"Bombing jets",
  Helicopter:"Helicopters",Transport:"Transport aircraft",Season:"Small civil aircraft · summer 2018"};
const durations = {"96s":"96 seconds","10m":"10 minutes","1h":"1 hour"};
const colors = [[69,55,129],[40,123,142],[64,184,121],[253,231,37]];
const rasterIndex = {Civil:2,Jet:3,BombingJet:4,Helicopter:5,Transport:6,Total:7,Season:2};
const gridItems = { study:new Map(E.study.map(row=>[row[0]+","+row[1],row])),
  civil:new Map(E.civil.map(row=>[row[0]+","+row[1],row])) };
let view, chosen, binsOnScreen=[];
const format = n => new Intl.NumberFormat("en").format(n);
const pct = x => x ? x < .0001 ? x.toExponential(2)+"%" : x.toFixed(4)+"%" : "0%";
const options = (el, pairs, old) => {
  el.replaceChildren(...pairs.map(([k,v])=>new Option(v,k)));
  if (pairs.some(([k])=>k===old)) el.value=old;
};
function controls() {
  const isMap=metric.value==="dee", previous=activity.value;
  const keys=Object.keys(titles).filter(k=>isMap || !["Total","Season"].includes(k));
  options(activity,keys.map(k=>[k,titles[k]]),previous);
  updateWindows();
}
function updateWindows() {
  const isMap=metric.value==="dee", key=activity.value;
  byId("window-label").hidden=isMap;
  options(windowSelect,Object.entries(durations).filter(([k])=>E.series[key+"_"+k]),windowSelect.value);
  chosen=null;
  render();
}
function details(kind,title,value,detail,rows) {
  for(const [k,v] of Object.entries({kind,"detail-title":title,value,detail})) byId(k).textContent=v;
  byId("meta").replaceChildren(...rows.flatMap(([k,v])=>{
    const dt=document.createElement("dt"),dd=document.createElement("dd");
    dt.textContent=k;dd.textContent=v;return [dt,dd];
  }));
}
function palette(value,max) {
  const pos=3*Math.max(0,Math.min(1,value/max));
  const low=Math.min(2,Math.floor(pos)), mix=pos-low;
  return "rgba("+colors[low].map((v,i)=>Math.round(v*(1-mix)+colors[low+1][i]*mix)).join(",")+",0.84)";
}
function mapRender() {
  const k=activity.value, seasonal=k==="Season", idx=rasterIndex[k], rows=seasonal?E.civil:E.study;
  const maximum=rows.reduce((max,r)=>Math.max(max,r[idx]??0),0);
  const fixed=seasonal?[100000,285000,538000,642300]:[115900,142100,572400,592000];
  const W=canvas.width,H=canvas.height, s=Math.min(W/(fixed[1]-fixed[0]),H/(fixed[3]-fixed[2]));
  const x=rd=>(rd-(fixed[0]+fixed[1])/2)*s+W/2, y=rd=>((fixed[2]+fixed[3])/2-rd)*s+H/2;
  view={x,y,s,rows,idx,seasonal,max:maximum};
  cx.fillStyle="#0b2834";cx.fillRect(0,0,W,H);
  cx.fillStyle="#305455";cx.strokeStyle="#799591";cx.lineWidth=1.4;
  for(const polygon of E.land){
    cx.beginPath();
    for(const ring of polygon) ring.forEach(([e,n],i)=>i?cx.lineTo(x(e),y(n)):cx.moveTo(x(e),y(n)));
    cx.fill("evenodd");cx.stroke();
  }
  for (const r of rows){
    if(r[idx]===null) continue;
    cx.fillStyle=palette(r[idx],maximum);
    cx.fillRect(x(r[0]-100),y(r[1]+100),200*s+.14,200*s+.14);
  }
  const maps=seasonal?E.places:E.places.filter(([name])=>["Vliehors","Vlieland","Texel","Griend"].includes(name));
  cx.font="bold 20px system-ui";cx.textBaseline="middle";cx.lineWidth=5;cx.strokeStyle="#0b2834";cx.fillStyle="#fffce9";
  for(const [label,a,b] of maps){
    const xx=x(a)+6, yy=y(b);
    if(xx<5 || xx+cx.measureText(label).width+5>W || yy<13 || yy>H-13) continue;
    cx.strokeText(label,xx,yy);cx.fillText(label,xx,yy);
  }
  if(chosen){
    cx.strokeStyle="#ffffff";cx.lineWidth=2.5;cx.strokeRect(x(chosen[0]-100),y(chosen[1]+100),200*s,200*s);
    cx.strokeStyle="#fffce9";cx.beginPath();cx.arc(x(chosen[0]),y(chosen[1]),13,0,2*Math.PI);cx.stroke();
  }
  const km=seasonal?20000:5000;cx.fillStyle="#fffce9";cx.fillRect(25,H-40,km*s,3);
  cx.font="16px system-ui";cx.fillText(km/1000+" km",25,H-18);
  byId("legend").innerHTML='<span class="swatch"></span><span>0 to '+pct(maximum)+' additional DEE · scale for this layer</span><span>Natural Earth coastline</span>';
  details("SOURCE MODEL",chosen?"Selected grid cell":"Modelled energy expenditure",
    chosen?pct(chosen[idx]):pct(maximum)+" peak mean",
    chosen?"Source estimate for this cell.":"Select a shaded cell to inspect its source value.",
    [["Activity",titles[k]],["Period",seasonal?"July–September 2018":"May 2017–March 2019 (700 days)"],
      ["Grid","200 × 200 m, Dutch RD"],["Denominator","700 kJ per bird per day"],
      ...(chosen?[["Cell centre",chosen[0]+" E, "+chosen[1]+" N (m)"]]:[]),
      ["Source CSV",seasonal?"Raster_DEE_Civil_JulySeptember2018.csv":"Raster_DEE_StudyArea.csv"]]);
}
function chartRender() {
  const s=E.series[activity.value+"_"+windowSelect.value], flag=metric.value==="flag";
  if(!s) {details("UNAVAILABLE","No matching source table","","Choose an available window.",[]);return;}
  const W=canvas.width,H=canvas.height,L=112,R=40,T=58,B=125, baseline=H-B;
  const field=flag?"flag":"delta", count=flag?"nFlag":"nDelta";
  const values=s.bins.map(b=>b[field]).filter(v=>v!==null);
  const lo=flag?0:Math.min(0, ...values)*1.14, hi=flag?100:Math.max(1,...values)*1.13;
  const y=v=>baseline-(v-lo)/(hi-lo)*(baseline-T), step=(W-L-R)/s.bins.length;
  cx.fillStyle="#102a2c";cx.fillRect(0,0,W,H);cx.font="20px system-ui";cx.textBaseline="middle";
  cx.textAlign="left";cx.fillStyle="#f6f2dd";cx.fillText(flag?"Greater displacement during disturbance (%)":"Mean paired displacement difference (m)",L,25);
  for(let i=0;i<=4;i++){
    const value=lo+(hi-lo)*i/4,yy=y(value);
    cx.strokeStyle="#416360";cx.beginPath();cx.moveTo(L,yy);cx.lineTo(W-R,yy);cx.stroke();
    cx.textAlign="right";cx.fillStyle="#c6d9d1";cx.fillText(format(Math.round(value)),L-11,yy);
  }
  cx.textAlign="center";binsOnScreen=[];
  for(const [i,b] of s.bins.entries()){
    const x=L+(i+.5)*step,v=b[field], n=b[count];
    binsOnScreen.push([x,b]);
    if(v!==null){
      cx.fillStyle=chosen===b?"#fffce9":n<5?"#759b90":"#d8e987";
      cx.fillRect(x-26,Math.min(y(v),y(0)),52,Math.max(2,Math.abs(y(v)-y(0))));
    }
    cx.fillStyle="#f6f2dd";cx.fillText(b.label,x,baseline+25);
    cx.font="17px system-ui";cx.fillStyle="#b1c9c3";cx.fillText("n="+format(n),x,baseline+52);cx.font="20px system-ui";
  }
  cx.fillStyle="#b1c9c3";cx.fillText("Source distance (km) · lower bound included, upper excluded",W/2,H-25);cx.textAlign="left";
  const q=s.summary,n=flag?q.proxy_valid:q.displacement_valid;
  byId("legend").textContent=flag
    ?"Observed proxy = share of rows with greater displacement than control. Fitted flight estimate in the paper uses a separate model."
    :"Mean disturbed minus control displacement. Muted bars represent bins with fewer than five rows.";
  details("DESCRIPTIVE SUMMARY",chosen?"Distance bin "+chosen.label+" km":titles[activity.value],
    chosen?(chosen[field]===null?"No usable rows":flag?chosen[field].toFixed(1)+"%":format(Math.round(chosen[field]))+" m"):format(n)+" usable rows",
    (chosen?format(chosen[count])+" usable rows in this bin. ":"")+"Birds and aircraft IDs can recur."+
      (activity.value==="Helicopter"?" Helicopter distance uses the target reference.":""),
    [["Window",durations[windowSelect.value]],["Denominator",format(n)+" paired records across bins"],
      ["Distinct birds",format(q.unique_birds)],["Distinct aircraft IDs",format(q.unique_aircraft_record_ids)],
      ["Coverage",q.first_measurement_utc.slice(0,10)+" to "+q.last_measurement_utc.slice(0,10)],
      ["Resolution","Distance bins. No raster applied."],["Source CSV",q.file]]);
}
function render(){
  byId("peak").hidden=metric.value!=="dee";
  if(metric.value==="dee")mapRender();else chartRender();
}
canvas.addEventListener("click",event=>{
  const rect=canvas.getBoundingClientRect(), x=(event.clientX-rect.left)*canvas.width/rect.width,
    y=(event.clientY-rect.top)*canvas.height/rect.height;
  if(metric.value==="dee"){
    const a=100+200*Math.round(((x-view.x(0))/view.s-100)/200);
    const b=100+200*Math.round(((view.y(0)-y)/view.s-100)/200);
    const r=(view.seasonal?gridItems.civil:gridItems.study).get(a+","+b);
    chosen=r && r[view.idx]!==null?r:null;
  }else{
    chosen=binsOnScreen.reduce((best,v)=>Math.abs(x-v[0])<Math.abs(x-best[0])?v:best)[1];
  }
  render();
});
byId("peak").onclick=()=>{chosen=view.rows.find(r=>r[view.idx]===view.max);render();};
byId("readiness").onclick=()=>byId("readiness-panel").showModal();
metric.onchange=controls;activity.onchange=updateWindows;windowSelect.onchange=()=>{chosen=null;render();};
controls();
const params=new URLSearchParams(location.search);
if(params.has("capture")) document.body.classList.add("capture");
if(["dee","flag","delta"].includes(params.get("metric"))){
  metric.value=params.get("metric"); controls();
  if([...activity.options].some(o=>o.value===params.get("activity"))){
    activity.value=params.get("activity"); updateWindows();
  }
  if([...windowSelect.options].some(o=>o.value===params.get("window"))){
    windowSelect.value=params.get("window"); render();
  }
}
if(params.has("peak") && metric.value==="dee") byId("peak").click();
if(params.has("readiness")) byId("readiness").click();
