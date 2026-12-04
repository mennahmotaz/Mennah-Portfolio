import {after,before,test} from "node:test";
import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {createServer} from "vite";
import {defaultPortfolioContent} from "../../server/src/config/portfolioDefaults.js";
import {portfolioContentSchema} from "../../server/src/validators/portfolio.validator.js";
import Portfolio from "../../server/src/models/portfolio.js";
let vite, transfer, Homepage;
before(async()=>{
  vite=await createServer({server:{middlewareMode:true},appType:"custom"});
  ({transfer}=await vite.ssrLoadModule("/src/services/uploadQueue.js"));
  ({default:Homepage}=await vite.ssrLoadModule("/src/components/portfolio/Homepage.jsx"));
});
after(async()=>vite.close());
test("new order, contact and visible custom icons survive publication and render in preview",async()=>{
  const input=structuredClone(defaultPortfolioContent);
  input.sectionOrder=["achievements","education","contact","about"];
  input.contact={...input.contact,email:"hello@example.test",phone:"+20 12345",socialLinks:[
    {platform:"custom",label:"Visible custom",visible:true,url:"https://example.org/visible",image:{}},
    {platform:"instagram",label:"Hidden brand",visible:false,url:"https://example.org/hidden",image:{}},
  ]};
  const model=new Portfolio({draft:portfolioContentSchema.parse(input)});
  model.published=model.draft.toObject();await model.validate();
  for(const preview of [true,false]){
    const html=renderToStaticMarkup(createElement(Homepage,{content:model.toObject().published,preview}));
    const prefix=preview?"preview-":"";
    const positions=input.sectionOrder.map(k=>html.indexOf('id="'+prefix+k+'"'));
    assert.ok(positions.every(n=>n>=0));assert.deepEqual(positions,[...positions].sort((a,b)=>a-b));
    assert.match(html,/href="tel:\+2012345"/);assert.match(html,/href="mailto:hello@example.test"/);
    assert.match(html,/Visible custom/);assert.doesNotMatch(html,/example.org\/hidden/);
    assert.match(html,/data-edit="profile:role"/);
  }
});
test("network interruption retries only the interrupted chunk",async()=>{
  let online=true;
  Object.defineProperty(globalThis,"navigator",{configurable:true,value:{get onLine(){return online;}}});
  const part=8*1024*1024, offsets=[],statuses=[];
  const job={id:"id",file:{size:part*3},offset:0,type:"video"};
  const post=async path=>{if(path==="signature")return {publicId:"test",timestamp:Date.now()/1000};assert.equal(path,"complete");};
  const chunk=async(job,config,end)=>{
    offsets.push(job.offset);
    if(offsets.length===2){online=false;throw new TypeError("network unavailable");}
    return end===job.file.size?{public_id:config.publicId,version:1,signature:"sig"}:{done:false};
  };
  await transfer(job,new AbortController().signal,()=>statuses.push(job.status),post,chunk,async()=>{online=true;});
  assert.deepEqual(offsets,[0,part,part,part*2]);assert.ok(statuses.includes("offline"));
});
test("recover a completed asset when final response was lost",async()=>{
  Object.defineProperty(globalThis,"navigator",{configurable:true,value:{onLine:true}});
  const calls=[];
  const job={id:"id",file:{size:1},offset:0,type:"image"};
  await transfer(job,new AbortController().signal,()=>{},async path=>{
    calls.push(path);return {publicId:"p",timestamp:Date.now()/1000};
  },async()=>{calls.push("chunk");throw new TypeError("response lost");},async()=>{});
  assert.deepEqual(calls,["signature","chunk","recover"]);
});
test("delivery URLs convert unsupported formats and leave bundled assets alone",async()=>{
  const {imageUrl,videoUrl}=await vite.ssrLoadModule("/src/services/mediaUrl.js");
  const base="https://res.cloudinary.com/demo";
  assert.equal(imageUrl("/editorial/camera.webp"),"/editorial/camera.webp");
  assert.equal(imageUrl(base+"/image/upload/v1/a/b.heic"),base+"/image/upload/f_auto,q_auto,c_limit,w_2000/v1/a/b.heic");
  assert.equal(videoUrl(base+"/video/upload/v1/a/b.mov"),base+"/video/upload/v1/a/b.mp4");
  assert.equal(videoUrl(base+"/video/upload/v1/a/b.mp4"),base+"/video/upload/v1/a/b.mp4");
});
test("chosen icons survive validation and publication and render as font icons",async()=>{
  const input=structuredClone(defaultPortfolioContent);
  input.editorial.serviceIcons=["camera"];
  input.editorial.focusItems=[{title:"Research",icon:"microscope",image:{}},{title:"Legacy",icon:"cap",image:{}}];
  input.contact={...input.contact,socialLinks:[{platform:"custom",icon:"palette",label:"Mine",visible:true,url:"https://example.org",image:{}}]};
  const model=new Portfolio({draft:portfolioContentSchema.parse(input)});
  await model.validate();
  const html=renderToStaticMarkup(createElement(Homepage,{content:model.toObject().draft}));
  for(const name of ["camera","microscope","school","palette"]) assert.match(html,new RegExp('class="ti ti-'+name+'"'));
});
test("files over the free plan or in unplayable formats are refused before uploading",async()=>{
  const {enqueue,getUploads,clearFinished}=await vite.ssrLoadModule("/src/services/uploadQueue.js");
  clearFinished();
  enqueue([{name:"big.mp4",type:"video/mp4",size:101*1024**2},{name:"big.jpg",type:"image/jpeg",size:11*1024**2},{name:"clip.mov",type:"video/quicktime",size:1024}]);
  const rows=getUploads();
  assert.deepEqual(rows.map(row=>row.status),["error","error","error"]);
  assert.match(rows[0].error,/101 MB.*100 MB/);assert.match(rows[1].error,/10 MB/);assert.match(rows[2].error,/MP4/);
});
