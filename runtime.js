/* Domain-neutral asynchronous experimental runtime. No application names or imports. */
(function(root){
const fail=(code,message)=>({ok:false,error:{code,message}});
const key=(id,v)=>id+"@"+v;
function valid(schema,value){
 if(!schema)return false;
 if(schema.type==="string")return typeof value==="string";
 if(schema.type==="integer")return Number.isSafeInteger(value);
 if(schema.type==="boolean")return typeof value==="boolean";
 if(schema.type==="array")return Array.isArray(value)&&value.every(v=>valid(schema.items,v));
 if(schema.type==="object")return value!==null&&typeof value==="object"&&!Array.isArray(value)&&schema.required.every(k=>Object.hasOwn(value,k))&&Object.keys(value).every(k=>Object.hasOwn(schema.properties,k)&&valid(schema.properties[k],value[k]));
 return false;
}
function immutableContext(options,contextLimit){
 const source=options?.context??{};
 if(source===null||typeof source!=="object"||Array.isArray(source))throw Error("INVALID_CONTEXT");
 const seen=new Set();
 function copy(value,depth=0){if(depth>20)throw Error("CONTEXT_TOO_DEEP");if(value===null||typeof value==="string"||typeof value==="boolean"||Number.isFinite(value))return value;
 if(typeof value!=="object"||seen.has(value))throw Error("INVALID_CONTEXT");seen.add(value);
 const result=Array.isArray(value)?value.map(x=>copy(x,depth+1)):Object.fromEntries(Object.keys(value).map(k=>[k,copy(value[k],depth+1)]));seen.delete(value);return Object.freeze(result)}
 const result=copy(source);if(JSON.stringify(result).length>contextLimit)throw Error("CONTEXT_TOO_LARGE");return result;
}
function create(contracts,fixtures,{groups=[],extensions=[],contextLimit=65536,traceContext=false,onStep=null}={}){
 if(!Number.isSafeInteger(contextLimit)||contextLimit<1||contextLimit>4194304)throw Error("INVALID_CONTEXT_LIMIT");
 const contractMap=new Map(contracts.map(c=>[key(c.id,c.version),c]));
 const modules=new Map(), bindings=new Map(), events=[];let seq=0;
 const emit=(kind,details)=>{const e={seq:++seq,kind,...details};events.push(e);return e};
 const step=async(kind,details)=>{const e=emit(kind,details);if(onStep)await onStep(e)};
 for(const f of fixtures){
  const m=f.manifest;
  if(!m||typeof m.id!=="string"||m.protocol!=="0.2"||!Array.isArray(m.provides)||!Array.isArray(m.requires)||modules.has(m.id))throw Error("INVALID_MANIFEST");
  if(new Set(m.requires.map(r=>r.alias)).size!==m.requires.length)throw Error("DUPLICATE_ALIAS");
  for(const d of [...m.provides,...m.requires])if(!contractMap.has(key(d.contract,d.version)))throw Error("UNKNOWN_CONTRACT "+d.contract+"@"+d.version);
  modules.set(m.id,{manifest:m,enabled:true,factory:f.factory,config:f.config??{},handlers:null});
 }
 const groupOf=new Map(),privateOf=new Map(),groupIds=new Set();
 for(const g of groups){
   if(g.visibility!=="private"||typeof g.id!=="string"||groupIds.has(g.id)||!modules.has(g.facade)||!Array.isArray(g.children)||!g.children.length)throw Error("INVALID_GROUP");
   const ids=[g.facade,...g.children];
   if(new Set(ids).size!==ids.length||ids.some(id=>!modules.has(id)||groupOf.has(id)))throw Error("INVALID_GROUP_MEMBERS");
   groupIds.add(g.id);for(const id of ids)groupOf.set(id,g.id);for(const id of g.children)privateOf.set(id,g.id);
 }
 const canAccess=(caller,target)=>!privateOf.has(target)||groupOf.get(caller)===privateOf.get(target);
 const selectors=["contract","version","operation","provider","group","all"];
 function checkSelector(x){
   if(!x||typeof x!=="object"||Array.isArray(x)||!Object.keys(x).length||Object.keys(x).some(k=>!selectors.includes(k)))throw Error("INVALID_SELECTOR");
   if(x.all!==undefined&&(x.all!==true||Object.keys(x).length!==1))throw Error("INVALID_SELECTOR");
   if((x.contract===undefined)!==(x.version===undefined))throw Error("CONTRACT_VERSION_REQUIRED");
   if(x.contract!==undefined&&!contractMap.has(key(x.contract,x.version)))throw Error("UNKNOWN_SELECTOR_CONTRACT");
   if(x.operation!==undefined&&(!x.contract||!Object.hasOwn(contractMap.get(key(x.contract,x.version)).operations,x.operation)))throw Error("UNKNOWN_SELECTOR_OPERATION");
   if(x.provider!==undefined&&!modules.has(x.provider))throw Error("UNKNOWN_SELECTOR_PROVIDER");
   if(x.group!==undefined&&!groupIds.has(x.group))throw Error("UNKNOWN_SELECTOR_GROUP");
   return {...x};
 }
 const matches=(selector,info)=>Object.entries(selector).every(([k,v])=>k==="all"||info[k]===v);
 const possible=[...modules.values()].flatMap(m=>m.manifest.provides.flatMap(p=>Object.keys(contractMap.get(key(p.contract,p.version)).operations).map(operation=>({contract:p.contract,version:p.version,operation,provider:m.manifest.id,group:groupOf.get(m.manifest.id)}))));
 for(const m of modules.values())if(m.manifest.intercepts!==undefined){if(!Array.isArray(m.manifest.intercepts)||!m.manifest.intercepts.length)throw Error("INVALID_INTERCEPTS");m.intercepts=m.manifest.intercepts.map(checkSelector)}
 const registered=[];
 for(const e of extensions){
   const m=modules.get(e.module),match=checkSelector(e.match);
   if(!m?.intercepts||registered.some(r=>r.module===e.module))throw Error("INVALID_EXTENSION");
   const targets=possible.filter(x=>matches(match,x)&&m.intercepts.some(s=>matches(s,x)));
   if(!targets.length)throw Error("UNMATCHED_EXTENSION");
   if(privateOf.has(e.module)&&targets.some(x=>x.group!==privateOf.get(e.module)))throw Error("PRIVATE_EXTENSION_SCOPE");
   registered.push({module:e.module,match,active:e.active!==false});
 }
 function extensionsFor(id,contract,version,operation){
   const info={provider:id,contract,version,operation,group:groupOf.get(id)};
   return registered.filter(e=>e.active&&matches(e.match,info)&&modules.get(e.module).intercepts.some(s=>matches(s,info))).map(e=>e.module);
 }
 function resolve(caller,alias){
  const m=modules.get(caller);const d=m?.manifest.requires.find(r=>r.alias===alias);
  if(!d)return fail("UNDECLARED","Dependency was not declared");
  const all=[...modules.values()].filter(p=>canAccess(caller,p.manifest.id)&&p.manifest.provides.some(q=>q.contract===d.contract&&q.version===d.version));
  const b=bindings.get(caller+"/"+alias);
  if(b!==undefined){if(!canAccess(caller,b))return fail("PRIVATE_SCOPE","Provider is outside the caller scope");const p=all.find(x=>x.manifest.id===b&&x.enabled);return p?{ok:true,id:p.manifest.id}:fail("UNAVAILABLE","Selected provider unavailable")}
  const enabled=all.filter(p=>p.enabled);
  if(enabled.length!==1)return fail(enabled.length?"AMBIGUOUS":"UNAVAILABLE",enabled.length?"Choose a provider":"No compatible provider");
  return {ok:true,id:enabled[0].manifest.id};
 }
 function ready(id,seen=new Set()){
  const m=modules.get(id);if(!m?.enabled)return fail("UNAVAILABLE","Module disabled or absent");
  if(seen.has(id))return fail("CYCLE","Required dependency cycle");
  const next=new Set([...seen,id]);
  for(const d of m.manifest.requires.filter(r=>!r.optional)){
    const res=resolve(id,d.alias);if(!res.ok)return res;
    const r=ready(res.id,next);if(!r.ok)return r;
  }return {ok:true};
 }
 async function invokeInternal(id,contract,version,operation,input,caller,trace,context){
  const requestId="r"+(++seq),ma=modules.get(id);
  const reject=async(code,message,stage=id,source=caller)=>{await step("error",{requestId,caller:source,id:stage,operation,code,...(traceContext?{message}:{})});return fail(code,message)};
  if(!canAccess(caller,id))return reject("PRIVATE_SCOPE","Provider is outside the caller scope");
  const r=ready(id);if(!r.ok)return reject(r.error.code,r.error.message);
  if(trace.includes(id))return reject("CYCLE","Recursive call");
  if(!ma.manifest.provides.some(x=>x.contract===contract&&x.version===version))return reject("UNKNOWN_CONTRACT","Provider does not expose contract");
  const op=contractMap.get(key(contract,version))?.operations[operation];
  if(!op||!ma.handlers[operation])return reject("UNKNOWN_OPERATION","Operation unavailable");
  if(!valid(op.input,input))return reject("INVALID_INPUT","Does not match contract");
  const chain=extensionsFor(id,contract,version,operation),stages=[...chain,id];
  // Snapshot chain at entry. Each stage has one continuation and a request-local ancestry.
  async function dispatch(i,value,source){
   const stage=stages[i],m=modules.get(stage),ext=i<chain.length;
   if(!valid(op.input,value))return reject("INVALID_INPUT","Does not match contract",stage,source);
   if(ext){const state=ready(stage);if(!state.ok)return reject("EXTENSION_UNAVAILABLE",state.error.message,stage,source);if(trace.includes(stage))return reject("CYCLE","Recursive extension",stage,source)}
   await step("start",{requestId,caller:source,id:stage,operation,input:value,contract,version,...(traceContext?{context}:{})});
   const ancestry=ext?[...trace,id,...chain.slice(0,i+1)]:[...trace,id];
   let continuation=null,used=false,reused=false,closed=false;
   const ctx={context,call:(alias,op,data)=>call(stage,alias,op,data,ancestry,context)};
   if(ext){
     ctx.request=Object.freeze({requestId,caller,provider:id,contract,version,operation});
     ctx.next=(data=value)=>{if(used||closed){reused=true;return Promise.resolve(fail("CONTINUATION_REUSED","Continuation can be called only once"))}used=true;continuation=dispatch(i+1,data,stage);return continuation};
   }
   try{
     const result=await (ext?m.handlers.intercept(value,ctx):m.handlers[operation](value,ctx));closed=true;
     const inner=continuation?await continuation:null;
     if(reused)return reject("CONTINUATION_REUSED","Continuation invoked twice",stage,source);
     if(inner&&!inner.ok)return reject(inner.error.code,inner.error.message,stage,source);
     if(!valid(op.output,result))return reject("INVALID_OUTPUT","Does not match contract",stage,source);
     await step("result",{requestId,caller:source,id:stage,operation,result,contract,version});return {ok:true,result};
   }catch(e){closed=true;if(continuation)await continuation;return reject(typeof e.code==="string"?e.code:"EXECUTION_ERROR",String(e.message),stage,source)}
  }
  return dispatch(0,input,caller);
 }
 async function call(caller,alias,operation,input,trace,context){
  const d=modules.get(caller)?.manifest.requires.find(r=>r.alias===alias);
  const r=resolve(caller,alias);
  if(!r.ok){await step("error",{caller,alias,operation,code:r.error.code,...(traceContext?{message:r.error.message}:{})});return r}
  return invokeInternal(r.id,d.contract,d.version,operation,input,caller,trace,context);
 }
 for(const [id,m] of modules){m.handlers=m.factory({config:m.config});for(const p of m.manifest.provides)for(const op of Object.keys(contractMap.get(key(p.contract,p.version)).operations))if(typeof m.handlers[op]!=="function")throw Error("MISSING_HANDLER "+op);if(m.intercepts&&typeof m.handlers.intercept!=="function")throw Error("MISSING_INTERCEPT_HANDLER")}
 return {invoke:async(id,contract,version,operation,input,options)=>{let context;try{context=immutableContext(options,contextLimit)}catch(e){return fail("INVALID_CONTEXT",e.message)}return invokeInternal(id,contract,version,operation,input,"$ui",[],context)},resolve,ready,events,contracts,routeFor:(id,contract,version,operation)=>[...extensionsFor(id,contract,version,operation),id],getExtensions:()=>registered.map(e=>({...e,match:{...e.match}})),setExtension(id,active){const e=registered.find(e=>e.module===id);if(!e)throw Error("UNKNOWN_EXTENSION");e.active=Boolean(active);emit("extension",{id,active:e.active})},getBinding:(caller,alias)=>bindings.get(caller+"/"+alias),discover:()=>[...modules.values()].filter(m=>!privateOf.has(m.manifest.id)).map(m=>({id:m.manifest.id,provides:m.manifest.provides})),
  toggle(id,enabled){if(!modules.has(id))throw Error("UNKNOWN_MODULE");modules.get(id).enabled=enabled;emit("toggle",{id,enabled})},
  bind(caller,alias,id){if(id===null)bindings.delete(caller+"/"+alias);else {if(!canAccess(caller,id))throw Error("PRIVATE_SCOPE");bindings.set(caller+"/"+alias,id)};emit("binding",{caller,alias,id})},
  snapshot(){return [...modules.values()].map(m=>({manifest:m.manifest,enabled:m.enabled,ready:ready(m.manifest.id),links:m.manifest.requires.map(d=>({dependency:d,resolution:resolve(m.manifest.id,d.alias)}))}))}};
}
const api={create,valid};if(typeof module!=="undefined")module.exports=api;else root.LabKernel=api;
})(globalThis);


