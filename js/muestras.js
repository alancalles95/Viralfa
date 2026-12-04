/* VIRALFA · Pedido del pack degustación.
   Junta los datos de envío (Correo Argentino), calcula pack + envío y manda a pagar en Mercado Pago.
   El pedido le llega por mail a VIRALFA (Web3Forms) ANTES de pasar a pagar. */

/* ===== CONFIGURACIÓN: lo único que hay que completar para activar la página ===== */
const VF_PACK=20000; /* precio del pack degustación, en pesos */
/* Por zona: envio = lo que se cobra de envío (pesos). link = link de Mercado Pago por el TOTAL (pack + envío).
   El monto de cada link de Mercado Pago es fijo: si cambia el pack o el envío, hay que crear un link nuevo por el nuevo total.
   Mientras una zona tenga envio:null o link vacío, esa zona NO cobra: muestra un aviso para escribir por WhatsApp. */
const VF_ZONAS={
 1:{nombre:"Zona 1",envio:6000,link:"https://mpago.la/29q1Evu"}, /* total $26.000 */
 2:{nombre:"Zona 2",envio:6000,link:"https://mpago.la/29q1Evu"}, /* total $26.000 (mismo link que la zona 1) */
 3:{nombre:"Zona 3",envio:10000,link:"https://mpago.la/17mu6iw"} /* total $30.000 */
};
/* [código de provincia (el de MiCorreo), nombre, zona]. Para mover una provincia de zona, cambiá el último número. */
const VF_PROVINCIAS=[
 ["B","Buenos Aires",1],["C","Ciudad Autónoma de Buenos Aires",1],
 ["K","Catamarca",2],["H","Chaco",2],["U","Chubut",3],["X","Córdoba",1],["W","Corrientes",2],["E","Entre Ríos",1],
 ["P","Formosa",3],["Y","Jujuy",3],["L","La Pampa",1],["F","La Rioja",2],["M","Mendoza",2],["N","Misiones",3],
 ["Q","Neuquén",2],["R","Río Negro",2],["A","Salta",3],["J","San Juan",2],["D","San Luis",2],["Z","Santa Cruz",3],
 ["S","Santa Fe",1],["G","Santiago del Estero",2],["V","Tierra del Fuego",3],["T","Tucumán",2]
];
/* ===== fin de la configuración ===== */

const VF_PIXEL_ID="1649120653564869";
const VF_MAIL_KEY="f22d6233-016d-48c9-a686-fdae1fc9bee5"; /* misma clave de aviso por mail que usa la home */
const VF_WA="542926468237";

