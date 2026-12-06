import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v4 as uuid } from 'uuid';
import pdf from 'pdf-parse';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;
const dataDir = path.join(__dirname, 'data');
const dbPath = path.join(dataDir, 'database.json');
const startupsPath = path.join(dataDir, 'startups.json');
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || true }));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(path.join(dataDir, 'uploads')));

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const writeDb = (db) => fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
const safeText = (value, max=5000) => String(value ?? '').trim().slice(0,max);
const scoreStartup = (startup, profile) => {
  const interests = (profile.interests || []).join(' ').toLowerCase();
  const skills = (profile.skills || []).join(' ').toLowerCase();
  const text = `${startup.sector} ${startup.tags.join(' ')} ${startup.why}`.toLowerCase();
  const interestHits = (profile.interests || []).filter(x => text.includes(x.toLowerCase())).length;
  const skillHits = (profile.skills || []).filter(x => text.includes(x.toLowerCase())).length;
  const base = 58 + Math.min(interestHits * 8, 22) + Math.min(skillHits * 4, 12);
  const locationBonus = (profile.location || '').toLowerCase().includes(startup.city.toLowerCase()) ? 4 : 0;
  return Math.min(97, base + locationBonus);
};
const getMatches = () => {
  const db = read(dbPath), startups = read(startupsPath);
  return startups.map(s => ({...s, matchScore: scoreStartup(s, db.profile)}))
    .sort((a,b) => b.matchScore-a.matchScore);
};
const upload = multer({
  dest: path.join(dataDir, 'uploads'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req,file,cb) => {
    const ok = ['application/pdf','text/plain'].includes(file.mimetype) || /\.(pdf|txt)$/i.test(file.originalname);
    cb(ok ? null : new Error('Please upload a PDF or TXT resume.'), ok);
  }
});

app.get('/api/health', (_req,res) => res.json({ status:'ok', app:'Reachly API', timestamp:new Date().toISOString() }));
app.get('/api/dashboard', (_req,res) => {
  const db=read(dbPath), matches=getMatches();
  const sent=db.outreach.filter(x=>x.status==='Test sent').length;
  res.json({ profile:db.profile, metrics:{ startups:matches.length, matches:matches.length, drafts:Object.keys(db.drafts).length, testSent:sent }, recent:db.outreach.slice(-5).reverse() });
});
app.get('/api/profile', (_req,res)=>res.json(read(dbPath).profile));
app.put('/api/profile', (req,res)=>{
  const db=read(dbPath), p=req.body || {};
  db.profile={...db.profile,
    name:safeText(p.name,100), headline:safeText(p.headline,180),
    education:safeText(p.education,180), location:safeText(p.location,120),
    summary:safeText(p.summary,1200), experience:safeText(p.experience,1200),
    skills:Array.isArray(p.skills)?p.skills.map(x=>safeText(x,40)).filter(Boolean).slice(0,30):[],
    interests:Array.isArray(p.interests)?p.interests.map(x=>safeText(x,40)).filter(Boolean).slice(0,20):[]
  };
  writeDb(db); res.json(db.profile);
});
app.post('/api/profile/resume', upload.single('resume'), async (req,res)=>{
  if(!req.file) return res.status(400).json({error:'Choose a PDF or TXT resume first.'});
  try {
    const ext=path.extname(req.file.originalname).toLowerCase();
    let extracted='';
    if(ext==='.pdf') {
      const buffer=fs.readFileSync(req.file.path);
      const parsed=await pdf(buffer);
      extracted=parsed.text || '';
    } else extracted=fs.readFileSync(req.file.path,'utf8');
    const clean=extracted.replace(/\s+/g,' ').trim().slice(0,12000);
    const db=read(dbPath);
    const keywords=['React','Node.js','Express','MongoDB','JavaScript','Python','TypeScript','SQL','AWS','Figma','REST APIs','Next.js','Tailwind'];
    const detected=keywords.filter(k=>clean.toLowerCase().includes(k.toLowerCase()));
    db.profile.summary=clean.slice(0,900) || db.profile.summary;
    db.profile.skills=[...new Set([...(db.profile.skills||[]),...detected])];
    writeDb(db);
    res.json({message:'Resume text extracted. Review the profile facts before using them.', extracted:clean, detectedSkills:detected, profile:db.profile});
  } catch(e) { res.status(422).json({error:'Could not read this file. Try a text-based PDF or TXT file.'}); }
});
app.get('/api/startups', (req,res)=>{
  const q=safeText(req.query.q,100).toLowerCase(), sector=safeText(req.query.sector,80);
  let items=getMatches();
  if(q) items=items.filter(x=>`${x.name} ${x.city} ${x.sector} ${x.tags.join(' ')}`.toLowerCase().includes(q));
  if(sector && sector!=='All sectors') items=items.filter(x=>x.sector===sector);
  res.json({items, sectors:['All sectors',...new Set(read(startupsPath).map(x=>x.sector))]});
});
app.get('/api/startups/:id',(req,res)=>{
  const item=getMatches().find(x=>x.id===req.params.id);
  if(!item) return res.status(404).json({error:'Startup not found'});
  res.json(item);
});
app.get('/api/drafts/:id',(req,res)=>{
  const db=read(dbPath); res.json(db.drafts[req.params.id] || {subject:'A quick note about your work at {{company}}',body:''});
});
app.put('/api/drafts/:id',(req,res)=>{
  const db=read(dbPath);
  db.drafts[req.params.id]={subject:safeText(req.body.subject,180),body:safeText(req.body.body,5000),updatedAt:new Date().toISOString()};
  writeDb(db); res.json(db.drafts[req.params.id]);
});
app.post('/api/outreach/test-send',(req,res)=>{
  const {startupId,to,subject,body}=req.body || {};
  if(!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return res.status(400).json({error:'Enter a valid email address for your own test inbox.'});
  if(!String(to).toLowerCase().includes('example') && !String(to).toLowerCase().includes('test')) {
    return res.status(400).json({error:'For this assignment, test-send is restricted to an address containing “test” or “example”. No real founder emails can be used.'});
  }
  const startup=read(startupsPath).find(x=>x.id===startupId);
  if(!startup) return res.status(404).json({error:'Startup not found'});
  const db=read(dbPath);
  const entry={id:uuid(),startupId,startup:startup.name,to,subject:safeText(subject,180),body:safeText(body,5000),status:'Test sent',createdAt:new Date().toISOString(),note:'Local simulation only — no email was delivered.'};
  db.outreach.push(entry); writeDb(db);
  res.json({message:'Test send recorded. No email was delivered.',entry});
});
app.get('/api/outreach',(_req,res)=>res.json(read(dbPath).outreach.slice().reverse()));
app.patch('/api/outreach/:id', (req,res)=>{
  const db=read(dbPath), item=db.outreach.find(x=>x.id===req.params.id);
  if(!item) return res.status(404).json({error:'Outreach record not found'});
  const allowed=['Replied','Follow-up','Closed'];
  if(!allowed.includes(req.body.status)) return res.status(400).json({error:'Unsupported status'});
  item.status=req.body.status; item.updatedAt=new Date().toISOString(); writeDb(db); res.json(item);
});
// In production, serve the built React app from the same Express service.
const clientDist = path.resolve(__dirname, '../dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req,res,next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}
app.use((err,_req,res,_next)=>{
  console.error(err);
  res.status(400).json({error:err.message || 'Something went wrong'});
});
app.listen(PORT,()=>console.log(`Reachly API running on http://localhost:${PORT}`));
