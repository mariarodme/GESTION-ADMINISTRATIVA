"use strict";
(() => {
  const frame=document.getElementById("electricityFrame");
  const salaryFrame=document.getElementById("salaryFrame");
  if(salaryFrame){
    salaryFrame.addEventListener("load",()=>{
      try{
        const doc=salaryFrame.contentDocument;
        if(!doc)return;
        const resize=()=>{salaryFrame.style.height=Math.max(900,doc.documentElement.scrollHeight,doc.body.scrollHeight)+8+"px"};
        resize();
        if("ResizeObserver" in window){
          const observer=new ResizeObserver(resize);
          observer.observe(doc.documentElement);
          observer.observe(doc.body);
        }
      }catch(_error){/* El enlace externo sigue disponible si el navegador bloquea el ajuste de altura. */}
    });
  }
  // Solo el aspecto de las calculadoras incrustadas, sin tocar sus datos ni su código original.
  function syncEmbeddedTypography(){
    for(const embedded of [frame,salaryFrame]){
      try{
        const doc=embedded?.contentDocument;
        if(!doc?.head)continue;
        let typography=doc.getElementById("monte-carlo-embedded-typography");
        const selectedFont=document.body.dataset.font;
        if(!["referencia","profesional"].includes(selectedFont)){typography?.remove();continue;}
        if(!typography){
          typography=doc.createElement("style");
          typography.id="monte-carlo-embedded-typography";
          doc.head.appendChild(typography);
        }
        if(typography.dataset.font!==selectedFont){
          const isReference=selectedFont==="referencia";
          const family=isReference?"'Neue Haas Unica Pro', 'Neue Haas Unica', Arimo, 'Helvetica Neue', Arial, sans-serif":"Inter, 'Segoe UI', Arial, sans-serif";
          const webFont=isReference?"Arimo":"Inter";
          typography.textContent="@import url('https://fonts.googleapis.com/css2?family="+webFont+":wght@400;500;600;700&display=swap'); @media screen { html,body,button,input,select,textarea,label,h1,h2,h3,h4,h5,h6,p,th,td,strong,small { font-family: "+family+" !important; } h1,h2,h3,h4 { letter-spacing:-0.02em; } input[type=number], th, td { font-variant-numeric:tabular-nums; } }";
          typography.dataset.font=selectedFont;
        }
      }catch(_error){/* Si el navegador bloquea el acceso, se conserva el estilo independiente. */}
    }
  }
  for(const embedded of [frame,salaryFrame])embedded?.addEventListener("load",syncEmbeddedTypography);
  new MutationObserver(syncEmbeddedTypography).observe(document.body,{attributes:true,attributeFilter:["data-font"]});
  syncEmbeddedTypography();
  // La paleta se aplica exclusivamente a pantallas incrustadas; no modifica los proyectos ni impresiones independientes.
  function syncEmbeddedTheme(){
    for(const embedded of [frame,salaryFrame]){
      try{
        const doc=embedded?.contentDocument;
        if(!doc?.head)continue;
        let style=doc.getElementById("monte-carlo-embedded-palette");
        if(document.body.dataset.theme!=="marino"){style?.remove();continue;}
        if(style)continue;
        style=doc.createElement("style");style.id="monte-carlo-embedded-palette";
        style.textContent=embedded===frame?`@media screen {
html.embedded:not([data-theme="dark"]){--ink:#102b3e;--gold:#28748a;--soft:#eef4f7;--line:#cedde4;--muted:#536a79}
html.embedded:not([data-theme="dark"]) body{background:#f4f8fa;color:#102b3e}
html.embedded:not([data-theme="dark"]) header{background:#fff;border-color:#cedde4}
html.embedded:not([data-theme="dark"]) header .tab-btn{background:white;color:#173b50;border:1px solid #cedde4;border-radius:6px}
html.embedded:not([data-theme="dark"]) header .tab-btn.active{background:#102d42;color:white;border-color:#102d42}
html.embedded:not([data-theme="dark"]) :is(.card,.electric-overview-card,.electric-overview-panel,.overview-task,.settings-card,.history-item,.report-tools,.cloud-tools,.invoice-preview,.preview-actions,.electric-stat){background:#fff;color:#102b3e;border-color:#cedde4;border-radius:7px}
html.embedded:not([data-theme="dark"]) :is(.electric-overview-card:hover,.overview-task:hover){background:#e7f7f7;border-color:#75adba}
html.embedded:not([data-theme="dark"]) :is(.btn-primary,.sim-total,.staff-quick-buttons button[aria-pressed="true"]){background:#102d42;color:white;border-color:#102d42;border-radius:6px}
html.embedded:not([data-theme="dark"]) :is(.btn-primary:hover){background:#23566f}
html.embedded:not([data-theme="dark"]) :is(.btn-secondary,.btn-download,.staff-quick-buttons button,.language-control select,.theme-toggle){background:white;color:#102d42;border-color:#cedde4;border-radius:6px}
html.embedded:not([data-theme="dark"]) :is(.field input,.history-tools input,.history-tools select,.payment-controls input,.payment-controls select,.electric-overview-top input){border-color:#b8cfd9;border-radius:6px}
html.embedded:not([data-theme="dark"]) :is(.electric-stat strong,.electric-overview-card strong,.electric-panel-head h3,.card-head h3,.report-tools strong,.cloud-tools strong){color:#102b3e}
html.embedded:not([data-theme="dark"]) :is(.electric-overview-card span:first-child,.electric-overview-card span:last-child,.electric-panel-head p,.electric-overview-panel>p,.overview-task span,.report-tools p,.cloud-tools p,.electric-stat>span,.electric-stat small,.history-tools label,.payment-controls label,.field label){color:#536a79}
html.embedded:not([data-theme="dark"]) :is(.tariff-table th,.total-box){background:#d9f3f0;color:#102b3e;border-color:#b7d8da}
html.embedded:not([data-theme="dark"]) .unit-chart-bar{background:#28748a}
html.embedded:not([data-theme="dark"]) .unit-chart-track{background:#e2f1f5}
html.embedded :is(.install-banner){display:none!important}
}`:`@media screen{
html.embed{--bg:#f4f8fa;--surface:#fff;--surface2:#eef4f7;--border:#cedde4;--border2:#b8cfd9;--text:#102b3e;--text2:#36566a;--text3:#536a79;--accent:#102d42;--accent2:#23566f}
html.embed .card-section{border-radius:7px}
html.embed :is(.btn-primary,.btn-print){background:#102d42;border-color:#102d42;color:white;border-radius:6px}
html.embed .btn-secondary{background:#fff;border-color:#cedde4;color:#102d42;border-radius:6px}
html.embed .result-block{background:#102d42;border-radius:7px}
html.embed .section-label{letter-spacing:.07em}
}`;
        doc.head.appendChild(style);
      }catch(_error){/* Si no está disponible la vista incrustada, conserva el diseño original. */}
    }
  }
  for(const embedded of [frame,salaryFrame])embedded?.addEventListener("load",syncEmbeddedTheme);
  new MutationObserver(syncEmbeddedTheme).observe(document.body,{attributes:true,attributeFilter:["data-theme"]});
  syncEmbeddedTheme();
  let bills=[], pendingRoute=null, electricityReady=false;
  const $=(s)=>document.querySelector(s);
  const norm=(value)=>String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("es").trim();
  const billMonth=(r)=>String(r.checkOut||r.checkIn||"").slice(0,7);
  const route=(view)=>document.querySelector('#sideNav a[href="#'+view+'"]')?.click();
  function openBill(id,month){
    route("electricidad");
    pendingRoute={type:"monte-carlo-electricity-open",id,month};
    frame?.contentWindow?.postMessage(pendingRoute,location.origin);
  }
  function refresh(){
    if(typeof renderTasks==="function")renderTasks($("#month").value);
    updateElectricDashboard();
    if($("#globalSearchDialog")?.open)search();
  }
  if(frame){
    window.addEventListener("message",(event)=>{
      if(event.origin!==location.origin||event.source!==frame.contentWindow)return;
      const data=event.data;
      if(data?.type==="monte-carlo-electricity-height"){
        const height=Number(data.height);
        if(Number.isFinite(height)&&height>=300&&height<=12000)frame.style.height=height+"px";
      }
      if(data?.type==="monte-carlo-electricity-records"&&Array.isArray(data.records)){
        electricityReady=true;
        bills=data.records.filter((r)=>r&&typeof r.id==="string"&&typeof r.clientName==="string");
        refresh();
      }
    });
    frame.addEventListener("load",()=>{
      frame.contentWindow?.postMessage({type:"monte-carlo-electricity-request"},location.origin);
      if(pendingRoute)frame.contentWindow?.postMessage(pendingRoute,location.origin);
    });
  }
  function updateElectricDashboard(){
    const month=$("#month").value;
    const count=$("#electricTaskCount"), draftCount=$("#homeElectricDraftCount"), period=$("#electricTaskPeriod");
    if(!electricityReady){period.hidden=false;period.textContent="Los indicadores de electricidad aparecerán cuando esté disponible su historial.";count.textContent="—";draftCount.textContent="—";return;}
    const relevant=bills.filter(r=>billMonth(r)===month);
    const drafts=relevant.filter(r=>r.workflow==="draft").length;
    const unpaid=relevant.filter(r=>r.workflow!=="draft"&&r.status!=="paid").length;
    count.textContent=String(unpaid);
    draftCount.textContent=String(drafts);
    period.hidden=true;

  }
  $("#month").addEventListener("change",updateElectricDashboard);
  $("#controlMonth").addEventListener("change",updateElectricDashboard);
  document.addEventListener("click",e=>{if(e.target.closest("#previousMonth,#nextMonth,#applyPreset,#clearFilters,[data-quick-filter]"))setTimeout(updateElectricDashboard,0)});
  document.querySelectorAll("[data-electric-metric]").forEach(link=>link.addEventListener("click",()=>{
    const openOverview=()=>{try{const doc=frame?.contentDocument;const tab=doc?.getElementById("overviewTab"),input=doc?.getElementById("overviewMonth");if(!tab||!input)return false;tab.click();input.value=$("#month").value;input.dispatchEvent(new Event("change",{bubbles:true}));return true;}catch{return false;}};
    if(!openOverview())frame?.addEventListener("load",openOverview,{once:true});
  }));
  $("#homeElectric").onclick=()=>{
    route("electricidad");
    const open=()=>{try{const btn=frame.contentDocument?.getElementById("overviewNew");if(btn){btn.click();return true}}catch{}return false};
    if(!open())frame.addEventListener("load",open,{once:true});
  };
  function selectSalaryPerson(){
    const person=state.employees.find(p=>p.id===$("#salaryPerson").value);
    if(!person)return;
    try{const name=salaryFrame.contentDocument?.getElementById("nombre");if(name){name.value=person.name;name.dispatchEvent(new Event("input",{bubbles:true}));}}catch{}
  }
  $("#salaryPerson").addEventListener("change",selectSalaryPerson);
  salaryFrame?.addEventListener("load",selectSalaryPerson);
  const dialog=$("#globalSearchDialog"),input=$("#globalSearchInput"),results=$("#globalSearchResults");
  function search(){
    const query=norm(input.value);results.replaceChildren();
    if(query.length<2){
      const p=document.createElement("p");p.className="global-search-empty";p.textContent="Escribí al menos dos caracteres para buscar.";results.append(p);return;
    }
    const people=state.employees.map((r)=>({title:r.name,detail:r.company,words:r.name+" "+r.company,open:()=>openPersonProfile(r.id)}));
    const days=[
      ...state.entries.map((r)=>{const name=state.employees.find((p)=>p.id===r.employeeId)?.name||"Colaborador";return {
        title:name+" · "+displayDate(r.date),detail:TRACKING[r.trackingState]||"Registro",
        words:[name,r.date,displayDate(r.date),TRACKING[r.trackingState]].join(" "),open:()=>openCalendarDay(r.date)
      }}),
      ...state.holidays.map((r)=>({title:r.name,detail:displayDate(r.date),
        words:[r.name,r.date,displayDate(r.date)].join(" "),open:()=>openCalendarDay(r.date)}))
    ];
    const electricity=bills.map((r)=>({title:(r.clientName||"Cliente")+" · Unidad "+(r.unitNumber||"—"),
      detail:(r.workflow==="draft"?"Borrador":r.status==="paid"?"Pagado":r.status==="sent"?"Enviado":"Pendiente")+" · "+(r.checkOut||r.checkIn||"")+" · $"+Number(r.totalUSD||0).toFixed(2),
      words:[r.clientName,r.unitNumber,r.checkIn,r.checkOut,r.status,r.workflow].join(" "),
      open:()=>openBill(r.id,billMonth(r))}));
    let total=0;
    for(const [label,items] of [["Colaboradores",people],["Días y feriados",days],["Electricidad",electricity]]){
      const matches=items.filter((r)=>norm(r.words).includes(query)).slice(0,12);
      if(!matches.length)continue;
      const group=document.createElement("p");group.className="global-search-group";group.textContent=label;results.append(group);
      for(const record of matches){
        total++;
        const button=document.createElement("button"),content=document.createElement("span"),title=document.createElement("strong"),detail=document.createElement("small"),arrow=document.createElement("span");
        button.type="button";button.className="global-search-result";
        title.textContent=record.title;detail.textContent=record.detail;arrow.className="arrow";arrow.textContent="→";
        content.append(title,detail);button.append(content,arrow);
        button.onclick=()=>{dialog.close();record.open()};results.append(button);
      }
    }
    if(!total){const p=document.createElement("p");p.className="global-search-empty";p.textContent="No hay resultados con esa búsqueda.";results.append(p)}
  }
  $("#globalSearchOpen").onclick=()=>{dialog.showModal();input.value="";search();input.focus()};
  $("#globalSearchClose").onclick=()=>dialog.close();
  dialog.addEventListener("click",(event)=>{if(event.target===dialog)dialog.close()});
  input.addEventListener("input",search);
  document.addEventListener("keydown",(event)=>{
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){event.preventDefault();$("#globalSearchOpen").click()}
  });
  // No se muestra ninguna promoción de instalación; se mantiene el caché de la aplicación.
  window.addEventListener("beforeinstallprompt",(event)=>event.preventDefault());
  if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
  window.renderUnifiedHomeTasks=()=>updateElectricDashboard();
  refresh();
})();

