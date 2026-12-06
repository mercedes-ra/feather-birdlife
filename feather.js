'use strict';

const byId = id => document.getElementById(id);
const {airports, regions} = window.tamilNaduEvidence;
const india = window.indiaEvidence;
const dutch = window.evidence;
const airportSelect = byId('airport-select');
const measureSelect = byId('measure');
const number = new Intl.NumberFormat('en-IN');
const rate = new Intl.NumberFormat('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const scope = 'Public-data research prototype';
const study = 'https://doi.org/10.1111/1365-2664.13742';
const dryad = 'https://doi.org/10.5061/dryad.wh70rxwkd';
const views = new Set(['insights', 'map', 'sim', 'track', 'audit', 'brief', 'contribute']);
const storageKey = 'feather.field-log.v1';
const trackForm = byId('track-form');
const fieldNames = ['site', 'habitat', 'date', 'time', 'minutes', 'count', 'species', 'behaviour', 'aircraft', 'note', 'aircraftTime', 'aircraftAltitude'];
const clockTime = /^([01]\d|2[0-3]):[0-5]\d$/;
let savedRecords = [];
let storageAvailable = false;
let preferredMeasure = measureSelect.value;

function escapeHtml(value) {
  const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

const nice = (value, formatter = number) => value === null ? '—' : formatter.format(value);
const airport = () => airports.find(item => item.code === airportSelect.value);
const recordsFor = code => savedRecords.filter(record => record.airport === code);

function evidenceFor(site) {
  const matched = india.airports.filter(row => row.iata === site.code && /^202[34]$/.test(row.period));
  const years = Array.from(new Set([...site.annual.map(row => row.year), ...matched.map(row => Number(row.period))])).sort();
  return years.map(year => {
    const counts = matched.find(row => Number(row.period) === year);
    const local = site.annual.find(row => row.year === year);
    return {
      year,
      movements: local?.movements ?? counts?.aaiMovements ?? null,
      count: counts?.confirmedReports ?? null,
      rate: counts?.reportsPer10000AaiMovements ?? null,
    };
  });
}

function movementTrend(rows) {
  const previous = rows.find(row => row.year === 2024)?.movements;
  const current = rows.find(row => row.year === 2025)?.movements;
  if (!previous || current == null) return '';
  const change = (100 * (current / previous - 1)).toFixed(1);
  const direction = current >= previous ? '+' : '';
  return `Aircraft movements changed from ${nice(previous)} in 2024 to ${nice(current)} in 2025 (${direction}${change}%).`;
}

function strikeCoverage(rows) {
  return rows.some(row => row.count !== null)
    ? 'Confirmed reports cover 2023 and 2024. Rates use aircraft movements for the same airport and year.'
    : 'The Ministry panel has no comparable local strike series. A reporting rate requires strike counts and aircraft movements for the same years.';
}

function evidenceTable(rows, caption) {
  const showStrikes = rows.some(row => row.count !== null);
  const reportValue = (value, formatter) => value === null
    ? '<span class="unavailable">Outside published series</span>' : nice(value, formatter);
  return `<caption class="sr-only">${caption}</caption>
    <thead><tr><th scope="col">Calendar year</th><th scope="col">AAI movements</th>
    ${showStrikes ? '<th scope="col">Confirmed reports</th><th scope="col">Reports per 10,000 movements</th>' : ''}</tr></thead>
    <tbody>${rows.map(row => `<tr><th scope="row">${row.year}</th><td>${nice(row.movements)}</td>
    ${showStrikes ? `<td>${reportValue(row.count)}</td><td>${reportValue(row.rate, rate)}</td>` : ''}</tr>`).join('')}</tbody>`;
}

function renderDetails(target, details) {
  byId(target).replaceChildren(...details.map(([label, value]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    return row;
  }));
}

function renderTamilNadu(target) {
  const project = ([lon, lat]) => [(360 + (lon - 78.25) * 82).toFixed(1), (196 - (lat - 10.8) * 83).toFixed(1)];
  const pathFor = ring => 'M' + ring.map(point => project(point).join(',')).join('L') + 'Z';
  const map = byId(target);
  const previouslyFocused = map.querySelector('a:focus')?.dataset.airport;
  const shapes = regions.toSorted((a, b) => (a.name === 'Tamil Nadu') - (b.name === 'Tamil Nadu')).map(region => {
    const focus = region.name === 'Tamil Nadu' ? ' focus' : '';
    return `<path class="region${focus}" d="${region.rings.map(pathFor).join(' ')}" fill-rule="evenodd"></path>`;
  }).join('');
  const markers = airports.map(item => {
    const [x, y] = project(item.position);
    const selected = item.code === airport().code;
    const hasMatch = evidenceFor(item).some(row => row.rate !== null);
    const labelLeft = item.code === 'CJB' || item.code === 'SXV';
    const uri = target === 'overview-map' ? '#insights' : '#map';
    return `<a class="map-marker${selected ? ' selected' : ''}" href="${uri}" data-airport="${item.code}"
      aria-label="${item.name}, ${hasMatch ? 'published strike and movement data' : 'movement data only'}"${selected ? ' aria-current="true"' : ''}>
      <g transform="translate(${x} ${y})">
        <circle r="20" fill="transparent"></circle><circle class="halo" r="11"></circle>
        <circle class="point${hasMatch ? ' paired-point' : ''}" r="6.5"></circle>
        <text x="${labelLeft ? -14 : 14}" y="5" text-anchor="${labelLeft ? 'end' : 'start'}">${item.name}</text>
      </g></a>`;
  }).join('');
  map.innerHTML = `<svg viewBox="0 0 720 415" aria-label="Select one of six Tamil Nadu airports">
    <path class="map-grid" d="M113 0V415 M237 0V415 M360 0V415 M483 0V415 M606 0V415 M0 72H720 M0 196H720 M0 320H720"></path>
    ${shapes}<text x="541" y="193" class="map-label">BAY OF BENGAL</text>
    <text x="33" y="367" class="map-label">ARABIAN SEA</text><text x="498" y="390" class="map-label">SRI LANKA</text>${markers}
  </svg>`;
  if (previouslyFocused) map.querySelector(`[data-airport="${previouslyFocused}"]`)?.focus({preventScroll:true});
}

function renderInsights(site) {
  const rows = evidenceFor(site);
  const paired = rows.filter(row => row.rate !== null);
  for (const option of measureSelect.options) {
    option.disabled = !rows.some(row => row[option.value] !== null);
  }
  measureSelect.value = measureSelect.querySelector(`option[value="${preferredMeasure}"]`).disabled ? 'movements' : preferredMeasure;
  const measure = measureSelect.value;
  const comparison = rows.filter(row => row[measure] !== null && (measure !== 'movements' || row.year >= 2024));
  byId('airport-status').textContent = measure === 'movements' ? 'Calendar-year aircraft movements' : 'Matched 2023–2024 baseline';
  byId('airport-title').textContent = `${site.name} · ${site.code}`;
  const max = Math.max(1, ...comparison.map(row => row[measure]));
  byId('comparison-bars').innerHTML = comparison.length ? comparison.map(row => {
    const value = row[measure];
    return `<div class="bar-line"><span>${row.year}</span><span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:${100 * value / max}%"></span></span><strong>${nice(value, measure === 'rate' ? rate : number)}</strong></div>`;
  }).join('') : '<p class="caption">No movement data for this airport.</p>';
  const note = measure !== 'movements' && paired.length
    ? 'Chennai recorded one more confirmed strike in 2024. Aircraft movements rose enough that the reported rate per 10,000 movements edged down.'
    : movementTrend(rows);
  byId('comparison-note').textContent = note;
  byId('insights-table').innerHTML = evidenceTable(rows, 'Published evidence by year for the selected airport');
  byId('insights-coverage').textContent = strikeCoverage(rows);
  renderTamilNadu('overview-map');
}

function renderMap(site) {
  const [lon, lat] = site.position;
  byId('map-airport-title').textContent = `${site.name} · ${site.code}`;
  renderDetails('map-details', [
    ['Reference coordinates', `${lat.toFixed(4)}° N, ${lon.toFixed(4)}° E`],
    ...site.annual.map(row => [`${row.year} AAI movements`, nice(row.movements)]),
    ['Matched strike counts', evidenceFor(site).some(row => row.rate !== null) ? '2023–2024 in this view' : 'Unavailable in the panel'],
  ]);
  renderTamilNadu('detail-map');
}

const simCanvas = byId('threshold-map');
const cellMetres = 200;
const eastings = dutch.study.map(row => row[0]);
const northings = dutch.study.map(row => row[1]);
const firstEasting = Math.min(...eastings);
const firstNorthing = Math.max(...northings);
const rasterColumns = 1 + (Math.max(...eastings) - firstEasting) / cellMetres;
const rasterRows = 1 + (firstNorthing - Math.min(...northings)) / cellMetres;
const cellPixels = Math.min((simCanvas.width - 86) / rasterColumns, (simCanvas.height - 59) / rasterRows);
const rasterLeft = (simCanvas.width - rasterColumns * cellPixels) / 2;
const rasterTop = (simCanvas.height - rasterRows * cellPixels) / 2;
const rasterCells = new Map(dutch.study.map(row => [`${row[0]},${row[1]}`, row]));
let pinnedRasterCell = null;
let displayedRasterCell = dutch.study[0];

function rasterPosition([easting, northing]) {
  return [
    rasterLeft + (easting - firstEasting) * cellPixels / cellMetres + cellPixels / 2,
    rasterTop + (firstNorthing - northing) * cellPixels / cellMetres + cellPixels / 2,
  ];
}

function selectRasterCell(easting, northing) {
  const cell = rasterCells.get(`${easting},${northing}`);
  if (!cell || cell === pinnedRasterCell) return;
  pinnedRasterCell = cell;
  renderSim();
}

function formatDee(value) {
  return `${value > 0 && value < 0.0001 ? '<0.0001' : value.toFixed(4)}% DEE`;
}

function renderSim() {
  const threshold = Number(byId('sim-threshold').value);
  const layer = Number(byId('sim-layer').value);
  for (const button of byId('aircraft-choices').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.layer) === layer));
  }
  const canvas = simCanvas;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#16342f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(12, 10, canvas.width - 24, canvas.height - 20);
  ctx.clip();
  const shoreline = new Path2D();
  for (const polygon of dutch.land) {
    for (const ring of polygon) {
      ring.forEach((point, i) => i ? shoreline.lineTo(...rasterPosition(point)) : shoreline.moveTo(...rasterPosition(point)));
      shoreline.closePath();
    }
  }
  ctx.fillStyle = '#294b3f';
  ctx.fill(shoreline, 'evenodd');
  let count = 0;
  let peak = dutch.study[0];
  for (const row of dutch.study) {
    const [cx, cy] = rasterPosition(row);
    const x = cx - cellPixels / 2;
    const y = cy - cellPixels / 2;
    const above = row[layer] >= threshold;
    count += Number(above);
    if (row[layer] > peak[layer]) peak = row;
    ctx.fillStyle = above ? '#f2bc69' : '#6b9284';
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(x + cellPixels) - Math.round(x), Math.round(y + cellPixels) - Math.round(y));
  }
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = '#193d34';
  ctx.stroke(shoreline);
  ctx.font = '650 14px system-ui';
  ctx.lineWidth = 3;
  ctx.fillStyle = '#f1f5e9';
  for (const [label, x, y] of dutch.places) {
    if (label !== 'Vlieland' && label !== 'Vliehors' && label !== 'Texel') continue;
    const point = rasterPosition([x, y]);
    ctx.strokeText(label, ...point);
    ctx.fillText(label, ...point);
  }
  displayedRasterCell = pinnedRasterCell ?? peak;
  const [easting, northing] = displayedRasterCell;
  const [markerX, markerY] = rasterPosition(displayedRasterCell);
  ctx.beginPath();
  ctx.arc(markerX, markerY, 7, 0, 2 * Math.PI);
  ctx.strokeStyle = '#152e27';
  ctx.lineWidth = 4.5;
  ctx.stroke();
  ctx.strokeStyle = '#fffbe8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#f1f5e9';
  ctx.font = '600 16px system-ui';
  ctx.fillText('Dutch Wadden Sea', 16, 28);
  ctx.fillText('200 × 200 m cells · Dutch RD', 16, canvas.height - 12);
  byId('threshold-label').textContent = `${threshold.toFixed(2)}% DEE`;
  byId('sim-cell-kind').textContent = displayedRasterCell === peak ? 'Peak cell in this layer' : 'Selected cell';
  byId('sim-cell-value').textContent = formatDee(displayedRasterCell[layer]);
  byId('sim-cell-coordinates').textContent = `${easting} E · ${northing} N (m)`;
  byId('sim-cell-threshold').textContent = displayedRasterCell[layer] >= threshold ? 'Meets threshold' : 'Below threshold';
  renderDetails('sim-results', [
    ['Cells meeting threshold', `${nice(count)} / ${nice(dutch.study.length)}`],
    ['Share of deposited cells', `${(100 * count / dutch.study.length).toFixed(1)}%`],
    ['Peak modelled cell', formatDee(peak[layer])],
  ]);
}

