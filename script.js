const SCALE=[[20,[49,54,149]],[22,[69,117,180]],[24,[116,173,209]],[25,[171,217,233]],[26,[255,255,191]],
  [27,[254,224,144]],[28,[253,174,97]],[30,[244,109,67]],[33,[165,0,38]]];
function color(t){
  if(t<=SCALE[0][0])return`rgb(${SCALE[0][1]})`;
  for(let i=1;i<SCALE.length;i++)if(t<=SCALE[i][0]){
    const[t0,c0]=SCALE[i-1],[t1,c1]=SCALE[i],f=(t-t0)/(t1-t0);
    return`rgb(${c0.map((v,k)=>Math.round(v+(c1[k]-v)*f))})`;}
  return`rgb(${SCALE.at(-1)[1]})`;}
const $=id=>document.getElementById(id);
const MON=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;

// Olah data harian
const days=Object.entries(DATA.days).map(([d,h])=>{const v=h.filter(x=>x!=null);
  return{d,m:+d.slice(5,7),h,mean:avg(v),max:Math.max(...v),min:Math.min(...v)};});
const months=[...new Set(days.map(x=>x.m))];

$("legend").innerHTML=SCALE.map(([t])=>`<div class="lg"><i style="background:${color(t)}"></i>${t}°C</div>`).join("");
$("month").add(new Option("Seluruh periode (Jun–Nov)","all"));
months.forEach(m=>$("month").add(new Option(MON[m-1]+(m===6?" (mulai 15 Jun)":""),m)));

// Peta
const map=L.map("map").setView([DATA.lat,DATA.lon],11);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap"}).addTo(map);
const layer=L.layerGroup().addTo(map);

function sel(){const m=$("month").value;return m==="all"?days:days.filter(x=>x.m==+m);}
function value(list,k){ // nilai agregat periode untuk metrik terpilih
  const v=list.map(x=>x[k]);
  return k==="max"?Math.max(...v):k==="min"?Math.min(...v):avg(v);}
const label={mean:"rata-rata",max:"maksimum",min:"minimum"};

function draw(){
  const k=$("metric").value,list=sel();
  // k=mean: rata-rata harian; max/min: ekstrem periode
  const val=value(list,k);
  layer.clearLayers();
  [[9000,.18],[6000,.28],[3000,.45]].forEach(([r,o])=>
    L.circle([DATA.lat,DATA.lon],{radius:r,stroke:false,fillColor:color(val),fillOpacity:o}).addTo(layer));
  L.circleMarker([DATA.lat,DATA.lon],{radius:14,color:"#fff",weight:3,fillColor:color(val),fillOpacity:1})
   .bindTooltip(val.toFixed(1)+"°",{permanent:true,direction:"center",className:"t"})
   .bindPopup(`<b>Yogyakarta</b><br>Elevasi ${DATA.elev} m<br>Suhu ${label[k]}: ${val.toFixed(1)}°C`).addTo(layer);

  const all=list.flatMap(x=>x.h.filter(v=>v!=null));
  const hot=list.reduce((a,b)=>a.max>b.max?a:b),cold=list.reduce((a,b)=>a.min<b.min?a:b);
  $("stats").innerHTML=`<b>Ringkasan</b><br>Suhu ${label[k]}: <b>${val.toFixed(1)}°C</b><br>
   Rata-rata semua jam: ${avg(all).toFixed(1)}°C<br>
   Terpanas: ${hot.max.toFixed(1)}°C (${hot.d})<br>Tersejuk: ${cold.min.toFixed(1)}°C (${cold.d})<br>Jumlah hari: ${list.length}`;

  // Bar harian
  $("bars").innerHTML=list.map(x=>`<div class="bar" data-i="${x.d}" style="background:${color(x[k])};height:${Math.max(8,(x[k]-18)*7)}px"></div>`).join("");
  $("bars").onmouseover=e=>{const d=e.target.dataset.i;if(!d)return;const x=days.find(y=>y.d===d);
    $("barinfo").textContent=`${d}: rata-rata ${x.mean.toFixed(1)}°C, maks ${x.max.toFixed(1)}°C, min ${x.min.toFixed(1)}°C`;};
}

// Heatmap jam x bulan (rata-rata per jam)
function heat(){
  let html='<table><tr><th></th>'+[...Array(24).keys()].map(h=>`<th>${h}</th>`).join("")+"</tr>";
  months.forEach(m=>{html+=`<tr><th>${MON[m-1]}</th>`;
    for(let h=0;h<24;h++){const v=days.filter(x=>x.m===m&&x.h[h]!=null).map(x=>x.h[h]);const a=avg(v);
      html+=`<td style="background:${color(a)}" title="${MON[m-1]} jam ${h}:00 = ${a.toFixed(1)}°C"></td>`;}
    html+="</tr>";});
  $("heat").innerHTML=html+"</table><div class='small'>Sumbu atas: jam (0–23, zona waktu file). Arahkan kursor ke kotak untuk nilainya.</div>";
}
$("month").onchange=draw;$("metric").onchange=draw;
heat();draw();
