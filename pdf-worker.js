// Each operation gets its own in-memory filesystem and a short-lived worker.
import create from "./qpdf.mjs";
self.onmessage = async ({data:{bytes, password, protect}}) => {
  try {
    const pdf = await create({noInitialRun:true, print:()=>{}, printErr:()=>{}});
    pdf.FS.writeFile("source.pdf",new Uint8Array(bytes));
    const options = protect
      ? ["--encrypt",password,password,"256","--"]
      : ["--password="+password,"--decrypt"];
    const code = pdf.callMain([...options,"source.pdf","copy.pdf"]);
    if (code && code !== 3) throw Error();
    const output = pdf.FS.readFile("copy.pdf");
    self.postMessage(output,[output.buffer]);
  } catch {
    self.postMessage(null);
  }
};
