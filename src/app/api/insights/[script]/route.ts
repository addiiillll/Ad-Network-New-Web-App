import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Ultra-lightweight stealth analytics script (< 2KB minified)
//
// i = id of this visit. Every send carries it, so the server updates one row.
// a = milliseconds the page was visible, s = when it last became visible (0 = hidden).
// Scroll depth is measured at most once per frame. The time is sent whenever the
// visitor leaves or hides the page, and once after 30s in case that never arrives.
// The body is sent as plain text on purpose: JSON would need a CORS preflight,
// which may not finish while the page is closing.
const STEALTH_SCRIPT = `
(function(){
  'use strict';
  
  var t='${process.env.NEXTAUTH_URL || 'http://localhost:3000'}';
  var i=window.crypto&&crypto.randomUUID?crypto.randomUUID():'v'+Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
  var s=0;
  var a=0;
  var d=0;
  var q=false;
  var v=false;
  
  function g(){
    return Math.max(document.documentElement.scrollHeight,document.body.scrollHeight,document.documentElement.offsetHeight,document.body.offsetHeight,document.documentElement.clientHeight)
  }
  
  function p(){
    return window.pageYOffset||document.documentElement.scrollTop||document.body.scrollTop||0
  }
  
  function c(){
    d=Math.min(100,Math.max(d,(p()+window.innerHeight)/g()*100));
  }
  
  function scroll(){
    if(q)return;
    q=true;
    requestAnimationFrame(function(){q=false;c();});
  }
  
  function send(){
    v=true;
    c();
    
    var data={
      i:i,
      u:location.href,
      r:document.referrer?new URL(document.referrer).hostname:'',
      h:Math.floor((a+(s?Date.now()-s:0))/1000),
      d:Math.round(d),
      w:screen.width,
      t:new Date().getHours()
    };
    
    fetch(t+'/api/insights/collect',{method:'POST',body:JSON.stringify(data),keepalive:true}).catch(function(){});
  }
  
  function enter(){
    if(!s&&document.visibilityState!=='hidden')s=Date.now();
  }
  
  function leave(){
    if(!s)return;
    a+=Date.now()-s;
    s=0;
    send();
  }
  
  enter();
  window.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('pageshow',enter);
  window.addEventListener('pagehide',leave);
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='hidden')leave();else enter();
  });
  
  setTimeout(function(){
    if(!v)send();
  },30000);
})();
`

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ script: string }> }
) {
  try {
    const { script } = await params
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('t')
    
    if (!token) {
      return new NextResponse('Invalid request', { status: 400 })
    }

    // Verify token exists
    const verification = await prisma.domainVerification.findFirst({
      where: { insightsToken: token },
    })

    if (!verification) {
      return new NextResponse('Token not found', { status: 404 })
    }

    // Return minified script with proper headers
    return new NextResponse(STEALTH_SCRIPT, {
      headers: {
        'Content-Type': 'application/javascript',
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
      },
    })
  } catch (error) {
    console.error('Script serve error:', error)
    return new NextResponse('Error', { status: 500 })
  }
}