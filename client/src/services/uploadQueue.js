import { mediaPost } from "./mediaAPI.js";

const CHUNK = 8 * 1024 * 1024;
// Cloudinary Free plan until the server reports the account's real limits.
let limits = {image:10*1024**2,video:100*1024**2,raw:10*1024**2};
export const sizeLabel=bytes=>(Math.round(bytes/1024**2*10)/10)+" MB";
export function setUploadLimits(next){limits={image:next.image,video:next.video,raw:next.raw ?? limits.raw};}
// Other video formats need a Cloudinary conversion that can fail for large files.
const webVideo=/\.(mp4|m4v|webm)$/i;
function rejection(file,type){
  if(!Object.hasOwn(limits,type) || !file.size) return "Choose an image, a video or a PDF file.";
  if(type==="raw" && !/\.pdf$/i.test(file.name)) return "Upload your CV as a PDF file.";
  if(type==="video" && !webVideo.test(file.name)) return "Export the video as MP4 (H.264) or WebM, then upload it.";
  if(file.size>limits[type]) return "This "+type+" is "+sizeLabel(file.size)+". Your plan allows up to "+sizeLabel(limits[type])+". Compress it and try again.";
  return "";
}
let jobs=[], snapshot=[], running=false, generation=0;
const listeners=new Set();
export const getUploads=()=>snapshot;
export function watchUploads(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
function publish(){
  snapshot=jobs.map(({id,name,status,progress,error,file})=>({id,name,status,progress,error,canRetry:!!file && status==="error"}));
  listeners.forEach(fn=>fn());
}
export function clearFinished(){jobs=jobs.filter(j=>j.status!=="success" && j.status!=="error");publish();}
export function resetUploads(){
  generation++;
  jobs.forEach(j=>j.controller?.abort());
  jobs=[]; publish();
}
// Some systems give HEIC, MKV and similar files an empty MIME type.
const byExtension={image:/\.(jpe?g|png|gif|webp|avif|heic|heif|tiff?|bmp|svg)$/i,video:/\.(mp4|m4v|mov|webm|mkv|avi|wmv|mpe?g|3gp)$/i,raw:/\.(pdf|docx?)$/i};
export function mediaType(file){
  const type=file.type.split("/")[0];
  return Object.hasOwn(limits,type) ? type : Object.keys(byExtension).find(key=>byExtension[key].test(file.name)) ?? type;
}
export function enqueue(files){
  for(const file of files){
    const type=mediaType(file);
    const problem=rejection(file,type), valid=!problem;
    jobs.push({id:crypto.randomUUID(),name:file.name,file:valid?file:null,type,status:valid?"queued":"error",progress:0,
      error:problem,offset:0});
  }
  publish(); void drain();
}
export function retryUpload(id){
  const job=jobs.find(j=>j.id===id);
  if(job?.file && job.status==="error"){job.error="";job.status="queued";publish();void drain();}
}
function sleep(ms,signal){
  signal.throwIfAborted();
  return new Promise((resolve,reject)=>{
    function stop(){clearTimeout(timer);reject(signal.reason);}
    const timer=setTimeout(()=>{signal.removeEventListener("abort",stop);resolve();},ms);
    signal.addEventListener("abort",stop,{once:true});
  });
}
async function sendChunk(job,config,end,signal){
  const body=new FormData();
  for(const [key,value] of Object.entries({api_key:config.apiKey,public_id:config.publicId,timestamp:config.timestamp,overwrite:"false",signature:config.signature})) body.append(key,value);
  body.append("file",job.file.slice(job.offset,end),job.name);
  const response=await fetch(`https://api.cloudinary.com/v1_1/${config.cloudName}/${job.type}/upload`,{
    method:"POST",body,signal:AbortSignal.any([signal,AbortSignal.timeout(180000)]),
    headers:{"X-Unique-Upload-Id":job.uploadId ?? job.id,"Content-Range":`bytes ${job.offset}-${end-1}/${job.file.size}`},
  });
  // Proxies and gateways answer errors with HTML, so keep the status even without JSON.
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw Object.assign(new Error(data.error?.message || "Cloudinary rejected this upload"),{status:response.status});
  return data;
}
export async function transfer(job,signal,onUpdate=publish,post=mediaPost,chunk=sendChunk,delay=sleep){
  let attempts=0;
  while(true){
    signal.throwIfAborted();
    try{
      if(!navigator.onLine){attempts=0;job.status="offline";onUpdate();await delay(1500,signal);continue;}
      job.status="uploading";onUpdate();
      // Documents keep their extension in the stored file name, so the server needs to know it.
      const fresh={resourceType:job.type,...(job.type==="raw"?{extension:String(job.name).split(".").pop().toLowerCase()}:{})};
      const session={...fresh,...(job.config?{publicId:job.config.publicId}:{})};
      if(job.uncertainFinal && job.config){
        try {await post("recover",session,signal);return;}
        catch(error){if(error.status!==404)throw error;}
        job.uncertainFinal=false;
      }
      if(job.receipt){await post("complete",job.receipt,signal);return;}
      if(!job.config || Date.now()/1000-job.config.timestamp>2700) {
        try {job.config=await post("signature",session,signal);}
        catch(error){
          if(!job.config || error.status!==404) throw error;
          job.config=await post("signature",fresh,signal);
          job.offset=0;job.progress=0;job.uploadId=crypto.randomUUID();
        }
      }
      const end=Math.min(job.offset+CHUNK,job.file.size);
      job.uncertainFinal=end===job.file.size;
      const data=await chunk(job,job.config,end,signal);
      if(end===job.file.size){
        if(!data.signature || !data.version || data.public_id!==job.config.publicId) throw new Error("Cloudinary did not confirm completion");
        job.receipt={resourceType:job.type,publicId:data.public_id,version:data.version,signature:data.signature};
      }
      job.uncertainFinal=false;
      job.offset=end;job.progress=Math.min(99,Math.floor(end/job.file.size*100));attempts=0;onUpdate();
    }catch(error){
      if(signal.aborted)throw error;
      if(job.offset>0 && error.status===400 && /offset|content.range|chunk order/i.test(error.message) && !job.restarted){
        job.restarted=true;job.offset=0;job.progress=0;job.uploadId=crypto.randomUUID();continue;
      }
      if(error.status && error.status<500 && ![408,420,429].includes(error.status))throw error;
      if(++attempts>8 && navigator.onLine)throw error;
      job.status=navigator.onLine?"retrying":"offline";onUpdate();
      await delay(Math.min(15000,500*2**Math.min(attempts,5)),signal);
    }
  }
}
async function drain(){
  if(running)return;
  running=true;
  try {
    let job;
    while((job=jobs.find(j=>j.status==="queued"))){
      const epoch=generation;
      job.controller=new AbortController();
      try{
        await transfer(job,job.controller.signal);
        if(epoch!==generation)continue;
        job.status="success";job.progress=100;job.file=null;
        window.dispatchEvent(new Event("portfolio-media-ready"));
      }catch(error){
        if(epoch!==generation)continue;
        job.status="error";job.error=error.message || "Upload interrupted";
      }finally{publish();}
    }
  } finally{running=false;}
}