function auditFor(site) {
  const paired = evidenceFor(site).some(row => row.rate !== null);
  const localRows = recordsFor(site.code).length;
  return [
    {status:'Available', title:'AAI aircraft movements', detail:'Official aggregate traffic reconstructed for full calendar years 2024 and 2025.'},
    {status:paired ? 'Available' : 'Needed', title:'Confirmed strike counts', detail: paired
      ? 'The Ministry panel supports matched 2023 and 2024 calendar years. Its 2025 airport figure covers January–June.' 
      : 'The Ministry panel used here does not provide comparable airport counts. Request a same-site, same-period series.'},
    {status:'Needed', title:'Strike incident details', detail:'Request de-identified date or time band, species if identified, flight phase and effects on flight.'},
    {status:localRows ? 'User-supplied' : 'Needed', title:'Local bird observations', detail: localRows
      ? `${nice(localRows)} entry or entries in this browser. Check survey effort, species identification and time coverage before analysis.`
      : 'Use repeated point counts to document site, effort, species, counts and behaviour.', href:'#track', action:'Open field log'},
    {status:'Needed', title:'Local habitats and exposure', detail:'Confirm survey sites and habitat types locally. Aircraft event timing and altitude are required for an exposure analysis.'},
    {status:'Research reference', title:'Published Dutch disturbance', detail:'The Wadden Sea model shows how avian disturbance can be studied with matched bird and aircraft data.', href:'#sim', action:'Explore the reference model'},
  ];
}

