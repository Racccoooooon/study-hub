// Läuft vor dem ersten Bild, damit beim Start nichts in der falschen Helligkeit aufblitzt.
(function(){var d=document.documentElement,m=matchMedia('(prefers-color-scheme: light)');
function a(){var t=null;try{t=localStorage.getItem('sh-theme')}catch(e){}
 var l=t==='light'||(t!=='dark'&&m.matches);d.classList.toggle('light',l);
 var c=document.querySelector('meta[name=theme-color]');if(c)c.content=l?'#f1f3f7':'#0a1016'}
window.hubTheme=a;a();m.addEventListener('change',a)})();

// In fremde Seiten eingebettet bleibt die App leer (Schutz vor untergeschobenen Klicks).
if(self!==top){document.documentElement.style.display='none';throw new Error('embedded')}
