// Solo presentazione: nessun caricamento dati, persistenza o chiamata ai modelli.
(()=>{
 const styles={quaderno:'Carta chiara e caratteri serif: la veste editoriale originale.',atlante:'Bianco e blu, caratteri sans serif: una lettura più lineare e contemporanea.',notturno:'Blu notte e testo chiaro, titoli Baskerville: un contrasto visivo più deciso.'};
 let current='quaderno';const requested=new URL(location.href).searchParams.get('style');if(Object.hasOwn(styles,requested))current=requested;
 function apply(name,updateUrl=true){if(!Object.hasOwn(styles,name))return false;current=name;document.documentElement.dataset.style=name;document.documentElement.style.colorScheme=name==='notturno'?'dark':'light';for(const b of document.querySelectorAll('[data-style-choice]'))b.setAttribute('aria-pressed',String(b.dataset.styleChoice===name));const caption=document.getElementById('style-description');if(caption)caption.textContent=styles[name];if(updateUrl){const url=new URL(location.href);url.searchParams.set('style',name);try{history.replaceState(null,'',url);}catch{/* La scelta funziona anche se il browser limita history sui file locali. */}}return true;}
 apply(current,false);document.addEventListener('DOMContentLoaded',()=>{for(const b of document.querySelectorAll('[data-style-choice]'))b.addEventListener('click',()=>apply(b.dataset.styleChoice));apply(current,false);});
 window.DashboardStyles=Object.freeze({apply,get current(){return current;},names:Object.freeze(Object.keys(styles))});
})();
