/* Shikha Solutions: accessible case-study gallery and Growth Framework steps.
   Progressive enhancement, no libraries, tracking or video playback. */
(function(){
  "use strict";

  function ready(){
    var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Native horizontal scrolling works on mobile even without these controls. */
    var root=document.getElementById("real-work");
    var gallery=document.getElementById("case-study-showcase");
    if(root&&gallery){
      var cards=Array.prototype.slice.call(gallery.querySelectorAll(".cs-card"));
      var position=root.querySelector("#cs-showcase-counter");
      var previous=root.querySelector('[data-cs-direction="-1"]');
      var next=root.querySelector('[data-cs-direction="1"]');
      if(cards.length>1&&position&&previous&&next){
        var currentCard=0,scrollQueued=false;
        function closest(){
          var viewportLeft=gallery.getBoundingClientRect().left;
          var distance=Infinity,index=0;
          cards.forEach(function(card,i){
            var d=Math.abs(card.getBoundingClientRect().left-viewportLeft);
            if(d<distance){distance=d;index=i;}
          });
          return index;
        }
        function render(){
          scrollQueued=false;
          currentCard=closest();
          position.textContent=String(currentCard+1).padStart(2,"0")+" / "+String(cards.length).padStart(2,"0");
          previous.disabled=currentCard===0;
          next.disabled=currentCard===cards.length-1;
        }
        function queueRender(){
          if(scrollQueued)return;
          scrollQueued=true;
          window.requestAnimationFrame(render);
        }
        function slide(direction){
          var selected=Math.max(0,Math.min(cards.length-1,closest()+direction));
          var rail=gallery.getBoundingClientRect();
          var card=cards[selected].getBoundingClientRect();
          var left=gallery.scrollLeft+(card.left-rail.left);
          gallery.scrollTo({left:left,behavior:reduced?"auto":"smooth"});
          currentCard=selected;
          position.textContent=String(selected+1).padStart(2,"0")+" / "+String(cards.length).padStart(2,"0");
          previous.disabled=selected===0;
          next.disabled=selected===cards.length-1;
        }
        previous.addEventListener("click",function(){slide(-1);});
        next.addEventListener("click",function(){slide(1);});
        gallery.addEventListener("scroll",queueRender,{passive:true});
        window.addEventListener("resize",queueRender,{passive:true});
        render();
        root.classList.add("ss-story-controls-ready");
      }
    }

    /* All step names and captions are present in the HTML even without JS. */
    var framework=document.getElementById("growth-framework");
    if(!framework)return;
    var buttons=Array.prototype.slice.call(framework.querySelectorAll(".ss-framework-step"));
    var detailNumber=framework.querySelector("#ss-method-selected-number");
    var detailTitle=framework.querySelector("#ss-method-detail-title");
    var detailText=framework.querySelector("#ss-method-detail-desc");
    if(buttons.length!==6||!detailNumber||!detailTitle||!detailText)return;

    var explanations=[
      "Clarify what you want to build and who it should serve before committing more resources.",
      "Find the bottleneck worth fixing first across sales, people, operations or business systems.",
      "Turn the priority into a clear plan with agreed actions, owners and review points.",
      "Carry the plan into daily work with your team, rather than leaving it in a presentation.",
      "Give people clear responsibilities, practical tools and the support to follow the process.",
      "Review what can be repeated, improve what is not working and plan the next stage."
    ];
    function selectStep(index,manual){
      if(index<0||index>=buttons.length)return;
      var button=buttons[index];
      if(manual)framework.setAttribute("data-ss-manual-selection","true");
      buttons.forEach(function(b,i){
        var active=i===index;
        b.setAttribute("aria-pressed",active?"true":"false");
        b.parentNode.classList.toggle("ss-is-current",active);
      });
      var name=button.querySelector(".ss-step-name").textContent.trim();
      var caption=button.querySelector(".ss-step-caption").textContent.trim();
      detailNumber.textContent=String(index+1).padStart(2,"0")+" / "+String(buttons.length).padStart(2,"0");
      detailTitle.textContent=name+" — "+caption;
      detailText.textContent=explanations[index];
    }
    buttons.forEach(function(button,index){
      button.addEventListener("click",function(){selectStep(index,true);});
    });
    framework.addEventListener("ss:step-auto",function(event){
      if(framework.hasAttribute("data-ss-manual-selection"))return;
      var index=event.detail&&event.detail.index;
      if(typeof index==="number")selectStep(index,false);
    });
    selectStep(0,false);
  }
  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",ready,{once:true});
  }else{ready();}
})();
