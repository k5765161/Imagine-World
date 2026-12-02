(() => {
 const stage=document.getElementById("stage");
 const fit=()=>stage.style.setProperty("--fit",String(Math.min(1,stage.clientWidth/1280)));
 fit();if(typeof ResizeObserver==="function")new ResizeObserver(fit).observe(stage);else window.addEventListener("resize",fit);
})();
