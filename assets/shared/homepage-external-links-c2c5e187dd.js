(()=>{
 const link=document.getElementById("relim-project-link");
 const backdrop=document.getElementById("external-confirm-backdrop");
 const cancel=document.getElementById("external-cancel");
 const proceed=document.getElementById("external-continue");
 if(!link||!backdrop)return;
 const close=()=>{backdrop.hidden=true;document.body.style.overflow="";link.focus()};
 link.addEventListener("click",event=>{event.preventDefault();backdrop.hidden=false;document.body.style.overflow="hidden";cancel.focus()});
 cancel.addEventListener("click",close);
 proceed.addEventListener("click",()=>{window.open(link.href,"_blank","noopener,noreferrer");close()});
 backdrop.addEventListener("click",event=>{if(event.target===backdrop)close()});
 document.addEventListener("keydown",event=>{if(!backdrop.hidden&&event.key==="Escape")close()});
})();
