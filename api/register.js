'use strict';
const { randomUUID } = require('node:crypto');
const trades = new Set(['Interior remodeling','Roofing & siding','Decks, patios & outdoor living','Epoxy, concrete & flooring','HVAC, plumbing & electrical','General contracting','Other home services']);
const revenues = new Set(['Under $10,000','$10,000 – $19,999','$20,000 – $49,999','$50,000 – $99,999','$100,000+']);
const investments = new Set(['ready_to_invest','not_right_now']);
const clean = (v,n) => typeof v === 'string' ? v.trim().slice(0,n) : '';
function eventConfig(){
 const candidate=process.env.MASTERCLASS_START || '2026-12-23T00:00:00.000Z';
 const ts=Date.parse(candidate);
 const valid=Number.isFinite(ts);
 const start=valid?new Date(ts).toISOString():null;
 const end=valid?new Date(ts+60*60*1000).toISOString():null;
 let webhook;
 try { const u=new URL(process.env.MASTERCLASS_REGISTRATION_WEBHOOK||''); if(u.protocol==='https:'&&!u.username&&!u.password) webhook=u.href; } catch {}
 const open=valid&&ts>Date.now()&&process.env.MASTERCLASS_REGISTRATION_OPEN==='true'&&!!webhook&&!!process.env.MASTERCLASS_START;
 return {start,end,open,webhook};
}
function send(res,status,body){res.status(status);res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');return res.json(body)}
module.exports=async function(req,res){
 const config=eventConfig();
 if(req.method==='GET')return send(res,200,{start:config.start,end:config.end,open:config.open});
 if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return send(res,405,{error:'Method not allowed'})}
 if(!config.open)return send(res,503,{error:'Registration is not open yet.'});
 if(!String(req.headers['content-type']||'').includes('application/json'))return send(res,415,{error:'Use JSON'});
 if(Number(req.headers['content-length']||0)>10000)return send(res,413,{error:'Request is too large'});
 let d=req.body; if(typeof d==='string'){try{d=JSON.parse(d)}catch{return send(res,400,{error:'Invalid request'})}}
 if(!d||typeof d!=='object'||Array.isArray(d))return send(res,400,{error:'Invalid request'});
 if(d.website)return send(res,400,{error:'Please check your registration details.'});
 if(!trades.has(d.trade)||!revenues.has(d.revenue)||!investments.has(d.investment))return send(res,400,{error:'Please complete all business questions.'});
 const name=clean(d.name,100),business=clean(d.business,150),email=clean(d.email,200).toLowerCase(),phone=clean(d.phone,30);
 if(!name||business.length<2||!/^\S+@\S+\.\S+$/.test(email)||d.consent!==true)return send(res,400,{error:'Please provide valid contact details and email permission.'});
 if(phone&&!/^[+\d\s().-]{7,30}$/.test(phone))return send(res,400,{error:'Please provide a valid phone number or leave it blank.'});
 const id=randomUUID();
 const payload={event_type:'masterclass_registration',registration_id:id,event_start:config.start,event_end:config.end,source:'Ignite Contractor Masterclass',name,company_name:business,email,phone:phone||null,trade:d.trade,monthly_revenue:d.revenue,investment_readiness:d.investment,qualification_status:d.investment==='ready_to_invest'?'investment_ready':'not_ready',email_consent:true,sms_marketing_consent:false};
 for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'])payload[key]=clean(d[key],250)||null;
 try{
 const upstream=await fetch(config.webhook,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(10000),redirect:'error'});
 if(!upstream.ok)return send(res,502,{error:'We could not confirm your registration. Please try again.'});
 return send(res,201,{ok:true,registration_id:id});
 }catch{return send(res,502,{error:'We could not confirm your registration. Please try again.'})}
};
