'use client';
import {useEffect,useRef} from 'react';

export default function Knot(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const ctx=ref.current?.getContext('2d');
    if(!ctx)return;
    const pi=Math.PI;
    const rings=[];
    for(let i=0;i<165;i++){
      const t=2*pi*i/165, a=2*t, b=3*t;
      const x= (97+40*Math.cos(b))*Math.cos(a);
      const y= (97+40*Math.cos(b))*Math.sin(a);
      const z= 68*Math.sin(b);
      const dx=-2*y-120*Math.sin(b)*Math.cos(a),dy=2*x-120*Math.sin(b)*Math.sin(a),dz=204*Math.cos(b);
      const norm=Math.hypot(dx,dy,dz),r=Math.hypot(dx,dy);
      const ring=[];
      for(let j=0;j<=68;j++){
        const u=j*pi/34,p=34*Math.cos(u),q=34*Math.sin(u);
        const X=x-dy*p/r-dx*dz*q/(norm*r),Y=y+dx*p/r-dy*dz*q/(norm*r),Z=z+q*r/norm;
        const v=Y*.84-Z*.543;
        ring.push([X*.91+v*.415,v*.91-X*.415,Y*.543+Z*.84]);
      }
      rings.push(ring);
    }
    ctx.scale(3,3);ctx.translate(199,180);
    for(const ring of rings.sort((a,b)=>a[0][2]-b[0][2])){
      ctx.beginPath();
      for(const [x,y] of ring)ctx.lineTo(x,y);
      ctx.closePath();
      ctx.lineWidth=.95;
      ctx.strokeStyle='rgba(195,244,158,'+(.63+ring[0][2]*.0026)+')';
      ctx.stroke();
    }
  },[]);
  return <canvas className="knot" ref={ref} width={1200} height={1080} aria-hidden="true"/>;
}
