import * as ort from "./ort.wasm.min.mjs";

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL("./", self.location.href).href;
self.onmessage = async ({data: pixels}) => {
  try {
    const session = await ort.InferenceSession.create("/u2netp.onnx", {executionProviders:["wasm"]});
    const n = 320 * 320, data = new Float32Array(3*n);
    for (let c=0; c<3; c++) {
      const mean = [.485,.456,.406][c], std = [.229,.224,.225][c];
      for (let j=0; j<n; j++) data[c*n+j] = (pixels[4*j+c]/255-mean)/std;
    }
    const result = await session.run({[session.inputNames[0]]:new ort.Tensor("float32",data,[1,3,320,320])});
    const values = result[session.outputNames[0]].data;
    let lo=Infinity, hi=-Infinity;
    for (const v of values) { lo=Math.min(lo,v); hi=Math.max(hi,v); }
    if (!(hi-lo>.05)) return postMessage({error:"No clear subject found. Try a photo with more contrast."});
    const mask = new Uint8ClampedArray(n*4);
    for (let j=0; j<n; j++) mask[4*j+3]=255*(values[j]-lo)/(hi-lo);
    postMessage({mask},[mask.buffer]);
  } catch (err) {
    console.error(err);
    postMessage({error:"Couldn’t run the model. Check your connection or try a smaller photo in a recent browser."});
  }
};
