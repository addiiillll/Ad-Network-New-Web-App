import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Ultra-lightweight stealth analytics script (< 2KB minified)
const STEALTH_SCRIPT = `
(function(){
  'use strict';
  
  var t='${process.env.NEXTAUTH_URL || 'http://localhost:3000'}';
  var s=Date.now();
  var h=0;
  var d=0;
  var v=false;
  
  function g(){
    return Math.max(document.documentElement.scrollHeight,document.body.scrollHeight,document.documentElement.offsetHeight,document.body.offsetHeight,document.documentElement.clientHeight)
  }
  
  function p(){
    return window.pageYOffset||document.documentElement.scrollTop||document.body.scrollTop||0
  }
  
  function c(){
    var st=p();
    var sh=g();
    var wh=window.innerHeight;
    return Math.min(100,Math.max(d,(st+wh)/sh*100))
  }
  
  function u(){
    h=Math.floor((Date.now()-s)/1000);
    d=c();
  }
  
  function send(){
    if(v)return;
    v=true;
    u();
    
    var data={
      u:location.href,
      r:document.referrer?new URL(document.referrer).hostname:'',
      h:h,
      d:Math.round(d),
      w:screen.width,
      t:new Date().getHours()
    };
    
    var xhr=new XMLHttpRequest();
    xhr.open('POST',t+'/api/insights/collect',true);
    xhr.setRequestHeader('Content-Type','application/json');
    xhr.send(JSON.stringify(data));
  }
  
  window.addEventListener('scroll',u,{passive:true});
  window.addEventListener('beforeunload',send);
  window.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='hidden')send();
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