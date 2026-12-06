const API = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');
async function request(path, options={}) {
  const res=await fetch(`${API}${path}`,options);
  const data=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}
export const api={
 health:()=>request('/health'),
 dashboard:()=>request('/dashboard'),
 profile:()=>request('/profile'),
 saveProfile:(body)=>request('/profile',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),
 uploadResume:(form)=>request('/profile/resume',{method:'POST',body:form}),
 startups:(q='',sector='All sectors')=>request(`/startups?q=${encodeURIComponent(q)}&sector=${encodeURIComponent(sector)}`),
 startup:(id)=>request(`/startups/${id}`),
 draft:(id)=>request(`/drafts/${id}`),
 saveDraft:(id,body)=>request(`/drafts/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),
 testSend:(body)=>request('/outreach/test-send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),
 outreach:()=>request('/outreach'),
 updateOutreach:(id,status)=>request(`/outreach/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})})
};
