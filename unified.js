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
    if(!electricityReady){renderAdminControl();period.hidden=false;period.textContent="Los indicadores de electricidad aparecerán cuando esté disponible su historial.";count.textContent="—";draftCount.textContent="—";return;}
    const relevant=bills.filter(r=>billMonth(r)===month);
    const drafts=relevant.filter(r=>r.workflow==="draft").length;
    const unpaid=relevant.filter(r=>r.workflow!=="draft"&&r.status!=="paid").length;
    count.textContent=String(unpaid);
    draftCount.textContent=String(drafts);
    period.hidden=true;
    renderAdminControl();
  }

  const adminDate=()=>{const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Costa_Rica",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).map(p=>[p.type,p.value]));return parts.year+"-"+parts.month+"-"+parts.day;};
  function syncAdminPeriod(month){
    const [year,number]=month.split("-");
    const years=[...new Set([...Array.from({length:81},(_,i)=>2020+i),...state.entries.map(r=>Number(r.date.slice(0,4))),...state.holidays.map(r=>Number(r.date.slice(0,4))),Number(year)])].filter(y=>Number.isInteger(y)&&y>=1000&&y<=9999).sort((a,b)=>a-b);
    for(const prefix of ["home","admin"]){
      const y=$("#"+prefix+"YearSelect"),m=$("#"+prefix+"MonthSelect");
      const signature=years.join(",");
      if(y.dataset.years!==signature){y.replaceChildren(...years.map(value=>new Option(String(value),String(value))));y.dataset.years=signature;}
      y.value=year;m.value=number;
    }
  }
  function billCounts(month){
    const relevant=bills.filter(r=>billMonth(r)===month);
    return {unpaid:relevant.filter(r=>r.workflow!=="draft"&&r.status!=="paid").length,drafts:relevant.filter(r=>r.workflow==="draft").length};
  }
  function itemRow(title,detail,status,action,label){
    const row=document.createElement("div");row.className="admin-check-row";
    const mark=document.createElement("span");mark.className="admin-status "+status;
    mark.textContent=status==="ok"?"✓":status==="warn"?"!":"–";
    mark.setAttribute("aria-label",status==="ok"?"Sin pendientes":status==="warn"?"Requiere revisión":"Sin verificar");
    const copy=document.createElement("div"),name=document.createElement("strong"),note=document.createElement("small");
    name.textContent=title;note.textContent=detail;copy.append(name,note);row.append(mark,copy);
    if(action){const button=document.createElement("button");button.type="button";button.className="secondary";button.textContent=label||"Revisar";button.addEventListener("click",action);row.append(button);}
    return row;
  }
  function renderAdminControl(){
    const month=$("#month").value;
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))return;
    syncAdminPeriod(month);
    const {pending,missing}=closeReview(month), counts=billCounts(month);
    const closed=!!state.closedMonths?.[month];
    const today=adminDate(), horizon=new Date(today+"T12:00:00Z");horizon.setUTCDate(horizon.getUTCDate()+30);
    const future=state.holidays.filter(h=>h.date>=today&&h.date<=horizon.toISOString().slice(0,10)).sort((a,b)=>a.date.localeCompare(b.date));
    const previous=state.entries.filter(r=>r.date.slice(0,7)<month&&PENDING_STATES.includes(r.trackingState)).length;
    const olderBills=bills.filter(r=>billMonth(r)&&billMonth(r)<month&&r.workflow!=="draft"&&r.status!=="paid").length;
    const checks=[
      ["Estados y compensaciones",pending.length+" registros pendientes",pending.length?"warn":"ok",()=>route("resumen"),"Feriados"],
      ["Registros de feriados",missing+" colaboradores sin registro (incluye fechas futuras del mes)",missing?"warn":"ok",()=>route("calendario"),"Calendario"],
      ["Facturas de electricidad",electricityReady?counts.unpaid+" facturas sin pagar":"Historial no disponible",!electricityReady?"unknown":counts.unpaid?"warn":"ok",()=>document.querySelector('[data-electric-metric="unpaid"]').click(),"Electricidad"],
      ["Borradores de cobro",electricityReady?counts.drafts+" borradores por terminar":"Historial no disponible",!electricityReady?"unknown":counts.drafts?"warn":"ok",()=>document.querySelector('[data-electric-metric="draft"]').click(),"Electricidad"]
    ];
    $("#adminChecks").replaceChildren(...checks.map(r=>itemRow(...r)));
    $("#adminProgress").textContent=checks.filter(r=>r[2]==="ok").length+" de "+checks.length+" sin pendientes";
    $("#adminCloseTitle").textContent=monthLabel(month)+" · "+(closed?"Cerrado":"Abierto");
    $("#adminCloseDetail").textContent=closed?"Podés consultar el período o reabrirlo si necesitás corregirlo.":pending.length||missing?"Hay asuntos de feriados que requieren revisión antes de cerrar.":"No hay pendientes ni feriados sin registro en este período.";
    $("#adminCloseAction").textContent=closed?"Reabrir feriados":"Revisar cierre";
    const alerts=[];
    if(pending.length)alerts.push(["Compensaciones o estados pendientes",pending.length+" registros del período seleccionado","warn",()=>route("resumen"),"Ver"]);
    if(missing)alerts.push(["Feriados sin completar",missing+" registros faltantes, incluidas fechas futuras","warn",()=>route("calendario"),"Ver"]);
    if(previous)alerts.push(["Pendientes de meses anteriores",previous+" registros de personal","warn",()=>route("pendientes"),"Ver"]);
    if(electricityReady&&counts.unpaid)alerts.push(["Facturas sin pagar",counts.unpaid+" en el período seleccionado","warn",()=>document.querySelector('[data-electric-metric="unpaid"]').click(),"Ver"]);
    if(electricityReady&&olderBills)alerts.push(["Cobros de meses anteriores",olderBills+" facturas sin pagar; revisar su historial","warn",()=>route("electricidad"),"Ver"]);
    if(electricityReady&&counts.drafts)alerts.push(["Borradores de cobro",counts.drafts+" por terminar","warn",()=>document.querySelector('[data-electric-metric="draft"]').click(),"Ver"]);
    if(!electricityReady)alerts.push(["Electricidad sin verificar","El historial aún no está disponible.","unknown",()=>route("electricidad"),"Consultar"]);
    for(const holiday of future)alerts.push([holiday.name,displayDate(holiday.date)+" · Próximos 30 días","unknown",()=>openCalendarDay(holiday.date),"Ver fecha"]);
    $("#adminAlerts").replaceChildren(...(alerts.length?alerts.map(r=>itemRow(...r)):[itemRow("Sin avisos","No hay asuntos adicionales en este momento.","ok")]));
    $("#adminAlertsCount").textContent=alerts.length+" aviso"+(alerts.length===1?"":"s");
    const attention=alerts.filter(r=>r[2]==="warn").length;
    $("#adminNavCount").textContent=String(attention);$("#adminNavCount").hidden=attention===0;
    const [y,m]=month.split("-").map(Number);
    const rows=[-2,-1,0].map(offset=>{
      const p=new Date(Date.UTC(y,m-1+offset,1)).toISOString().slice(0,7),b=billCounts(p),entries=state.entries.filter(r=>r.date.startsWith(p));
      const tr=document.createElement("tr");
      for(const value of [monthLabel(p),entries.length,entries.filter(r=>PENDING_STATES.includes(r.trackingState)).length,electricityReady?b.unpaid:"—",electricityReady?b.drafts:"—"]){const cell=document.createElement("td");cell.textContent=String(value);tr.append(cell);}
      if(p===month)tr.className="admin-current-row";
      return tr;
    });$("#adminComparison").replaceChildren(...rows);
    const copies=recentBackups();
    $("#adminBackupSummary").textContent=copies.length?"Copias locales disponibles: "+copies.length+" · Última: "+(Number.isNaN(Date.parse(copies[0].at))?"Fecha no disponible":new Intl.DateTimeFormat("es-CR",{dateStyle:"medium",timeStyle:"short",timeZone:"America/Costa_Rica"}).format(new Date(copies[0].at))):"No hay copias automáticas en este navegador.";
  }
  for(const prefix of ["home","admin"]){
    for(const field of ["MonthSelect","YearSelect"])$("#"+prefix+field).addEventListener("change",()=>selectCalendarPeriod($("#"+prefix+"YearSelect").value+"-"+$("#"+prefix+"MonthSelect").value));
  }
  $("#adminCloseAction").onclick=()=>$("#periodLockAction").click();
  $("#adminReports").addEventListener("click",()=>{
    const [year,month]=$("#month").value.split("-");
    reportKind="mensual";renderReports();$("#reportYear").value=year;$("#reportMonth").value=month;renderReports();rememberFilters();
  });
  $("#adminBackup").onclick=()=>$("#configBackup").click();
  $("#adminLocalCopy").onclick=()=>{
    const before=recentBackups()[0]?.id;
    keepBackup(state,"Copia manual desde Control mensual");
    const saved=recentBackups()[0]?.id;
    $("#adminBackupFeedback").textContent=saved&&saved!==before?"Copia local guardada en este navegador.":"No se pudo guardar la copia local. Descargá el respaldo directamente.";
    renderAdminControl();
  };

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
    const sections=Array.from(document.querySelectorAll("#sideNav a")).map(a=>({title:a.textContent.trim().replace(/\d+$/,"").trim(),detail:"Ir a la sección",words:a.textContent+" "+({control:"notificaciones avisos cierre mensual respaldos",configuracion:"firebase seguridad acceso copias",electricidad:"cobros facturas unidades pagos",deducciones:"salario planilla deducciones",reportes:"excel pdf informes"}[a.hash.slice(1)]||""),open:()=>route(a.hash.slice(1))}));
    let total=0;
    for(const [label,items] of [["Secciones",sections],["Colaboradores",people],["Días y feriados",days],["Electricidad",electricity]]){
      const matches=items.filter((r)=>query.split(/\s+/).every(term=>norm(r.words).includes(term))).slice(0,12);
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