function renderAudit(site) {
  byId('audit-airport').textContent = `${site.name} · ${site.code} · Coverage in FEATHER’s current data`;
  byId('audit-items').innerHTML = auditFor(site).map(item =>
    `<article class="card audit-card"><p class="context-label${item.status === 'Needed' ? ' next' : ''}">${item.status}</p><h2>${item.title}</h2><p>${item.detail}</p>
    ${item.href ? `<a href="${item.href}">${item.action}</a>` : ''}</article>`
  ).join('');
  byId('audit-calculations').innerHTML = site.annual.map(row => `<tr><th scope="row">${row.year}</th>
    ${row.inputs.map(input => `<td><a href="${escapeHtml(input.url)}">${nice(input.value)}</a></td>`).join('')}
    <td><strong>${nice(row.movements)}</strong></td></tr>`).join('');
  const links = [
    ['Research notes', 'README.md'],
    ['Ministry strike-reporting table', india.sources.airports],
    ['Full strike and movement method', 'output/India_Strike_Methods.md'],
  ];
  byId('audit-sources').innerHTML = links.map(([text, href]) => `<a href="${escapeHtml(href)}">${text}</a>`).join('');
}

function validateRecord(raw) {
  if (!raw || typeof raw !== 'object' || !airports.some(site => site.code === raw.airport)) return null;
  if (typeof raw.id !== 'string' || !/^[a-z0-9-]{8,80}$/i.test(raw.id)) return null;
  if (typeof raw.site !== 'string' || !raw.site.trim() || raw.site.length > 80) return null;
  if (typeof raw.species !== 'string' || raw.species.length > 80 || typeof raw.note !== 'string' || raw.note.length > 500) return null;
  if (typeof raw.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) return null;
  const date = new Date(`${raw.date}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== raw.date) return null;
  if (typeof raw.time !== 'string' || !clockTime.test(raw.time)) return null;
  if (!Number.isInteger(raw.minutes) || raw.minutes < 1 || raw.minutes > 1440) return null;
  if (!Number.isInteger(raw.count) || raw.count < 0 || raw.count > 1000000) return null;
  if (raw.count === 0 && (raw.species.trim() || raw.behaviour !== 'Not recorded')) return null;
  for (const key of ['habitat', 'behaviour', 'aircraft']) {
    if (![...trackForm.elements[key].options].some(option => option.value && option.value === raw[key])) return null;
  }
  const aircraftTime = raw.aircraftTime ?? '';
  const aircraftAltitude = raw.aircraftAltitude ?? '';
  if (aircraftTime !== '' && (typeof aircraftTime !== 'string' || !clockTime.test(aircraftTime))) return null;
  if (aircraftAltitude !== '' && (!Number.isSafeInteger(aircraftAltitude) || aircraftAltitude < 0)) return null;
  if (raw.aircraft !== 'Observed' && (aircraftTime !== '' || aircraftAltitude !== '')) return null;
  return Object.fromEntries(['id', 'airport', ...fieldNames].map(key => {
    const value = key === 'aircraftTime' ? aircraftTime : key === 'aircraftAltitude' ? aircraftAltitude : raw[key];
    return [key, typeof value === 'string' ? value.trim() : value];
  }));
}

function syncAircraftFields() {
  const fields = byId('aircraft-encounter');
  const hasAircraft = trackForm.elements.aircraft.value === 'Observed';
  fields.hidden = fields.disabled = !hasAircraft;
}

function readLog() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(stored)) throw new Error('Invalid log');
    savedRecords = stored.map(validateRecord).filter(Boolean);
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
}

function storeLog() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(savedRecords));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
}

function renderTrack(site) {
  const local = recordsFor(site.code);
  byId('track-airport').textContent = `${site.name} · ${site.code} · Green Management Programme point counts`;
  byId('storage-notice').textContent = storageAvailable
    ? 'Local browser storage. Export a backup to share or preserve the log.'
    : 'Browser storage is unavailable. Entries will last only for this session. Export a backup before closing the page.';
  byId('download-csv').disabled = !local.length;
  byId('download-log').disabled = !savedRecords.length;
  byId('observations').innerHTML = local.length ? `<ul class="log-list">${local.toSorted((a,b) =>
    `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`)
  ).map(record => `<li><strong>${escapeHtml(record.count === 0 ? 'No birds recorded' : record.species || 'Unidentified birds')}</strong>
    <p>${escapeHtml(record.site)} · ${escapeHtml(record.date)} ${escapeHtml(record.time)} IST · ${number.format(record.count)} birds · ${record.minutes} min</p>
    ${record.aircraft === 'Observed' ? `<p>Aircraft observed${record.aircraftTime ? ' · ' + record.aircraftTime + ' IST' : ''}${record.aircraftAltitude !== '' ? ' · ' + nice(record.aircraftAltitude) + ' ft above ground' : ''}</p>` : ''}
    ${record.note ? `<p>${escapeHtml(record.note)}</p>` : ''}
    <button type="button" class="remove-record" data-record="${escapeHtml(record.id)}">Remove entry</button></li>`).join('')}</ul>`
    : '<p class="caption">No observations saved for this airport.</p>';
}

function exportFile(filename, content, mime) {
  const url = URL.createObjectURL(new Blob([content], {type:mime}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

function csvCell(value) {
  const text = String(value);
  const sanitized = /^[\s]*[=+\-@]|^[\t\r]/.test(text) ? "'" + text : text;
  return '"' + sanitized.replaceAll('"', '""') + '"';
}

function briefBody(site) {
  const rows = evidenceFor(site);
  const paired = rows.some(row => row.rate !== null);
  const date = new Intl.DateTimeFormat('en-GB', {dateStyle:'long', timeZone:'Asia/Kolkata'}).format(new Date());
  const inputDocs = new Map(site.annual.flatMap(row => row.inputs).map(input => [input.url, input.annex]));
  if (paired) {
    for (const annex of ['Dec2k22', 'Dec2k23']) inputDocs.set(india.sources.aaiAnnexes[annex], annex);
  }
  const officialSources = [
    ['Ministry strike panel', india.sources.airports],
    ...Array.from(inputDocs, ([url, annex]) => [`AAI ${annex.replace('2k',' 20')}`, url]),
  ];
  return `<p class="context-label">FEATHER · ${scope} · ${date}</p>
  <h2>${site.name} airport monitoring brief</h2>
  <p>Green Management Programme · The American College, Madurai · ${site.code}</p>
  <h3>Published airport evidence</h3>
  <div class="table-wrap"><table>${evidenceTable(rows, 'Published airport evidence by year')}</table></div>
  <p class="caption">${paired
    ? 'Chennai’s 2023–2024 report count rose from 42 to 43, while its reported rate moved from 2.88 to 2.83 per 10,000 AAI movements.'
    : movementTrend(rows)} ${strikeCoverage(rows)}</p>
  <h3>Proposed monitoring steps</h3>
  <ol>
    <li>Request de-identified strike incidents and same-scope movement records, matched by airport and date.</li>
    <li>Agree on safe, approved observation locations and a repeatable point-count schedule. Record effort, bird counts, species, habitat and behaviour.</li>
    <li>Match aircraft pass times and known altitudes above ground to surveys. Use repeat observations and appropriate controls to test whether disturbances or strikes cluster by time and altitude.</li>
  </ol>
  <p><strong>Local log:</strong> ${nice(recordsFor(site.code).length)} user-supplied entries in this browser. Field entries require verification before ecological analysis.</p>
  <h3>Interpretation and sources</h3>
  <p>Published movement totals describe traffic volume. The Dutch Wadden Sea study shows how to analyse local aircraft disturbance using matched records. Any operational changes require site-specific evidence and airport review.</p>
  <p class="source-links">${officialSources.map(([text, url]) => `<a href="${escapeHtml(url)}">${text}</a>`).join('')} <a href="${study}">Wadden Sea study</a></p>`;
}

function renderBrief(site) {
  byId('brief-content').innerHTML = briefBody(site);
}

function renderAirport() {
  const site = airport();
  renderInsights(site);
  renderMap(site);
  renderTrack(site);
  renderAudit(site);
  renderBrief(site);
}

function navigate(focus) {
  const hash = location.hash.slice(1);
  if (hash && !views.has(hash)) return;
  const target = hash || 'insights';
  byId('airport-selector').hidden = target === 'sim' || target === 'contribute';
  for (const id of views) byId(id).hidden = id !== target;
  for (const link of document.querySelectorAll('.workspace-nav a')) {
    if (link.hash === '#' + target) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (focus) {
    window.scrollTo(0, 0);
    byId(target + '-title').focus({preventScroll:true});
  }
}

for (const site of airports) airportSelect.add(new Option(`${site.name} · ${site.code}`, site.code));
const linkedAirport = new URLSearchParams(location.search).get('airport');
if (airports.some(site => site.code === linkedAirport)) airportSelect.value = linkedAirport;
readLog();
renderAirport();
renderSim();
navigate(false);

window.addEventListener('hashchange', () => navigate(true));
airportSelect.addEventListener('change', () => {
  trackForm.reset();
  syncAircraftFields();
  byId('track-message').textContent = '';
  renderAirport();
});
measureSelect.addEventListener('change', () => {
  preferredMeasure = measureSelect.value;
  renderInsights(airport());
});
for (const target of ['overview-map', 'detail-map']) {
  byId(target).addEventListener('click', event => {
    const marker = event.target.closest('[data-airport]');
    if (!marker) return;
    event.preventDefault();
    airportSelect.value = marker.dataset.airport;
    airportSelect.dispatchEvent(new Event('change'));
  });
}
byId('sim-layer').addEventListener('change', renderSim);
byId('sim-threshold').addEventListener('input', renderSim);
byId('sim-peak').addEventListener('click', () => {
  pinnedRasterCell = null;
  renderSim();
});
simCanvas.addEventListener('click', event => {
  const rect = simCanvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left) * simCanvas.width / rect.width);
  const y = Math.floor((event.clientY - rect.top) * simCanvas.height / rect.height);
  const column = Math.floor((x + 0.5 - rasterLeft) / cellPixels);
  const row = Math.floor((y + 0.5 - rasterTop) / cellPixels);
  selectRasterCell(firstEasting + column * cellMetres, firstNorthing - row * cellMetres);
});
const rasterSteps = {ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]};
simCanvas.addEventListener('keydown', event => {
  const offset = rasterSteps[event.key];
  if (!Array.isArray(offset)) return;
  event.preventDefault();
  selectRasterCell(displayedRasterCell[0] + offset[0] * cellMetres, displayedRasterCell[1] + offset[1] * cellMetres);
});
byId('aircraft-choices').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  byId('sim-layer').value = button.dataset.layer;
  renderSim();
});

trackForm.elements.aircraft.addEventListener('change', syncAircraftFields);
trackForm.addEventListener('submit', event => {
  event.preventDefault();
  const site = airport();
  const values = Object.fromEntries(new FormData(trackForm));
  const record = validateRecord({
    ...values,
    id: crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), item => item.toString(16)).join('-'),
    airport: site.code,
    minutes: Number(values.minutes),
    count: Number(values.count),
    aircraftAltitude: values.aircraftAltitude ? Number(values.aircraftAltitude) : '',
  });
  if (!record) {
    byId('track-message').textContent = Number(values.count) === 0
      ? 'For a zero-detection visit, leave species blank and choose “Not recorded” for behaviour.'
      : 'Check the observation fields and enter a site code or name.';
    return;
  }
  savedRecords.push(record);
  storeLog();
  trackForm.reset();
  syncAircraftFields();
  renderAirport();
  byId('track-message').textContent = storageAvailable ? 'Observation saved.' : 'Observation added for this session.';
});
byId('observations').addEventListener('click', event => {
  const id = event.target.closest('[data-record]')?.dataset.record;
  if (!id || !confirm('Remove this observation from the local log?')) return;
  savedRecords = savedRecords.filter(record => record.id !== id);
  storeLog();
  renderAirport();
  byId('track-message').textContent = 'Observation removed.';
});
byId('download-csv').addEventListener('click', () => {
  const columns = ['airport', ...fieldNames];
  const rows = recordsFor(airport().code).map(record => columns.map(key => csvCell(record[key])).join(','));
  exportFile(`FEATHER_${airport().code}_observations.csv`, [columns.join(','), ...rows].join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
});
byId('download-log').addEventListener('click', () => exportFile(
  'FEATHER_observations.json', JSON.stringify({schema:1, records:savedRecords}, null, 2), 'application/json'
));
byId('import-log').addEventListener('change', async event => {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  try {
    if (file.size > 10 * 1024 * 1024) throw new Error('Backup exceeds 10 MB');
    const backup = JSON.parse(await file.text());
    if (backup.schema !== 1 || !Array.isArray(backup.records)) throw new Error('Unknown format');
    const items = backup.records.map(validateRecord);
    if (items.some(item => !item)) throw new Error('Invalid observation');
    const merged = new Map(savedRecords.map(item => [item.id, item]));
    const start = merged.size;
    for (const record of items) if (!merged.has(record.id)) merged.set(record.id, record);
    savedRecords = Array.from(merged.values());
    storeLog();
    renderAirport();
    byId('track-message').textContent = `Imported ${merged.size - start} new entries. Existing entries were kept.`;
  } catch {
    byId('track-message').textContent = 'Could not read this backup. Choose a valid FEATHER JSON file under 10 MB.';
  } finally {
    input.value = '';
  }
});
byId('download-brief').addEventListener('click', () => {
  const site = airport();
  const title = `FEATHER · ${site.name} airport monitoring brief`;
  const CSS = 'body{max-width:45rem;margin:2rem auto;padding:0 1rem;font:16px/1.45 system-ui;color:#152d26}h2,h3{line-height:1.15;margin-bottom:.35em}.table-wrap{overflow-x:auto}.sr-only{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}table{border-collapse:collapse;width:100%;font-size:.9rem}th,td{border-bottom:1px solid #cedbd3;padding:.4rem;text-align:right}th:first-child{text-align:left}.unavailable{font-size:.77rem;color:#526660}.source-links{display:flex;flex-wrap:wrap;gap:.6rem}a{color:#17584e}@media print{body{margin:0}a{color:#111}}';
  exportFile(`FEATHER_${site.code}_Monitoring_Brief.html`,
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${CSS}</style></head><body><article>${briefBody(site)}</article></body></html>`,
    'text/html;charset=utf-8');
});
byId('print-brief').addEventListener('click', () => print());
