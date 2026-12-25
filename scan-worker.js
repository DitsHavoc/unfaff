// Map each output pixel back to the photographed quadrilateral. Inverse
// sampling avoids holes even when the far side of the paper is enlarged.
function straighten({pixels, corners, turn, mode, limit}) {
  const {width:w,height:h,data:src}=pixels;
  const points=corners.map(([x,y])=>[x*(w-1),y*(h-1)]);
  for(let i=0;i<turn;i++) points.unshift(points.pop());
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=points;
  const side=points.map(([x,y],i)=>{
    const [a,b]=points[(i+1)%4];
    return Math.hypot(x-a,y-b);
  });
  const wide=Math.max(side[0],side[2]), tall=Math.max(side[1],side[3]);
  const scale=Math.min(1,limit/Math.max(wide,tall));
  const W=Math.max(2,Math.round(wide*scale)), H=Math.max(2,Math.round(tall*scale));
  const out=new ImageData(W,H), dst=out.data;
  const a=x1-x2,b=x3-x2,c=y1-y2,d=y3-y2;
  const dx=x0-x1+x2-x3,dy=y0-y1+y2-y3;
  const g=(dx*d-b*dy)/(a*d-b*c), k=(a*dy-dx*c)/(a*d-b*c);
  for(let y=0;y<H;y++){
    const v=y/(H-1);
    for(let x=0;x<W;x++){
      const u=x/(W-1), z=1+g*u+k*v;
      const X=Math.max(0,Math.min(w-1,(x0+((1+g)*x1-x0)*u+((1+k)*x3-x0)*v)/z));
      const Y=Math.max(0,Math.min(h-1,(y0+((1+g)*y1-y0)*u+((1+k)*y3-y0)*v)/z));
      const left=Math.min(w-2,Math.floor(X)),top=Math.min(h-2,Math.floor(Y));
      const fx=X-left,fy=Y-top, pos=4*(y*W+x);
      for(let channel=0;channel<3;channel++){
        const i=4*(top*w+left)+channel,j=i+4*w;
        dst[pos+channel]=(src[i]*(1-fx)+src[i+4]*fx)*(1-fy)+(src[j]*(1-fx)+src[j+4]*fx)*fy;
      }
      dst[pos+3]=255;
    }
  }
  if(mode!=="Original") clean(dst,W,H,mode==="Black & white");
  return out;
}

// A summed-area table gives the local paper brightness at constant cost.
function clean(data,w,h,mono){
  const stride=w+1, sums=new Uint32Array(stride*(h+1));
  const grey=i=>(77*data[i]+150*data[i+1]+29*data[i+2])>>8;
  for(let y=0;y<h;y++){
    let row=0;
    for(let x=0;x<w;x++){
      row+=grey(4*(y*w+x));
      sums[(y+1)*stride+x+1]=sums[y*stride+x+1]+row;
    }
  }
  const radius=Math.max(5,Math.round(Math.min(w,h)*.045));
  for(let y=0;y<h;y++){
    const t=Math.max(0,y-radius), b=Math.min(h,y+radius+1);
    for(let x=0;x<w;x++){
      const l=Math.max(0,x-radius), r=Math.min(w,x+radius+1);
      const mean=(sums[b*stride+r]-sums[b*stride+l]-sums[t*stride+r]+sums[t*stride+l])/((r-l)*(b-t));
      const i=4*(y*w+x);
      if(mono) data[i]=data[i+1]=data[i+2]=grey(i)<Math.max(55,mean*.84)?0:255;
      else for(let j=i;j<i+3;j++) data[j]=data[j]*270/Math.max(95,mean)-15;
    }
  }
}

self.onmessage=({data})=>{
  try {
    const result=straighten(data);
    self.postMessage(result,[result.data.buffer]);
  } catch { self.postMessage(null); }
};
