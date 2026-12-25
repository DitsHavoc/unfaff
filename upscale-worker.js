import * as ort from "./ort.wasm.min.mjs";
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=new URL("./",self.location.href).href;

// The model needs neighbours beyond the visible tile. Discard those margins
// after inference and use the network's own padding only at the image edges.
self.onmessage=async ({data:{pixels,w,h,scale}})=>{
  try {
    const session=await ort.InferenceSession.create("/rdn-"+scale+"x.onnx",{executionProviders:["wasm"]});
    const step=128,pad=12,total=Math.ceil(w/step)*Math.ceil(h/step);
    let done=0;
    for(let y=0;y<h;y+=step) for(let x=0;x<w;x+=step) {
      const left=Math.max(0,x-pad),top=Math.max(0,y-pad);
      const width=Math.min(w,x+step+pad)-left,height=Math.min(h,y+step+pad)-top;
      const area=width*height, rgb=new Float32Array(area*3);
      for(let j=0;j<height;j++) for(let i=0;i<width;i++) {
        const pos=((top+j)*w+left+i)*4,k=j*width+i;
        for(let c=0;c<3;c++) rgb[c*area+k]=pixels[pos+c];
      }
      const input=new ort.Tensor("float32",rgb,[1,3,height,width]);
      const {SR}=await session.run({LR:input});
      const values=SR.data, plane=area*scale*scale;
      const tw=Math.min(step,w-x)*scale,th=Math.min(step,h-y)*scale;
      const tile=new Uint8ClampedArray(tw*th*3);
      for(let j=0;j<th;j++) {
        const start=((y-top)*scale+j)*width*scale+(x-left)*scale;
        for(let i=0;i<tw;i++) for(let c=0;c<3;c++)
          tile[3*(j*tw+i)+c]=values[c*plane+start+i];
      }
      SR.dispose();
      input.dispose();
      postMessage({tile,x:x*scale,y:y*scale,tw,th,done:++done,total},[tile.buffer]);
    }
  } catch(error) {
    console.error(error);
    postMessage({error:true});
  }
};
