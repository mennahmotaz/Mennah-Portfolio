// The nearest explicit field wins over the section's default editor.
export function previewTarget(element) {
  const owner=element.closest("[data-edit]");
  if(owner) return owner.dataset.edit;
  const section=element.closest("section[id^='preview-'],footer[id^='preview-']");
  const key=section?.id.slice(8);
  if(key==="hero") return "profile:name";
  if(key==="education" || key==="learner") return "editorial:educationTitle";
  if(key==="achievements") return "editorial:achievementsTitle";
  if(key==="about") return "about:heading";
  if(key==="contact") return "contact:heading";
  if(element.closest(".ep-header")) return "editorial:mark";
  return key;
}

export function focusPreviewTarget(root, target) {
  if(!root || !target) return;
  const [,field,index,child]=target.split(":");
  const by=(el,attr,value)=>(value===undefined || value==="")?null:el.querySelector("["+attr+"="+CSS.escape(value)+"]");
  let node=by(root,"data-control",field) || root;
  node=by(node,"data-row",index) || node;
  node=by(node,"data-control",child) || node;
  let ancestor=node;
  while(ancestor && root.contains(ancestor)){
    if(ancestor.tagName==="DETAILS") ancestor.open=true;
    ancestor=ancestor.parentElement;
  }
  const control=node.querySelector("input,textarea,select,button");
  control?.focus({preventScroll:true});
  node.scrollIntoView({block:"center",behavior:"instant"});
}