(function(){
 "use strict";
 const $=id=>document.getElementById(id);
 const pesos=n=>"$"+String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,".");
 const wa=t=>"https://wa.me/"+VF_WA+"?text="+encodeURIComponent(t);

 /* ---- Medición: mismo píxel de Meta que el resto del sitio y de dónde vino la visita ---- */
 try{const q=new URLSearchParams(location.search),o={};["utm_source","utm_medium","utm_campaign","utm_content","utm_term","fbclid","gclid"].forEach(k=>{if(q.get(k))o[k]=q.get(k)});
  if(Object.keys(o).length)sessionStorage.setItem("vf_utm",JSON.stringify(o));
  if(!sessionStorage.getItem("vf_ref")&&document.referrer){const h=new URL(document.referrer).hostname;if(h&&h!==location.hostname)sessionStorage.setItem("vf_ref",h)}}catch(e){}
 if(VF_PIXEL_ID){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init",VF_PIXEL_ID);fbq("track","PageView")}
 const ev=(n,p)=>{if(window.fbq)fbq("track",n,p||{})};
 const origen=()=>{try{
  const u=JSON.parse(sessionStorage.getItem("vf_utm")||"{}"),ref=sessionStorage.getItem("vf_ref")||"";
  const t=["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].filter(k=>u[k]).map(k=>k.slice(4)+": "+u[k]);
  if(u.fbclid)t.push("clic de Meta");if(u.gclid)t.push("clic de Google");
  return t.length?t.join(" · "):(ref?"Sitio: "+ref:"Directo")}catch(e){return "-"}};
 document.addEventListener("click",e=>{const a=e.target.closest("a[href*='wa.me']");if(a)ev("Contact",{content_name:a.dataset.wa||"whatsapp"})});
 ev("ViewContent",{content_name:"pedido pack degustacion",value:VF_PACK,currency:"ARS"});

 /* ---- Zonas y precios ---- */
 const f=$("pedido"),selProv=$("provincia"),botonPagar=$("pagar");
 VF_PROVINCIAS.forEach(([c,n])=>selProv.add(new Option(n,c)));
 const provDe=c=>VF_PROVINCIAS.find(p=>p[0]===c)||null;
 const zonaDe=c=>{const p=provDe(c);return p?Object.assign({zona:p[2]},VF_ZONAS[p[2]]):null};
 const activa=z=>!!z&&Number.isFinite(z.envio)&&z.envio>=0&&/^https:\/\//.test(z.link||"");
 const hayZonaActiva=Object.values(VF_ZONAS).some(activa);
 let enviando=false;

 function actualizar(){
  const z=zonaDe(selProv.value);
  $("inactivo").hidden=hayZonaActiva;
  $("sin-zona").hidden=!(hayZonaActiva&&z&&!activa(z));
  let total=null;
  if(!z){$("l-envio").textContent="-";$("l-envio-det").textContent="Elegí tu provincia para verlo.";$("l-total").textContent="-"}
  else if(!activa(z)){$("l-envio").textContent="A confirmar";$("l-envio-det").textContent="Por Correo Argentino, a domicilio.";$("l-total").textContent="-"}
  else{total=VF_PACK+z.envio;
   $("l-envio").textContent=z.envio?pesos(z.envio):"Gratis";$("l-envio-det").textContent="Por Correo Argentino, a domicilio.";$("l-total").textContent=pesos(total)}
  botonPagar.textContent=total?"Pagar "+pesos(total)+" con Mercado Pago":"Pagar con Mercado Pago";
  botonPagar.disabled=enviando||!hayZonaActiva||(!!z&&!activa(z));
 }
 selProv.addEventListener("change",actualizar);
 /* Si vuelve desde Mercado Pago con el botón "atrás", se rehabilita el botón */
 window.addEventListener("pageshow",e=>{if(e.persisted){enviando=false;actualizar()}});

 /* ---- Datos del formulario ---- */
 const val=id=>f.elements[id].value.trim().replace(/\s+/g," ");
 function celular(t){let n=t.replace(/\D/g,"").replace(/^54/,"").replace(/^9/,"").replace(/^0/,"");
  if(n.length===12)for(const a of [2,3,4])if(n.slice(a,a+2)==="15"){n=n.slice(0,a)+n.slice(a+2);break}
  return n}
 function cpDe(t){const m=t.toUpperCase().replace(/\s/g,"").match(/^[A-Z]?(\d{4})(?:[A-Z]{3})?$/);return m?m[1]:""}
 function leer(){return{nombre:val("nombre"),email:val("email").toLowerCase(),tel:val("tel"),celular:celular(val("tel")),marca:val("marca"),
  provincia:selProv.value,localidad:val("localidad"),cp:val("cp"),cpNum:cpDe(val("cp")),calle:val("calle"),numero:val("numero"),piso:val("piso"),ref:val("ref")}}
 const REGLAS=[
  ["nombre",d=>/^\S{2,}(\s+\S{2,})+$/.test(d.nombre),"Ingresá tu nombre y apellido."],
  ["email",d=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email),"Revisá el email."],
  ["tel",d=>d.celular.length===10,"Ingresá tu celular con característica, sin 0 ni 15. Ej: 2926 468237."],
  ["provincia",d=>!!provDe(d.provincia),"Elegí tu provincia."],
  ["localidad",d=>d.localidad.length>=2,"Ingresá tu localidad."],
  ["cp",d=>!!d.cpNum,"Ingresá el código postal, son 4 números."],
  ["calle",d=>d.calle.length>=2,"Ingresá la calle."],
  ["numero",d=>/^(\d{1,6}[A-Za-z]?|s\/?n)$/i.test(d.numero),"Ingresá el número, o S/N si no tiene."]
 ];
 function marcar(id,msg){const c=f.elements[id].closest(".m-campo");c.classList.toggle("malo",!!msg);const e=c.querySelector(".m-err");if(e)e.textContent=msg||""}
 function validar(d){let primero="";
  REGLAS.forEach(([id,ok,msg])=>{const mal=!ok(d);marcar(id,mal?msg:"");if(mal&&!primero)primero=id});
  return primero}
 f.addEventListener("input",e=>{const c=e.target.closest&&e.target.closest(".m-campo");if(c&&c.classList.contains("malo"))marcar(e.target.id,"")});

 /* ---- Enviar: primero el pedido por mail, después a pagar ---- */
 f.addEventListener("submit",async e=>{
  e.preventDefault();
  if(enviando||f.elements.sitio.value)return;
  const d=leer(),primero=validar(d);
  if(primero){f.elements[primero].focus();return}
  const z=zonaDe(d.provincia);
  if(!activa(z)){actualizar();return}
  const prov=provDe(d.provincia)[1],total=VF_PACK+z.envio;
  $("falla").hidden=true;enviando=true;botonPagar.disabled=true;botonPagar.textContent="Enviando tus datos…";
  const cuerpo={access_key:VF_MAIL_KEY,subject:"[VIRALFA] Pedido de pack degustación · "+d.nombre+" · "+prov+" · "+pesos(total),from_name:"Web VIRALFA",
   "Estado":"Pasó a pagar en Mercado Pago. Confirmar que se acreditó antes de enviar.",
   "Nombre y apellido":d.nombre,"Email":d.email,"Celular":d.celular,"Abrir chat":"https://wa.me/549"+d.celular,
   "Calle":d.calle,"Altura":d.numero,"Piso / depto":d.piso||"-","Localidad":d.localidad,"Provincia":prov+" ("+d.provincia+")","Código postal":d.cpNum,
   "Entre calles / referencias":d.ref||"-","Entrega":"Correo Argentino a domicilio",
   "Pack degustación":pesos(VF_PACK),"Envío":pesos(z.envio)+" ("+z.nombre+")","Total a cobrar":pesos(total),
   "Marca / proyecto":d.marca||"-","Origen":origen(),botcheck:false,replyto:d.email};
  try{
   const r=await fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(cuerpo),signal:AbortSignal.timeout(12000)});
   const j=await r.json().catch(()=>({}));
   if(!r.ok||!j.success)throw new Error("mail");
  }catch(err){
   $("falla-wa").href=wa("Hola VIRALFA, quiero pedir el pack degustación. "+[d.nombre,d.email,d.celular,d.calle+" "+d.numero+(d.piso?" ("+d.piso+")":""),d.localidad+", "+prov+" (CP "+d.cpNum+")"].join(" · "));
   $("falla").hidden=false;enviando=false;actualizar();return;
  }
  ev("InitiateCheckout",{content_name:"pack degustacion",value:total,currency:"ARS"});
  botonPagar.textContent="Abriendo Mercado Pago…";
  setTimeout(()=>{location.href=z.link},300);
 });
 actualizar();
})();
