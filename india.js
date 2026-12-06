"use strict";
const india = window.indiaEvidence;
const element = id => document.getElementById(id);
const formatNumber = value => new Intl.NumberFormat("en-IN").format(value);
const formatRate = value => value == null ? "—" : value.toFixed(2);
const periodLabel = p => p === "2025 H1" ? "Jan–Jun 2025" : p;

for (const [id,url] of Object.entries({"field-source":india.sources.study,"airport-source":india.sources.airports,
                                     "national-source":india.sources.national,"aai-source":india.sources.movementIndex})) {
  element(id).href=url;
}

function rowElement(values, active) {
  const row=document.createElement("tr");
  values.forEach((value,index)=>{
    const cell=document.createElement(index === 0 ? "th" : "td");
    if(index === 0) cell.scope="row";
    cell.textContent=value;
    if(index===active) cell.className="active";
    row.append(cell);
  });
  return row;
}

function renderNational() {
  const rates=element("national-measure").value==="rate";
  const key=rates?"reportsPer10000AaiMovements":"confirmedReports";
  const formatter=rates?formatRate:formatNumber;
  const series=india.nationalMatched;
  const peak=rates?8:2000;
  const list=element("national-bars");
  list.setAttribute("aria-label",rates?"Reports per 10,000 AAI movements by year":"Confirmed reports by year");
  list.replaceChildren(...series.map(record=>{
    const item=document.createElement("li"),value=document.createElement("strong"),
      bar=document.createElement("span"),label=document.createElement("span");
    value.textContent=formatter(record[key]);
    bar.className="bar";
    bar.setAttribute("aria-hidden","true");
    bar.style.setProperty("--count",record[key]/peak*2000);
    label.textContent=record.period;
    item.append(value,bar,label);
    return item;
  }));
  const percent=(100*(series[4][key]/series[3][key]-1)).toFixed(1);
  element("national-change").textContent="+"+percent+"% "+(rates?"in the reported rate":"in confirmed reports")+" from 2024 to 2025";
  element("national-rows").replaceChildren(...series.map(r=>rowElement([
    r.period,formatNumber(r.confirmedReports),formatNumber(r.aaiMovements),formatRate(r.reportsPer10000AaiMovements)
  ],rates?3:1)));
}
element("national-measure").onchange=renderNational;
renderNational();

const airports=[...new Map(india.airports.map(r=>[r.iata,r.airport])).entries()].sort((a,b)=>a[1].localeCompare(b[1]));
for (const [code, name] of airports) element("airport").add(new Option(name+" ("+code+")",code));
element("airport").value="MAA";

function renderAirport() {
  const code=element("airport").value;
  const measure=element("measure").value;
  const rows=india.airports.filter(r=>r.iata===code && (!r.partial || element("partial").checked));
  const tableRows=rows.map(r=>rowElement([periodLabel(r.period),formatNumber(r.confirmedReports),
    r.aaiMovements==null?"—":formatNumber(r.aaiMovements),formatRate(r.reportsPer10000AaiMovements)],measure==="count"?1:3));
  element("airport-rows").replaceChildren(...tableRows);
  const prior=rows.find(r=>r.period==="2023"), latest=rows.find(r=>r.period==="2024");
  const left=measure==="count"?formatNumber(prior.confirmedReports):formatRate(prior.reportsPer10000AaiMovements);
  const right=measure==="count"?formatNumber(latest.confirmedReports):formatRate(latest.reportsPer10000AaiMovements);
  element("comparison").textContent=latest.airport+" · "+left+" in 2023 and "+right+" in 2024"+
    (measure==="count"?" confirmed reports":" reports per 10,000 AAI movements");
  element("airport-caption").textContent=latest.airport+" ("+code+") · Airport-period records and denominators";
}
for (const id of ["airport","measure","partial"]) element(id).onchange=renderAirport;
renderAirport();
