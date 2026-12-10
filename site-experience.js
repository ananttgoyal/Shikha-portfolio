/* Shikha Solutions — lightweight progressive enhancement, Phase 2.
   No libraries; no autoplay, scroll hijacking, personal data or tracking. */
(function(){
  "use strict";
  function run(){
    var body=document.body;
    if(!body||!body.classList.contains("home-page"))return;

    /* Visible page-position progress. No tracking, dependencies or scroll hijacking. */
    var pageProgress=document.querySelector(".ss-page-progress > span");
    if(pageProgress){
      var progressQueued=false;
      function updatePageProgress(){
        progressQueued=false;
        var scrollable=document.documentElement.scrollHeight-window.innerHeight;
        var ratio=scrollable>0?Math.min(1,Math.max(0,window.scrollY/scrollable)):0;
        pageProgress.style.transform="scaleX("+ratio.toFixed(4)+")";
      }
      function requestPageProgress(){
        if(progressQueued)return;
        progressQueued=true;
        window.requestAnimationFrame(updatePageProgress);
      }
      window.addEventListener("scroll",requestPageProgress,{passive:true});
      window.addEventListener("resize",requestPageProgress,{passive:true});
      updatePageProgress();
    }
    var prefersReduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(prefersReduced)return;

    /* Hero motion: one gentle entrance. Content stays visible without JS. */
    window.requestAnimationFrame(function(){body.classList.add("ss-hero-ready");});

    if(!("IntersectionObserver" in window))return;

    /* Section reveals: only animate elements initially below the fold.
       Never hide the top of the page, forms, links, or entire section wrappers. */
    var selectors=[
      "#problems .section-head", "#problems .problem-card",
      "#solutions .section-head", "#solutions .ss-solution-card",
      "#real-work .cs-card", "#what-we-do .section-head",
      "#what-we-do .single-work-card",
      "#testimonials .section-head", "#testimonials .testimonial-card",
      ".audience-section .audience-card", "#crm-erp-home .section-head",
      "#founder .founder-copy", "#experience .section-head",
      "#faq .section-head", "#fieldwork-reels .ss-fieldwork-card",
      "#videos .section-head", "#videos .ss-resource-card"
    ];
    var animated=new Set();
    var observer=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add("ss-inview");
          observer.unobserve(entry.target);
        }
      });
    },{threshold:.06,rootMargin:"0px 0px -28px 0px"});

    selectors.forEach(function(selector){
      document.querySelectorAll(selector).forEach(function(element,index){
        if(animated.has(element))return;
        animated.add(element);
        var rect=element.getBoundingClientRect();
        if(rect.top<window.innerHeight*.86)return;
        element.style.setProperty("--ss-motion-delay",String((index%3)*65)+"ms");
        element.classList.add("ss-reveal-item");
        observer.observe(element);
      });
    });
    body.classList.add("ss-motion-enabled");

    /* Keyboard navigation must never leave an animated card invisible. */
    document.addEventListener("focusin",function(event){
      var card=event.target.closest&&event.target.closest(".ss-reveal-item");
      if(card){
        card.classList.add("ss-inview");
        observer.unobserve(card);
      }
    });

    /* Sequential progress through six EXISTING growth framework steps.
       Purely decorative: does not hide content or change the actual model. */
    var framework=document.getElementById("growth-framework");
    var progress=framework&&framework.querySelector(".ss-method-progress-fill");
    var steps=framework&&Array.prototype.slice.call(framework.querySelectorAll("ol > li"));
    if(!framework||!progress||!steps||!steps.length)return;

    var ticking=false;
    var lastIndex=-1;
    function paint(){
      ticking=false;
      var rect=framework.getBoundingClientRect();
      var vh=window.innerHeight||1;
      if(rect.top>vh||rect.bottom<0){
        framework.removeAttribute("data-ss-manual-selection");
        return;
      }
      var denominator=vh*.72+rect.height*.65;
      var ratio=Math.max(0,Math.min(1,(vh*.72-rect.top)/Math.max(denominator,1)));
      progress.style.transform="scaleX("+ratio.toFixed(3)+")";
      var current=Math.min(steps.length-1,Math.floor(ratio*steps.length));
      if(current!==lastIndex){
        if(!framework.hasAttribute("data-ss-manual-selection")){
          steps.forEach(function(step,index){step.classList.toggle("ss-is-current",index===current);});
          framework.dispatchEvent(new CustomEvent("ss:step-auto",{detail:{index:current}}));
        }
        lastIndex=current;
      }
    }
    function schedule(){
      if(ticking)return;
      ticking=true;
      window.requestAnimationFrame(paint);
    }
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule,{passive:true});
    schedule();
  }
  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",run,{once:true});
  }else{run();}
})();
