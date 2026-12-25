// Convert the pinned UpscalerJS RDN graphs at build time to reuse our ONNX runtime.
// Keras uses channels-last and HWIO kernels. ONNX Conv takes NCHW and OIHW.
import fs from "node:fs";
import proto from "onnx-proto";
const {onnx}=proto;
const types=onnx.AttributeProto.AttributeType;
const text=(name,value)=>({name,type:types.STRING,s:Buffer.from(value)});
const integer=(name,i)=>({name,type:types.INT,i});
const tensor=(name,dims,data)=>({name,dims,dataType:1,rawData:Buffer.from(data.buffer)});
function image(name) {
  const dim=[{dimValue:1},{dimValue:3},{dimParam:name+"H"},{dimParam:name+"W"}];
  return {name,type:{tensorType:{elemType:1,shape:{dim}}}};
}
export function convertRdn(scale) {
  const dir="node_modules/@upscalerjs/esrgan-slim/models/x"+scale+"/";
  const source=JSON.parse(fs.readFileSync(dir+"model.json","utf8"));
  const [{paths,weights}]=source.weightsManifest;
  const bytes=fs.readFileSync(dir+paths[0]);
  let offset=0;
  const initializer=weights.map(({name,shape,dtype})=>{
    if(dtype!=="float32") throw Error("Unexpected RDN weight format");
    const values=new Float32Array(shape.reduce((a,b)=>a*b,1));
    for(let n=0;n<values.length;n++,offset+=4) values[n]=bytes.readFloatLE(offset);
    if(shape.length===1) return tensor(name,shape,values);
    const [h,w,c,f]=shape, kernel=new Float32Array(values.length);
    for(let y=0;y<h*w;y++) for(let i=0;i<c;i++) for(let o=0;o<f;o++)
      kernel[(o*c+i)*h*w+y]=values[(y*c+i)*f+o];
    return tensor(name,[f,c,h,w],kernel);
  });
  if(offset!==bytes.length) throw Error("Unexpected RDN weight length");
  const node=[];
  for(const layer of source.modelTopology.model_config.config.layers) {
    const {name,kernel_size,size,interpolation}=layer.config;
    if(layer.class_name==="InputLayer") continue;
    const input=layer.inbound_nodes[0].map(edge=>edge[0]);
    const emit=(opType,...attribute)=>node.push({name,opType,input,output:[name],attribute});
    switch(layer.class_name) {
      case "Conv2D": {
        const p=(kernel_size[0]-1)/2;
        input.push(name+"/kernel",name+"/bias");
        emit("Conv",{name:"pads",type:types.INTS,ints:[p,p,p,p]});
        break;
      }
      case "Activation": emit("Relu");break;
      case "Add": emit("Add");break;
      case "Concatenate": emit("Concat",integer("axis",1));break;
      case "UpSampling2D":
        if(size[0]!==scale || interpolation!=="nearest") throw Error("Unexpected scaling layer");
        initializer.push(tensor("scales",[4],new Float32Array([1,1,scale,scale])));
        input.push("","scales");
        emit("Resize",text("mode","nearest"),text("coordinate_transformation_mode","asymmetric"),text("nearest_mode","floor"));
        break;
      default: throw Error("Unsupported RDN layer");
    }
  }
  const graph={name:"UpscalerJS RDN x"+scale,input:[image("LR")],output:[image("SR")],node,initializer};
  const model=onnx.ModelProto.create({irVersion:8,opsetImport:[{version:13}],graph});
  const problem=onnx.ModelProto.verify(model);
  if(problem) throw Error(problem);
  return onnx.ModelProto.encode(model).finish();
}
