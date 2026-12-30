(()=>{'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function call(body){
  const client=window.PXSAuth?.client;
  if(!client)throw new Error('PXS sign-in service is unavailable.');
  const {data,error}=await client.functions.invoke('pxs-job-fair-admin',{body});
  if(error)throw new Error(data?.error||error.message||'Job Fair admin request failed.');
  if(data?.error)throw new Error(data.error);
  return data;
}
async function refresh(){
 const host=document.getElementById('pxsJobFairApplications');if(!host)return;
 host.innerHTML='<div class="empty-state"><b>Loading Job Fair applications…</b><span>Checking owner-authorized records.</span></div>';
 try{
  const data=await call({action:'list'}),rows=data.applications||[];
  host.innerHTML=rows.length?rows.map(a=>{
   const status=String(a.status||'submitted');
   const safeLinkedin=typeof a.linkedin_url==='string' && /^https:\/\//i.test(a.linkedin_url) ? a.linkedin_url : '';
   const options=(status==='submitted'?['in_review','shortlisted','closed']:status==='in_review'?['shortlisted','closed']:status==='shortlisted'?['closed']:[]);
   const docs='<div class="pxs-admin-actions"><button class="outline-btn" type="button" data-jf-doc="resume" data-app-id="'+esc(a.id)+'">Open CV / Resume</button>'+
     (Array.isArray(a.attachments)?a.attachments.map((_,i)=>'<button class="outline-btn" type="button" data-jf-doc="attachment" data-doc-index="'+i+'" data-app-id="'+esc(a.id)+'">Supporting file '+(i+1)+'</button>').join(''):'')+'</div>';
   return '<article class="pxs-admin-referral" data-jf-app="'+esc(a.id)+'"><div class="pxs-admin-referral-top"><div><b>'+esc(a.full_name)+'</b><small>'+esc(a.reference_code)+' · '+esc(a.member_uid_number)+' · '+esc(new Date(a.created_at).toLocaleString())+'</small></div><span class="pxs-admin-status pxs-status-'+esc(status)+'">'+esc(status.replace('_',' '))+'</span></div>'+
    '<p class="pxs-body-copy"><b>'+esc(a.role_title)+'</b> · '+esc(a.role_track)+' · '+esc(a.work_mode)+'</p>'+
    '<p class="pxs-body-copy">'+esc(a.email)+' · '+esc(a.phone)+' · '+esc(a.current_location)+'</p>'+
    (safeLinkedin?'<p class="pxs-body-copy">Portfolio: <a href="'+esc(safeLinkedin)+'" target="_blank" rel="noopener noreferrer">Open link ↗</a></p>':'')+
    (a.cover_note?'<p class="pxs-body-copy">'+esc(a.cover_note)+'</p>':'')+docs+
    (options.length?'<div class="pxs-admin-badge-controls"><label>Next status<select class="pxs-input" data-jf-status>'+options.map(x=>'<option value="'+x+'">'+x.replace('_',' ')+'</option>').join('')+'</select></label><label>Review reason<textarea class="pxs-input" data-jf-reason maxlength="500" rows="2" placeholder="Required, 5–500 characters"></textarea></label><button class="outline-btn" type="button" data-jf-review data-app-id="'+esc(a.id)+'">Save review</button></div>':'')+
    '</article>';
  }).join(''):'<div class="empty-state"><b>No Job Fair applications</b><span>New applications will appear here after submission.</span></div>';
  const status=document.getElementById('pxsAdminStatus');if(status)status.textContent='Owner/admin verified · '+rows.length+' Job Fair application(s) loaded · '+new Date().toLocaleTimeString();
 }catch(e){host.innerHTML='<div class="empty-state"><b>Job Fair queue unavailable</b><span>'+esc(e.message)+'</span></div>';}
}
document.addEventListener('click',async e=>{
 const doc=e.target.closest('[data-jf-doc]');if(doc){
  const appId=doc.dataset.appId;doc.disabled=true;
  try{const result=await call({action:'document',application_id:appId,document_type:doc.dataset.jfDoc,attachment_index:Number(doc.dataset.docIndex||0)});
   const w=window.open('about:blank','_blank');if(w){w.opener=null;w.location.replace(result.signed_url);}else{location.href=result.signed_url;}
  }catch(err){window.notify?.(err.message)||alert(err.message);}finally{doc.disabled=false;}
  return;
 }
 const btn=e.target.closest('[data-jf-review]');if(!btn)return;
 const card=btn.closest('[data-jf-app]'),status=card?.querySelector('[data-jf-status]')?.value,reason=card?.querySelector('[data-jf-reason]')?.value.trim();
 if(!status||!reason||reason.length<5||reason.length>500){window.notify?.('Enter a review reason between 5 and 500 characters.');return;}
 btn.disabled=true;btn.textContent='Saving…';
 try{await call({action:'review',application_id:btn.dataset.appId,status,reason});window.notify?.('Job Fair review saved and audit record created.');await refresh();}
 catch(err){btn.disabled=false;btn.textContent='Save review';window.notify?.(err.message)||alert(err.message);}
});
window.PXSJobFairAdmin={refresh};
})();