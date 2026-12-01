/* Medición de las guías: mismo píxel de Meta que la home. Completar VF_PIXEL_ID. */
const VF_PIXEL_ID="";
(function(){
 /* Guarda de qué anuncio o sitio vino la visita, para que la cotización de la home lo registre */
 try{const q=new URLSearchParams(location.search),o={};["utm_source","utm_medium","utm_campaign","utm_content","utm_term","fbclid","gclid"].forEach(k=>{if(q.get(k))o[k]=q.get(k)});
  if(Object.keys(o).length)sessionStorage.setItem("vf_utm",JSON.stringify(o));
  if(!sessionStorage.getItem("vf_ref")&&document.referrer){const h=new URL(document.referrer).hostname;if(h&&h!==location.hostname)sessionStorage.setItem("vf_ref",h)}}catch(e){}
 if(VF_PIXEL_ID){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init",VF_PIXEL_ID);fbq("track","PageView")}
 const ev=(n,p)=>{if(window.fbq)fbq("track",n,p||{})};
 document.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;
  if(a.href.indexOf("wa.me")>-1)ev("Contact",{content_name:a.dataset.wa||"whatsapp"});
  else if(a.dataset.mp)ev("InitiateCheckout",{content_name:"pack degustacion",value:20000,currency:"ARS"});
  else if(a.dataset.cot)ev("ViewContent",{content_name:"ir al cotizador",origen:a.dataset.cot})});
})();
