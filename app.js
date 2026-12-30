'use strict';
const WEB_VER='2.0.40';const COPY='© '+new Date().getFullYear()+' ChromoSys';
function effVer(native){return verCmp(WEB_VER,native||'0')>0?WEB_VER:String(native||WEB_VER);}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function verCmp(a,b){a=String(a||'0').split('.');b=String(b||'0').split('.');
for(let i=0;i<3;i++){const d=(+a[i]||0)-(+b[i]||0);if(d)return d;}return 0;}
function cents(v){return Math.round((Number(v)||0)*100)/100;}
function fmtMoney(v,cur){const n=cents(v);const s=(isFinite(n)?n:0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});return cur?cur+' '+s:s;}
function csvParse(text){const rows=[];let row=[],f='',q=false;const s=String(text||'').replace(/^\uFEFF/,'');
for(let i=0;i<s.length;i++){const c=s[i];
if(q){if(c=='"'){if(s[i+1]=='"'){f+='"';i++;}else q=false;}else f+=c;}
else if(c=='"')q=true;else if(c==','){row.push(f);f='';}
else if(c=='\n'||c=='\r'){if(c=='\r'&&s[i+1]=='\n')i++;row.push(f);f='';if(row.some(x=>x!==''))rows.push(row);row=[];}
else f+=c;}
row.push(f);if(row.some(x=>x!==''))rows.push(row);
if(!rows.length)return[];const head=rows[0].map(h=>h.trim());
return rows.slice(1).map(r=>{const o={};head.forEach((h,i)=>o[h]=(r[i]||'').trim());return o;});}
function csvMake(rows,cols){const q=v=>{let t=String(v==null?'':v);
if(/^[=+\-@\t\r]/.test(t.trim())&&isNaN(Number(t.replace(/,/g,''))))t="'"+t;
return '"'+t.replace(/"/g,'""')+'"';};
if(!rows||!rows.length)return cols?cols.map(q).join(',')+'\n':'';
if(Array.isArray(rows[0]))return rows.map(r=>r.map(q).join(',')).join('\n')+'\n';
const head=cols||Object.keys(rows[0]);
return [head.map(q).join(',')].concat(rows.map(r=>head.map(h=>q(r[h])).join(','))).join('\n')+'\n';}
function txDirection(r){if(!r)return'';
if(r.direction)return String(r.direction).toUpperCase();
const kind=String(r.kind||'').toLowerCase(),type=String(r.type||'').toUpperCase();
if(kind==='invoice'||type==='INVOICE')return'IN';
if(kind==='bill'||type==='BILL')return'OUT';
if(kind==='cheque'||type.startsWith('CHEQUE'))return type.includes('OUTGOING')?'OUT':'IN';
if(type==='DEPOSIT'||type==='INVOICE_PAYMENT')return'IN';
if(type==='WITHDRAWAL'||type==='BILL_PAYMENT')return'OUT';
return'';}
function txLabel(r){return (r&&(r.label||r.reference||r.reason||r.type))||'';}
function statusWord(v){const m={PENDING:'Pending',CLEARED:'Cleared',BOUNCED:'Bounced',
CANCELLED:'Cancelled',UNPAID:'Not paid',PAID:'Paid',PARTIAL:'Part paid',
PARTIALLY_PAID:'Part paid',APPROVED:'Approved',REJECTED:'Rejected',
INCOMING:'Money in',OUTGOING:'Money out',CUSTOMER:'Customer',VENDOR:'Supplier',
BOTH:'Customer + Supplier',ADMIN:'Admin',STAFF:'Staff',FREE:'Free',
TRIAL:'Free trial',ACTIVE:'Active',EXPIRED:'Ended',PAST_DUE:'Payment late',BUSINESS:'Business',SUSPENDED:'Stopped',today:'Due today',
tomorrow:'Due tomorrow',overdue:'Overdue',week:'Due this week'};
const k=String(v==null?'':v);return m[k]||m[k.toUpperCase()]||k;}
function kindWord(v){const m={invoice:'Invoice',bill:'Bill',cheque:'Cheque',
ledger:'Money record',contact:'Customer / Supplier',bank:'Bank',user:'User',
invoices:'Invoices',bills:'Bills',cheques:'Cheques',contacts:'Customers / Suppliers'};
const k=String(v==null?'':v).toLowerCase();return m[k]||v;}
function fieldWord(k){const m={name:'Name',businessName:'Business name',bankName:'Bank name',
accountNumber:'Account number',accountTitle:'Account name',currentBalance:'Balance now',
openingBalance:'Starting balance',invoiceNo:'Invoice no',billNo:'Bill no',
chequeNo:'Cheque no',totalAmount:'Total amount',paidAmount:'Paid amount',
balanceDue:'Balance to pay',amount:'Amount',issueDate:'Date given',dueDate:'Due date',
date:'Date',status:'Status',approvalStatus:'Approval',type:'Type',phone:'Phone',
email:'Email',address:'Address',currency:'Currency',role:'Role',locked:'Locked',
isLocked:'Locked',creditBalance:'Credit balance',invoiced:'Invoices total',
billed:'Bills total',openReceivables:'To receive',openPayables:'To pay',
moneyIn:'Money in',moneyOut:'Money out',counts:'Counts',reason:'Reason',
createdAt:'Added on',updatedAt:'Last changed'};
return m[k]||String(k).replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase());}
function shortCode(e){const k=String((e&&(e.kind||e.type))||e||'').toLowerCase();
const type=String((e&&e.type)||'').toUpperCase(),dir=txDirection(e);
if(type.includes('PAYMENT'))return type.includes('INVOICE')?'PAY+':'PAY-';
if(k==='invoice'||type==='INVOICE')return'INV';
if(k==='bill'||type==='BILL')return'BILL';
if(k==='cheque'||type.startsWith('CHEQUE'))return dir==='OUT'?'CHQ-':'CHQ+';
if(type==='DEPOSIT')return'DEP';if(type==='WITHDRAWAL')return'WDR';
if(type==='TRANSFER')return'TRF';
return k.slice(0,4).toUpperCase()||'—';}
function normApprovals(raw){const kinds=['invoice','bill','cheque','ledger','recurring','edit'];
const to=(kind,r)=>({kind:kind,id:r.id,
title:r.invoiceNo||r.billNo||r.chequeNo||r.label||r.reason||r.type||r.title||kind,
createdBy:r.createdByName||r.createdBy||'',
amount:r.amount!=null?r.amount:(r.totalAmount!=null?r.totalAmount:(r.balanceDue||'')),
date:String(r.dueDate||r.date||r.issueDate||'').slice(0,10),
contactName:r.contactName||(r.contact&&r.contact.name)||'',
contactId:r.contactId||'',contactPhone:r.contactPhone||'',
bankAccountId:r.bankAccountId||r.fromAccountId||r.toAccountId||'',
balanceDue:r.balanceDue,dueDate:r.dueDate||r.date,status:r.status,approvalStatus:r.approvalStatus,
action:r.action||'',entryKind:r.entryKind||'',
detail:[r.detail,r.type&&statusWord(r.type),r.reason].filter(Boolean).join(' · ')});
const one=r=>{const k=String(r.kind||r.entity||'ledger').toLowerCase().replace(/s$/,'');
return to(kinds.includes(k)?k:'ledger',r);};
if(Array.isArray(raw))return raw.map(one);
const o=raw||{};
if(Array.isArray(o.items))return o.items.map(one);
return kinds.flatMap(k=>{const v=o[k+'s']||o[k];
return(Array.isArray(v)?v:[]).map(r=>to(k,r));});}
function dashKpis(d){d=d||{};return{cash:d.totalCash,
receivables:d.totalReceivables!=null?d.totalReceivables:d.receivables,
payables:d.totalPayables!=null?d.totalPayables:d.payables,
chqIn:d.pendingIncomingCheques!=null?d.pendingIncomingCheques:d.pendingChequesIn,
chqOut:d.pendingOutgoingCheques!=null?d.pendingOutgoingCheques:d.pendingChequesOut,
pending:d.pendingApprovals||0};}
function forecastOverdue(f){f=f||{};const o=f.overdue||{};
return{receivables:o.receivables!=null?o.receivables:f.overdueReceivables,
payables:o.payables!=null?o.payables:f.overduePayables};}
function monthGrid(y,m){const first=new Date(Date.UTC(y,m,1)),start=new Date(first);
start.setUTCDate(1-first.getUTCDay());const out=[];
for(let i=0;i<42;i++){const d=new Date(start);d.setUTCDate(start.getUTCDate()+i);
out.push({date:d.toISOString().slice(0,10),day:d.getUTCDate(),inMonth:d.getUTCMonth()===m});}
return out;}
function waUrl(phone,text){let d=String(phone||'').replace(/\D/g,'');
if(d.startsWith('0094'))d=d.slice(2);else if(d.startsWith('0'))d='94'+d.slice(1);
return 'https://wa.me/'+d+'?text='+encodeURIComponent(text||'');}
function pdfDate(v){const t=String(v||'').slice(0,10);
if(!/^\d{4}-\d{2}-\d{2}$/.test(t))return String(v||'');
const m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
return (+t.slice(8,10))+' '+m[+t.slice(5,7)-1]+' '+t.slice(0,4);}
function pdfGen(d){d=d||new Date();const p=n=>String(n).padStart(2,'0');
return pdfDate(d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()))
+', '+p(d.getHours())+':'+p(d.getMinutes());}
function pdfShort(t,n){t=String(t==null?'':t);return t.length>n?t.slice(0,n-3)+'...':t;}
function bankShort(name){const t=String(name==null?'':name).trim();if(!t)return '';
const k=t.toLowerCase().replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
const M=[[/hatton|^hnb$/,'HNB'],[/commercial/,'COMBANK'],[/bank of ceylon|^boc$/,'BOC'],
[/people/,'PEOPLES'],[/sampath/,'SAMPATH'],[/seylan/,'SEYLAN'],[/nations trust|^ntb$/,'NTB'],
[/dfcc/,'DFCC'],[/national development|^ndb$/,'NDB'],[/pan asia|^pabc$/,'PABC'],
[/amana/,'AMANA'],[/hsbc/,'HSBC'],[/standard chartered|^scb$/,'SCB'],[/cargills/,'CARGILLS'],
[/regional development|^rdb$/,'RDB'],[/national savings|^nsb$/,'NSB'],[/sanasa/,'SANASA'],
[/housing development|^hdfc$/,'HDFC'],[/state mortgage|^smib$/,'SMIB'],[/union/,'UNION'],
[/citibank|^citi$/,'CITI'],[/state bank of india|^sbi$/,'SBI'],[/indian overseas|^iob$/,'IOB']];
for(const [re,v] of M)if(re.test(k))return v;
if(/^[A-Za-z]{2,6}$/.test(t))return t.toUpperCase();
const words=k.split(' ').filter(w=>!['bank','plc','ltd','limited','the','of','sri','lanka'].includes(w));
if(!words.length)return t.toUpperCase().slice(0,6);
if(words.length===1)return words[0].toUpperCase().slice(0,8);
return words.map(w=>w[0]).join('').toUpperCase().slice(0,5);}
function pdfFitCols(cols,rows,CW){const cellW=(t,size,bold)=>String(t==null?'':t).length*size*(bold?0.58:0.52);
const out=cols.map((col,ci)=>{if(col.flex)return Object.assign({},col,{w:0});
let w=cellW(col.label,8,true);
rows.forEach(r=>{w=Math.max(w,cellW(r[ci],col.size||8,ci===0));});
return Object.assign({},col,{w:Math.ceil(w)+8});});
const flex=out.filter(c=>c.flex),fixed=out.reduce((a,c)=>a+c.w,0);
const MINFLEX=56;
if(flex.length){let rest=CW-fixed;
if(rest<MINFLEX*flex.length){const over=fixed+MINFLEX*flex.length-CW;
const shrinkable=out.filter(c=>!c.flex&&c.w>30);
const tot=shrinkable.reduce((a,c)=>a+(c.w-30),0)||1;
shrinkable.forEach(c=>{c.w=Math.max(30,Math.floor(c.w-over*(c.w-30)/tot));});
rest=CW-out.reduce((a,c)=>a+c.w,0);}
flex.forEach((c,i)=>{c.w=i===flex.length-1?rest-Math.floor(rest/flex.length)*(flex.length-1):Math.floor(rest/flex.length);});}
else if(fixed!==CW&&fixed>0){out.forEach(c=>{c.w=Math.floor(c.w*CW/fixed);});
out[out.length-1].w+=CW-out.reduce((a,c)=>a+c.w,0);}
return out;}
function pdfReport(o){o=o||{};const M={'\u00b7':'-','\u2014':'-','\u2013':'-','\u2212':'-','\u2018':"'",'\u2019':"'",'\u201c':'"','\u201d':'"','\u2026':'...','\u00d7':'x','\u2713':'OK','\u20a8':'Rs'};
const clean=t=>String(t==null?'':t).replace(/[^\x20-\x7E\u00a9\u2022]/g,c=>M[c]||'?');
const escPdf=t=>String(t==null?'':t).replace(/\u00a9/g,'\x01').replace(/\u2022/g,'\x02')
.replace(/[^\x20-\x7E\x01\x02]/g,c=>M[c]||'?')
.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)')
.replace(/\x01/g,'\\251').replace(/\x02/g,'\\225');
const rows=o.rows||[],lines=o.lines||[];
const W=595,H=842,L=36,R=559,CW=R-L;
const cols=pdfFitCols(o.columns||[],rows,CW);
const headH=o.business?104:78,rowH=17.5;
const fit=(t,w,size,bold)=>{t=clean(t);const cw=size*(bold?0.58:0.52);
const n=Math.max(1,Math.floor(w/cw));return t.length>n?pdfShort(t,n):t;};
const wrap=(t,n)=>{t=clean(t);const out=[];while(t.length>n){let i=t.lastIndexOf(' ',n);
if(i<30)i=n;out.push(t.slice(0,i));t=t.slice(i).trim();}out.push(t);return out;};
const bodyLines=lines.flatMap(l=>wrap(l,105));
const pages=[];let cur={rows:[],lines:[],totals:false};
const room=pi=>Math.floor((H-70-(pi===0?headH:58)-(cols.length?22:0))/rowH);
if(cols.length){rows.forEach(r=>{if(cur.rows.length>=room(pages.length)){pages.push(cur);cur={rows:[],lines:[],totals:false};}
cur.rows.push(r);});
const tail=(o.totals||[]).length+2;
if(cur.rows.length+tail>room(pages.length)&&cur.rows.length){pages.push(cur);cur={rows:[],lines:[],totals:false};}
cur.totals=true;pages.push(cur);}
else{bodyLines.forEach(l=>{if(cur.lines.length>=room(pages.length)+8){pages.push(cur);cur={rows:[],lines:[],totals:false};}
cur.lines.push(l);});cur.totals=true;pages.push(cur);}
if(!pages.length)pages.push(cur);
const txt=(x,y,size,bold,t,color)=>'BT /F'+(bold?2:1)+' '+size+' Tf '
+(color||'0 0 0')+' rg '+x.toFixed(1)+' '+y.toFixed(1)+' Td ('+escPdf(t)+') Tj ET\n';
const rect=(x,y,w,h,color)=>color+' rg '+x.toFixed(1)+' '+y.toFixed(1)+' '
+w.toFixed(1)+' '+h.toFixed(1)+' re f\n';
const line=(x1,y1,x2,y2,color,w)=>(color||'0 0 0')+' RG '+(w||1)+' w '
+x1+' '+y1+' m '+x2+' '+y2+' l S\n';
const streams=pages.map((pg,pi)=>{let c='',y=H-48;
if(pi===0){if(o.business){c+=txt(L,y,20,true,fit(o.business,CW,20,true));y-=17;
if(o.contactLine)c+=txt(L,y,9.5,false,fit(o.contactLine,CW,9.5));y-=7;
c+=line(L,y,R,y,'0 0 0',1.2);y-=20;}
c+=txt(L,y,16,true,o.title||'Report','0.07 0.25 0.48');y-=16;
c+=txt(L,y,9.5,false,'Generated '+(o.generated||pdfGen())
+(o.count!=null?' - '+o.count+' '+(o.countWord||'entries'):''));y-=14;
if(o.filters)c+=txt(L,y,9,false,fit(o.filters,CW,9));y-=8;}
else{c+=txt(L,y,13,true,(o.title||'Report')+' (continued)','0.07 0.25 0.48');y-=18;}
if(cols.length){c+=line(L,y+4,R,y+4,'0.09 0.34 0.66',2.5);y-=18;
c+=rect(L,y-4,CW,20,'0.09 0.34 0.66');let x=L;
cols.forEach(col=>{let hs=8;while(clean(col.label).length*hs*0.58>col.w-6&&hs>5.8)hs-=0.4;
const t=fit(col.label,col.w-6,hs,true);
const tw=t.length*hs*0.58,tx=col.align==='right'?x+col.w-4-tw:x+4;
c+=txt(tx,y+2,hs,true,t,'1 1 1');x+=col.w;});y-=20;
pg.rows.forEach((r,ri)=>{const top=y+11;
if(ri%2===1)c+=rect(L,top-rowH,CW,rowH,'0.92 0.95 1');
let x=L;r.forEach((cell,ci)=>{const col=cols[ci];if(!col)return;
let size=col.size||8;let t=clean(cell);
while(t.length*size*0.52>col.w-6&&size>5.8)size-=0.4;
t=fit(t,col.w-6,size,ci===0);
const tw=t.length*size*(ci===0?0.58:0.52);
const tx=col.align==='right'?x+col.w-4-tw:col.align==='center'?x+(col.w-tw)/2:x+4;
c+=txt(tx,y,size,ci===0,t);x+=col.w;});
c+=line(L,top-rowH,R,top-rowH,'0.78 0.84 0.94',0.5);y-=rowH;});
if(!pg.rows.length)c+=txt(L,y-4,9,false,'No entries.');}
else pg.lines.forEach(l=>{c+=txt(L,y,9.5,false,l);y-=14;});
if(pg.totals){y-=12;(o.totals||[]).forEach(t=>{c+=txt(L,y,t.bold?11:9.5,!!t.bold,t.text);y-=t.bold?17:14;});
if(o.note){y-=4;c+=txt(L,y,8.5,false,o.note);}}
c+=txt(L,36,8.5,false,'FlowMind by ChromoSys \u00a9 '+(o.year||new Date().getFullYear())+' ChromoSys. All rights reserved.');
const pgTxt='Page '+(pi+1)+' of '+pages.length;
c+=txt(R-pgTxt.length*8.5*0.52,36,8.5,false,pgTxt);return c;});
let objs=['','','',''],off=[];
const add=x=>{objs.push(x);return objs.length;};
const pageIds=[];
streams.forEach(st=>{const cid=add('<< /Length '+st.length+' >>\nstream\n'+st+'endstream');
pageIds.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] '
+'/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+cid+' 0 R >>'));});
objs[0]='<< /Type /Catalog /Pages 2 0 R >>';
objs[1]='<< /Type /Pages /Kids ['+pageIds.map(i=>i+' 0 R').join(' ')+'] /Count '+pageIds.length+' >>';
objs[2]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
objs[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
let out='%PDF-1.4\n';objs.forEach((x,i)=>{off[i]=out.length;out+=(i+1)+' 0 obj\n'+x+'\nendobj\n';});
const xref=out.length;out+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'
+off.map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')
+'trailer << /Size '+(objs.length+1)+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF';
return out;}
function pdfMake(title,lines,opts){opts=opts||{};
return pdfReport(Object.assign({},opts,{title:title,lines:lines||[]}));}
function pdfTotals(rows,cur){const amt=r=>Number(r._amt!=null?r._amt:(r.amount!=null?r.amount:r.balanceDue))||0;
const sum=list=>list.reduce((x,r)=>x+amt(r),0);
const inc=rows.filter(r=>txDirection(r)==='IN'),out=rows.filter(r=>txDirection(r)==='OUT');
const pend=rows.filter(r=>{const st=String(r.status||'').toUpperCase(),
ap=String(r.approvalStatus||'').toUpperCase();
return ap!=='PENDING'&&ap!=='REJECTED'
&&(st==='PENDING'||st==='UNPAID'||st==='PARTIAL'||st==='PARTIALLY_PAID');});
const pi=sum(pend.filter(r=>txDirection(r)==='IN')),
po=sum(pend.filter(r=>txDirection(r)==='OUT')),
ai=sum(inc),ao=sum(out),f=v=>fmtMoney(v,cur||'LKR');
return[{text:'Pending Incoming: '+f(pi),bold:true},
{text:'Pending Outgoing: '+f(po),bold:true},
{text:'Pending Net: '+(pi-po<0?'-':'')+f(Math.abs(pi-po)),bold:true},
{text:'All listed Incoming: '+f(ai)+'   All listed Outgoing: '+f(ao)
+'   All listed Net: '+(ai-ao<0?'-':'')+f(Math.abs(ai-ao))}];}
function calcExpr(str){const t=String(str==null?'':str).replace(/,/g,'').trim();
if(!t)return NaN;let i=0;
const ws=()=>{while(t[i]===' ')i++;};
function expr(){let v=term();for(;;){ws();if(t[i]==='+'){i++;v+=term();}
else if(t[i]==='-'){i++;v-=term();}else return v;}}
function term(){let v=factor();for(;;){ws();if(t[i]==='*'){i++;v*=factor();}
else if(t[i]==='/'){i++;const d=factor();if(d===0)throw new Error('divide by 0');v/=d;}
else return v;}}
function factor(){ws();if(t[i]==='-'){i++;return -factor();}
if(t[i]==='+'){i++;return factor();}
if(t[i]==='('){i++;const v=expr();ws();if(t[i]!==')')throw new Error('bad amount');i++;return v;}
const m=/^\d+(\.\d+)?/.exec(t.slice(i));if(!m)throw new Error('bad amount');
i+=m[0].length;return Number(m[0]);}
const v=expr();ws();if(i<t.length)throw new Error('bad amount');
return Math.round(v*100)/100;}
function nextChequeNo(rows,last){let mx=Number(last)||0;
(rows||[]).forEach(r=>{if(String(r.kind||'').toLowerCase()!=='cheque')return;
const m=String(r.label||r.title||r.chequeNo||'').match(/(\d+)\s*$/);
if(m)mx=Math.max(mx,Number(m[1]));});
return mx?String(mx+1):'';}
function reminderDays(v){const n=Math.round(Number(v));return isFinite(n)?Math.min(60,Math.max(0,n)):3;}
function reminderTypes(t){t=t||{};return{cheque:t.reminderCheques!==false,
bill:t.reminderBills!==false,invoice:t.reminderInvoices!==false};}
function reminderPick(items,todayStr,days,types){const d=reminderDays(days);
const lim=new Date(new Date(todayStr+'T00:00:00Z').getTime()+d*864e5).toISOString().slice(0,10);
const ty=types||{cheque:true,bill:true,invoice:true};
return (items||[]).filter(i=>{const k=String(i.kind||'').toLowerCase();
const due=String(i.dueDate||i.date||'').slice(0,10);
return ty[k]!==false&&due&&due<=lim&&Number(i.amount||i.balanceDue||i.totalAmount||0)>0;})
.sort((a,b)=>String(a.dueDate||a.date)<String(b.dueDate||b.date)?-1:1);}
function reminderNotes(items,todayStr,cur){const list=items||[];if(!list.length)return[];
let out=0,inn=0;list.forEach(i=>{const a=Number(i.amount||i.balanceDue||i.totalAmount||0);
if(txDirection(i)==='IN')inn+=a;else out+=a;});
const notes=[{id:1,title:'FlowMind reminders',
body:list.length+' due. Out '+fmtMoney(out,cur)+' \u00b7 In '+fmtMoney(inn,cur)+'.',view:'reminders'}];
list.slice(0,20).forEach((i,n)=>{const due=String(i.dueDate||i.date||'').slice(0,10);
const amt=fmtMoney(i.amount||i.balanceDue||i.totalAmount,cur);
const who=i.contactName?' '+i.contactName:'';
notes.push({id:n+2,title:(due<todayStr?'OVERDUE: ':due===todayStr?'DUE TODAY: ':'Due soon: ')
+(i.title||i.label||kindWord(i.kind)),body:who.trim()+(who?' \u00b7 ':'')+amt+' \u00b7 due '+due,view:'reminders'});});
return notes;}
function bestBank(banks){let best=null;(banks||[]).forEach(b=>{
if(!best||Number(b.currentBalance||0)>Number(best.currentBalance||0))best=b;});
return best?best.id:'';}
function bankBufferTotal(banks){
const list=(banks||[]).filter(b=>b&&!b.archivedAt);
return Math.round(list.reduce((a,b)=>a+Math.max(0,Number(b.bufferAmount)||0),0)*100)/100;}
function bankIsPrimary(banks,x){
if(!x)return false;if(x.isPrimary===true)return true;
const list=(banks||[]).filter(b=>b&&!b.archivedAt);
return !list.some(b=>b.isPrimary===true)&&list.length>0&&list[0].id===x.id;}
function dedupeDocs(docs,cheques,dir){
const rows=(docs||[]).map(d=>Object.assign({},d,{left:Math.max(0,cents(
d.balanceDue!=null?d.balanceDue:d.amount))}))
.sort((a,b)=>String(a.dueDate)<String(b.dueDate)?-1:1);
const byId={};rows.forEach(d=>byId[d.id]=d);const pool={};
(cheques||[]).forEach(c=>{const t=String(c.type||'').toUpperCase();
if(t&&t!==(dir==='IN'?'INCOMING':'OUTGOING'))return;
let amt=Math.max(0,cents(c.amount));if(!amt)return;
const linked=dir==='IN'?(c.linkedInvoiceId||c.linked_invoice_id)
:(c.linkedBillId||c.linked_bill_id);
if(linked&&byId[linked]){const take=Math.min(amt,byId[linked].left);
byId[linked].left=cents(byId[linked].left-take);amt=cents(amt-take);}
if(amt>0){const k=c.contactId||c.contact_id||'';
pool[k]=cents((pool[k]||0)+amt);}});
Object.keys(pool).forEach(k=>{let amt=pool[k];
rows.filter(d=>(d.contactId||d.contact_id||'')===k).forEach(d=>{
const take=Math.min(amt,d.left);d.left=cents(d.left-take);
amt=cents(amt-take);});});
return rows.filter(d=>d.left>0).map(d=>Object.assign({},d,
{balanceDue:d.left.toFixed(2)}));}
function bankDeleteMsg(r){
if(r&&r.deleted)return 'Bank account deleted.';
if(r&&r.primary)return 'Primary account cannot be deleted. Account archived instead. Old records stay safe.';
const n=Math.max(0,Number(r&&r.linkedRecords)||0);
return 'Cannot delete: '+n+' record(s) linked to this account. Account hidden instead. Old records stay safe.';}
function safePlan(bills,cheques,series,buffer,todayStr,periodEnd){
buffer=Math.max(0,Number(buffer)||0);
const rows=(bills||[]).map(b=>({id:b.id,no:b.no||b.billNo||'',contactId:b.contactId||b.contact_id||'',
contactName:b.contactName||'',due:String(b.dueDate||b.due_date||'').slice(0,10),
left:Math.max(0,Number(b.balanceDue!=null?b.balanceDue:b.amount)||0)}))
.filter(b=>b.left>0).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:String(a.no).localeCompare(String(b.no)));
const byId={};rows.forEach(b=>byId[b.id]=b);
const unlinked={};
(cheques||[]).forEach(c=>{ 
if(String(c.type||'').toUpperCase()==='INCOMING')return;
let amt=Math.max(0,cents(c.amount));if(!amt)return;
const linked=c.linkedBillId||c.linked_bill_id;
if(linked&&byId[linked]){const take=Math.min(amt,byId[linked].left);byId[linked].left-=take;amt-=take;}
if(amt>0){const k=c.contactId||c.contact_id||'';unlinked[k]=(unlinked[k]||0)+amt;}});
Object.keys(unlinked).forEach(k=>{let amt=unlinked[k];
rows.filter(b=>b.contactId===k).forEach(b=>{const take=Math.min(amt,b.left);b.left-=take;amt-=take;});});
const seen={},cands=[];
rows.forEach(b=>{if(b.left>0&&!seen[b.contactId]){seen[b.contactId]=1;
cands.push({id:b.id,no:b.no,contactId:b.contactId,contactName:b.contactName,
dueDate:b.due,amount:Math.round(b.left*100)/100});}});
const top=cands.slice(0,5);
const ser=(series||[]).map(x=>({date:String(x.date||'').slice(0,10),
bal:Number(x.projectedBalance)||0})).filter(x=>x.date);
if(!ser.length)return top.map(c=>Object.assign({},c,{date:null,balanceAfter:null}));
const t0=todayStr||ser[0].date;
const adj=ser.map(x=>x.bal+top.reduce((a,c)=>a+(x.date>=(c.dueDate>t0?c.dueDate:t0)?c.amount:0),0));
let cum=0,from=0;
return top.map(c=>{let idx=-1;
for(let i=from;i<ser.length;i++){let ok=true;
for(let j=i;j<ser.length;j++)if(adj[j]-cum-c.amount<buffer){ok=false;break;}
if(ok){idx=i;break;}}
if(idx<0){cum+=c.amount;return Object.assign({},c,{date:null,balanceAfter:null});}
cum+=c.amount;from=idx;
return Object.assign({},c,{date:ser[idx].date,
balanceAfter:Math.round((adj[idx]-cum)*100)/100});});}
const TX_IN=[['all','All'],['invoice','Invoice'],['bill','Bill'],
['chqIn','Cheque-in'],['chqOut','Cheque-out'],['deposit','Deposit'],
['withdraw','Withdraw'],['transfer','Transfer'],
['vendor','Payments'],['invPay','Receipts']];
const TX_SORT=[['DATE',[['dateDesc','Newest'],['dateAsc','Oldest'],
['dueSoon','Due-soon'],['overdue','Overdue'],['chequeDate','Cheque-date']]],
['MONEY',[['amtDesc','Amt-high'],['amtAsc','Amt-low'],
['balDesc','Balance']]],
['NAME',[['nameAsc','A-Z'],['nameDesc','Z-A']]],
['OTHER',[['status','Status'],['type','Type'],['bank','Bank'],
['paidFirst','Paid'],['waitingFirst','Waiting']]]];
const TX_STATUS=[['all','All'],['waiting','Waiting/Pending'],['paid','Paid'],
['overdue','Overdue'],['partpaid','Part-paid'],['cleared','Cleared'],
['bounced','Bounced'],['cancelled','Cancelled'],['pending','Approval']];
const TX_DEFAULT={q:'',in:'chqOut',status:'waiting',sort:'chequeDate',filter:'all'};
function txResetDefault(s){s.txQ=TX_DEFAULT.q;s.txIn=TX_DEFAULT.in;
s.txStatus=TX_DEFAULT.status;s.txSort=TX_DEFAULT.sort;
s.txFilter=TX_DEFAULT.filter;s.jump=null;return s;}
function txStatusMatch(r,key,todayStr){
if(!key||key==='all')return true;
const st=String((r&&r.status)||'').toUpperCase(),
ap=String((r&&r.approvalStatus)||'').toUpperCase(),
kind=String((r&&r.kind)||'').toLowerCase(),
due=String((r&&(r.dueDate||r.date))||'').slice(0,10),
apprOk=ap!=='PENDING'&&ap!=='REJECTED',
open=st==='UNPAID'||st==='PARTIAL'||st==='PARTIALLY_PAID'
||(kind==='cheque'&&st==='PENDING');
return {waiting:apprOk&&(st==='UNPAID'||(kind==='cheque'&&st==='PENDING')),
paid:st==='PAID'||(kind==='ledger'&&apprOk),
overdue:apprOk&&open&&!!todayStr&&due<todayStr,
partpaid:st==='PARTIAL'||st==='PARTIALLY_PAID',
cleared:st==='CLEARED',bounced:st==='BOUNCED',
cancelled:st==='CANCELLED',pending:ap==='PENDING'}[key]||false;}
function cardStatus(r,todayStr){const kind=String((r&&r.kind)||'').toLowerCase(),
st=String((r&&r.status)||'').toUpperCase(),
ap=String((r&&r.approvalStatus)||'').toUpperCase(),
due=String((r&&(r.dueDate||r.date))||'').slice(0,10);
if(ap==='PENDING')return{label:'Approval pending',cls:'appr'};
if(ap==='REJECTED')return{label:'Rejected',cls:'cancelled'};
if(!['invoice','bill','cheque'].includes(kind))return null;
const open=st==='UNPAID'||st==='PARTIAL'||st==='PARTIALLY_PAID'||(kind==='cheque'&&st==='PENDING')||!st;
if(open&&todayStr&&due&&due<todayStr)return{label:'Overdue',cls:'over'};
return{UNPAID:{label:'Waiting',cls:'wait'},
PENDING:{label:'Pending',cls:'pend'},
PARTIAL:{label:'Part paid',cls:'part'},PARTIALLY_PAID:{label:'Part paid',cls:'part'},
PAID:{label:'Paid',cls:'paid'},CLEARED:{label:'Cleared',cls:'cleared'},
BOUNCED:{label:'Bounced',cls:'bounced'},CANCELLED:{label:'Cancelled',cls:'cancelled'}}[st]
||(kind==='cheque'?{label:'Pending',cls:'pend'}:{label:'Waiting',cls:'wait'});}
function statusPill(r){const c=cardStatus(r,new Date().toLocaleDateString('en-CA'));
return c?' <span class="pill st-'+c.cls+'">'+c.label+'</span>':'';}
function statusLabel(r,todayStr){const c=cardStatus(r,todayStr);
return c?c.label:statusWord((r&&r.status)||'');}
function duePhrase(due,todayStr){const d=String(due||'').slice(0,10);
if(!d||!todayStr)return'';
const n=Math.round((Date.parse(d+'T00:00:00Z')-Date.parse(todayStr+'T00:00:00Z'))/864e5);
if(!isFinite(n))return'';
return n===0?'Due today':n===1?'Due tomorrow':n>1?'Due in '+n+' days'
:n===-1?'Overdue 1 day':'Overdue '+(-n)+' days';}
// Today = red like overdue (strongest); 1-3 days = amber warning.
function cardSoon(r,todayStr){const kind=String((r&&r.kind)||'').toLowerCase(),
st=String((r&&r.status)||'').toUpperCase(),
ap=String((r&&r.approvalStatus)||'').toUpperCase(),
due=String((r&&(r.dueDate||r.date))||'').slice(0,10);
if(ap==='PENDING'||ap==='REJECTED')return false;
if(!['invoice','bill','cheque'].includes(kind))return false;
const open=st==='UNPAID'||st==='PARTIAL'||st==='PARTIALLY_PAID'||(kind==='cheque'&&st==='PENDING')||!st;
if(!open||!todayStr||!due)return false;
const n=Math.round((Date.parse(due+'T00:00:00Z')-Date.parse(todayStr+'T00:00:00Z'))/864e5);
return isFinite(n)&&n>=1&&n<=3;}
function cardToday(r,todayStr){const kind=String((r&&r.kind)||'').toLowerCase(),
st=String((r&&r.status)||'').toUpperCase(),
ap=String((r&&r.approvalStatus)||'').toUpperCase(),
due=String((r&&(r.dueDate||r.date))||'').slice(0,10);
if(ap==='PENDING'||ap==='REJECTED')return false;
if(!['invoice','bill','cheque'].includes(kind))return false;
const open=st==='UNPAID'||st==='PARTIAL'||st==='PARTIALLY_PAID'||(kind==='cheque'&&st==='PENDING')||!st;
return open&&!!todayStr&&due===todayStr;}
function cardDirLabel(r){const kind=String((r&&r.kind)||'').toLowerCase(),
type=String((r&&r.type)||'').toUpperCase(),dir=txDirection(r);
if(kind==='cheque')return dir==='OUT'?'Outgoing':'Incoming';
if(kind==='invoice')return'Invoice · Incoming';
if(kind==='bill')return'Bill · Outgoing';
if(type==='DEPOSIT')return'Deposit · Incoming';
if(type==='WITHDRAWAL')return'Withdraw · Outgoing';
if(type==='TRANSFER')return'Transfer';
if(type==='INVOICE_PAYMENT')return'Customer pays · Incoming';
if(type==='BILL_PAYMENT')return'Pay supplier · Outgoing';
return dir==='OUT'?'Outgoing':dir==='IN'?'Incoming':kindWord(kind);}
function txInMatch(r,key){if(!key||key==='all')return true;
const kind=String((r&&r.kind)||'').toLowerCase(),type=String((r&&r.type)||'').toUpperCase();
return {invoice:kind==='invoice',bill:kind==='bill',
chqIn:kind==='cheque'&&txDirection(r)==='IN',
chqOut:kind==='cheque'&&txDirection(r)==='OUT',
deposit:type==='DEPOSIT',withdraw:type==='WITHDRAWAL',transfer:type==='TRANSFER',
vendor:type==='BILL_PAYMENT',invPay:type==='INVOICE_PAYMENT'}[key]||false;}
function sortTx(rows,sort,todayStr){
const d=r=>String(r.date||r.issueDate||'').slice(0,10);
const due=r=>String(r.dueDate||r.date||r.issueDate||'').slice(0,10);
const amt=r=>Number(r.amount!=null?r.amount:r.totalAmount)||0;
const bal=r=>Number(r.balanceDue!=null?r.balanceDue:amt(r))||0;
const nm=r=>String(r.contactName||txLabel(r)||'').toLowerCase();
const st=r=>String(r.status||'').toUpperCase();
const settled=r=>['PAID','CLEARED','CANCELLED','BOUNCED'].includes(st(r));
const over=r=>!!todayStr&&due(r)<todayStr&&!settled(r);
const srank=r=>({PENDING:0,UNPAID:1,PARTIAL:2,PARTIALLY_PAID:2,PAID:3,CLEARED:3,
BOUNCED:4,CANCELLED:4}[st(r)]!=null?{PENDING:0,UNPAID:1,PARTIAL:2,PARTIALLY_PAID:2,
PAID:3,CLEARED:3,BOUNCED:4,CANCELLED:4}[st(r)]:5);
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const byDateDesc=(a,b)=>cmp(d(b),d(a));
const F={dateDesc:byDateDesc,dateAsc:(a,b)=>cmp(d(a),d(b)),
dueSoon:(a,b)=>cmp(due(a),due(b))||byDateDesc(a,b),
overdue:(a,b)=>(over(b)-over(a))||cmp(due(a),due(b))||byDateDesc(a,b),
chequeDate:(a,b)=>{const ca=String(a.kind||'').toLowerCase()==='cheque'?0:1,
cb=String(b.kind||'').toLowerCase()==='cheque'?0:1;
return ca-cb||(ca===0?cmp(due(a),due(b)):byDateDesc(a,b));},
amtDesc:(a,b)=>amt(b)-amt(a)||byDateDesc(a,b),
amtAsc:(a,b)=>amt(a)-amt(b)||byDateDesc(a,b),
balDesc:(a,b)=>bal(b)-bal(a)||byDateDesc(a,b),
nameAsc:(a,b)=>cmp(nm(a),nm(b))||byDateDesc(a,b),
nameDesc:(a,b)=>cmp(nm(b),nm(a))||byDateDesc(a,b),
status:(a,b)=>srank(a)-srank(b)||cmp(due(a),due(b)),
type:(a,b)=>cmp(String(a.kind||a.type||''),String(b.kind||b.type||''))||byDateDesc(a,b),
bank:(a,b)=>cmp(String(a.bankName||'').toLowerCase(),
String(b.bankName||'').toLowerCase())||byDateDesc(a,b),
paidFirst:(a,b)=>((st(b)==='PAID'||st(b)==='CLEARED')-(st(a)==='PAID'||st(a)==='CLEARED'))
||byDateDesc(a,b),
waitingFirst:(a,b)=>((srank(a)<=2)-(srank(b)<=2))*-1||cmp(due(a),due(b))};
return (rows||[]).slice().sort(F[sort]||F.dateDesc);}
function dashStory(series,cash,buffer){
buffer=Math.max(0,Number(buffer)||0);
const rows=(series||[]).map(x=>({date:String(x.date||'').slice(0,10),
inflow:Number(x.inflow)||0,outflow:Number(x.outflow)||0,
sales:Number(x.sales)||0,
bal:Number(x.projectedBalance)||0})).filter(x=>x.date);
const bank=cents(cash);
const inflow=cents(rows.reduce((a,x)=>a+x.inflow,0));
const outflow=cents(rows.reduce((a,x)=>a+x.outflow,0));
const net=Math.round((inflow-outflow)*100)/100;
const netPos=Math.round((bank+net)*100)/100;
const end=netPos;
let cum=0;rows.forEach((x,i)=>{cum=Math.round((cum+x.inflow-x.outflow)*100)/100;
x.cum=cum;x.idx=i;x.net=x.inflow-x.outflow;
x.balanceAfter=Math.round((bank+cum)*100)/100;});
let low=rows.length?rows[0]:{date:'',bal:bank,cum:0,inflow:0,outflow:0,idx:0,balanceAfter:bank};
rows.forEach(x=>{if(x.cum<low.cum)low=x;});
let balLow=rows.length?rows[0]:low;rows.forEach(x=>{if(x.bal<balLow.bal)balLow=x;});
const lowestBalance=low.balanceAfter;
const verdict=lowestBalance<0?'DANGER':lowestBalance<buffer?'LOW':'SAFE';
return{bank,netPos,inflow,outflow,net,end,low,balLow,lowestBalance,verdict,buffer,days:rows.length,
short:Math.max(0,-lowestBalance),
timeline:rows.filter(x=>x.inflow||x.outflow)
.map(x=>Object.assign({},x,{lowest:x===low}))};}
const TOP_DAYS=[['Today',1],['2d',2],['3d',3],['7d',7],['14d',14],['30d',30],['45d',45],['60d',60],['90d',90],['All','all']];
function normTopDay(v){if(v==='all')return'all';const n=Number(v);if(TOP_DAYS.some(x=>x[1]===n))return n;return n>90?'all':45;}
function periodWindow(sel,todayStr,range){
const t=todayStr;let days=30,label='30 days',from=t,to=t,rangeLabel='',capped=false,salesDays=null;
if(sel==='all'){
const first=(range&&range.firstDate)||t,last=(range&&range.lastDate)||t;
const span=Math.round((new Date(last+'T00:00:00Z')-new Date(first+'T00:00:00Z'))/864e5)+1;
const future=Math.round((new Date(last+'T00:00:00Z')-new Date(t+'T00:00:00Z'))/864e5)+1;
capped=future>730;days=Math.max(1,Math.min(730,future));
salesDays=future<=0?0:days;
to=new Date(new Date(t+'T00:00:00Z').getTime()+(days-1)*864e5).toISOString().slice(0,10);
label='All';rangeLabel=first+' to '+last+' · '+Math.max(1,span)+' days'
+(capped?' · money counted to '+to+' only (730 day limit)':'')
+(future<=0?' · last record is past, no future sales':'');
}else{days=Math.max(1,Math.min(730,Number(sel)||30));
label=days===1?'Today':days+' days';
to=new Date(new Date(t+'T00:00:00Z').getTime()+(days-1)*864e5).toISOString().slice(0,10);}
return{sel:sel==='all'?'all':days,days,from,to,label,rangeLabel,capped,
salesDays:salesDays==null?days:salesDays};}
function calDayEvents(events,day){
const d=String(day||'').slice(0,10);
if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return[];
return (events||[]).filter(e=>String((e&&(e.dueDate||e.date))||'').slice(0,10)===d);}
function calClean(events){
return (events||[]).filter(e=>!(e&&e.kind==='ledger'
&&!/^(DEPOSIT|WITHDRAWAL|TRANSFER)$/.test(String(e.status||''))));}
function calNetShort(v){const n=cents(v);if(!n)return'\u00b7';
const a=Math.abs(n),s=n>0?'+':'\u2212';
if(a<1000)return s+Math.round(a);
if(a<10000)return s+(Math.round(a/100)/10).toString().replace(/\.0$/,'')+'k';
if(a<1000000)return s+Math.round(a/1000)+'k';
return s+(Math.round(a/100000)/10).toString().replace(/\.0$/,'')+'m';}
function calNet(events,dailySales,todayStr,refs,dates){
const daily=Math.max(0,Number(dailySales)||0);
const ev=(events||[]).filter(e=>e&&/^\d{4}-\d{2}-\d{2}$/.test(String(e.dueDate||e.date||'').slice(0,10)));
const counted={};
const open=e=>!isSettled(e)&&String(e.approvalStatus||'').toUpperCase()!=='PENDING';
const isDoc=e=>!e.recurring&&/^(invoice|bill)$/.test(String(e.kind||'').toLowerCase());
const amt=e=>Math.max(0,cents(e.amount!=null?e.amount:e.balanceDue));
const leftMap={},refIds={};
if(refs&&(refs.invoices||refs.bills)){
[['IN',refs.invoices],['OUT',refs.bills]].forEach(([dir,docs])=>{
(docs||[]).forEach(d=>refIds[d.id]=1);
dedupeDocs(docs||[],refs.cheques||[],dir)
.forEach(d=>leftMap[d.id]=Math.max(0,cents(d.balanceDue)));});
}else{
const chqs=ev.filter(e=>String(e.kind||'').toLowerCase()==='cheque'&&open(e))
.map(e=>({type:txDirection(e)==='OUT'?'OUTGOING':'INCOMING',amount:amt(e),
contactId:e.contactId||'',linkedInvoiceId:e.linkedInvoiceId||e.linked_invoice_id,
linkedBillId:e.linkedBillId||e.linked_bill_id}));
[['IN','invoice'],['OUT','bill']].forEach(([dir,kind])=>{
const docs=ev.filter(e=>isDoc(e)&&open(e)&&String(e.kind).toLowerCase()===kind)
.map(e=>Object.assign({},e,{balanceDue:amt(e),dueDate:String(e.dueDate||e.date).slice(0,10)}));
docs.forEach(d=>refIds[d.id]=1);
dedupeDocs(docs,chqs,dir).forEach(d=>leftMap[d.id]=Math.max(0,cents(d.balanceDue)));});}
ev.forEach(e=>{
const kind=String(e.kind||'').toLowerCase();
const d=String(e.dueDate||e.date).slice(0,10);
const past=!!todayStr&&d<todayStr;
if(String(e.approvalStatus||'').toUpperCase()==='PENDING'){counted[e.id]=0;return;}
if(past&&isSettled(e)){
const st=String(e.status||'').toUpperCase();
if(kind==='cheque')counted[e.id]=st==='CLEARED'?amt(e):0;
else if(isDoc(e))counted[e.id]=Math.max(0,cents((Number(e.paidAmount)||0)
-(Number(e.chequePaid)||0)));
else counted[e.id]=0;return;}
if(!open(e)){counted[e.id]=0;return;}
if(isDoc(e))counted[e.id]=refIds[e.id]?(leftMap[e.id]||0)
:(e.balanceDue!=null?Math.max(0,cents(e.balanceDue)):amt(e));
else if(kind==='ledger'){
const t=String(e.status||e.type||'').toUpperCase();
counted[e.id]=(t==='DEPOSIT'||t==='WITHDRAWAL')?amt(e):0;}
else counted[e.id]=amt(e);});
const byDay={},sales={};
const day=d=>byDay[d]||(byDay[d]={inn:0,out:0,net:0,sales:0});
(dates||[]).forEach(d=>day(String(d).slice(0,10)));
ev.forEach(e=>{const d=String(e.dueDate||e.date).slice(0,10),a=counted[e.id]||0;
if(!a)return;const dir=txDirection(e);
if(dir==='IN')day(d).inn=cents(day(d).inn+a);
else if(dir==='OUT')day(d).out=cents(day(d).out+a);});
Object.keys(byDay).forEach(d=>{
if(daily&&todayStr&&d>=todayStr){byDay[d].sales=daily;sales[d]=daily;
byDay[d].inn=cents(byDay[d].inn+daily);}
byDay[d].net=cents(byDay[d].inn-byDay[d].out);});
return{byDay,counted,sales};}
function calBalances(events,cn,bank,todayStr,dates){
let bal=cents(bank);
(events||[]).forEach(e=>{const d=String((e&&(e.dueDate||e.date))||'').slice(0,10);
if(!d||d>=todayStr||isSettled(e)
||String(e.approvalStatus||'').toUpperCase()==='PENDING')return;
const a=(cn&&cn.counted&&cn.counted[e.id])||0;
bal=cents(bal+(txDirection(e)==='OUT'?-a:a));});
const out={},seen={};
(dates||[]).map(d=>String(d).slice(0,10)).filter(d=>d>=todayStr&&!seen[d]&&(seen[d]=1))
.sort().forEach(d=>{bal=cents(bal+(((cn&&cn.byDay&&cn.byDay[d])||{}).net||0));out[d]=bal;});
return out;}
function recurringNextDates(start,intervalDays,ending,count){
const n=Math.max(1,Math.min(3650,Math.round(Number(intervalDays)||30)));
const out=[];let d=String(start||'').slice(0,10);
for(let i=0;i<(count||5)&&d;i++){
if(ending&&d>String(ending).slice(0,10))break;
out.push(d);
d=new Date(new Date(d+'T00:00:00Z').getTime()+n*864e5).toISOString().slice(0,10);}
return out;}
function payWait(series,amount,buffer,bank){bank=cents(bank);
buffer=Math.max(0,Number(buffer)||0);
const amt=Math.max(0,Number(amount)||0);let cum=0;
const rows=(series||[]).map(x=>{cum=cents(cum+(Number(x.inflow)||0)-(Number(x.outflow)||0));
return{date:String(x.date||'').slice(0,10),cum};});
if(!amt)return{yes:true,date:rows.length?rows[0].date:null,amount:0};
const low=rows.length?Math.min.apply(null,rows.map(x=>bank+x.cum)):bank;
if(low-amt>=buffer)return{yes:true,date:rows[0].date,amount:amt};
for(let i=0;i<rows.length;i++){
let ok=true;for(let j=i;j<rows.length;j++)if(bank+rows[j].cum-amt<buffer){ok=false;break;}
if(ok)return{yes:false,date:rows[i].date,amount:amt};}
return{yes:false,date:null,amount:amt};}
function whatIf(story,dailyNow,dailyNew,extraPay){
const days=story.days||0;
const delta=(Math.max(0,Number(dailyNew)||0)-Math.max(0,Number(dailyNow)||0))*days
-Math.max(0,Number(extraPay)||0);
return{net:Math.round((story.net+delta)*100)/100,
end:Math.round((story.end+delta)*100)/100,delta:Math.round(delta*100)/100};}
function safeChequeAmt(story){const low=story&&story.lowestBalance!=null?story.lowestBalance
:cents(story&&story.bank)+((story&&story.low&&story.low.cum)||0);
return Math.max(0,Math.round((low-Math.max(0,Number(story&&story.buffer)||0))*100)/100);}
function decideHelpers(story,series,o){
o=o||{};const buffer=Math.max(0,Number(story.buffer)||0);
const safeCheque=safeChequeAmt(story);
const credit=Math.max(0,Math.round((story.netPos-buffer)*100)/100);
const pay=o.pay||null,collect=o.collect||null;
const ovR=Math.max(0,Number(o.overdueRecv)||0),ovP=Math.max(0,Number(o.overduePay)||0);
const overdueRisk=(ovP>0&&(story.verdict==='DANGER'||ovP>safeCheque))?'HIGH'
:(ovR>0||ovP>0)?'MEDIUM':'LOW';
const chq=o.bigChqIn||null;let bounceLow=null,bounceRisk='LOW';
if(chq&&Number(chq.amount)>0){
const amt=Number(chq.amount),from=String(chq.dueDate||'').slice(0,10);
let cum=0;const rows=(series||[]).map(x=>{cum=cents(cum+(Number(x.inflow)||0)-(Number(x.outflow)||0));
return{date:String(x.date||'').slice(0,10),cum};});
bounceLow=rows.length?Math.min.apply(null,rows.map(x=>cents(story.bank+x.cum-(x.date>=from?amt:0))))
:story.lowestBalance-amt;
bounceLow=Math.round(bounceLow*100)/100;
bounceRisk=bounceLow<0?'HIGH':bounceLow<buffer?'MEDIUM':'LOW';}
let cum=0,runway=null;
(series||[]).forEach((x,i)=>{cum=cents(cum+(Number(x.inflow)||0)-(Number(x.outflow)||0));
if(runway==null&&story.bank+cum<0)runway=i;});
const daily=Math.max(0,Number(o.dailySales)||0);
const lowIdx=(story.low&&story.low.idx!=null)?story.low.idx:0;
const salesNeeded=Math.max(0,Math.round((daily
+(buffer-story.lowestBalance)/(lowIdx+1))*100)/100);
return{safeCheque,credit,purchaseCash:safeCheque,runway,salesNeeded,
collectList:o.collectList||[],bigPayments:o.bigPayments||[],
canPay:pay?{name:pay.contactName||'Supplier',amount:Number(pay.amount)||0,
date:pay.date||null,yes:!!pay.date}:null,
collectBefore:collect?{name:collect.contactName||collect.no||'Customer',
amount:Number(collect.balanceDue!=null?collect.balanceDue:collect.amount)||0,
date:story.low.date,urgent:story.lowestBalance<buffer}:null,
overdueRisk,overdueRecv:ovR,overduePay:ovP,
bounceRisk,bounceLow,
bounceChq:chq?{name:chq.contactName||'',amount:Number(chq.amount)||0,
date:String(chq.dueDate||'').slice(0,10)}:null};}
function agingBuckets(docs,todayStr){const b={'0-30':0,'31-60':0,'61+':0};let total=0;
(docs||[]).forEach(x=>{const due=String(x.dueDate||'').slice(0,10),amt=Math.max(0,Number(x.balanceDue!=null?x.balanceDue:x.amount)||0);
if(!due||due>=todayStr||!amt)return;const late=Math.round((new Date(todayStr+'T00:00:00Z')-new Date(due+'T00:00:00Z'))/864e5);
b[late<=30?'0-30':late<=60?'31-60':'61+']+=amt;total+=amt;});
Object.keys(b).forEach(k=>b[k]=cents(b[k]));return{buckets:b,total:cents(total)};}
function topShare(docs){const m={};let total=0;(docs||[]).forEach(x=>{const amt=Math.max(0,Number(x.balanceDue!=null?x.balanceDue:x.amount)||0);
const name=x.contactName||'Unknown';m[name]=(m[name]||0)+amt;total+=amt;});
let top=null;Object.keys(m).forEach(k=>{if(!top||m[k]>top.amount)top={name:k,amount:cents(m[k])};});
return top?{name:top.name,amount:top.amount,share:total?Math.round(top.amount/total*1000)/10:0,total:cents(total)}:null;}
function dashHealth(story,series,o){o=o||{};const days=Math.max(1,story.days||(series||[]).length||1);
const avgOut=story.outflow/days,runwayDays=avgOut>0?Math.floor(Math.max(0,story.bank)/avgOut):null;
const buffer=Math.max(0,Number(story.buffer)||0);
const recv=(o.invoices||[]).reduce((a,x)=>a+Math.max(0,Number(x.balanceDue)||0),0);
const pay=(o.bills||[]).reduce((a,x)=>a+Math.max(0,Number(x.balanceDue)||0),0);
const daily=Math.max(0,Number(o.dailySales)||0);
return{runwayDays,bufferCover:buffer>0?Math.round(story.bank/buffer*10)/10:null,
collectSpeed:daily>0?Math.round(recv/daily):null,
paySpeed:avgOut>0?Math.round(pay/avgOut):null,
topSupplier:topShare(o.bills),topCustomer:topShare(o.invoices),
receivables:cents(recv),payables:cents(pay)};}
function scenarioNet(story,dailySales){const daily=Math.max(0,Number(dailySales)||0);
return{salesMinus20:cents(story.netPos-daily*0.2*(story.days||0)),
salesMinus20Period:cents(story.net-daily*0.2*(story.days||0))};}
function collectLateLow(series,collect,lateDays,bank){if(!collect)return null;bank=cents(bank);
const amt=Math.max(0,Number(collect.balanceDue!=null?collect.balanceDue:collect.amount)||0);
const due=String(collect.dueDate||'').slice(0,10);if(!amt||!due)return null;
const until=new Date(new Date(due+'T00:00:00Z').getTime()+(lateDays||14)*864e5).toISOString().slice(0,10);
let cum=0,low=null;(series||[]).forEach(x=>{const d=String(x.date||'').slice(0,10);
cum=cents(cum+(Number(x.inflow)||0)-(Number(x.outflow)||0));
const adj=cents(bank+cum-(d>=due&&d<until?amt:0));if(low==null||adj<low)low=adj;});
return low;}
function applyDailySales(series,daily,maxDays){
const d=Math.max(0,Number(daily)||0);
return (series||[]).map((x,i)=>{const on=maxDays==null||i<maxDays;const add=on?d*(i+1):d*(maxDays||0);
return Object.assign({},x,{inflow:cents((Number(x.inflow)||0)+(on?d:0)).toFixed(2),
net:cents((Number(x.net)||((Number(x.inflow)||0)-(Number(x.outflow)||0)))+(on?d:0)).toFixed(2),
projectedBalance:cents((Number(x.projectedBalance)||0)+add).toFixed(2),
sales:String(on?d:0)});});}
function historyStats(series,days){
const rows=(series||[]).map(x=>({date:String(x.date||'').slice(0,10),
inflow:Number(x.inflow)||0,outflow:Number(x.outflow)||0,
bal:Number(x.balance!=null?x.balance:x.projectedBalance)||0}))
.filter(x=>x.date).sort((a,b)=>a.date<b.date?-1:1);
if(!rows.length)return null;
let sel=rows;
if(days!=='all'){const n=Math.max(1,Number(days)||30);
const end=new Date(rows[rows.length-1].date+'T00:00:00Z');
const from=new Date(end-(n-1)*864e5).toISOString().slice(0,10);
sel=rows.filter(x=>x.date>=from);if(!sel.length)sel=rows.slice(-1);}
const inflow=sel.reduce((a,x)=>a+x.inflow,0);
const outflow=sel.reduce((a,x)=>a+x.outflow,0);
const end=sel[sel.length-1].bal;
const start=Math.round((end-inflow+outflow)*100)/100;
let best=sel[0],worst=sel[0];
sel.forEach(x=>{const net=x.inflow-x.outflow;
if(net>best.inflow-best.outflow)best=x;
if(net<worst.inflow-worst.outflow)worst=x;});
const pts=sel.length<=90?sel:sel.filter((x,i)=>
i===0||i===sel.length-1||i%Math.ceil(sel.length/90)===0);
return{rows:sel,points:pts,start,end,inflow,outflow,
net:Math.round((inflow-outflow)*100)/100,
trend:start?Math.round((end-start)/Math.abs(start)*1000)/10:null,
best:{date:best.date,net:best.inflow-best.outflow},
worst:{date:worst.date,net:worst.inflow-worst.outflow},
from:sel[0].date,to:sel[sel.length-1].date};}
function dashOrder(saved,ids){
const known=(saved||[]).filter((x,i)=>ids.includes(x)&&saved.indexOf(x)===i);
return known.concat(ids.filter(x=>!known.includes(x)));}
function dashLayout(saved,ids,mainIds,state,sessionClosed){
const main=mainIds.filter(id=>ids.includes(id));
const restIds=ids.filter(id=>!main.includes(id));
const migrated=!!(state&&state.v===6&&state.migrated);
const custom=!!(migrated&&state.custom);
const order=custom?dashOrder(saved,ids):main.concat(restIds);
const closed={};
ids.forEach(id=>{closed[id]=sessionClosed&&sessionClosed[id]!=null
?!!sessionClosed[id]:!main.includes(id);});
return{order,closed,state:{v:6,migrated:true,custom,closed},migratedNow:!migrated};}
function queueMine(q,t,u){return (q||[]).filter(x=>x&&x.tenantId===t&&x.userId===u);}
function queueKeepAfterLogout(q,t,u){return (q||[]).filter(x=>!(x&&x.tenantId===t&&x.userId===u));}
const QUEUE_MAX=200,DEAD_MAX=200,QUEUE_BYTES=2*1024*1024;
function queueFull(q,d){q=q||[];d=d||[];
if(q.length>=QUEUE_MAX||d.length>=DEAD_MAX)return true;
try{return JSON.stringify(q).length+JSON.stringify(d).length>QUEUE_BYTES;}
catch(e){return true;}}
function queueLabel(x){const l=(x&&x.label)||'';
return {chqIn:'Cheque in',chqOut:'Cheque out',invPay:'Customer pays',
billPay:'Pay bill',vendor:'Pay supplier'}[l]
||(l?l[0].toUpperCase()+l.slice(1)
:String((x&&x.rpc)||'Entry').replace(/^rpc_/,'').replace(/_/g,' '));}
const SNAP_CAP=512*1024;
function snapValid(s,tid){return !!(s&&s.v===1&&s.me&&s.me.tenant&&s.me.tenant.id
&&s.dash&&s.fc&&(!tid||s.me.tenant.id===tid));}
function snapTrim(s,cap){cap=cap||SNAP_CAP;const o=JSON.parse(JSON.stringify(s));
const size=()=>JSON.stringify(o).length;
if(size()<=cap)return o;
if(o.refs)delete o.refs.contacts;
if(size()<=cap)return o;
if(o.refs){o.refs.bills=(o.refs.bills||[]).slice(0,50);
o.refs.cheques=(o.refs.cheques||[]).slice(0,50);
o.refs.invoices=(o.refs.invoices||[]).slice(0,50);}
if(o.dash){o.dash.overdueInvoices=(o.dash.overdueInvoices||[]).slice(0,20);
o.dash.overdueBills=(o.dash.overdueBills||[]).slice(0,20);}
if(size()<=cap)return o;
if(o.hist&&o.hist.series)o.hist={series:o.hist.series.slice(-400)};
if(size()<=cap)return o;
if(o.refs)delete o.refs.invoices;
return size()<=cap?o:null;}
function fileSlug(v){return String(v==null?'':v).trim().replace(/&/g,' and ')
.replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'')
.split('-').map(w=>w?w[0].toUpperCase()+w.slice(1):w).join('-').slice(0,48)
.replace(/-+$/,'');}
function exportName(parts,ext){const seen={},p=[];
(parts||[]).forEach(x=>{const v=fileSlug(x);
if(v&&!seen[v.toLowerCase()]){seen[v.toLowerCase()]=1;p.push(v);}});
const e=fileSlug(ext).toLowerCase()||'txt';
return (p.length?p.join('_'):'FlowMind_Export')+'.'+e;}
function exportMeta(name,mime){const M={pdf:'application/pdf',csv:'text/csv',json:'application/json',txt:'text/plain',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'};
let n=String(name||'').trim().replace(/[^A-Za-z0-9._-]+/g,'-').replace(/^-+|-+$/g,'');
let ext=(n.match(/\.([A-Za-z0-9]+)$/)||[])[1];ext=ext?ext.toLowerCase():'';
if(!M[ext]){ext=Object.keys(M).find(k=>M[k]===mime)||'txt';n=(n?n.replace(/\.[^.]*$/,''):'flowmind-export')+'.'+ext;}
if(!/^flowmind[-._]/i.test(n)&&!n.includes('_'))n='flowmind-'+n;
return{name:n,mime:M[ext]};}
function realDate(v){const t=String(v||'').slice(0,10);
if(!/^\d{4}-\d{2}-\d{2}$/.test(t))return false;
const d=new Date(t+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===t;}
function amtParse(v){if(v==null)return NaN;
const t=String(v).trim().replace(/^(rs\.?|lkr)\s*/i,'').replace(/,/g,'');
return /^-?\d+(\.\d+)?$/.test(t)?Number(t):NaN;}
function csvNorm(k){return String(k||'').trim().toLowerCase()
.replace(/[\s_-]+/g,'').replace(/^(invoice|bill|cheque)(number|no)$/,'$1no')
.replace(/^(totalamount|amounttotal)$/,'totalamount')
.replace(/^(contact|customer|supplier|party)(name)?$/,'contactname')
.replace(/^(bank|bankaccount|account)(number|no|name)?$/,'bankaccount')
.replace(/^(issuedate|dategiven|date)$/,'issuedate')
.replace(/^(duedate|paydate|receivedate)$/,'duedate')
.replace(/^(name|partyname)$/,'name');}
function isSettled(r){const st=String((r&&r.status)||'').toUpperCase(),
ap=String((r&&r.approvalStatus)||'').toUpperCase();
return ap==='REJECTED'||['PAID','CLEARED','CANCELLED','BOUNCED'].includes(st);}
function recurOcc(rows,from,to){const out=[];
(rows||[]).forEach(r=>{if(r.active===false||String(r.approvalStatus||'').toUpperCase()==='REJECTED')return;
const iv=Math.max(1,Math.min(3650,Math.round(Number(r.intervalDays)||30)));
let d=String(r.nextRunDate||r.startDate||'').slice(0,10);if(!realDate(d))return;
const end=String(r.endingDate||'').slice(0,10);
let guard=0;
while(d<from&&guard++<4000){d=new Date(new Date(d+'T00:00:00Z').getTime()+iv*864e5).toISOString().slice(0,10);
if(end&&d>end)return;}
while(d<=to&&guard++<4000){if(end&&d>end)break;
const inv=String(r.kind||'').toUpperCase()==='INVOICE';
out.push({id:'rec:'+r.id+':'+d,recurring:true,kind:inv?'invoice':'bill',
type:inv?'INVOICE':'BILL',date:d,dueDate:d,label:(r.title||'Recurring')+' (recurring)',
title:r.title||'Recurring',contactId:r.contactId||'',contactName:r.contactName||'',
contactPhone:r.contactPhone||'',amount:r.amount,balanceDue:r.amount,
status:'UNPAID',approvalStatus:r.approvalStatus||'APPROVED',direction:inv?'IN':'OUT'});
d=new Date(new Date(d+'T00:00:00Z').getTime()+iv*864e5).toISOString().slice(0,10);}
});
return out.sort((a,b)=>a.dueDate<b.dueDate?-1:1);}
function txMatchQ(r,q,bankName){q=String(q||'').trim().toLowerCase();if(!q)return true;
const amt=String(r.amount||r.totalAmount||r.balanceDue||'');
const hay=[r.label,r.title,r.contactName,r.reason,r.invoiceNo,r.billNo,r.chequeNo,
bankName||r.bankName,amt,amt.replace(/\.00$/,'')].join(' ').toLowerCase();
return hay.includes(q)||hay.replace(/,/g,'').includes(q.replace(/,/g,''));}
function backupCounts(b){const o={};if(!b||typeof b!=='object')return o;
Object.keys(b).forEach(k=>{if(Array.isArray(b[k]))o[k]=b[k].length;});return o;}
function verOk(v){return /^\d+\.\d+\.\d+$/.test(String(v||''));}
function pinOk(v){return /^\d{4}$|^\d{6}$/.test(String(v||''));}
function pollShouldRun(o){return !!(o&&o.visible&&o.online&&o.signedIn&&Number(o.members)>1&&!o.busy);}
function pollHash(v){const t=JSON.stringify(v||null);let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))>>>0;return h;}
const SETTINGS_INDEX=[
['needs','approve','approve approval waiting entries'],
['needs','saved','saved offline queue waiting failed send retry discard'],
['business','details','details business name phone email address currency'],
['business','users','users people staff admin add lock remove'],
['business','plan','plan trial billing payment subscription pay'],
['business','owner','owner super businesses'],
['money','banks','banks bank account primary balance'],
['money','buffer','buffer safe keep amount'],
['money','sales','sales daily average sales per day'],
['money','recurring','recurring repeat every days rent'],
['money','reminders','reminders push notification days before cheque bill invoice phone'],
['phone','dark','dark theme night mode'],
['phone','text','text big font size'],
['phone','pin','pin lock code'],
['phone','order','order dashboard drag arrange reset'],
['data','backup','backup save file download'],
['data','restore','restore bring back backup'],
['data','import','import csv upload old data'],
['data','export','export csv pdf download'],
['data','history','history audit log'],
['help','support','support help message'],
['help','update','update version upgrade'],
['help','about','about version app'],
['account','profile','profile name email role account'],
['account','password','password change reset'],
['account','logout','logout sign out'],
['danger','danger','danger wipe delete business']];
function settingsMatch(q){q=String(q||'').trim().toLowerCase();if(!q)return null;
let best=null,score=0;
for(const e of SETTINGS_INDEX){const words=e[2].split(' ');let sc=0;
if(e[1]===q)sc=100;else if(words.includes(q))sc=80;
else if(e[1].startsWith(q)||words.some(w=>w.startsWith(q)))sc=60;
else if(e[2].includes(q))sc=40;
if(sc>score){score=sc;best={group:e[0],row:e[1]};}}
return best;}
function graphRows(series,bank,dailySales){bank=cents(bank);let cum=0,salesCum=0;
const dayRows=(series||[]).map(x=>{cum=cents(cum+(Number(x.inflow)||0)-(Number(x.outflow)||0));
salesCum=cents(salesCum+(Number(x.sales!=null?x.sales:dailySales)||0));
return{date:String(x.date||'').slice(0,10),inflow:Number(x.inflow)||0,
outflow:Number(x.outflow)||0,cum,bal:cents(bank+cum),sales:salesCum};});
// Day 0 = Bank now (start point). Day N = Nth date in the selected period.
return[{date:'Bank now',inflow:0,outflow:0,cum:0,bal:bank,sales:0,start:true}]
.concat(dayRows).map((r,i)=>Object.assign({},r,{i,day:i}));}
function graphIndexAt(frac,count){if(count<=1)return 0;
const pad=8,W=340,vx=Math.max(0,Math.min(1,Number(frac)||0))*W;
return Math.max(0,Math.min(count-1,Math.round((vx-pad)/(W-2*pad)*(count-1))));}
function graphReadout(r,dailySales,fmt){fmt=fmt||(v=>fmtMoney(v,'LKR'));if(!r)return'';
if(r.start)return'Day 0 \u00b7 Bank now \u00b7 Balance '+fmt(r.bal);
return'Day '+r.day+' \u00b7 '+r.date+' \u00b7 Balance '+fmt(r.bal)
+' \u00b7 Period net '+fmt(r.cum)+' \u00b7 In '+fmt(r.inflow)
+' \u00b7 Out '+fmt(r.outflow)
+(dailySales?' \u00b7 Sales '+fmt(dailySales)+'/day included':'');}
function graphAmt(v){v=Number(v)||0;
return(v<0?'-':'')+Math.abs(Math.round(v)).toLocaleString('en-US');}
// Crossing labels at the day line: name + value per line, colour matched,
// no boxes. Labels sit on the side with room and are pushed apart
// vertically (min 12px) and clamped inside the graph when values are close.
function graphCross(items,cx){const W=340,minY=30,maxY=178,gap=12;
const left=cx>W/2,x=left?cx-7:cx+7,anchor=left?'end':'start';
const sorted=items.map((it,i)=>Object.assign({},it,{i,ly:Math.max(minY,it.y-4)}))
.sort((a,b)=>a.ly-b.ly);
for(let i=1;i<sorted.length;i++)
if(sorted[i].ly<sorted[i-1].ly+gap)sorted[i].ly=sorted[i-1].ly+gap;
if(sorted.length&&sorted[sorted.length-1].ly>maxY){
sorted[sorted.length-1].ly=maxY;
for(let i=sorted.length-2;i>=0;i--)
if(sorted[i].ly>sorted[i+1].ly-gap)sorted[i].ly=sorted[i+1].ly-gap;}
const out=new Array(items.length);
sorted.forEach(it=>{out[it.i]={k:it.k,text:it.label+' '+graphAmt(it.value),
x,anchor,ly:Math.round(it.ly*10)/10,y:it.y};});
return out;}
// Break-even stars (B: today + future, owner 2026-12-29): gold star
// where Balance crosses Buffer. Today star at Day 0 (Bank now) when
// already below buffer ("Already below") or exactly on it
// ("Break-even today"); no today star when above. Future star at
// every later crossing/touch, position interpolated between days;
// only the first future crossing is labelled, later stars stay
// small/unlabelled so the graph does not clutter. Buffer = safety
// money to keep in bank, not separate money.
function graphStars(rows,buffer){buffer=Math.max(0,Number(buffer)||0);
const list=(rows||[]).filter(r=>r&&isFinite(Number(r.bal)));
if(!list.length)return[];
const stars=[],d0=Number(list[0].bal)-buffer;
if(d0<0)stars.push({kind:'today',i:0,day:0,date:list[0].date,
label:'Already below',dir:null});
else if(d0===0)stars.push({kind:'today',i:0,day:0,date:list[0].date,
label:'Break-even today',dir:null});
let labelled=false;
for(let k=1;k<list.length;k++){
const a=Number(list[k-1].bal)-buffer,b=Number(list[k].bal)-buffer;
if(a===0)continue; // start point already starred (today / touch)
if(b!==0&&((a<0&&b<0)||(a>0&&b>0)))continue; // no crossing
const frac=b===0?1:a/(a-b),pos=(k-1)+frac;
stars.push({kind:'future',i:Math.round(pos*1000)/1000,
day:Math.round(pos*10)/10,date:list[k].date,
label:labelled?'':'Break-even '+String(list[k].date||'').slice(5),
dir:b>a?'up':'down'});
labelled=true;}
return stars;}

// Super-admin tenant handling (v2.0.40): one easy Owner page.
// Status key drives pill + filter chips; endingSoon = trial ends
// within 7 days (counted on the Owner page, need-first).
function superStatus(t,nowMs){const now=nowMs||Date.now();
const st=String((t&&t.subscriptionStatus)||'').toUpperCase();
const ends=st==='ACTIVE'?(t&&t.subscriptionEndsAt):(t&&t.trialEndsAt);
const endMs=ends?Date.parse(ends):NaN;
const daysLeft=isNaN(endMs)?null:Math.ceil((endMs-now)/86400000);
if(t&&t.isLocked)return{key:'stopped',label:'Stopped',ends:ends||'',daysLeft:daysLeft,endingSoon:false};
if(st==='ACTIVE'&&(isNaN(endMs)||endMs>now))return{key:'active',label:'Active',ends:ends||'',daysLeft:daysLeft,endingSoon:false};
if(st==='TRIAL'&&!isNaN(endMs)&&endMs>now)return{key:'trial',label:'Free trial',ends:ends||'',daysLeft:daysLeft,endingSoon:daysLeft<=7};
return{key:'ended',label:'Ended',ends:ends||'',daysLeft:daysLeft,endingSoon:false};}
function superFilter(rows,q,filter,nowMs){const needle=String(q||'').trim().toLowerCase();
return (rows||[]).filter(t=>{
if(needle&&!String(t.businessName||t.name||'').toLowerCase().includes(needle))return false;
if(!filter||filter==='all')return true;
if(filter==='waiting')return !!t.pendingRequestId;
return superStatus(t,nowMs).key===filter;});}
function superCounts(rows,nowMs){const c={total:(rows||[]).length,waiting:0,endingSoon:0};
(rows||[]).forEach(t=>{if(t.pendingRequestId)c.waiting++;
if(superStatus(t,nowMs).endingSoon)c.endingSoon++;});return c;}
if(typeof module!=='undefined'&&module.exports)module.exports={realDate,amtParse,csvNorm,isSettled,recurOcc,txMatchQ,backupCounts,verOk,pinOk,cents,dedupeDocs,snapTrim,snapValid,SNAP_CAP,fmtMoney,esc,csvParse,csvMake,shortCode,monthGrid,txDirection,txLabel,normApprovals,dashKpis,forecastOverdue,pdfMake,pdfReport,pdfTotals,pdfDate,pdfShort,bankShort,pdfFitCols,waUrl,calcExpr,nextChequeNo,statusWord,kindWord,fieldWord,reminderDays,reminderTypes,reminderPick,reminderNotes,bestBank,verCmp,WEB_VER,effVer,safePlan,bankBufferTotal,bankDeleteMsg,bankIsPrimary,TX_IN,TX_SORT,TX_STATUS,TX_DEFAULT,txResetDefault,txInMatch,txStatusMatch,cardStatus,cardSoon,cardToday,statusPill,statusLabel,safeChequeAmt,sortTx,exportMeta,fileSlug,exportName,dashStory,decideHelpers,agingBuckets,topShare,dashHealth,scenarioNet,collectLateLow,applyDailySales,historyStats,dashOrder,dashLayout,periodWindow,TOP_DAYS,normTopDay,calDayEvents,calClean,calNet,calBalances,graphRows,graphIndexAt,graphReadout,graphAmt,graphCross,graphStars,calNetShort,recurringNextDates,payWait,whatIf,queueMine,queueKeepAfterLogout,queueLabel,queueFull,QUEUE_MAX,DEAD_MAX,QUEUE_BYTES,pollShouldRun,pollHash,duePhrase,cardDirLabel,settingsMatch,SETTINGS_INDEX,superStatus,superFilter,superCounts};
if(typeof document!=='undefined'){(function(){
const AUTH='https://ep-red-bonus-bi1lvl6z.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth';
const DATA='https://ep-red-bonus-bi1lvl6z.apirest.c-5.ap-southeast-1.aws.neon.tech/neondb/rest/v1';
const $=s=>document.querySelector(s),app=$('#app');
const demo=new URLSearchParams(location.search).get('demo')==='1';
const S={jwt:null,me:null,view:'home',days:30,period:30,calY:0,calM:0,calDay:'',calEv:[],refs:null,tx:[],notified:false,otpEmail:'',otpPass:'',bankEdit:null,txQ:TX_DEFAULT.q,txIn:TX_DEFAULT.in,txStatus:TX_DEFAULT.status,txSort:TX_DEFAULT.sort,txFilter:TX_DEFAULT.filter};
const today=()=>new Date().toLocaleDateString('en-CA');S.day=today();
const cur=()=>S.me&&S.me.tenant?S.me.tenant.currency||'LKR':'LKR';
const isAdmin=()=>!!(S.me&&S.me.user&&S.me.user.role==='ADMIN');
const readOnly=()=>!!(S.me&&S.me.tenant&&(S.me.tenant.readOnly||S.me.tenant.isLocked
||['EXPIRED','PAST_DUE','CANCELLED','SUSPENDED'].includes(String(S.me.tenant.subscriptionStatus||'').toUpperCase())));
const money=v=>fmtMoney(v,cur());
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c=='x'?r:r&3|8).toString(16);});
const asList=(r,k)=>Array.isArray(r)?r:(r&&(r[k]||r.items||r.rows||r.data))||[];
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');t.classList.remove('undo');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2600);}
const lsGet=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const plusDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA');};
function applyPrefs(){document.documentElement.classList.toggle('dark',lsGet('cp_dark')==='1');
document.documentElement.classList.toggle('big',lsGet('cp_big')==='1');}
let undoTimer=null;
function toastUndo(msg,fn){const t=$('#toast');clearTimeout(toastT);clearTimeout(undoTimer);
t.innerHTML=esc(msg)+' <button data-a="undo" class="undobtn">Undo</button>';
t.classList.add('show','undo');
undoTimer=setTimeout(async()=>{t.classList.remove('show','undo');
try{await fn();}catch(e){toast(e.message);}},5000);}
function stampUpdated(){S.updated=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});}
function errBox(e){return e?'<p class="err" role="alert">'+esc(e.message||e)+'</p>':'';}
const truncHtml=list=>(list&&list.length)
?'<p class="err" role="alert">Very long lists: showing '+esc(list.join(', '))
+'. Helpers may miss the rest. Use Search to see all.</p>':'';
function busy(b){app.querySelectorAll('button').forEach(x=>x.disabled=!!b);}
function askInline(b,msg,fn,extra,yesLabel){document.querySelectorAll('.inlineask').forEach(x=>x.remove());
const d=document.createElement('div');d.className='inlineask';
d.innerHTML='<p>'+esc(msg)+'</p><div class="actions" style="display:flex">'
+'<button class="danger" data-a="askyes">'+esc(yesLabel||'Yes')+'</button>'
+'<button class="ghost" data-a="askno">Keep</button>'
+(extra?'<button class="ghost" data-a="askextra">'+esc(extra[0])+'</button>':'')+'</div>';
const host=(b&&b.closest&&b.closest('.entry,.card,form,#backbar'))||app;
if(host===app&&!b)app.prepend(d);else host.appendChild(d);
S.askFn=fn;S.askExtra=extra?extra[1]:null;try{d.scrollIntoView({block:'nearest'});}catch(e){}}
async function req(url,opts){opts=opts||{};opts.signal=AbortSignal.timeout?AbortSignal.timeout(20000):undefined;
let r;try{r=await fetch(url,opts);}catch(e){
const code=e&&(e.name==='TimeoutError'||e.name==='AbortError')?'TIMEOUT':'NET';
const err=new Error(code==='TIMEOUT'?'Internet is slow. Check connection and try again.':'No internet. Check connection and try again.');err.code=code;throw err;}
const txt=await r.text();let j=null;try{j=txt?JSON.parse(txt):null;}catch(e){}
if(!r.ok){const m=(j&&(j.message||j.hint||j.details||(j.error&&(j.error.message||j.error))))||'Something went wrong. Try again.';
const code=(j&&j.code)||'';
const clean=String(m).replace(/^[A-Z_]+:\s*/,'');
const err=new Error(/sign-in required/i.test(clean)?'Please sign in again.'
:/invalid login|invalid credentials/i.test(clean)?'Email or password is wrong. Check and try again.'
:clean.charAt(0).toUpperCase()+clean.slice(1));
err.status=r.status;err.code=code;throw err;}
return j;}
const authPost=(p,b)=>req(AUTH+p,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{})});
async function getToken(){const j=await req(AUTH+'/token',{credentials:'include'});
S.jwt=(j&&(j.token||(j.data&&j.data.token)))||(typeof j==='string'?j:null);
if(!S.jwt)throw new Error('Please sign in again.');return S.jwt;}
function jwtStale(){try{const p=JSON.parse(atob(S.jwt.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
return !p.exp||p.exp*1000<Date.now()+60000;}catch(e){return true;}}
async function dataReq(path,opts,retry){if(demo)throw new Error('Demo only. Nothing is saved.');
if(!S.jwt||jwtStale())await getToken();opts=opts||{};opts.headers=Object.assign({'Content-Type':'application/json',Authorization:'Bearer '+S.jwt},opts.headers||{});
try{return await req(DATA+path,opts);}
catch(e){const authFail=e.status===401||(e.status===403&&e.code==='42501');
if(authFail&&!retry){S.jwt=null;await getToken();
const retryOpts=Object.assign({},opts,{headers:Object.assign({},opts.headers)});
delete retryOpts.headers.Authorization; // rebuilt from fresh JWT in recursion
return dataReq(path,retryOpts,true);}throw e;}}
const READ_RPC=/^rpc_(dashboard|forecast|transactions|calendar|approvals|reminders|list_members|billing|me|history|cash_history|get_entry_photos|recurring_list|record_range|audit|super_tenants)$/;
const rpc=(name,args)=>{const write=!READ_RPC.test(name);if(write)dcClear();
const pr=dataReq('/rpc/'+name,{method:'POST',body:JSON.stringify(args||{})});
if(write&&S.me)pr.then(()=>{S.notified=false;clearTimeout(S.remT);
S.remT=setTimeout(scheduleReminders,900);},()=>{});
return pr;};
const tid=()=>S.me&&S.me.tenant?S.me.tenant.id:localStorage.getItem('cp_tenant_id');
const R=(name,args)=>rpc(name,Object.assign({p_tenant_id:tid()},args||{}));
const table=(name,q)=>dataReq('/'+name+'?'+q,{method:'GET'});
const DC={};
async function dc(key,fn,view){const h=DC[key];
if(h){if(Date.now()-h.at>20000)fn().then(d=>{DC[key]={d:d,at:Date.now()};snapPart(key,d);
if(view&&S.view===view&&!document.querySelector('input:focus,select:focus,textarea:focus'))go(view,true);}).catch(()=>{});
return h.d;}
const d=await fn();DC[key]={d:d,at:Date.now()};snapPart(key,d);return d;}
function dcClear(){Object.keys(DC).forEach(k=>delete DC[k]);}
let snap=null;
function snapRead(){if(snap)return snap;
try{snap=JSON.parse(lsGet('cp_snap_v1')||'null');}catch(e){snap=null;}
if(!snapValid(snap,lsGet('cp_tenant_id')))snap=null;return snap;}
let snapPending=null,snapTimer=0,snapKeepAt=false;
function snapSave(patch,keepAt){if(demo)return;
snapKeepAt=snapPending?snapKeepAt&&!!keepAt:!!keepAt;
snapPending=Object.assign({},snapPending,patch);
if(snapTimer)return;
const run=()=>{snapTimer=0;snapFlush();};
snapTimer=window.requestIdleCallback?requestIdleCallback(run,{timeout:1500})
:setTimeout(run,600);}
function snapFlush(){if(!snapPending)return;
const patch=snapPending,keepAt=snapKeepAt;
snapPending=null;snapKeepAt=false;
let base=snap||snapRead()||{v:1};
if(patch.me&&base.me&&patch.me.tenant&&base.me.tenant
&&patch.me.tenant.id!==base.me.tenant.id)base={v:1};
const next=snapTrim(Object.assign({},base,patch,
{v:1,at:keepAt&&base.at?base.at:Date.now()}));
if(!next)return;snap=next;
if(!snapValid(next))return;
try{localStorage.setItem('cp_snap_v1',JSON.stringify(next));}
catch(e){try{const small=snapTrim(next,128*1024);
if(small)localStorage.setItem('cp_snap_v1',JSON.stringify(small));}catch(x){}}}
function snapClear(){snap=null;snapPending=null;
try{localStorage.removeItem('cp_snap_v1');}catch(e){}}
document.addEventListener('visibilitychange',()=>{
if(document.hidden)snapFlush();});
let pollBusy=false,pollHashLast=0,memberCount=0,memberAt=0;
async function pollTick(){if(demo||pollBusy)return;
if(!S.me||document.hidden||navigator.onLine===false)return;
pollBusy=true;try{
if(Date.now()-memberAt>300000){const ms=asList(await R('rpc_list_members'),'members');
memberCount=ms.length;memberAt=Date.now();}
if(!pollShouldRun({visible:!document.hidden,online:navigator.onLine!==false,
signedIn:!!S.me,members:memberCount,busy:false}))return;
const d=await R('rpc_dashboard');const h=pollHash(d);
if(pollHashLast&&h!==pollHashLast){dcClear();S.refs=null;
if(!document.querySelector('input:focus,select:focus,textarea:focus'))go(S.view,true);}
pollHashLast=h;}catch(e){}finally{pollBusy=false;}}
setInterval(pollTick,20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pollTick();});
window.addEventListener('online',pollTick);
window.addEventListener('pagehide',snapFlush);
function snapPart(key,d){if(key==='dash')snapSave({dash:d});
else if(key.indexOf('fc')===0)snapSave({fc:d});
else if(key==='hist')snapSave({hist:d});}
function queueList(){try{return JSON.parse(lsGet('cp_queue')||'[]');}catch(e){return[];}}
function deadList(){try{return JSON.parse(lsGet('cp_queue_dead')||'[]');}catch(e){return[];}}
function queueSave(q){const t=JSON.stringify(q);lsSet('cp_queue',t);shell();return lsGet('cp_queue')===t;}
function deadSave(d){const t=JSON.stringify(d);lsSet('cp_queue_dead',t);shell();return lsGet('cp_queue_dead')===t;}
const myUid=()=>S.me&&S.me.user&&(S.me.user.id||S.me.user.email);
const bankWarn=id=>{const b=S.refs&&S.refs.banks.find(x=>x.id===id);
if(!b)return'';
const n=((S.refs&&S.refs.cheques)||[]).filter(c=>c.bankAccountId===id).length;
return '\n\nBalance '+money(b.currentBalance)
+' will be removed from Dashboard totals (bank total, NET and buffer).'
+(n?'\n'+n+' pending cheque(s) on this account will stop counting and cannot clear until moved to an active bank.':'');};
function queuePush(i){i.id=i.id||uuid();const q=queueList();
if(queueFull(q,deadList())){toast('Saved entries full ('+QUEUE_MAX+'). Send or discard some in Settings, Saved entries. Entry NOT saved.');
return false;}
q.push(i);return queueSave(q);}
function queueCard(rpcName,args,label){return queuePush({rpc:rpcName,
args:Object.assign({p_idempotency_key:uuid()},args),label:label,at:Date.now(),
tenantId:tid(),userId:myUid()});}
function deadPush(i,e){const d=deadList();
if(d.length>=DEAD_MAX||queueFull(queueList(),d))return false;
d.push(Object.assign({},i,{id:i.id||uuid(),
error:String((e&&e.message)||e||'Could not send'),failedAt:Date.now()}));return deadSave(d);}
function clearMyQueue(t,u){queueSave(queueKeepAfterLogout(queueList(),t,u));
deadSave(queueKeepAfterLogout(deadList(),t,u));}
function photoQueueItem(k,pid,ph,t,u){return{id:uuid(),rpc:'rpc_set_entry_photo',
args:{p_kind:k,p_entry_id:pid,p_base64:ph.b64,p_mime:ph.mime},
label:'photo',at:Date.now(),tenantId:t,userId:u};}
let flushing=false;
async function flushQueue(manual){if(demo||flushing||!S.me)return;
let q=queueList();const t=tid(),uid=myUid();
const untagged=q.filter(x=>!x.tenantId||!x.userId); 
if(untagged.length){untagged.forEach(x=>deadPush(x,
'Old entry, no business tag. Add it again, then discard this.'));
q=q.filter(x=>x.tenantId&&x.userId);queueSave(q);}
const mine=queueMine(q,t,uid);
if(!mine.length){if(manual)toast(queueMine(deadList(),t,uid).length
?'Some saved entries could not send. See Settings, Saved entries.'
:q.length?'Saved entries belong to another business. Sign in there to send.'
:'Nothing waiting to send.');return;}
flushing=true;let sent=0,failed=0,photoWaiting=0;
for(const item of mine){let created;
try{created=await R(item.rpc,item.args);}
catch(e){if(e.code==='NET'||e.code==='TIMEOUT')break;
if(!deadPush(item,e)){toast('Could not-send list is full. Entry kept waiting. Discard some in Settings, Saved entries.');
break;}
q=q.filter(x=>x!==item);queueSave(q);failed++;continue;}
q=q.filter(x=>x!==item);queueSave(q);sent++;
if(item.photo){const pid=created&&(created.id||(created.entry&&created.entry.id));
if(pid){try{await uploadPhoto(item.photo.kind,pid,item.photo);}
catch(e){const pi=photoQueueItem(item.photo.kind,pid,item.photo,item.tenantId,item.userId);
if(e.code==='NET'||e.code==='TIMEOUT'){if(queuePush(pi))photoWaiting++;
else toast('Phone storage full. Photo NOT saved. Add it again from Search.');}
else{deadPush(pi,e);failed++;}}}
else{deadPush({rpc:'rpc_set_entry_photo',args:{},label:'photo',at:Date.now(),
tenantId:item.tenantId,userId:item.userId},
'Entry sent, photo could not attach. Add it from Search, then discard this.');
failed++;}}}
flushing=false;shell();
if(sent){S.refs=null;dcClear();S.notified=false;scheduleReminders();
if(S.view!=='add'&&S.view!=='edit')go(S.view,true);}
if(failed)toast(failed+' saved '+(failed>1?'entries':'entry')
+' could not send. Nothing was deleted. See Settings, Saved entries.');
else if(sent)toast(sent+' saved '+(sent>1?'entries':'entry')+' sent'
+(photoWaiting?'. Photo will send when internet comes.':''));
else if(manual)toast('Still no internet. '+queueMine(queueList(),t,uid).length+' waiting.');}
window.addEventListener('online',()=>flushQueue());
const nat=()=>window.FlowMindNative||null;
try{const n0=nat();let nv0='';try{nv0=n0&&n0.nativeVersion?n0.nativeVersion():'';}catch(e){}
if(verOk(nv0)&&verCmp(nv0,'2.0.26')>=0)document.body.classList.add('natin');}catch(e){}
let fmBooted=false;
window.addEventListener('error',()=>{if(fmBooted)return;
const n=nat();if(n&&n.rollbackOta)try{n.rollbackOta();}catch(e){}});
function fmBootOk(){fmBooted=true;
const n=nat();if(n&&n.bootOk)try{n.bootOk();}catch(e){}}
let updVer=null,updBusy=0,updMsg='',updNotes=[];
function updNotesNorm(x){const a=Array.isArray(x)?x:(x?[x]:[]);
return a.map(v=>String(v||'').trim().slice(0,90)).filter(Boolean).slice(0,5);}
function updBar(){let b=$('#updbar');
if(!b){b=document.createElement('div');b.id='updbar';app.before(b);}
b.hidden=!updVer||S.view!=='home'||lsGet('cp_upd_later')===updVer+'|'+today();
if(b.hidden)return;
b.classList.toggle('ready',updBusy===2);
const notes=updNotes.length?'<ul class="updnotes">'+updNotes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';
b.innerHTML='<div class="updinfo"><b>'+(updBusy===2?'Update ready \u2713'
:updMsg?esc(updMsg):updBusy===1?'Downloading update\u2026 please wait'
:'New version '+esc(updVer)+' available')+'</b>'
+(updBusy===2?'<small>Tap Refresh. Data safe, no sign out.</small>'
:'<small>You have '+esc(WEB_VER)+' \u00b7 small update, data safe, no sign out</small>'+notes)+'</div>'
+(updBusy===2?'<button data-a="updrefresh">Refresh</button>'
:'<button data-a="updnow"'+(updBusy===1?' disabled':'')+'>Update now</button>'
+'<button class="ghost" data-a="updlater">Later</button>');}
async function updCheck(){if(demo)return;const n=nat();
let cur=WEB_VER;try{if(n&&n.version)cur=effVer(n.version());}catch(e){}
const known=lsGet('cp_upd_ver');
if(verOk(known)&&verCmp(known,cur)>0){updVer=known;
try{updNotes=updNotesNorm(JSON.parse(lsGet('cp_upd_notes')||'[]'));}catch(e){updNotes=[];}
updBar();}
if(Date.now()-(+lsGet('cp_upd_at')||0)<3600e3)return;
lsSet('cp_upd_at',String(Date.now()));
try{const r=await fetch('https://raw.githubusercontent.com/chromosys002-design/flowmind-releases/main/flowmind-manifest.json?t='+Date.now(),
{cache:'no-store',signal:AbortSignal.timeout(10000)});const m=await r.json();
if(verOk(m.version)&&verCmp(m.version,cur)>0){lsSet('cp_upd_ver',m.version);updVer=m.version;
updNotes=updNotesNorm(m.notes);lsSet('cp_upd_notes',JSON.stringify(updNotes));
let natVer='';try{natVer=n&&n.nativeVersion?n.nativeVersion():'';}catch(e){}
if(verOk(m.minNativeVersion)&&natVer&&verCmp(m.minNativeVersion,natVer)>0)
updMsg='New version needs a new app install. Ask the owner.';}
else{try{localStorage.removeItem('cp_upd_ver');localStorage.removeItem('cp_upd_notes');}catch(e){}updVer=null;updNotes=[];}
updBar();}catch(e){}}
function b64(s){const b=new TextEncoder().encode(s);let o='';b.forEach(c=>o+=String.fromCharCode(c));return btoa(o);}
const bizName=()=>(S.me&&S.me.tenant&&S.me.tenant.businessName)||'FlowMind';
const dlName=(parts,ext)=>exportName([bizName()].concat(parts||[]),ext);
function saveFile(name,mime,text){const m=exportMeta(name,mime),n=nat();
if(new Blob([text]).size>10*1024*1024){toast('File is too big to share (over 10 MB). Nothing was shared.');return false;}
if(n&&n.shareFile){try{window.__fmShare=(ok,msg)=>{if(!ok)toast(msg||'Share failed. Try again.');};
n.shareFile(m.name,m.mime,b64(text));return true;}
catch(e){toast('Share failed. Trying download instead.');}}
try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:m.mime}));
a.download=m.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return true;}
catch(e){toast('Share/download failed. Try again.');return false;}}
const shrBtn=(id,cls)=>'<button type="button" class="shr'+(cls||'')+'" data-a="cardshare" data-v="'+id
+'" title="Share as picture" aria-label="Share as picture"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="6" cy="12" r="2.6"/><circle cx="17" cy="5" r="2.6"/><circle cx="17" cy="19" r="2.6"/><path d="M8.3 10.8 14.7 6.2M8.3 13.2l6.4 4.6"/></svg></button>';
function shareLines(el){const out=[],seen=new Set();
el.querySelectorAll('.hrow,.nextrow,.tlrow,.item,.tile,.safebig,.bufrow,h3,p,.pick').forEach(n=>{
if(n.closest('.carddays')||[...seen].some(x=>x.contains(n)))return;seen.add(n);
const c=n.cloneNode(true);c.querySelectorAll('button,a,input,select,.actions').forEach(x=>x.remove());
const t=[...c.querySelectorAll('*')].map(x=>x.childNodes.length&&[...x.childNodes].some(y=>y.nodeType===3)?[...x.childNodes].filter(y=>y.nodeType===3).map(y=>y.textContent).join(' '):'').join(' ')+' '+[...c.childNodes].filter(y=>y.nodeType===3).map(y=>y.textContent).join(' ');
const v=t.replace(/\s+/g,' ').trim();if(v&&v.length>1)out.push(v);});
return out.slice(0,16);}
function shareCard(id,btn){const sec=id==='hero'?document.querySelector('.ophero'):btn.closest('.opsec');
if(!sec)return;const hb=sec.querySelector('.op-h b'),hs=sec.querySelector('.op-h span');
const title=id==='hero'?'Cash':(hb?hb.textContent.trim():'FlowMind');
const sub=id==='hero'?sec.querySelector('.oph1 b').textContent.trim():(hs?hs.textContent.trim():'');
let lines=id==='hero'?shareLines(sec):shareLines(sec.querySelector('.op-b')||sec);
if(id==='graph')lines=['Future cash graph — open FlowMind to see the chart.'].concat(lines);
if(!lines.length)lines=['Nothing here yet.'];
const W=720,cv=document.createElement('canvas'),x=cv.getContext('2d');
const wrap=t=>{const r=[];let cur='';t.split(' ').forEach(w=>{if(x.measureText(cur+' '+w).width>640&&cur){r.push(cur);cur=w;}else cur=cur?cur+' '+w:w;});if(cur)r.push(cur);return r;};
x.font='400 21px system-ui,sans-serif';
const rows=lines.map(l=>wrap(l));const H=268+rows.reduce((a,r)=>a+r.length*27+13,0);
cv.width=W;cv.height=H;x.fillStyle='#fff';x.fillRect(0,0,W,H);
x.fillStyle='#174ea6';x.fillRect(0,0,W,104);x.fillStyle='#fff';
x.font='800 27px system-ui,sans-serif';x.fillText(bizName(),36,44);
x.font='400 19px system-ui,sans-serif';x.globalAlpha=.9;
x.fillText('FlowMind by ChromoSys · '+today()+(S.sharePer?' · '+S.sharePer:''),36,76);x.globalAlpha=1;
x.fillStyle='#10233f';x.font='800 30px system-ui,sans-serif';
x.fillText(title+(sub?' · '+sub:''),36,146);
x.fillStyle='#5b6b82';x.font='600 20px system-ui,sans-serif';
if(S.shareNet)x.fillText(S.shareNet,36,176);
let y=S.shareNet?212:190;
rows.forEach(r=>{x.fillStyle='#10233f';x.font='400 21px system-ui,sans-serif';
r.forEach(l=>{x.fillText(l,36,y);y+=27;});y+=13;
x.strokeStyle='#e6edf7';x.beginPath();x.moveTo(36,y-22);x.lineTo(W-36,y-22);x.stroke();});
x.fillStyle='#5b6b82';x.font='400 18px system-ui,sans-serif';
x.fillText('FlowMind by ChromoSys · '+COPY+'. All rights reserved.',36,H-28);
const name=dlName([title,today()],'jpg'),url=cv.toDataURL('image/jpeg',0.92),n=nat();
if(n&&n.shareFile){let nv='';try{nv=n.nativeVersion?n.nativeVersion():'';}catch(e){}
if(verOk(nv)&&verCmp(nv,'2.0.31')<0){toast('Picture share needs the new app install. Ask the owner.');return;}
try{window.__fmShare=(ok,msg)=>{if(!ok)toast(msg||'Share failed. Try again.');};
n.shareFile(name,'image/jpeg',url.split(',')[1]);return;}catch(e){}}
cv.toBlob(async bl=>{try{const f=new File([bl],name,{type:'image/jpeg'});
if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return;}}catch(e){if(e&&e.name==='AbortError')return;}
const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=name;a.click();
setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Picture saved.');},'image/jpeg',0.92);}
function checkPendingView(){try{const n=nat();
if(n&&n.pendingView&&n.pendingView()==='reminders'&&S.me)go('reminders');}catch(e){}}
window.__fmPendingView=checkPendingView;

let autoT=null,autoPend=null,autoSeq=0;
function autoNote(el,msg,ok){if(!el||!el.isConnected)return;
const okEl=el.querySelector('.savedok'),errEl=el.querySelector('.autoerr');
if(okEl)okEl.hidden=!ok;if(errEl){errEl.hidden=ok||!msg;errEl.textContent=msg||'';}}
function autoVals(el){const g=n=>{const i=el.querySelector('[name='+n+']');
return i?String(i.value||'').trim():'';};
if(el.dataset.auto==='reminders'){const on=k=>{const b=el.querySelector(
'[data-a=remtype][data-v='+k+']');return b?b.classList.contains('on'):true;};
return{daysRaw:g('reminderDays'),cheque:on('cheque'),bill:on('bill'),
invoice:on('invoice')};}
return{businessName:g('businessName'),phone:g('phone'),email:g('email'),
address:g('address'),currency:g('currency').toUpperCase(),
daily:g('dailyAverageSales')};}
async function autoSend(kind,v,el){const seq=++autoSeq;
let rpc,args,vals;
if(kind==='reminders'){
if(!/^\d+$/.test(v.daysRaw)||Number(v.daysRaw)>60){
autoNote(el,'Days must be 0 to 60. Not saved.',false);return;}
const days=Number(v.daysRaw);
vals={reminderDays:days,reminderCheques:v.cheque,reminderBills:v.bill,
reminderInvoices:v.invoice};
rpc='rpc_update_reminders';args={p_days:days,p_cheques:v.cheque,
p_bills:v.bill,p_invoices:v.invoice};}
else{
if(!v.businessName){autoNote(el,'Business name is empty. Not saved.',false);return;}
if(v.email&&!/^[^@\s]+@[^@\s]+$/.test(v.email)){
autoNote(el,'Email looks wrong. Not saved.',false);return;}
if(!v.currency){autoNote(el,'Currency is empty. Not saved.',false);return;}
const daily=Number(v.daily);
if(v.daily===''||!isFinite(daily)||daily<0){
autoNote(el,'Daily sales must be 0 or more. Not saved.',false);return;}
vals={businessName:v.businessName,phone:v.phone,email:v.email,
address:v.address,currency:v.currency,dailyAverageSales:String(daily)};
rpc='rpc_update_business';args={p_business_name:v.businessName,
p_address:v.address||undefined,p_phone:v.phone||undefined,
p_email:v.email||undefined,p_currency:v.currency,
p_daily_average_sales:String(daily)};}
Object.assign(S.me.tenant,vals);snapSave({me:S.me},1);
if(demo){autoNote(el,'',true);
if(kind==='reminders'){const sv=document.querySelector(
'[data-setrow="reminders"] .sval');
if(sv)sv.textContent=vals.reminderDays+' days before';}return;}
try{const t=await R(rpc,args);
if(seq!==autoSeq)return;
if(t&&t.id)S.me.tenant=Object.assign({},S.me.tenant,t);
snapSave({me:S.me},1);dcClear();autoNote(el,'',true);
if(kind==='business')shell();
if(kind==='reminders'){S.notified=false;scheduleReminders();
const sv=document.querySelector('[data-setrow="reminders"] .sval');
if(sv)sv.textContent=vals.reminderDays+' days before';}}
catch(e){if(e.code==='NET'||e.code==='TIMEOUT'){
const q=queueList().filter(x=>!(x.rpc===rpc&&x.tenantId===tid()
&&x.userId===myUid()));
q.push({id:uuid(),rpc:rpc,args:args,
label:kind==='reminders'?'reminders':'business settings',
at:Date.now(),tenantId:tid(),userId:myUid()});
if(queueSave(q))autoNote(el,'Saved on phone. Sends later.',true);
else autoNote(el,'Phone storage full. Not saved.',false);}
else autoNote(el,e.message+' Not saved.',false);}}
function autoQueue(el,now){if(!el)return;
autoPend={kind:el.dataset.auto,v:autoVals(el),el:el};
autoNote(el,'',false);clearTimeout(autoT);
const run=()=>{const p=autoPend;autoPend=null;
if(p)autoSend(p.kind,p.v,p.el);};
if(now)run();else autoT=setTimeout(run,800);}
function txRemember(){lsSet('cp_saved_filter',JSON.stringify(
{q:S.txQ||'',in:S.txIn||'all',status:S.txStatus||'all',
sort:S.txSort||'dateDesc',filter:S.txFilter||'all'}));}
async function scheduleReminders(){if(demo||S.notified)return;S.notified=true;const n=nat();if(!n||!n.scheduleNotifications)return;
try{if(lsGet('cp_smart_rem')==='0'){if(n.cancelNotifications)n.cancelNotifications();return;}
const ten=(S.me&&S.me.tenant)||{},days=reminderDays(ten.reminderDays),types=reminderTypes(ten);
const pair=await Promise.all([R('rpc_reminders'),
dc('recurring',()=>R('rpc_recurring_list')).catch(()=>null)]);
let items=asList(pair[0],'items');
try{const rec=asList(pair[1],'items');
items=items.concat(recurOcc(rec,today(),plusDays(days))
.map(x=>Object.assign({},x,{title:x.label,bucket:x.dueDate<today()?'overdue':x.dueDate===today()?'today':'dueSoon'})));}
catch(e){}
items=reminderPick(items,today(),days,types);
if(!items.length){if(n.cancelNotifications)try{n.cancelNotifications();}catch(e){}return;}
const at=new Date();at.setHours(7,0,0,0);if(at<=new Date())at.setDate(at.getDate()+1);
n.scheduleNotifications(JSON.stringify(reminderNotes(items,today(),cur())
.map(x=>Object.assign({},x,{at:at.toISOString()}))));
}catch(e){S.notified=false;}}
const DEMO={dash:{totalCash:'1250000.00',totalReceivables:'480000.00',totalPayables:'210000.00',pendingIncomingCheques:'150000.00',pendingOutgoingCheques:'90000.00',pendingApprovals:2,upcomingCheques:[{id:'cq9',chequeNo:'CHQ-9002',contactId:'c3',contactName:'City Pharma',amount:'150000.00',type:'INCOMING',dueDate:plusDays(2)},{id:'cq8',chequeNo:'CHQ-9001',contactId:'c2',contactName:'Beta Supplies',amount:'90000.00',type:'OUTGOING',dueDate:plusDays(6)}],
bankAccounts:[{id:'b1',bankName:'Demo Bank',accountNumber:'00112233',currentBalance:'850000.00',bufferAmount:'30000.00',isPrimary:true},{id:'b2',bankName:'City Bank',accountNumber:'998877',currentBalance:'400000.00',bufferAmount:'20000.00'},{id:'b3',bankName:'HNB',accountNumber:'158010007406',currentBalance:'900000.00',bufferAmount:'0'}],
overdueInvoices:[{id:'i1',invoiceNo:'INV-101',contactName:'Alpha Traders',balanceDue:'120000.00',dueDate:today()}],
overdueBills:[{id:'i2',billNo:'BILL-55',contactName:'Beta Supplies',balanceDue:'60000.00',dueDate:today()}]},
fc:{days:90,series:Array.from({length:90},(_,i)=>{const bal=1250000+i*12000-(i%9)*30000;
const prev=i?1250000+(i-1)*12000-((i-1)%9)*30000:1250000;const net=bal-prev;
return{date:plusDays(i),inflow:String(Math.max(0,net)),outflow:String(Math.max(0,-net)),
net:String(net),projectedBalance:String(bal)};}),crunchDates:[],overdue:{receivables:'120000.00',payables:'60000.00'}},
bills:[{id:'bd1',no:'BILL-55',contactId:'c2',contactName:'Beta Supplies',balanceDue:'60000.00',dueDate:today()},
{id:'bd2',no:'INV-778',contactId:'c3',contactName:'City Pharma',balanceDue:'145000.00',dueDate:plusDays(4)},
{id:'bd3',no:'INV-902',contactId:'c4',contactName:'Delta Distributors',balanceDue:'98000.00',dueDate:plusDays(9)}],
chqs:[{id:'cq1',contactId:'c3',amount:'45000.00',linkedBillId:null}],
tx:[{id:'8',kind:'cheque',type:'CHEQUE_OUTGOING',date:plusDays(-11),dueDate:plusDays(-4),label:'Cheque 811199',chequeNo:'811199',contactId:'c2',contactName:'Beta Supplies',contactPhone:'0777654321',amount:'63250.00',status:'PENDING',bankAccountId:'b3'},
{id:'2',kind:'cheque',type:'CHEQUE_OUTGOING',date:today(),dueDate:plusDays(2),label:'Cheque 811202',chequeNo:'811202',contactId:'c2',contactName:'RICHWAY-UNILIVER',contactPhone:'0777654321',amount:'47514.00',status:'PENDING',bankAccountId:'b3'},
{id:'10',kind:'cheque',type:'CHEQUE_OUTGOING',date:today(),dueDate:plusDays(6),label:'Cheque 9001',chequeNo:'9001',contactId:'c2',contactName:'Beta Supplies',contactPhone:'0777654321',amount:'90000.00',status:'PENDING',bankAccountId:'b3'},
{id:'9',kind:'cheque',type:'CHEQUE_OUTGOING',date:plusDays(-16),dueDate:plusDays(-9),label:'Cheque 811190',chequeNo:'811190',contactId:'c2',contactName:'Beta Supplies',contactPhone:'0777654321',amount:'21000.00',status:'CLEARED',bankAccountId:'b3'},
{id:'1',kind:'invoice',type:'INVOICE',date:today(),dueDate:plusDays(3),label:'Invoice INV-101',invoiceNo:'INV-101',contactId:'c1',contactName:'Alpha Traders',contactPhone:'0771234567',amount:'120000.00',balanceDue:'120000.00',totalAmount:'120000.00',status:'UNPAID',bankAccountId:null},
{id:'4',kind:'bill',type:'BILL',date:today(),dueDate:plusDays(4),label:'Bill BILL-55',billNo:'BILL-55',contactId:'c2',contactName:'Beta Supplies',contactPhone:'0777654321',amount:'60000.00',balanceDue:'60000.00',totalAmount:'60000.00',status:'UNPAID',bankAccountId:null},
{id:'5',kind:'cheque',type:'CHEQUE_INCOMING',date:today(),dueDate:plusDays(1),label:'Cheque 9002',chequeNo:'9002',contactId:'c1',contactName:'City Pharma',contactPhone:'0771234567',amount:'150000.00',status:'PENDING',bankAccountId:'b1'},
{id:'3',kind:'ledger',type:'DEPOSIT',date:today(),label:'Cash sale',reason:'Cash sale',contactName:'',contactPhone:'0771234567',amount:'50000.00',status:null,bankAccountId:'b1'},
{id:'6',kind:'ledger',type:'WITHDRAWAL',date:today(),label:'Petty cash',reason:'Petty cash',contactName:'',amount:'10000.00',status:null,bankAccountId:'b1'},
{id:'7',kind:'ledger',type:'TRANSFER',date:today(),label:'Bank transfer',reason:'Bank transfer',contactName:'',amount:'25000.00',status:null,bankAccountId:'b1',fromAccountId:'b1',toAccountId:'b2'},
{id:'11',kind:'ledger',type:'BILL_PAYMENT',date:today(),label:'Seetu',reason:'Seetu',contactName:'Seetu',amount:'30000',approvalStatus:'APPROVED',fromAccountId:'b3'},
{id:'12',kind:'bill',date:today(),dueDate:today(),label:'Bill Seetu 2026-12',billNo:'Seetu 2026-12',contactName:'Seetu',amount:'30000',balanceDue:'0',totalAmount:'30000',paidAmount:'30000',status:'PAID',approvalStatus:'APPROVED'},
{id:'13',kind:'ledger',type:'WITHDRAWAL',date:today(),label:'Seetu',reason:'Seetu',contactName:'Seetu',amount:'30000',approvalStatus:'APPROVED',fromAccountId:'b3'}],
hist:{series:Array.from({length:120},(_,i)=>{const bal=Math.round(980000+(1250000-980000)*i/119+Math.sin(i/6)*18000*(1-i/119));
const prev=i?Math.round(980000+(1250000-980000)*(i-1)/119+Math.sin((i-1)/6)*18000*(1-(i-1)/119)):980000;
const net=i?bal-prev:0;return{date:plusDays(i-119),inflow:String(Math.max(0,net)+20000),
outflow:String(Math.max(0,-net)+20000),balance:String(bal)};})},
cal:[{id:'p1',kind:'invoice',date:plusDays(-5),dueDate:plusDays(-5),issueDate:plusDays(-20),title:'Invoice INV-090',invoiceNo:'INV-090',contactId:'c3',contactName:'City Pharma',amount:'85000.00',totalAmount:'85000.00',paidAmount:'85000.00',chequePaid:'0',balanceDue:'0',direction:'IN',status:'PAID',approvalStatus:'APPROVED'},
{id:'p2',kind:'cheque',date:plusDays(-5),dueDate:plusDays(-5),issueDate:plusDays(-12),title:'Cheque 811202',chequeNo:'811202',contactId:'c2',contactName:'RICHWAY-UNILIVER',contactPhone:'0777654321',amount:'47514.00',direction:'OUT',type:'OUTGOING',status:'CLEARED',approvalStatus:'APPROVED',bankAccountId:'b3',bankName:'HNB',accountNumber:'158010007406'},
{id:'p3',kind:'bill',date:plusDays(-5),dueDate:plusDays(-5),issueDate:plusDays(-18),title:'Bill BILL-40',billNo:'BILL-40',contactId:'c2',contactName:'Alpha Traders',amount:'84736.00',totalAmount:'84736.00',paidAmount:'84736.00',chequePaid:'0',balanceDue:'0',direction:'OUT',status:'PAID',approvalStatus:'APPROVED'},
{id:'1',kind:'invoice',date:today(),title:'INV-101',contactName:'Alpha Traders',amount:'120000.00',direction:'IN'},
{id:'2',kind:'bill',date:today(),title:'BILL-55',contactName:'Beta Supplies',amount:'60000.00',direction:'OUT'},
{id:'3',kind:'cheque',date:today(),title:'CHQ-9001',contactName:'Beta Supplies',amount:'90000.00',direction:'OUT'}]};
/*Boxes expanded by default; Graph stays open until manually closed*/
const TABS=[['home','⌂','Dashboard'],['tx','⌕','Search'],['add','+','Add'],['cal','▦','Calendar'],['more','⚙','Settings']];
const MAIN_VIEWS=['home','tx','add','cal','more'];
const VIEW_LABEL={home:'Dashboard',tx:'Search',add:'Add',cal:'Calendar',more:'Settings',
approvals:'To approve',reminders:'Reminders',banks:'Banks',users:'Users',billing:'Payment plan',
support:'Help',data:'Backup',super:'Owner',audit:'History log',history:'History',edit:'Edit',recurring:'Recurring'};
const VIEW_PARENT={approvals:'more',reminders:'more',banks:'more',users:'more',billing:'more',
support:'more',data:'more',super:'more',audit:'more',recurring:'more',history:'tx',edit:'tx'};
function isSubView(v){return !!v&&!MAIN_VIEWS.includes(v);}
function backShow(view,addFrom){return isSubView(view)||(view==='add'&&!!addFrom);}
function backFallback(view){return VIEW_PARENT[view]||'home';}
function formDirty(){
for(const f of app.querySelectorAll('form:not([data-auto])')){
for(const el of f.querySelectorAll('input,select,textarea')){
if(['file','search','submit','button'].includes(el.type))continue;
if(el.classList&&(el.classList.contains('apprcheck')||el.classList.contains('closechk')
||el.classList.contains('xfilter')))continue;
if(el.type==='checkbox'||el.type==='radio'){if(el.checked!==el.defaultChecked)return true;continue;}
if(el.tagName==='SELECT'){
for(const o of el.options)if(o.selected!==o.defaultSelected)return true;
continue;}
if(String(el.value==null?'':el.value)!==String(el.defaultValue==null?'':el.defaultValue))return true;
}}
return false;}
function doBack(){
if(S.view==='banks'&&S.bankEdit){S.bankEdit=null;vBanks();return true;}
if(S.view==='recurring'&&S.recEdit){S.recEdit=null;vRecurring();return true;}
if(S.view==='data'&&(S.csvPreview||S.restorePv)){S.csvPreview=null;S.restorePv=null;vData();return true;}
const prev=(S.hist&&S.hist.length)?S.hist.pop():backFallback(S.view);
S.addFrom=false;go(prev,true);return true;}
function goBack(btn){
const ov=document.querySelector('.photo-overlay');
if(ov){ov.remove();return true;}
if(document.getElementById('pinlock'))return true;
if(!S.me)return false;
if(formDirty()){
const anchor=btn||document.querySelector('#backbar .backbtn');
askInline(anchor,'Leave without saving? Typed changes will be lost.',()=>doBack());
return true;}
if(S.view==='home'&&!(S.hist&&S.hist.length))return false;
return doBack();}
function clockParts(d){const M=['January','February','March','April','May','June','July','August','September','October','November','December'];
const p=n=>String(n).padStart(2,'0');let h=d.getHours();const ap=h>=12?'PM':'AM';h=h%12||12;
return{date:d.getFullYear()+' '+M[d.getMonth()]+' '+p(d.getDate()),
time:h+':'+p(d.getMinutes())+':'+p(d.getSeconds())+' '+ap};}
function clockFmt(d){const p=clockParts(d);return p.date+' | '+p.time;}
let clockT=null;
function tickClock(){const e=document.getElementById('hdrclock');if(!e)return;
const p=clockParts(new Date());
e.innerHTML='<span>'+p.date+'</span><i> | </i><span>'+p.time+'</span>'
+'<small><em></em>Live</small>';e.title=p.date+' | '+p.time+(S.me?' \u00b7 Tap for Calendar today':'');}
function startClock(){tickClock();if(!clockT)clockT=setInterval(tickClock,1000);}
function shell(){const t=S.me&&S.me.tenant;
const pcTitle={home:'Dashboard',tx:'Search',add:'Add',cal:'Calendar',more:'Settings'}[S.view]||'FlowMind';
const pcSales=t?Math.max(0,Number(t.dailyAverageSales)||0):0;
$('#top').classList.toggle('taphdr',!!t);
$('#top').title=t?'Dashboard home':'';
$('#top').innerHTML='<div class="hdrbrand"><b class="phtitle">FlowMind <span class=bycs>by ChromoSys</span></b><b class="pctitle">'+pcTitle+'</b>'+(t?'<small class="phsub">'+esc(t.businessName)+(demo?' · Demo':'')
+(S.syncing?' · Syncing…':S.offline?' · Offline · Updated '+(S.updated||'')
:S.updated?' · Updated '+S.updated:'')+'</small><small class="pcsub">'
+(S.syncing?'Syncing…':S.offline?'Offline · Updated '+(S.updated||''):'Updated '+(S.updated||'—'))
+(pcSales?' · Sales Rs '+pcSales.toLocaleString('en-US')+'/day in IN':'')+'</small>':'<small>Know your cash.</small>')+'</div>'
+(t?'<div id="hdrclock" class="hdrclock" role="button" tabindex="0" aria-label="Open Calendar today" title="Calendar today"></div>'
:'<div id="hdrclock" class="hdrclock" aria-hidden="true"></div>')
+(t?'<input id="pcq" class="pcsearch" type="search" placeholder="Search name, cheque no, amount…" aria-label="Search">'
+'<span class="pcavatar" aria-hidden="true">'+esc(String(t.businessName||'F').trim().charAt(0).toUpperCase()||'F')+'</span>':'');
document.documentElement.style.setProperty('--hdrh',$('#top').offsetHeight+'px');
const nav=$('#nav');nav.hidden=!S.me;
const bd=S.badges||{};
nav.innerHTML='<div class="navbrand"><b>FlowMind</b><small>by ChromoSys<br>Know your cash.<br>Know your safe cheque.</small></div>'
+TABS.map(x=>'<button data-a="go" data-v="'+x[0]+'" class="'+(S.view===x[0]?'on':'')+'"><span>'+x[1]
+(bd[x[0]]?'<i class="badge">'+bd[x[0]]+'</i>':'')+'</span>'+x[2]+'</button>').join('')
+(t?'<div class="navbiz"><b>'+esc(t.businessName)+'</b><small>'+esc(statusWord((S.me.user&&S.me.user.role)||''))+' · '+esc(t.currency||'LKR')+' · App '+WEB_VER+'<br>'+COPY+'</small></div>':'');
const addBtn=nav.querySelector('[data-v="add"]');
if(addBtn){addBtn.setAttribute('aria-label','Add new entry');
let holdT=null;
addBtn.addEventListener('pointerdown',()=>{holdT=setTimeout(()=>{
addKind='chqOut';S.addHold=true;S.addFrom=false;S.kindOpen=true;if(S.view==='add'){shell();vAdd();}else go('add');},450);});
['pointerup','pointerleave','pointercancel'].forEach(ev=>
addBtn.addEventListener(ev,()=>clearTimeout(holdT)));}
let bb=$('#backbar');
if(!bb){bb=document.createElement('div');bb.id='backbar';document.body.insertBefore(bb,app);}
const showBack=!!t&&backShow(S.view,S.addFrom);
bb.hidden=!showBack;
if(showBack){const prev=(S.hist&&S.hist.length)?S.hist[S.hist.length-1]:backFallback(S.view);
bb.innerHTML='<button type="button" class="backbtn ghost" data-a="back" aria-label="Back one page">‹ Back</button>'
+'<span class="crumb">'+esc(VIEW_LABEL[prev]||prev)+' › '+esc(VIEW_LABEL[S.view]||S.view)+'</span>';}
let qb=$('#queuebar');
if(!qb){qb=document.createElement('div');qb.id='queuebar';document.body.appendChild(qb);}
const qn=queueMine(queueList(),tid(),myUid()).length,dn=queueMine(deadList(),tid(),myUid()).length;
qb.hidden=!S.me||(!qn&&!dn);
if(qn||dn)qb.innerHTML=(qn?qn+' waiting to send':'')
+(qn&&dn?' · ':'')+(dn?dn+' could not send':'')
+(qn?' <button data-a="sendqueue">Send</button>':'')
+' <button data-a="go" data-v="more">See</button>';
let tb=$('#topbtn');
if(!tb){tb=document.createElement('button');tb.id='topbtn';tb.textContent='↑ Top';
tb.dataset.a='top';document.body.appendChild(tb);}
tb.hidden=!(S.me&&S.view==='tx'&&window.scrollY>600);startClock();updBar();}
function go(v,replace){if(v==='add')S.addScroll=true;if(v==='add'&&readOnly()&&!demo){toast('Plan ended or locked. You can look, but not add. See Payment plan.');v='billing';}if(!replace&&S.me&&S.view&&S.view!==v){S.hist=S.hist||[];S.hist.push(S.view);if(S.hist.length>30)S.hist.shift();}
if(v==='home'&&S.view!=='home')S.dashResetClosed=true;
S.view=v;shell();({home:vHome,tx:vTx,cal:vCal,add:vAdd,more:vMore,approvals:vApprovals,reminders:vReminders,banks:vBanks,users:vUsers,billing:vBilling,support:vSupport,data:vData,super:vSuper,audit:vAudit,history:vHistory,edit:vEdit,recurring:vRecurring}[v]||vHome)();}
const load=()=>{if(app.innerHTML.trim().length>40&&!app.querySelector('.skel')){app.style.opacity='.55';}
else app.innerHTML='<div class="skel"></div><div class="skel"></div><div class="skel short"></div>';};
new MutationObserver(()=>{app.style.opacity='';}).observe(app,{childList:true});
const fld=(label,inner)=>'<label>'+esc(label)+'</label>'+inner;
const inp=(n,type,val,req,ph)=>{const ac={email:'email',password:'current-password',phone:'tel',name:'name',businessName:'organization'}[n]||'off';
const i='<input name="'+n+'" type="'+(type||'text')+'" value="'+esc(val||'')+'" '+(req?'required':'')+(ph?' placeholder="'+esc(ph)+'"':'')+' autocomplete="'+ac+'" enterkeyhint="'+(type==='search'?'search':'next')+'"'+(type==='number'?' step="any" min="'+((n==='amount'||n==='totalAmount')?'0.01':'0')+'" inputmode="decimal"':'')+'>';
return type==='password'?'<div class="pw">'+i+'<button type="button" class="eye" data-a="eye" aria-label="Show password" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></button></div>':i;};
const xpd=(title,body,open,cls)=>{const on=open!==false;
return '<div class="xpd '+(cls||'')+(on?' open':'')+'"><button type="button" class="xpd-h" data-a="xpd" aria-expanded="'+on+'"><span>'+title+'</span></button><div class="xpd-b">'+body+'</div></div>';};
const xopt=(a,v,label,on,extra)=>'<button type="button" class="xopt'+(on?' on':'')+'" data-a="'+a+'" data-v="'+esc(v)+'" '+(extra||'')+'>'+esc(label)+'</button>';
function xsel(name,options,selVal,attrs){
const cur=options.find(o=>String(o[0])===String(selVal==null?'':selVal))||options[0]||['',''];
return '<div class="xpd xsel"><input type="hidden" name="'+name+'" value="'+esc(cur[0])+'" '+(attrs||'')+'>'
+'<button type="button" class="xpd-h" data-a="xpd" aria-expanded="false"><span>'+esc(cur[1])+'</span></button>'
+'<div class="xpd-b">'+(options.length>12?'<input type="search" class="xfilter" placeholder="Type to search '+options.length+'…">':'')
+options.map(o=>xopt('xopt',o[0],o[1],String(o[0])===String(cur[0]))).join('')+'</div></div>';}
const xopts=(rows,val,label,blank,selVal)=>{const o=rows.map(r=>[r[val],typeof label==='function'?label(r):r[label]]);
return blank?[['',blank]].concat(o):o;};
function vAuth(mode,err){S.me=null;shell();
const tab=m=>'<button type="button" class="chip '+(mode===m?'on':'')+'" data-a="auth" data-v="'+m+'">'+(m==='login'?'Login':'Signup')+'</button>';
let body='';
if(mode==='otp')body='<h2>Enter code</h2><p class="mut">We sent a code to '+esc(S.otpEmail)+'</p>'
+'<form data-form="otp">'+fld('Code from email',inp('code','text','','1','6-digit code'))
+'<button>Verify</button></form><p><button class="ghost" data-a="resend">Resend</button></p>';
else if(mode==='forgot2')body='<h2>New password</h2><p class="mut">Code sent to '+esc(S.otpEmail)+'</p>'
+'<form data-form="forgot2">'+fld('Code from email',inp('code','text','','1','6-digit code'))
+fld('New password',inp('password','password','','1'))
+'<button>Save</button></form>';
else if(mode==='signup')body='<h2>New business</h2><form data-form="signup">'
+fld('Your name',inp('name','text','','1'))+fld('Business name',inp('businessName','text','','1'))
+fld('Email',inp('email','email','','1'))+fld('Password',inp('password','password','','1'))
+fld('Currency',xsel('currency',['LKR','USD','EUR','GBP','INR'].map(c=>[c,c]),'LKR'))
+'<button>Create</button></form>';
else body='<h2>Sign in</h2><form data-form="login">'
+fld('Email',inp('email','email',S.otpEmail,'1'))+fld('Password',inp('password','password','','1'))
+'<button>Login</button></form>'
+xpd('Forgot password?','<form data-form="forgot">'
+fld('Email',inp('email','email',S.otpEmail,'1'))
+'<button class="ghost">Send</button></form>',false);
app.innerHTML='<div class="row" style="margin-bottom:12px">'+tab('login')+tab('signup')+'</div>'
+'<div class="card">'+errBox(err)+body+'</div>'
+'<p class="setfoot">FlowMind by ChromoSys<br>'+COPY+'. All rights reserved.</p>';}
async function ensureSession(){const wasCached=!!(S.me&&S.fromCache);
let r=await rpc('rpc_me',{p_tenant_id:localStorage.getItem('cp_tenant_id')});
if(r&&!r.tenant){const raw=localStorage.getItem('cp_pending_business');
if(raw){const p=JSON.parse(raw);
r=await rpc('rpc_register_business',{p_business_name:p.businessName,p_name:p.name,p_currency:p.currency||'LKR'});
localStorage.removeItem('cp_pending_business');}}
if(!r||!r.user||!r.tenant)throw new Error('Your email is not added to a business yet. Ask your Admin to add it in Settings, then Users.');
const switched=wasCached&&S.me.tenant.id!==r.tenant.id;
if(switched){snapClear();dcClear();S.refs=null;S.fromCache=false;S.notified=false;
const nn=nat();if(nn&&nn.cancelNotifications)try{nn.cancelNotifications();}catch(e){}}
S.me=r;localStorage.setItem('cp_tenant_id',r.tenant.id);
if(!wasCached||switched)S.refs=null;
stampUpdated();S.syncing=false;S.offline=false;snapSave({me:r});
try{localStorage.removeItem('cp_last_view');localStorage.removeItem('cp_last_entry');localStorage.removeItem('cp_last_bank');}catch(e){}
if(!wasCached||switched){S.hist=[];go('home',true);}else shell();
scheduleReminders();checkPendingView();
setTimeout(()=>{if(demo)return;
loadRefs(wasCached&&!switched).then(()=>{if(wasCached&&S.view==='home')vHome();})
.catch(()=>{});flushQueue();},400);}
async function doLogin(email,password){await authPost('/sign-in/email',{email:email,password:password});
S.jwt=null;await getToken();await ensureSession();}
function initGraphDrag(){document.querySelectorAll('svg.advgraph[data-graph]').forEach(svg=>{
if(svg.dataset.dragInit)return;svg.dataset.dragInit='1';
const wrap=svg.closest('.graphwrap'),read=wrap&&wrap.querySelector('.graphpt');
const pts=[...svg.querySelectorAll('.gpt')],n=pts.length;if(!n)return;
const line=svg.querySelector('.gdayline'),lab=svg.querySelector('.gdaylab'),
hdl=svg.querySelector('.gdayhdl'),dot=svg.querySelector('.gdaydot'),arr=svg.querySelectorAll('.gdayarr'),
crossLabs=svg.querySelectorAll('.gcross'),crossDots=svg.querySelectorAll('.gcrossdot');
const daily=Number(svg.dataset.daily)||0;let drag=false,pid=null;
const show=i=>{const c=pts[i];if(!c)return;S.graphPt=i;
const cx=c.getAttribute('cx'),cy=c.getAttribute('cy');
if(line){line.setAttribute('x1',cx);line.setAttribute('x2',cx);}
if(hdl){hdl.setAttribute('cx',cx);hdl.setAttribute('cy',cy);}
if(dot){dot.setAttribute('cx',cx);dot.setAttribute('cy',cy);}
arr.forEach((a,k)=>{a.setAttribute('x',Number(cx)+(k?-16:11));
a.setAttribute('y',Number(cy)+3);});
if(lab){lab.textContent='Day '+c.dataset.day+(c.dataset.start?' \u00b7 Bank now':' \u00b7 '+c.dataset.date);
lab.setAttribute('x',Math.max(58,Math.min(282,Number(cx))));}
const items=[{k:'bal',label:'Balance',value:Number(c.dataset.bal),y:Number(cy)},
{k:'bank',label:'Bank balance',value:Number(svg.dataset.bank),y:Number(svg.dataset.ybank)}];
if(daily)items.push({k:'sales',label:'Sales total',value:Number(c.dataset.sales),
y:Number(c.dataset.ysales)});
items.push({k:'buffer',label:'Buffer',value:Number(svg.dataset.buffer),
y:Number(svg.dataset.ybuffer)});
const placed={};graphCross(items,Number(cx)).forEach(p=>{placed[p.k]=p;});
crossLabs.forEach(t=>{const p=placed[t.dataset.k];if(!p)return;
t.textContent=p.text;t.setAttribute('x',p.x);t.setAttribute('y',p.ly);
t.setAttribute('text-anchor',p.anchor);});
crossDots.forEach(d=>{const p=placed[d.dataset.k];if(!p)return;
d.setAttribute('cx',cx);d.setAttribute('cy',p.y);});
if(read)read.innerHTML='<b>'+esc(graphReadout({day:Number(c.dataset.day),
date:c.dataset.date,start:!!c.dataset.start,bal:Number(c.dataset.bal),
cum:Number(c.dataset.cum),inflow:Number(c.dataset.inflow),
outflow:Number(c.dataset.outflow)},daily,money))+'</b>';};
const pick=e=>{const r=svg.getBoundingClientRect();
show(graphIndexAt((e.clientX-r.left)/Math.max(1,r.width),n));};
svg.addEventListener('pointerdown',e=>{if(e.isPrimary===false
||(e.button!=null&&e.button!==0))return;
e.preventDefault();e.stopPropagation();drag=true;pid=e.pointerId;
try{svg.setPointerCapture(pid);}catch(x){}pick(e);});
svg.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==pid)return;
e.preventDefault();e.stopPropagation();pick(e);});
const end=e=>{if(e.pointerId!==pid)return;drag=false;pid=null;
e.stopPropagation();};
svg.addEventListener('pointerup',end);
svg.addEventListener('pointercancel',end);});}
function chartHtml(series,story,help,dailySales,buffer){buffer=Math.max(0,Number(buffer!=null?buffer:(story&&story.buffer))||0);
if(!series.length)return '<p class="mut">No graph data in this period.</p>';
const bank=cents(story&&story.bank);
const rows=graphRows(series,bank,dailySales),dayRows=rows.slice(1);
const vals=[0,buffer,bank];rows.forEach(x=>vals.push(x.bal));if(dailySales)rows.forEach(x=>vals.push(x.sales));
let lo=Math.min.apply(null,vals),hi=Math.max.apply(null,vals);if(hi===lo)hi=lo+1;
const W=340,H=192,pad=8,top=24,bot=20,x=i=>pad+i*(W-2*pad)/Math.max(1,rows.length-1),
y=v=>H-bot-(v-lo)/(hi-lo)*(H-top-bot);
const line=k=>rows.map(r=>x(r.i).toFixed(1)+','+y(r[k]).toFixed(1)).join(' ');
const low=dayRows.length?dayRows.reduce((a,r)=>r.bal<a.bal?r:a,dayRows[0]):rows[0];
const sel=rows[S.graphPt]!=null?rows[S.graphPt]:low;
const crossItems=[{k:'bal',label:'Balance',value:sel.bal,y:y(sel.bal),color:'#1765cc'},
{k:'bank',label:'Bank balance',value:bank,y:y(bank),color:'#d92d20'}];
if(dailySales)crossItems.push({k:'sales',label:'Sales total',value:sel.sales,
y:y(sel.sales),color:'#137333'});
crossItems.push({k:'buffer',label:'Buffer',value:buffer,y:y(buffer),color:'#e8710a'});
const crossPlaced={};graphCross(crossItems,x(sel.i)).forEach(p=>{crossPlaced[p.k]=p;});
const crossHtml=crossItems.map(it=>{const p=crossPlaced[it.k];
return'<circle class="gcrossdot" data-k="'+it.k+'" cx="'+x(sel.i).toFixed(1)
+'" cy="'+it.y.toFixed(1)+'" r="3" fill="'+it.color
+'" stroke="#fff" stroke-width="1.2" pointer-events="none"/>'
+'<text class="gcross'+(it.k==='bank'?' gbanklab':'')+'" data-k="'+it.k
+'" x="'+p.x.toFixed(1)+'" y="'+p.ly+'" text-anchor="'+p.anchor
+'" font-size="10" font-weight="500" fill="'+it.color
+'" pointer-events="none">'+esc(p.text)+'</text>';}).join('');
// Break-even stars B: today (already below / on buffer) + future
// crossings. Small gold star, small normal-font label, no box.
const starHtml=graphStars(rows,buffer).map(st=>{
const sx=x(st.i),sy=y(buffer),todayStar=st.kind==='today';
let anchor=todayStar?'start':(st.dir==='up'?'end':'start');
if(sx<170)anchor='start';else if(sx>W-92)anchor='end';
const lx=todayStar?sx+9:(anchor==='end'?sx-9:sx+9);
const ly=Math.max(34,Math.min(H-8,todayStar?sy-17:sy-11));
return'<text class="gstar" data-kind="'+st.kind+'" x="'+sx.toFixed(1)
+'" y="'+sy.toFixed(1)+'" text-anchor="middle" dy="0.35em"'
+' font-size="15" fill="#f2b705" stroke="#b8860b" stroke-width="0.6"'
+' pointer-events="none"><title>'+esc(st.label||'Break-even '
+String(st.date||'').slice(5))+'</title>\u2605</text>'
+(st.label?'<text class="gstarlab" data-kind="'+st.kind+'" x="'
+lx.toFixed(1)+'" y="'+ly.toFixed(1)+'" text-anchor="'+anchor
+'" font-size="10" font-weight="500" fill="#7a5b00"'
+' pointer-events="none">'+esc(st.label)+'</text>':'');}).join('');
const ticks=[0,Math.round((rows.length-1)/3),Math.round(2*(rows.length-1)/3),rows.length-1]
.filter((v,i,a)=>a.indexOf(v)===i);
let svg='<div class="graphwrap"><svg viewBox="0 0 '+W+' '+H+'" class="advgraph" data-graph="1" data-daily="'+(Number(dailySales)||0)
+'" data-bank="'+bank+'" data-buffer="'+buffer+'" data-ybank="'+y(bank).toFixed(1)
+'" data-ybuffer="'+y(buffer).toFixed(1)
+'" role="img" aria-label="Future cash graph. Drag the day line to see each day balance.">'
+'<polygon points="'+pad+','+y(0).toFixed(1)+' '+line('bal')+' '+(W-pad)+','+y(0).toFixed(1)+'" fill="#1765cc22"/>'
+'<line x1="0" x2="'+W+'" y1="'+y(0).toFixed(1)+'" y2="'+y(0).toFixed(1)+'" stroke="#98a8bf" stroke-width="1"/>'
+'<line x1="0" x2="'+W+'" y1="'+y(buffer).toFixed(1)+'" y2="'+y(buffer).toFixed(1)
+'" stroke="#e8710a" stroke-dasharray="5 4" stroke-width="1.5"/>'
+(dailySales?'<polyline fill="none" stroke="#137333" stroke-dasharray="5 4" stroke-width="2" points="'+line('sales')+'"/>':'')
+'<line class="gbankline" x1="0" x2="'+W+'" y1="'+y(bank).toFixed(1)+'" y2="'+y(bank).toFixed(1)
+'" stroke="#d92d20" stroke-width="2"/>'
+'<polyline fill="none" stroke="#1765cc" stroke-width="2.5" points="'+line('bal')+'"/>'
+'<line class="gdayline" x1="'+x(sel.i).toFixed(1)+'" x2="'+x(sel.i).toFixed(1)
+'" y1="'+(top-8)+'" y2="'+(H-bot+6)+'" stroke="#6941c6" stroke-width="1.2"/>'
+rows.map(r=>'<circle class="gpt" cx="'+x(r.i).toFixed(1)+'" cy="'+y(r.bal).toFixed(1)
+'" r="10" fill="transparent" data-day="'+r.day+'" data-date="'+esc(r.date)
+'" data-bal="'+r.bal+'" data-cum="'+r.cum+'" data-inflow="'+r.inflow
+'" data-outflow="'+r.outflow+'" data-sales="'+r.sales
+'" data-ysales="'+y(r.sales).toFixed(1)+'"'+(r.start?' data-start="1"':'')
+' style="cursor:pointer"><title>Day '+r.day+' '+esc(r.date)+' '+esc(money(r.bal))+'</title></circle>').join('')
+'<circle cx="'+x(low.i).toFixed(1)+'" cy="'+y(low.bal).toFixed(1)
+'" r="6" fill="#7a271a" stroke="#fff" stroke-width="2" pointer-events="none"/>'
+'<text x="'+Math.min(W-118,Math.max(2,x(low.i)-40)).toFixed(1)+'" y="'
+Math.max(top+2,y(low.bal)-10).toFixed(1)+'" font-size="11" fill="#7a271a" font-weight="700" pointer-events="none">LOWEST '
+esc(low.date.slice(5))+'</text>'
+'<circle class="gdayhdl" cx="'+x(sel.i).toFixed(1)+'" cy="'+y(sel.bal).toFixed(1)
+'" r="8" fill="#fff" stroke="#6941c6" stroke-width="2.5" pointer-events="none"/>'
+'<circle cx="'+x(sel.i).toFixed(1)+'" cy="'+y(sel.bal).toFixed(1)
+'" r="2.6" fill="#6941c6" pointer-events="none" class="gdaydot"/>'
+'<text class="gdayarr" x="'+(x(sel.i)-16).toFixed(1)+'" y="'+(y(sel.bal)+3).toFixed(1)
+'" font-size="11" fill="#6941c6" pointer-events="none">‹</text>'
+'<text class="gdayarr" x="'+(x(sel.i)+11).toFixed(1)+'" y="'+(y(sel.bal)+3).toFixed(1)
+'" font-size="11" fill="#6941c6" pointer-events="none">›</text>'
+starHtml
+crossHtml
+'<text class="gdaylab" x="'+Math.max(58,Math.min(282,x(sel.i))).toFixed(1)+'" y="12" text-anchor="middle"'
+' font-size="10" font-weight="500" fill="#6941c6">Day '+sel.day
+(sel.start?' · Bank now':' · '+esc(sel.date))+'</text>'
+ticks.map(i=>'<text x="'+x(i).toFixed(1)+'" y="'+(H-4)+'" text-anchor="'
+(i===0?'start':i===rows.length-1?'end':'middle')
+'" font-size="9" font-weight="400" class="gtick">Day '+i+'</text>').join('')
+'</svg>';
const nb=Math.min(14,dayRows.length),per=Math.ceil(dayRows.length/nb),buckets=[];
for(let i=0;i<dayRows.length;i+=per){const part=dayRows.slice(i,i+per);
buckets.push({in:part.reduce((a,r)=>a+r.inflow,0),out:part.reduce((a,r)=>a+r.outflow,0)});}
const bmax=Math.max(1,...buckets.map(b=>Math.max(b.in,b.out)));
const bars=buckets.map(b=>'<span class="hbars"><i class="hin" style="height:'
+Math.max(2,b.in/bmax*34)+'px"></i><i class="hout" style="height:'
+Math.max(2,b.out/bmax*34)+'px"></i></span>').join('');
const note=story&&help?((story.verdict==='SAFE'
?'Safe in this period. Safe cheque today '+money(help.safeCheque)+'.'
:'Collect before '+esc(story.low.date)+' · safe cheque today '+money(help.safeCheque)
+' · sales needed '+money(help.salesNeeded)+'/day.')):'';
return svg
+'<p class="mut"><span style="color:#1765cc">■</span> Balance (bank + in − out) '
+'<span style="color:#d92d20">■</span> Bank balance '
+'<span style="color:#6941c6">■</span> Drag day line '
+'<span style="color:#137333">■</span> Sales total only '
+'<span style="color:#e8710a">■</span> Buffer '+money(buffer)
+' <span style="color:#b8860b">\u2605</span> Break-even'
+' · Drag ‹ › to move day</p>'
+'<p class="graphpt"><b>'+esc(graphReadout(sel,dailySales,money))+'</b></p></div>'
+'<div class="hbarsrow">'+bars+'</div>'
+'<p class="mut"><span class="good">■</span> In · <span class="bad">■</span> Out · '
+esc(dayRows[0].date)+' to '+esc(dayRows[dayRows.length-1].date)
+' · High balance '+money(Math.max.apply(null,dayRows.map(r=>r.bal)))+' · Low balance '+money(Math.min.apply(null,dayRows.map(r=>r.bal)))+'</p>'
+(note?'<p><b>Decision:</b> '+esc(note)+'</p>':'');
}
const dashOrderKey=()=>'cp_dash_order_'+((S.me&&S.me.tenant&&S.me.tenant.id)||'')
+'_'+((S.me&&S.me.user&&(S.me.user.id||S.me.user.email))||'');
const dashStateKey=()=>'cp_dash_state_'+((S.me&&S.me.tenant&&S.me.tenant.id)||'')
+'_'+((S.me&&S.me.user&&(S.me.user.id||S.me.user.email))||'');
function dashStateLoad(){try{return JSON.parse(lsGet(dashStateKey())||'null');}catch(e){return null;}}
function dashStateSave(st){S.dashState=st;lsSet(dashStateKey(),JSON.stringify(st));}
function initDashDrag(){
document.querySelectorAll('.opsec').forEach(box=>{
box.addEventListener('pointerdown',e=>{
if(e.isPrimary===false||(e.button!=null&&e.button!==0))return;
if(e.target.closest('button:not(.op-h),input,select,textarea,a,label,.entry,.xopt'))return;
const wrap=box.parentElement;if(!wrap)return;
const pid=e.pointerId,sx=e.clientX,sy=e.clientY;
let active=false,done=false;
const reorder=y=>{
const sibs=[...wrap.querySelectorAll('.opsec:not(.dragging)')];
const after=sibs.find(el=>{const r=el.getBoundingClientRect();
return y<r.top+r.height/2;});
if(after){if(after!==box.nextSibling)wrap.insertBefore(box,after);}
else if(wrap.lastElementChild!==box)wrap.appendChild(box);};
const move=ev=>{
if(ev.pointerId!=null&&pid!=null&&ev.pointerId!==pid)return;
if(!active){
if(Math.abs(ev.clientX-sx)>10||Math.abs(ev.clientY-sy)>10)finish(false);
return;}
ev.preventDefault();reorder(ev.clientY);
if(ev.clientY<90)window.scrollBy(0,-14);
else if(ev.clientY>window.innerHeight-90)window.scrollBy(0,14);};
const tmove=ev=>{if(!active)return;ev.preventDefault();
const t=ev.changedTouches&&ev.changedTouches[0];
if(t)reorder(t.clientY);};
const ctx=ev=>{if(active)ev.preventDefault();};
function finish(save){
if(done)return;done=true;clearTimeout(timer);
document.removeEventListener('pointermove',move);
document.removeEventListener('pointerup',up);
document.removeEventListener('pointercancel',cancel);
document.removeEventListener('touchmove',tmove);
document.removeEventListener('touchend',tend);
document.removeEventListener('touchcancel',tend);
document.removeEventListener('contextmenu',ctx);
if(!active)return;
box.classList.remove('dragging');
if(save){lsSet(dashOrderKey(),JSON.stringify(
[...wrap.querySelectorAll('.opsec')].map(x=>x.dataset.box)));
const st=S.dashState||dashStateLoad()||{v:6,migrated:true,closed:S.boxClosed||{}};
dashStateSave({v:6,migrated:true,custom:true,closed:S.boxClosed||st.closed||{}});
toast('Dashboard order saved.');}
clearTimeout(S.dragT);
S.dragT=setTimeout(()=>{S.dragMoved=false;},350);}
const up=ev=>{if(ev.pointerId!=null&&pid!=null&&ev.pointerId!==pid)return;
finish(true);};
const cancel=ev=>{
if(ev.pointerId!=null&&pid!=null&&ev.pointerId!==pid)return;
if(ev.pointerType!=='touch')finish(true);};
const tend=()=>finish(true);
const timer=setTimeout(()=>{active=true;S.dragMoved=true;
box.classList.add('dragging');
try{box.setPointerCapture(pid);}catch(x){}
if(navigator.vibrate)navigator.vibrate(15);},300);
document.addEventListener('pointermove',move);
document.addEventListener('pointerup',up);
document.addEventListener('pointercancel',cancel);
document.addEventListener('touchmove',tmove,{passive:false});
document.addEventListener('touchend',tend);
document.addEventListener('touchcancel',tend);
document.addEventListener('contextmenu',ctx);});});}
async function vHome(){load();try{
if(!demo){const hk=today()+'-'+new Date().getHours();
if(lsGet('cp_rec_auto')!==hk){
try{const gr=await R('rpc_recurring_generate',{p_idempotency_key:uuid()});
lsSet('cp_rec_auto',hk);
if(gr&&gr.count){dcClear();S.refs=null;}}catch(e){}}}
const CARD_IDS=['verdict','story','donext','safecard','timeline','health','risk','trend','danger','helpers','safe','graph'];
S.cardDays=S.cardDays||{};S.boxClosed=S.boxClosed||{};
S.period=normTopDay(S.period||30);CARD_IDS.forEach(id=>{S.cardDays[id]=normTopDay(S.cardDays[id]==null?S.period:S.cardDays[id]);});
const anyAll=CARD_IDS.some(id=>S.cardDays[id]==='all')||S.period==='all';
let range=demo?{firstDate:plusDays(-119),lastDate:plusDays(60)}:null,rangeErr=null;
if(!demo&&anyAll){try{range=await dc('range',()=>R('rpc_record_range'),'home');}
catch(e){rangeErr=e;}}
const wins={};CARD_IDS.forEach(id=>wins[id]=periodWindow(S.cardDays[id],today(),range));
const maxDays=Math.max.apply(null,CARD_IDS.map(id=>wins[id].days));
const pair=demo?[DEMO.dash,DEMO.fc,await loadRefs(),DEMO.hist]:await Promise.all([
dc('dash',()=>R('rpc_dashboard'),'home'),
dc('fc'+maxDays,()=>R('rpc_forecast',{p_days:maxDays}),'home'),
loadRefs().catch(()=>({bills:[],cheques:[]})),
dc('hist',()=>R('rpc_cash_history'),'home').catch(()=>null)]);
const d=pair[0],f=pair[1],refs=pair[2]||{},histData=pair[3]||null;
const dailySales=Math.max(0,Number(S.me&&S.me.tenant
&&S.me.tenant.dailyAverageSales)||0);
const k=dashKpis(d),ov=forecastOverdue(f);
const buffer=bankBufferTotal((refs.banks&&refs.banks.some(b=>b.bufferAmount!=null))?refs.banks:d.bankAccounts);
S.badges=Object.assign({},S.badges,{more:Number(k.pending)||null});
if(!S.syncing&&!S.offline)stampUpdated();shell();
const short=v=>Math.round(Number(v)||0).toLocaleString('en-US');
const dstr=x=>{const t=new Date(String(x).slice(0,10)+'T00:00:00Z');
return isNaN(t)?esc(x):t.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});};
const daysLate=x=>Math.round((new Date(today()+'T00:00:00Z')
-new Date(String(x).slice(0,10)+'T00:00:00Z'))/864e5);
const upChq=(d.upcomingCheques||[]).slice()
.sort((a,b)=>String(a.dueDate)<String(b.dueDate)?-1:1);
function makeCtx(id){
const win=wins[id];
const series=applyDailySales(((f&&f.series)||[]).slice(0,win.days),
dailySales,win.salesDays);
const story=dashStory(series,k.cash,buffer);
const safe=safePlan((refs.bills||[]).filter(b=>String(b.dueDate||'').slice(0,10)<=win.to),
refs.cheques,series,buffer,today(),win.to);
const invs=dedupeDocs((refs.invoices||[])
.filter(x=>String(x.dueDate||'').slice(0,10)<=win.to),refs.cheques,'IN');
const bills=dedupeDocs((refs.bills||[])
.filter(x=>String(x.dueDate||'').slice(0,10)<=win.to),refs.cheques,'OUT');
const collect=invs[0]||null;
const pay=safe[0]||(bills[0]?{contactName:bills[0].contactName,no:bills[0].no,
amount:bills[0].balanceDue,dueDate:bills[0].dueDate,date:null}:null);
const bigChqIn=upChq.filter(c=>String(c.type).toUpperCase()==='INCOMING'
&&String(c.dueDate).slice(0,10)<=win.to)
.sort((a,b)=>Number(b.amount)-Number(a.amount))[0]||null;
const collectList=invs.slice(0,5).map(x=>({name:x.contactName||x.no||'Customer',
amount:Number(x.balanceDue)||0,dueDate:String(x.dueDate||'').slice(0,10)}));
const bigPayments=story.timeline.filter(x=>x.outflow>0).slice()
.sort((a,b)=>b.outflow-a.outflow).slice(0,5)
.map(x=>({date:x.date,amount:x.outflow,balanceAfter:x.balanceAfter}));
const ovIn=invs.filter(x=>String(x.dueDate||'').slice(0,10)<today())
.reduce((a,x)=>a+(Number(x.balanceDue)||0),0);
const ovOut=bills.filter(x=>String(x.dueDate||'').slice(0,10)<today())
.reduce((a,x)=>a+(Number(x.balanceDue)||0),0);
const help=decideHelpers(story,series,{pay:pay,collect:collect,
overdueRecv:ovIn,overduePay:ovOut,bigChqIn:bigChqIn,
dailySales:dailySales,collectList:collectList,bigPayments:bigPayments});
const health=dashHealth(story,series,{invoices:invs,bills:bills,dailySales:dailySales});
const aging=agingBuckets(invs,today()),agingPay=agingBuckets(bills,today());
const scen=scenarioNet(story,dailySales);
const lateLow=collectLateLow(series,collect,14,k.cash);
return{win,series,story,safe,collect,pay,help,invs,bills,health,aging,agingPay,scen,lateLow};}
const C={};CARD_IDS.forEach(id=>C[id]=makeCtx(id));
const story=C.story.story,win=C.story.win,perLabel=win.label;
const jumpV=win.days===1?'d0':win.sel==='all'?'all':'d'+win.days;
const jumpNext=C.donext.win.days===1?'d0':C.donext.win.sel==='all'?'all':'d'+C.donext.win.days;
const dayRow=(id,opts)=>'<div class="jumprow carddays">'
+(opts||TOP_DAYS)
.map(x=>'<button class="chip small'+(String(S.cardDays[id])===String(x[1])?' on':'')
+'" data-a="carddays" data-box="'+id+'" data-v="'+x[1]+'">'+x[0]+'</button>').join('')
+'</div>';
const safeRow=c=>'<div class="item"><div><b>'+esc(c.date||'Not safe in this period')+'</b><small>'
+esc(c.contactName)+' · '+esc(c.no)+' · due '+esc(c.dueDate)+'</small></div>'
+'<div class="right"><b>'+money(c.amount)+'</b>'
+(c.balanceAfter!=null?'<small class="mut">balance after '+money(c.balanceAfter)+'</small>':'')+'</div></div>';
const hrow=(t,sub,val,cls)=>'<div class="hrow"><span><b>'+t+'</b><small>'+sub
+'</small></span><b class="'+(cls||'')+'">'+val+'</b></div>';
const vc=C.verdict;
const dcx=C.donext,collect=dcx.collect,pay=dcx.pay;
const chqInNext=upChq.find(c=>String(c.type).toUpperCase()==='INCOMING'
&&String(c.dueDate).slice(0,10)<=dcx.win.to);
const nextRow=(title,sub,amt,cls,btn)=>'<div class="nextrow"><span><b class="'+(cls||'')+'">'
+title+'</b><small>'+sub+'</small></span><span class="nextamt"><b class="'+(cls||'')+'">'
+amt+'</b>'+(btn||'')+'</span></div>';
const actBtn=(a,label,v,k)=>'<button type="button" class="ghost smallbtn" data-a="'+a+'"'
+(v?' data-v="'+esc(v)+'"':'')+(k?' data-k="'+k+'"':'')+' title="'+label+'" aria-label="'+label+'">'+label+'</button>';
let doNext='';
if(collect){const late=daysLate(collect.dueDate);
const phone=collect.contactPhone||((refs.contacts||[]).find(c=>c.id===collect.contactId)||{}).phone||'';
doNext+=nextRow('Collect — '+esc(collect.contactName||collect.no||'Customer'),
(late>0?'Overdue '+late+'d · ':'Due '+dstr(collect.dueDate)+' · ')+esc(collect.no||collect.invoiceNo||''),
money(collect.balanceDue),late>0?'bad':'',
phone?'<a class="ghost smallbtn callbtn" href="tel:'+esc(String(phone).replace(/[^+0-9]/g,''))+'" title="Call" aria-label="Call">Call</a>'
:actBtn('jump','Open',jumpNext));}
else if(chqInNext)doNext+=nextRow('Cheque in — '+esc(chqInNext.contactName||chqInNext.chequeNo||''),
'Due '+dstr(chqInNext.dueDate)+' · '+esc(chqInNext.chequeNo||''),money(chqInNext.amount),'',actBtn('jump','Open',jumpNext));
if(pay){const bill=(dcx.bills||[]).find(b=>b.contactName===pay.contactName)||(dcx.bills||[])[0];
doNext+=nextRow('Pay — '+esc(pay.contactName||'Supplier'),
(pay.date?'Safe '+dstr(pay.date):'Not safe in period')+' · after cheques given · '+esc(pay.no||''),
money(pay.amount),'bad',bill?actBtn('paydoc','Pay','',regCard({kind:'bill',id:bill.id,contactId:bill.contactId,contactName:bill.contactName,balanceDue:pay.amount,amount:pay.amount,label:bill.no}))
:actBtn('jump','Open',jumpNext));}
if(Number(k.pending)>0)doNext+=nextRow('Approve entries','Staff waiting',String(k.pending),'warn',actBtn('go','Open','approvals'));
if(!doNext)doNext='<p class="mut">Nothing to collect, pay or approve.</p><button class="ghost" data-a="go" data-v="add">Add</button>';
const dg=C.danger;
const lowChq=upChq.filter(c=>String(c.dueDate).slice(0,10)===dg.story.low.date
&&String(c.type).toUpperCase()==='OUTGOING')
.sort((a,b)=>Number(b.amount)-Number(a.amount))[0];
const lowCause=lowChq?'cheque out '+money(lowChq.amount)
+(lowChq.contactName?' to '+lowChq.contactName:'')+' clears'
:dg.story.low.outflow?'money out '+money(dg.story.low.outflow)+' that day'
:'lowest point in this period';
const hc=C.helpers,help=hc.help,hstory=hc.story;
S.helpCtx={series:hc.series,story:hstory,dailySales:dailySales,buffer:buffer};
const riskCls=r=>r==='HIGH'?'bad':r==='MEDIUM'?'warn':'good';
const helpHtml=dayRow('helpers')
+hrow('Safe cheque today','Lowest balance '+money(hstory.lowestBalance)+' − '+money(buffer)+' buffer (all bank accounts)',
money(help.safeCheque),'good')
+(help.canPay?hrow('Can pay '+esc(help.canPay.name)+'?',
help.canPay.date?'Safe date '+dstr(help.canPay.date)+' · after cheques given'
:'Not safe in this period · after cheques given',
(help.canPay.yes?'YES · ':'WAIT · ')+money(help.canPay.amount),
help.canPay.yes?'good':'bad'):'')
+(help.collectBefore&&help.collectBefore.urgent?hrow('Collect before',
money(help.collectBefore.amount)+' · collect before lowest day',
esc(help.collectBefore.name)+' · '+dstr(help.collectBefore.date),'warn'):'')
+hrow('Credit capacity · '+hc.win.label,'Only if due at period end. Safe at lowest day: '+money(help.safeCheque),
money(help.credit),'')
+hrow('Purchase power','Safe to spend today, lowest day kept safe. Not bank cash.',
money(help.purchaseCash),'')
+hrow('Overdue risk','Collect '+money(help.overdueRecv)+' · pay '+money(help.overduePay)+' overdue',
help.overdueRisk,riskCls(help.overdueRisk))
+hrow('Cheque bounce risk',help.bounceChq
?'Cheque in '+money(help.bounceChq.amount)+(help.bounceChq.name?' from '+esc(help.bounceChq.name):'')
+' bounces, lowest balance '+money(help.bounceLow)
:'No cheque in waiting in this period',
help.bounceRisk,riskCls(help.bounceRisk))
+hrow('Cash runway',help.runway==null?'Balance stays at or above 0'
:'Balance goes below 0 on day '+(help.runway+1),
help.runway==null?'> '+hc.win.label:help.runway+' days',help.runway==null?'good':'bad')
+hrow('Sales needed / day','To keep '+money(buffer)+' buffer at lowest day',
money(help.salesNeeded),help.salesNeeded>dailySales?'warn':'good')
+'<h3>Collect first</h3>'+(help.collectList.length?help.collectList.map(c=>
hrow(esc(c.name),'Due '+dstr(c.dueDate)+' · before lowest '+dstr(hstory.low.date),
money(c.amount),'warn')).join(''):'<p class="mut">Nothing to collect in this period.</p>')
+'<h3>Big payments next</h3>'+(help.bigPayments.length?help.bigPayments.map(c=>
hrow(dstr(c.date),'Balance after '+money(c.balanceAfter),money(c.amount),'bad')).join('')
:'<p class="mut">No big payment in this period.</p>')
+'<h3>Pay or wait?</h3><label>Payment amount</label>'
+'<input id="paywaitamt" type="number" inputmode="decimal" min="0" placeholder="0">'
+'<p id="paywaitout" class="mut">Type amount. Answer uses this card period only.</p>'
+'<h3>What-if (not saved)</h3><label>Daily sales / day</label>'
+'<input id="whatsales" type="number" inputmode="decimal" min="0" value="'+dailySales+'">'
+'<label>One payment in this period</label>'
+'<input id="whatpay" type="number" inputmode="decimal" min="0" placeholder="0">'
+'<p id="whatout" class="mut">Change numbers. Nothing is saved.</p>'
+'<p class="mut">Helpers use this card period. Same money, not added together.</p>';
const histDays=S.histDays||30;
const hs=historyStats(histData&&histData.series,histDays);
let histHtml='<p class="mut">No past cash yet. Add entries and history will show here.</p>';
if(hs){const pts=hs.points,vals=pts.map(x=>x.bal);
let lo=Math.min(0,...vals),hi=Math.max(0,...vals);if(hi===lo)hi=lo+1;
const W=340,H=110,pad=6,x=i=>pad+i*(W-2*pad)/Math.max(1,pts.length-1),
y=v=>H-pad-(v-lo)/(hi-lo)*(H-2*pad);
const line=pts.map((q,i)=>x(i).toFixed(1)+','+y(q.bal).toFixed(1)).join(' ');
const nb=Math.min(12,hs.rows.length),per=Math.ceil(hs.rows.length/nb);
const buckets=[];for(let i=0;i<hs.rows.length;i+=per){
const part=hs.rows.slice(i,i+per);
buckets.push({in:part.reduce((a,q)=>a+q.inflow,0),
out:part.reduce((a,q)=>a+q.outflow,0)});}
const bmax=Math.max(1,...buckets.map(b=>Math.max(b.in,b.out)));
const bars=buckets.map(b=>'<span class="hbars"><i class="hin" style="height:'
+Math.max(2,b.in/bmax*34)+'px"></i><i class="hout" style="height:'
+Math.max(2,b.out/bmax*34)+'px"></i></span>').join('');
histHtml='<div class="jumprow carddays">'
+[[7,'7d'],[14,'14d'],[30,'30d'],[60,'60d'],[90,'90d'],['all','All']]
.map(q=>'<button class="chip small'+(String(histDays)===String(q[0])?' on':'')
+'" data-a="histdays" data-v="'+q[0]+'">'+q[1]+'</button>').join('')+'</div>'
+'<svg viewBox="0 0 '+W+' '+H+'" class="histgraph" role="img" aria-label="Past cash graph">'
+'<polygon points="'+pad+','+(H-pad)+' '+line+' '+(W-pad)+','+(H-pad)
+'" fill="#1765cc22"/><polyline fill="none" stroke="#1765cc" stroke-width="2.5" points="'
+line+'"/></svg>'
+'<div class="hbarsrow">'+bars+'</div>'
+'<p class="mut"><span class="good">■</span> In '+money(hs.inflow)
+' · <span class="bad">■</span> Out '+money(hs.outflow)+' · Net '
+(hs.net<0?'−':'+')+money(Math.abs(hs.net))+'</p>'
+hrow('Cash '+dstr(hs.from)+' to '+dstr(hs.to),
hs.trend==null?'Trend':'Trend '+(hs.trend<0?'-':'+')+Math.abs(hs.trend)+'%',
money(hs.start)+' to '+money(hs.end),hs.net<0?'bad':'good')
+hrow('Best day',dstr(hs.best.date),(hs.best.net<0?'−':'+')+money(Math.abs(hs.best.net)),hs.best.net<0?'bad':'good')
+hrow('Worst day',dstr(hs.worst.date),(hs.worst.net<0?'−':'+')+money(Math.abs(hs.worst.net)),hs.worst.net<0?'bad':'good')
+'<p class="mut">'+(hs.net>=0
?'Cash rising in this period. Keep the safe buffer.'
:'Cash falling in this period. Collect first, pay careful.')+'</p>';}
const tc=C.timeline;
const timeline=tc.story.timeline.length?tc.story.timeline.map(x=>
'<div class="tlrow'+(x.lowest?' low':'')+'"><span><b>'
+(x.date===today()?'Today':dstr(x.date))+(x.lowest?' · LOWEST':'')+'</b><small>'
+(x.inflow?'In '+short(x.inflow):'')+(x.inflow&&x.outflow?' · ':'')
+(x.outflow?'Out '+short(x.outflow):'')+'</small></span>'
+'<span class="right"><b class="'+(x.net<0?'bad':'good')+'">'
+(x.net<0?'−':'+')+short(Math.abs(x.net))+'</b><small>balance '+short(x.balanceAfter)+'</small></span></div>').join('')
:'<p class="mut">No money in or out in this period.</p>';
const tlRows=timeline.split('</div>').filter(Boolean).map(x=>x+'</div>');
const tlVisible=tc.story.timeline.length>7
?tlRows.slice(0,7).join('')+xpd('More dates · '+(tlRows.length-7),tlRows.slice(7).join(''),false)
:timeline;
const doc=(x,no,kind)=>txCard({id:x.id,kind:kind,label:x[no],contactId:x.contactId,contactName:x.contactName,contactPhone:x.contactPhone,amount:x.balanceDue,balanceDue:x.balanceDue,totalAmount:x.totalAmount,dueDate:x.dueDate,status:x.status||'UNPAID',approvalStatus:x.approvalStatus});
S.sharePer=perLabel;S.shareNet='NET '+money(story.netPos)+' · BANK '+money(story.bank);
const closeKey='cp_close_'+today();let closeDone={};
try{closeDone=JSON.parse(lsGet(closeKey)||'{}');}catch(e){}
const closeItems=[['over','Check overdue ('+((d.overdueInvoices||[]).length+(d.overdueBills||[]).length)+')'],
['appr','Approve waiting ('+k.pending+')'],
['chq','Check cheques '+money(k.chqIn)+' in / '+money(k.chqOut)+' out'],
['cash','Check cash '+money(k.cash)]];
const safe=C.safe.safe;
const safeList=safe.length?safe.map(safeRow).join('')
:'<p class="mut">No supplier invoice waiting.</p>';
const fcAcc=(()=>{try{const raw=lsGet('cp_fc_pred');const pred=raw?JSON.parse(raw):null;
let out='Learning · check again after 7 days';
if(pred&&pred.date&&pred.date<=today()&&pred.bank!=null){
const diff=cents(k.cash-Number(pred.bank));out='Forecast '+money(pred.bank)+' · actual bank '+money(k.cash)
+' · '+(diff<0?'−':'+')+money(Math.abs(diff));}
if(!pred||pred.date<=today())lsSet('cp_fc_pred',JSON.stringify({date:plusDays(7),bank:story.netPos}));
return out;}catch(e){return 'Learning · check again after 7 days';}})();
const longMode=S.period==='all'||S.period>=60;
const hc2=C.health,health=hc2.health,rc=C.risk,tc2=C.trend;
const tile=(l,v,sub,cls)=>'<div class="tile"><label>'+l+'</label><b class="'+(cls||'')+'">'
+v+'</b><small>'+sub+'</small></div>';
const healthHtml=dayRow('health')+'<div class="grid2">'
+tile('RUNWAY',health.runwayDays==null?'Safe':health.runwayDays+' days','Bank cover',health.runwayDays!=null&&health.runwayDays<30?'warn':'good')
+tile('BUFFER COVER',health.bufferCover==null?'No buffer':health.bufferCover+'×','Bank ÷ buffer',health.bufferCover!=null&&health.bufferCover<1?'bad':'good')
+tile('COLLECT SPEED',health.collectSpeed==null?'Set sales':health.collectSpeed+' days','Customers pay',health.collectSpeed>45?'warn':'good')
+tile('PAY SPEED',health.paySpeed==null?'—':health.paySpeed+' days','Suppliers paid','')
+'</div>'
+(health.topSupplier?hrow('Top supplier',esc(health.topSupplier.name)+' · share of open bills',health.topSupplier.share+'%',health.topSupplier.share>40?'warn':''):'')
+(health.topCustomer?hrow('Top customer',esc(health.topCustomer.name)+' · share of open invoices',health.topCustomer.share+'%',health.topCustomer.share>40?'warn':''):'');
const riskHtml=dayRow('risk')
+hrow('Overdue collect','0-30d '+money(rc.aging.buckets['0-30'])+' · 31-60d '+money(rc.aging.buckets['31-60'])+' · 61+d '+money(rc.aging.buckets['61+']),money(rc.aging.total),rc.aging.total?'bad':'good')
+hrow('Overdue pay','0-30d '+money(rc.agingPay.buckets['0-30'])+' · 31-60d '+money(rc.agingPay.buckets['31-60'])+' · 61+d '+money(rc.agingPay.buckets['61+']),money(rc.agingPay.total),rc.agingPay.total?'warn':'good')
+hrow('Bounce test',rc.help.bounceChq?'Big cheque in '+money(rc.help.bounceChq.amount)+' bounces':'No cheque in waiting',
rc.help.bounceChq?(rc.help.bounceLow<0?'Danger':'Still safe'):'Safe',rc.help.bounceLow<0?'bad':'good')
+hrow('Sales -20%','What-if, not saved','NET '+money(rc.scen.salesMinus20),rc.scen.salesMinus20<0?'bad':'warn')
+hrow('Collect late','Oldest collect 14d late, lowest balance',rc.lateLow==null?'—':money(rc.lateLow),rc.lateLow!=null&&rc.lateLow<0?'bad':'warn');
const sc=C.safecard;
const safePct=sc.story.lowestBalance>0?Math.min(100,Math.round(buffer/sc.story.lowestBalance*100)):100;
const safeCardHtml=dayRow('safecard')
+'<div class="safebig"><b>'+short(sc.help.safeCheque)+'</b><span>Safe cheque today<small>Give now, buffer still kept</small></span></div>'
+'<div class="bufbar"><i style="width:'+safePct+'%"></i></div>'
+'<p class="mut bufrow"><span>Buffer <b>'+short(buffer)+'</b></span><span>Lowest balance <b>'+(sc.story.lowestBalance<0?'−':'')+short(Math.abs(sc.story.lowestBalance))+'</b> · '+dstr(sc.story.low.date)+'</span></p>'
+hrow('Safe payment date','Next supplier · one way only',
sc.safe[0]&&sc.safe[0].date?dstr(sc.safe[0].date):'Not safe',sc.safe[0]&&sc.safe[0].date?'':'bad')
+hrow('Sales needed','Per day to keep buffer · now '+short(dailySales),money(sc.help.salesNeeded),sc.help.salesNeeded>dailySales?'warn':'good')
+hrow('Credit capacity','New credit due at period end',money(sc.help.credit),'');
const boxes={
donext:dayRow('donext')+doNext,
safecard:safeCardHtml,
health:healthHtml,
risk:riskHtml,
trend:dayRow('trend')
+hrow('NET end','Bank + coming in − going out, '+tc2.win.label,money(tc2.story.netPos),tc2.story.netPos<0?'bad':'good')
+hrow('Period net','Coming in − going out only',money(tc2.story.net),tc2.story.net<0?'bad':'good')
+hrow('Lowest','Lowest balance · '+dstr(tc2.story.low.date),money(tc2.story.lowestBalance),tc2.story.lowestBalance<0?'bad':tc2.story.lowestBalance<buffer?'warn':'good')
+hrow('Forecast accuracy','7-day NET forecast vs bank',esc(fcAcc),'')
+'<div class="pctrend">'+(hs?'<svg viewBox="0 0 340 110" class="histgraph" role="img" aria-label="Past cash graph"><polyline fill="none" stroke="#12805c" stroke-width="3" points="'
+hs.points.map((q,i)=>{const vs=hs.points.map(z=>z.bal),lo2=Math.min(...vs),hi2=Math.max(...vs);
return (6+i*328/Math.max(1,hs.points.length-1)).toFixed(1)+','+(104-(q.bal-lo2)/Math.max(1,hi2-lo2)*98).toFixed(1);}).join(' ')+'"/></svg>'
+hrow('Past cash',dstr(hs.from)+' to '+dstr(hs.to),short(hs.start)+' → '+short(hs.end),hs.net<0?'bad':'good'):'')
+hrow('Forecast accuracy','7-day NET forecast vs bank',esc(fcAcc.split(' ·')[0]),'')+'</div>',
danger:dayRow('danger')
+'<div class="pcdanger">'
+hrow('Lowest day · '+dstr(dg.story.low.date),esc(lowCause),(dg.story.lowestBalance<0?'−':'')+short(Math.abs(dg.story.lowestBalance)),dg.story.lowestBalance<0?'bad':dg.story.lowestBalance<buffer?'warn':'good')
+hrow('Overdue collect',(d.overdueInvoices||[]).length+' invoices','+'+short(ov.receivables),'good')
+hrow('Overdue pay',(d.overdueBills||[]).length+' bills','−'+short(ov.payables),'bad')+'</div>'
+'<p class="phonly">'+dstr(dg.story.low.date)+' lowest point — '+esc(lowCause)+'.</p><p class="mut phonly">'
+(dg.story.lowestBalance>=buffer?'Buffer kept at lowest balance.'
:dg.collect?'Collect '+esc(dg.collect.contactName||'oldest invoice')+' before '
+dstr(dg.story.low.date)+' to stay safe.'
:'Delay payment or collect money before '+dstr(dg.story.low.date)+'.')
+'</p>',
helpers:helpHtml,
history:histHtml,
timeline:dayRow('timeline')
+'<div class="tlrow"><span><b>Cash in Bank</b></span>'
+'<span class="right"><b>'+money(tc.story.bank)+'</b></span></div>'
+tlVisible
+'<div class="tlrow"><span><b>NET</b><small>Bank + period net</small></span>'
+'<span class="right"><b class="'+(tc.story.netPos<0?'bad':'good')+'">'+money(tc.story.netPos)+'</b></span></div>',
safe:dayRow('safe')
+'<h3>Safe cheque dates</h3>'+safeList+'<h3>Safe payment dates</h3>'+safeList
+'<p class="mut">Same nearest supplier invoices after cheques given are deducted. '
+'Keeps '+money(buffer)+' safe (total bank buffer). Pay by bank or cheque, one way only.</p>',
graph:dayRow('graph')
+chartHtml(C.graph.series,C.graph.story,C.graph.help,dailySales,buffer),
banks:'<p class="mut">Total buffer '+money(buffer)+' · sum of bank account buffers. Change in Settings, then Banks.</p>'+((d.bankAccounts||[]).map(b=>'<div class="entry"><div class="item"><div><b>'+esc(b.bankName)+'</b><small>'+esc(b.accountNumber||'')+' · Buffer '+money(b.bufferAmount!=null?b.bufferAmount:0)+'</small></div><b>'+money(b.currentBalance)+'</b></div>'
+'<div class="actions">'+ab('history','History',regCard({kind:'bank',id:b.id,bankName:b.bankName}))+'</div></div>').join('')
||'<p class="mut">No bank accounts yet. Go to Settings, then Banks.</p>'),
overdue:(((d.overdueInvoices||[]).map(x=>doc(x,'invoiceNo','invoice')).join('')
+(d.overdueBills||[]).map(x=>doc(x,'billNo','bill')).join(''))
||'<p class="mut">No overdue invoice or bill.</p>'),
close:closeItems.map(x=>'<label class="pick" style="display:flex;padding:7px 0"><input type="checkbox" class="closechk" data-v="'+x[0]+'"'+(closeDone[x[0]]?' checked':'')+'> '+esc(x[1])+'</label>').join('')};
const titles={verdict:'Verdict · '+vc.win.label,
story:'Cash · '+perLabel+' · NET '+money(story.netPos),
donext:'Do next · '+dcx.win.label,
safecard:'Safe · '+sc.win.label+' · cheque '+money(sc.help.safeCheque),
health:'Health · '+hc2.win.label+' · runway '+(health.runwayDays==null?'safe':health.runwayDays+'d'),
risk:'Risk · '+rc.win.label+' · overdue '+money(rc.aging.total),
trend:'Trend · '+tc2.win.label+' · NET '+money(tc2.story.netPos),
danger:'Danger · '+dstr(dg.story.low.date)+' lowest',
helpers:'Helpers · '+hc.win.label+' · safe cheque '+money(help.safeCheque),
history:'History'+(hs?' · '+(hs.trend==null?'':(hs.trend<0?'':'')+hs.trend+'%'):''),
timeline:'Money by date · '+tc.win.label,
safe:'Safe dates · '+(safe[0]&&safe[0].date?dstr(safe[0].date):'next 5'),
graph:'Graph · Future cash '+C.graph.win.label,
banks:'Banks · '+money(k.cash)+' · buffer '+money(buffer),
overdue:'Overdue · collect '+money(ov.receivables)+' · pay '+money(ov.payables),
close:'Close · today'};
const mainIds=longMode?['verdict','story','health','risk','trend']
:['verdict','story','donext','safecard','timeline'];
const SHORT_IDS=['verdict','story','donext','safecard','timeline','danger','overdue','graph','banks','helpers','safe','history','health','risk','trend','close'];
const LONG_IDS=['verdict','story','health','risk','trend','timeline','safecard','donext','danger','overdue','graph','history','banks','helpers','safe','close'];
const boxIds=(longMode?LONG_IDS:SHORT_IDS).slice();
let savedOrder=[];try{savedOrder=JSON.parse(lsGet(dashOrderKey())||'[]');}catch(e){}
const layout=dashLayout(savedOrder,boxIds,mainIds,dashStateLoad(),
(S.dashSession&&!S.dashResetClosed)?S.boxClosed:null);
S.dashSession=true;S.dashResetClosed=false;
S.boxClosed=Object.assign({},layout.closed);S.dashState=layout.state;
if(window.innerWidth>=1024){const pcOpen=longMode?['health','risk','trend']:['donext','safecard','danger','graph'];
boxIds.forEach(id=>{S.boxClosed[id]=!pcOpen.includes(id);});}
dashStateSave(layout.state);
if(layout.migratedNow||!layout.state.custom)lsSet(dashOrderKey(),JSON.stringify(layout.order));
const renderOrder=layout.order;
const truncWarn=[['cheques',d.upcomingCheques,d.upcomingChequesTotal],
['overdue invoices',d.overdueInvoices,d.overdueInvoicesTotal],
['overdue bills',d.overdueBills,d.overdueBillsTotal]]
.filter(x=>x[2]>(x[1]||[]).length).map(x=>x[0]+' '+(x[1]||[]).length+' of '+x[2])
.concat(refs.trunc||[]);
const heroCls=vc.story.verdict.toLowerCase();
const hero='<section class="ophero '+heroCls+'">'
+'<div class="oph1"><span class="opdot"></span><b>'+vc.story.verdict+'</b><small>'+esc(vc.win.label.toUpperCase())+'</small>'
+'<button type="button" class="ophfind" data-a="jump" data-v="'+jumpV+'" title="See in Search" aria-label="See in Search">Find</button>'+shrBtn('hero',' onhero')+'</div>'
+'<p>Lowest <b>'+dstr(vc.story.low.date)+'</b> · balance <b>'+(vc.story.lowestBalance<0?'−':'')+short(Math.abs(vc.story.lowestBalance))+'</b>'
+(vc.story.verdict==='DANGER'?' · short <b>'+short(vc.story.short)+'</b>, collect before then'
:vc.story.verdict==='LOW'?' · below buffer <b>'+short(buffer)+'</b> — collect before then'
:' · buffer <b>'+short(buffer)+'</b> kept')
+(health.runwayDays!=null?' · cash lasts <b>'+health.runwayDays+' days</b>':'')
+(vc.win.rangeLabel?' · All '+esc(vc.win.rangeLabel):'')+'</p>'
+'<div class="ophnet"><small>NET</small><small class="pcnetlab">NET · '+esc(perLabel.toUpperCase())+'</small><span class="ophamt"><small class="pccur">'+cur()+'</small><b>'+(story.netPos<0?'−':'')+short(Math.abs(story.netPos))+'</b></span><small class="phnet">'+cur()+' · '+esc(perLabel)+'</small></div>'
+'<div class="ophstrip"><span><small>BANK</small><b>'+short(story.bank)+'</b></span>'
+'<span><small>IN</small><b class="ophin">+'+short(story.inflow)+'</b></span>'
+'<span><small>OUT</small><b class="ophout">−'+short(story.outflow)+'</b></span></div>'
+'<p class="ophnote">Period net '+(story.net<0?'−':'+')+short(Math.abs(story.net))
+(dailySales?' · Sales '+short(dailySales)+'/day × '+win.salesDays+' in IN':'')
+' · cheques + overdue inside IN/OUT, not added again'
+((Number(ov.receivables)||Number(ov.payables))?' · overdue collect '+short(ov.receivables)+' · pay '+short(ov.payables):'')
+'</p></section>';
const BOX_ICON={donext:'☑',safecard:'✓',timeline:'▦',danger:'⛔',overdue:'!',graph:'↗',banks:'▤',helpers:'✦',safe:'◷',history:'↺',health:'✚',risk:'⚠',trend:'↗',close:'⚑'};
const secHead=id=>{const t=titles[id]||id,i=t.indexOf(' · ');
return '<div class="op-hrow"><button type="button" class="op-h" data-a="dashbox" data-v="'+id
+'" aria-expanded="'+(!S.boxClosed[id])+'"><span class="opic" aria-hidden="true">'+(BOX_ICON[id]||'•')+'</span><b>'+esc(i<0?t:t.slice(0,i))+'</b>'
+'<span>'+esc(i<0?'':t.slice(i+3))+'</span><i>›</i></button>'+shrBtn(id)+'</div>';};
app.innerHTML=hero
+(readOnly()?'<p class="err" role="alert">Plan ended or locked. Looking only, no adding. <button class="ghost" data-a="go" data-v="billing">Billing</button></p>':'')
+(S.fromCache&&S.snapAt&&new Date(S.snapAt).toLocaleDateString('en-CA')!==today()
?'<p class="err" role="alert">Saved data from '
+esc(new Date(S.snapAt).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))
+', not today. Updating now…</p>':'')
+(rangeErr?'<p class="err" role="alert">All dates could not load: '
+esc(rangeErr.message)+' All sections show today only until this loads.</p>'
+'<button class="ghost" data-a="rangeretry">Retry</button>':'')
+truncHtml(truncWarn)
+'<div class="jumprow opdays">'
+TOP_DAYS
.map(x=>'<button class="chip'+(String(S.period)===String(x[1])?' on':'')+'" data-a="period" data-v="'+x[1]+'">'+x[0]+'</button>').join('')
+'</div><div id="dashsecs" class="'+(longMode?'pclong':'pcshort')+'">'
+renderOrder.filter(id=>id!=='verdict'&&id!=='story').map(id=>'<section class="opsec'
+(S.boxClosed[id]?' closed':'')+'" data-box="'+id+'">'
+secHead(id)+'<div class="op-b">'+boxes[id]+'</div></section>').join('')
+'<section class="opsec pchrt" data-box="hrt"><div class="op-hrow"><button type="button" class="op-h" data-a="dashbox" data-v="hrt" aria-expanded="true"><span class="opic" aria-hidden="true">✚</span><b>Health · Risk · Trend</b><span>'+esc(perLabel)+'</span><i>›</i></button>'+shrBtn('hrt')+'</div><div class="op-b">'
+hrow('Runway','Bank cover',health.runwayDays==null?'30+ days':health.runwayDays+' days',health.runwayDays!=null&&health.runwayDays<30?'warn':'')
+hrow('Collect speed','Customers pay',health.collectSpeed==null?'—':health.collectSpeed+' days',health.collectSpeed>45?'warn':'')
+hrow('Bounce test',rc.help.bounceChq?'Big cheque in bounces':'No cheque in waiting',rc.help.bounceChq?(rc.help.bounceLow<0?'Danger':'Still safe'):'Safe',rc.help.bounceLow<0?'bad':'good')
+hrow('Past cash trend',hs?dstr(hs.from)+' to '+dstr(hs.to):'',hs&&hs.trend!=null?(hs.trend<0?'▼ ':'▲ ')+Math.abs(hs.trend)+'%':'—',hs&&hs.trend<0?'bad':'good')
+'</div></section></div>';
initDashDrag();initGraphDrag();
if(S.restoreScroll!=null){window.scrollTo(0,S.restoreScroll);S.restoreScroll=null;}
scheduleReminders();
}catch(e){app.innerHTML=errBox(e)+'<button data-a="go" data-v="home">Retry</button>';}}
const bankNameOf=r=>{const b=S.refs&&S.refs.banks.find(x=>x.id===(r.bankAccountId||r.fromAccountId||r.toAccountId));
return b?b.bankName:(r.bankName||'');};
const bizPdf=()=>{const t=(S.me&&S.me.tenant)||{};
return{business:t.businessName||'FlowMind',
contactLine:[t.address,t.phone,t.email].filter(Boolean).join(' \u2022 ')};};
const bankAcctOf=r=>{const b=S.refs&&S.refs.banks.find(x=>x.id===(r.bankAccountId||r.fromAccountId||r.toAccountId));
const name=bankShort((b&&b.bankName)||r.bankName||''),no=(b&&b.accountNumber)||r.accountNumber||'';
return name&&no?name+'-'+no:(name||no||'-');};
const chequeNoOf=r=>r.chequeNo||(String(r.label||r.title||'').match(/^Cheque\s+(.+)$/i)||[])[1]||'-';
const reportAmt=r=>{const k=String(r.kind||'').toLowerCase();
return Number((k==='invoice'||k==='bill')&&r.balanceDue!=null?r.balanceDue
:(r.amount!=null?r.amount:(r.totalAmount!=null?r.totalAmount:r.balanceDue)))||0;};
function txReport(title,rows,filters,countWord){const allChq=rows.length&&rows.every(r=>String(r.kind||'').toLowerCase()==='cheque');
const party=allChq&&rows.every(r=>txDirection(r)==='OUT')?'Vendor'
:allChq&&rows.every(r=>txDirection(r)==='IN')?'Customer':'Vendor/Customer';
return pdfReport(Object.assign(bizPdf(),{title:title,count:rows.length,
countWord:countWord||(allChq?'cheques':'entries'),filters:filters,
columns:[{label:'No.',align:'center'},{label:'Due Date'},
{label:party,flex:true},{label:'Amount ('+cur()+')',align:'right'},
{label:'Status'},{label:'Bank-Account No',size:7},
{label:'Cheque no.',align:'center'},{label:'Type'}],
rows:rows.map((r,i)=>[i+1,pdfDate(r.dueDate||r.date),
r.contactName||txLabel(r)||'-',fmtMoney(reportAmt(r)),
statusLabel(r,today())||'-',bankAcctOf(r),
String(r.kind||'').toLowerCase()==='cheque'?chequeNoOf(r):'-',
String(r.kind||'').toLowerCase()==='cheque'
?(txDirection(r)==='OUT'?'Outgoing':'Incoming')
:(kindWord(r.kind)||statusWord(r.type)||txDirection(r)||'-')]),
totals:pdfTotals(rows.map(r=>Object.assign({},r,{_amt:reportAmt(r)})),cur()),
note:'Note: long names shortened with ... in this PDF. Cheque and bank numbers are exact.'}));}
const cardReg={};let cardSeq=0;
function regCard(r){const k='c'+(++cardSeq);cardReg[k]=r;return k;}
const ab=(a,l,k,cls,full)=>'<button class="'+(cls||'ghost')+'" data-a="'+a+'" data-k="'+k+'"'+(full?' title="'+full+'" aria-label="'+full+'"':'')+'>'+l+'</button>';
function cardActions(r){if(r.recurring)return '<div class="actions card-actions"><span class="mut">Recurring: creates on '+esc(r.dueDate)+'</span></div>';
const k=regCard(r),kind=String(r.kind||'').toLowerCase(),
st=String(r.status||'').toUpperCase(),dir=txDirection(r);
const party=kind==='invoice'||(kind==='cheque'&&dir==='IN')?'Customer'
:kind==='bill'||(kind==='cheque'&&dir==='OUT')?'Vendor':'Party';
const hist=ab('history','👤 History',k,'ghost cardbtn histbtn',party==='History'?'History':party+' history');
const wa=ab('whatsapp','💬',k,'wabtn','WhatsApp');
const waBtn=r.contactPhone?wa:'';
const bal=Number(r.balanceDue==null?(r.amount||r.totalAmount||0):r.balanceDue);
const canEdit=!!(S.me&&S.me.user&&S.me.user.role==='ADMIN')&&!readOnly();
// Edit+Delete all cards, past too (v2.0.38); staff=approval.
const editKind=['invoice','bill','cheque','ledger'].includes(kind);
const editBtn=(editKind&&!readOnly())
?ab('editentry','📝 Edit',k,'ghost cardbtn editbtn',
canEdit?'Edit this record':'Edit, admin approval needed'):'';
const delBtn=(editKind&&!readOnly())
?ab('delentry','Delete',k,'ghost cardbtn delbtn',
canEdit?'Delete this record':'Delete, admin approval needed'):'';
if(String(r.approvalStatus||'').toUpperCase()==='PENDING')
return '<div class="actions card-actions"><div class="actrow">'
+editBtn+delBtn+hist+waBtn+'</div><div class="actrow morerow">'
+ab('cardpdf','PDF',k,'ghost cardbtn smallbtn')+'</div></div>';
let primary=[],more=[];
if(!readOnly()){
if(kind==='cheque'&&st==='PENDING')
primary=[ab('chqclear','✓ Cleared',k,'primarybtn'),
ab('chqbounce','↩ Bounced',k,'ghost cardbtn bouncebtn'),
ab('chqcancel','⊘ Cancel',k,'ghost cardbtn cancelbtn','Cancelled')];
else if(kind==='cheque'&&st==='CLEARED'&&canEdit)
primary=[ab('chqbounce','↩ Bounced',k,'ghost cardbtn bouncebtn'),
ab('chqcancel','⊘ Cancel',k,'ghost cardbtn cancelbtn','Cancelled')];
else if((kind==='invoice'||kind==='bill')&&st!=='PAID'&&bal>0)
primary=[ab(kind==='invoice'?'receive':'paydoc',
kind==='invoice'?'✓ Receive':'✓ Pay',k,'primarybtn')];}
if(['invoice','bill','cheque'].includes(kind)&&!readOnly())
more.push(ab('duplicate','Copy',k,'ghost cardbtn smallbtn'));
if(!readOnly())more.push(ab('photo','Photo',k,'ghost cardbtn smallbtn'));
if(!readOnly()&&S.photos&&S.photos[photoKey(r)])
more.push(ab('delphoto','✕Photo',k,'danger cardbtn smallbtn','Delete photo'));
more.push(ab('cardpdf','PDF',k,'ghost cardbtn smallbtn'));
const rows=[];
if(primary.length)rows.push('<div class="actrow primaryrow">'+primary.join('')+'</div>');
rows.push('<div class="actrow">'+editBtn+delBtn+hist+waBtn+'</div>');
if(more.length)rows.push('<div class="actrow morerow">'+more.join('')+'</div>');
return '<div class="actions card-actions">'+rows.join('')+'</div>';}
function cardName(r){if(r.contactName)return r.contactName;
const kind=String(r.kind||'').toLowerCase(),type=String(r.type||'').toUpperCase();
if(kind==='ledger')return r.reason||r.label||statusWord(type)||'Money record';
return r.title||r.label||kindWord(kind)||'Entry';}
function cardMeta(r){const kind=String(r.kind||'').toLowerCase();
const due=String(r.dueDate||'').slice(0,10),date=String(r.date||r.issueDate||due).slice(0,10);
const parts=[];
if(['invoice','bill','cheque'].includes(kind)&&due){
const ph=isSettled(r)?'':duePhrase(due,today());if(ph)parts.push(ph.startsWith('Overdue')||cardToday(r,today())?'<b class="overmeta">'+esc(ph)+'</b>':cardSoon(r,today())?'<b class="soonmeta">'+esc(ph)+'</b>':esc(ph));
parts.push(esc(pdfDate(due)));}
else if(date)parts.push(esc(pdfDate(date)));
const no=kind==='cheque'?chequeNoOf(r)
:kind==='invoice'?(r.invoiceNo||String(r.label||r.title||'').replace(/^Invoice\s+/i,''))
:kind==='bill'?(r.billNo||String(r.label||r.title||'').replace(/^Bill\s+/i,'')):'';
if(no&&no!=='-'&&no!==cardName(r))parts.push(esc('#'+no));
const bank=bankAcctOf(r);if(bank&&bank!=='-')parts.push(esc(bank));
if(r.detail)parts.push(esc(r.detail));
if(r.createdBy)parts.push(esc('added by '+r.createdBy));
return parts.filter(Boolean).join(' · ');}
function txCard(r,extra,foot){const dir=txDirection(r);
const amt=r.amount!=null?r.amount:(r.balanceDue!=null?r.balanceDue:r.totalAmount);
const tdy=new Date().toLocaleDateString('en-CA'),cs=cardStatus(r,tdy);
return '<div class="entry txcard'+(isSettled(r)?' dim':'')+(cs&&cs.cls==='over'||cardToday(r,tdy)?' overdue':cardSoon(r,tdy)?' soon':'')+'">'
+'<div class="card-h"><div class="card-main"><b class="card-name">'
+esc(cardName(r))+'</b><small class="card-meta">'+cardMeta(r)+'</small>'
+'<div class="card-pills"><span class="pill '+(dir==='OUT'?'out':'in')+'">'
+esc(cardDirLabel(r))+'</span>'+statusPill(r)+(extra||'')+'</div></div>'
+'<b class="card-amt '+(dir==='OUT'?'bad':dir==='IN'?'good':'')+'">'
+(amt==null||amt===''?'':money(amt))+'</b></div>'
+photoThumb(r)+cardActions(r)+(foot||'')+'</div>';}
function txRow(r){return txCard(r);}
function photoKey(r){return String(r.kind||'').toLowerCase()+':'+r.id;}
function photoThumb(r){const src=S.photos&&S.photos[photoKey(r)];
return '<span data-photo="'+esc(photoKey(r))+'">'
+(src?'<img class="thumb" alt="Photo" src="'+src+'">':'')+'</span>';}
async function loadPhotos(rows){if(demo||!rows.length)return;
const items=rows.filter(r=>r.id&&['invoice','bill','cheque','ledger'].includes(String(r.kind||'').toLowerCase()))
.map(r=>({kind:String(r.kind).toLowerCase(),id:r.id}));
if(!items.length)return;
try{const m=await R('rpc_get_entry_photos',{p_items:items});
S.photos=Object.assign({},S.photos,m||{});
document.querySelectorAll('[data-photo]').forEach(el=>{
const src=S.photos[el.dataset.photo];
if(src&&!el.querySelector('img'))el.innerHTML='<img class="thumb" alt="Photo" src="'+src+'">';});
}catch(e){}}
async function uploadPhoto(kind,id,photo){
await R('rpc_set_entry_photo',{p_kind:kind,p_entry_id:id,
p_base64:photo.b64,p_mime:photo.mime});
S.photos=S.photos||{};S.photos[kind+':'+id]='data:'+photo.mime+';base64,'+photo.b64;}
async function vHistory(){load();const h=S.histView||{};try{
const d=demo?{entity:{name:h.title},totals:{},events:DEMO.tx.map(e=>({id:e.id,kind:e.kind,
date:e.date,title:e.label,amount:e.amount,direction:txDirection(e),status:e.status}))}
:await R('rpc_history',{p_kind:h.kind,p_id:h.id});
const ent=d.entity||{},tot=d.totals||{},ev=asList(d,'events');
const skip=['netAmount','id','tenantId','createdBy','isSample','appliedAt','targetBankAccountId','contactId','bankAccountId','linkedInvoiceId','linkedBillId','reversedById','referenceId'];
const kv=o=>Object.keys(o||{}).filter(k=>o[k]!=null&&typeof o[k]!=='object'&&!skip.includes(k)&&!/tax/i.test(k))
.map(k=>'<div class="item"><div>'+esc(fieldWord(k))+'</div><b>'+esc(statusWord(o[k]))+'</b></div>').join('');
const big=(l,v,cls)=>v==null?'':'<div class="card kpi"><small>'+l+'</small><b class="'+(cls||'')+'">'+money(v)+'</b></div>';
app.innerHTML='<h2>'+(h.kind==='contact'?'Customer / Supplier':'History')+'</h2>'
+(h.kind==='contact'?'<div class="grid" style="margin-bottom:10px">'
+big('To receive',tot.openReceivables,'good')+big('To pay',tot.openPayables,'bad')
+big('Invoices total',tot.invoiced)+big('Bills total',tot.billed)
+big('Credit balance',tot.creditBalance)+'</div>':'')
+'<div class="card"><h3 style="margin-top:0">'
+esc(h.title||ent.name||ent.bankName||'History')+'</h3>'+kv(ent)+kv(tot)+kv(tot.counts)+'</div>'
+'<div class="card">'+(ev.length?ev.map(e=>'<div class="item"><div><b>'+esc(e.title||e.kind)+'</b>'+statusPill(e)
+'<small>'+esc([String(e.date||'').slice(0,10),e.detail].filter(Boolean).join(' · '))+'</small></div>'
+'<b class="'+(e.direction==='OUT'?'bad':'good')+'">'+money(e.amount)+'</b></div>'
+(['invoice','bill','cheque'].includes(String(e.kind||'').toLowerCase())
?'<div class="actions">'+ab('history','Open',regCard(Object.assign({},e,{label:e.title})))+'</div>':'')).join('')
:'<p class="mut">Nothing here yet.</p>')+'</div>';
}catch(e){app.innerHTML=errBox(e);}}
async function vEdit(){load();try{await loadRefs();}catch(e){}
const r=S.editRow||{},kind=String(r.kind||'').toLowerCase();
const no=String(r.label||r.title||'').replace(/^(Invoice|Bill|Cheque)\s+/,'');
const banks=(S.refs&&S.refs.banks)||[];
const settled=isSettled(r)||Number(r.paidAmount)>0||kind==='ledger';
const staff=!(S.me&&S.me.user&&S.me.user.role==='ADMIN');
const approved=String(r.approvalStatus||'APPROVED').toUpperCase()==='APPROVED';
const warn=(settled||approved)?'<p class="err" role="alert">Past / settled entry. '
+(staff&&approved?'Save sends it for admin approval. Nothing changes until approved. '
:'Save reverses the old money and posts the new money. ')
+'Bank balance, dashboard NET and calendar NET recalculate. History is saved.</p>':'';
if(kind==='ledger'){const type=String(r.type||'').toUpperCase();
const bankFld=(label,name,val)=>fld(label,xsel(name,xopts(banks,'id','bankName'),val||''));
app.innerHTML='<h2>Edit '+esc(cardDirLabel(r).split(' ·')[0]||'Money record')+'</h2><div class="card">'+warn
+(r.contactName?'<p class="mut">'+esc(r.contactName)+'</p>':'')
+'<form data-form="editentry">'
+fld('Name / reason',inp('reason','text',r.reason||r.label||''))
+fld('Amount (you can type 50000+25000)','<input name="amount" type="text" class="calcamt" inputmode="decimal" required value="'+esc(r.amount||'')+'"><p class="mut calcval"></p>')
+fld('Date',inp('date','date',String(r.date||today()).slice(0,10),'1'))
+(type==='TRANSFER'?bankFld('From bank','fromAccountId',r.fromAccountId)+bankFld('To bank','toAccountId',r.toAccountId)
:(type==='WITHDRAWAL'||type==='BILL_PAYMENT')?bankFld('Bank','fromAccountId',r.fromAccountId||r.bankAccountId)
:(type==='DEPOSIT'||type==='INVOICE_PAYMENT')?bankFld('Bank','toAccountId',r.toAccountId||r.bankAccountId):'')
+'<button>Save</button></form>'
+'<div class="actions card-actions edit-actions"><div class="actrow"><button class="danger cardbtn delbtn" data-a="delentry" data-k="'+regCard(r)+'">Delete</button></div></div>'
+'</div>';return;}
app.innerHTML='<h2>Edit '+esc(kindWord(kind))+'</h2><div class="card">'+warn+'<form data-form="editentry">'
+fld('Number',inp('number','text',no,'1'))
+fld('Amount (you can type 50000+25000)','<input name="amount" type="text" class="calcamt" inputmode="decimal" required value="'+esc(r.totalAmount||r.amount||'')+'"><p class="mut calcval"></p>')
+fld('Issue date',inp('issueDate','date',String(r.issueDate||r.date||today()).slice(0,10),'1'))
+fld('Pay / receive date',inp('dueDate','date',String(r.dueDate||today()).slice(0,10),'1'))
+(kind==='cheque'?fld('Bank',xsel('bankAccountId',xopts(banks,'id','bankName'),r.bankAccountId||''))
+fld('Money in or out',xsel('type',[['INCOMING','In'],['OUTGOING','Out']],txDirection(r)==='IN'?'INCOMING':'OUTGOING'))
+'<p class="mut">Status:'+statusPill({kind:kind,status:r.status||'PENDING',dueDate:r.dueDate})+'</p>':'')
+'<button>Save</button></form>'
+'<div class="actions card-actions edit-actions"><div class="actrow"><button class="danger cardbtn delbtn" data-a="delentry" data-k="'+regCard(r)+'">Delete</button></div></div>'
+'</div>';}
let txSeq=0,txTimer=null;
const TX_SERVER_TYPE={invoice:'invoice',bill:'bill',chqIn:'CHEQUE_INCOMING',
chqOut:'CHEQUE_OUTGOING',deposit:'DEPOSIT',withdraw:'WITHDRAWAL',
transfer:'TRANSFER',vendor:'BILL_PAYMENT',invPay:'INVOICE_PAYMENT'};
function txFilters(offset,limit,withQ){const f={limit:limit,offset:offset,
sort:S.txSort||'dateDesc',show:S.txFilter||'all'};
if(withQ&&S.txQ)f.q=S.txQ;
if(TX_SERVER_TYPE[S.txIn||'all'])f.type=TX_SERVER_TYPE[S.txIn||'all'];
if((S.txStatus||'all')!=='all')f.statusKey=S.txStatus;return f;}
function txClientQ(q){if(!q)return false;
if(/^[\d,.\s]+$/.test(q))return true;
return !!((S.refs&&S.refs.banks)||[]).some(b=>
String(b.bankName||'').toLowerCase().includes(q.toLowerCase()));}
async function txOcc(){try{const rec=demo?[]
:asList(await dc('recurring',()=>R('rpc_recurring_list')),'items');
const f=S.txFilter||'all';
const win=f==='overdue'?[plusDays(-90),plusDays(-1)]
:f==='today'?[today(),today()]:f==='week'?[today(),plusDays(6)]
:/^d\d+$/.test(f)?[today(),plusDays(Number(f.slice(1)))]
:[today(),plusDays(90)];
return recurOcc(rec,win[0],win[1]).filter(r=>
txInMatch(r,S.txIn||'all')&&txStatusMatch(r,S.txStatus||'all',today())
&&txMatchQ(r,S.txQ||'',bankNameOf(r)));}
catch(e){return[];}}
async function fetchAllTx(cap){const rows=[];let total=0,off=0;
const cq=txClientQ(S.txQ||'');
while(rows.length<cap){const res=await R('rpc_transactions',
{p_filters:txFilters(off,500,!cq)});
const page=asList(res,'transactions');total=res&&res.total!=null?res.total:page.length;
rows.push(...page);off+=page.length;
if(!page.length||off>=total)break;}
let out=rows.slice(0,cap);
if(cq)out=out.filter(r=>txMatchQ(r,S.txQ,bankNameOf(r)));
return{rows:out,total:cq?out.length:total,capped:total>rows.length};}
async function loadTx(q,more){const seq=++txSeq,box=$('#txlist');
if(box&&!box.innerHTML.trim())box.innerHTML='<p class="mut">Loading…</p>';
try{let rows;const inKey=S.txIn||'all',sort=S.txSort||'dateDesc',stKey=S.txStatus||'all';
if(!more){S.txRows=[];S.txOffset=0;}
if(demo){rows=DEMO.tx.filter(r=>txMatchQ(r,q,bankNameOf(r))
&&txInMatch(r,inKey)&&txStatusMatch(r,stKey,today()));S.txTotal=rows.length;S.txRows=rows;}
else{try{await loadRefs();}catch(x){}
if(txClientQ(q||'')){const all=await fetchAllTx(2000);
S.txRows=all.rows;S.txTotal=all.total;S.txCapped=all.capped;}
else{const res=more?await R('rpc_transactions',{p_filters:txFilters(S.txOffset,50,true)})
:await dc('tx|'+(q||'')+'|'+inKey+'|'+sort+'|'+(S.txFilter||'all')+'|'+stKey,
()=>R('rpc_transactions',{p_filters:txFilters(0,50,true)}),'tx');
const page=asList(res,'transactions');
S.txTotal=res&&res.total!=null?res.total:page.length;S.txCapped=false;
const seen=new Set(S.txRows.map(r=>r.kind+':'+r.id));
page.forEach(r=>{if(!seen.has(r.kind+':'+r.id))S.txRows.push(r);});
S.txOffset=S.txRows.length;}
rows=S.txRows.slice();}
const occ=more?[]:await txOcc();S.txOcc=more?(S.txOcc||[]):occ;
if(seq!==txSeq)return;
rows=rows.map(r=>Object.assign({},r,{bankName:bankNameOf(r)}));
S.txAll=rows;const f=S.txFilter||'all';
const keep=r=>{const due=String(r.dueDate||r.date||'').slice(0,10);
if(!txInMatch(r,inKey)||!txStatusMatch(r,stKey,today()))return false;
if(f==='overdue')return txStatusMatch(r,'overdue',today());
if(f==='today')return due===today()||String(r.date||'').slice(0,10)===today();
if(f==='week')return due>=today()&&due<=plusDays(6)&&!isSettled(r);
if(/^d\d+$/.test(f))return due>=today()&&due<=plusDays(Number(f.slice(1)))&&!isSettled(r);
return true;};
rows=sortTx(rows.filter(keep).concat(S.txOcc||[]),sort,today());
S.tx=rows;stampUpdated();
const total=(demo?rows.length:(S.txTotal!=null?S.txTotal:rows.length))+(S.txOcc||[]).length;
const txTot=rows.reduce((t,r)=>{const a=Number(r.amount!=null?r.amount:(r.balanceDue!=null?r.balanceDue:r.totalAmount))||0;
return t+(txDirection(r)==='OUT'?-a:txDirection(r)==='IN'?a:0);},0);
const ico=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
if(box)box.innerHTML='<div class="txhead"><p class="mut"><b>'+rows.length+'<span class="wide"> shown</span> of '+total+'<span class="wide"> found</span></b>'
+' \u00b7 <span class="wide">Total </span><b class="'+(txTot<0?'bad':'good')+'">'
+(txTot<0?'\u2212':txTot>0?'+':'')+fmtMoney(Math.abs(txTot)).replace(/\.00$/,'')+'</b>'
+((S.txOcc||[]).length?' (incl. '+(S.txOcc||[]).length+' recurring coming)':'')
+(S.txCapped?' \u00b7 searched first 2,000, narrow the word':'')+'</p>'
+'<div class="txexp"><button class="exp pdf" data-a="txpdf" title="PDF report" aria-label="PDF report">'
+ico('M7 3h7l4 4v14H7zM14 3v4h4M10 13h5M10 17h5')+'PDF</button>'
+'<button class="exp csv" data-a="txcsv" title="CSV report" aria-label="CSV report">'
+ico('M4 5h16v14H4zM4 10h16M4 15h16M9 5v14M15 5v14')+'CSV</button></div></div>'
+(rows.length?rows.map(txRow).join(''):'<p class="mut">Nothing found.</p><div class="row"><button class="ghost" data-a="txclear">Clear</button><button class="ghost" data-a="go" data-v="add">Add</button></div>')
+(!demo&&!txClientQ(q||'')&&S.txRows.length<(S.txTotal||0)
?'<button class="ghost" data-a="txmore" style="width:100%" title="Load more" aria-label="Load more">More</button><p class="mut">'+S.txRows.length+'/'+S.txTotal+'</p>':'');
loadPhotos(rows);
}catch(e){if(seq===txSeq&&box)box.innerHTML=errBox(e);}}
function vTx(){const F=[['all','All'],['overdue','Overdue'],['today','Today'],['week','Week'],['d7','7-days'],['d30','30-days']];
const f=S.txFilter||'all';
const showLabel=(F.find(x=>x[0]===f)||[])[1]
||(/^d\d+$/.test(f)?(f==='d0'?'Today':f.slice(1)+'-days'):'All');
const inLabel=(TX_IN.find(x=>x[0]===(S.txIn||'all'))||TX_IN[0])[1];
const stLabel=(TX_STATUS.find(x=>x[0]===(S.txStatus||'all'))||TX_STATUS[0])[1];
const sortLabel=(TX_SORT.flatMap(g=>g[1]).find(x=>x[0]===(S.txSort||'dateDesc'))
||TX_SORT[0][1][0])[1];
const grp=t=>'<p class="mut xgroup">'+t+'</p>';
app.innerHTML='<h2>Search</h2>'
+'<input id="txq" name="q" type="search" value="'+esc(S.txQ||'')+'"'
+' placeholder="Type name or number\u2026" autocomplete="off" enterkeyhint="search"'
+' style="margin-bottom:7px">'
+xpd('Type: <b>'+esc(inLabel)+'</b>'+(f!=='all'?' \u00b7 <b>'+esc(showLabel)+'</b>':''),
grp('TYPE')+'<div class="xgrid txchips">'
+TX_IN.map(x=>xopt('txin',x[0],x[1],(S.txIn||'all')===x[0])).join('')+'</div>'
+grp('SHOW')+'<div class="xgrid txchips">'
+F.map(x=>xopt('txfilter',x[0],x[1],f===x[0])).join('')+'</div>',false,'acc')
+xpd('Status: <b>'+esc(stLabel)+'</b>',
'<div class="xgrid txchips">'
+TX_STATUS.map(x=>xopt('txstatus',x[0],x[1],(S.txStatus||'all')===x[0])).join('')
+'</div>',false,'acc')
+xpd('Sort by: <b>'+esc(sortLabel)+'</b>',
TX_SORT.map(g=>grp(g[0])+'<div class="xgrid txchips wide">'
+g[1].map(x=>xopt('txsort',x[0],x[1],(S.txSort||'dateDesc')===x[0])).join('')
+'</div>').join(''),false,'acc')
+'<div class="row" style="margin:6px 0">'
+(lsGet('cp_saved_filter')?'<button class="ghost" data-a="txsaved" title="Saved filter" aria-label="Saved filter">Saved</button>':'')
+'<button class="ghost" data-a="txclear">Clear</button></div>'
+'<div class="card" id="txlist" style="margin-top:8px"></div>';loadTx(S.txQ||'');}
async function vCal(){if(!S.calY||!/^\d{4}-\d{2}-\d{2}$/.test(S.calDay||'')){
const n=new Date();S.calY=n.getFullYear();S.calM=n.getMonth();S.calDay=today();}
load();const grid=monthGrid(S.calY,S.calM),from=grid[0].date,to=grid[41].date;
try{let ev=demo?DEMO.cal:asList(await dc('cal'+from,()=>R('rpc_calendar',{p_from:from,p_to:to}),'cal'),'events');
if(!demo){try{const rec=asList(await dc('recurring',()=>R('rpc_recurring_list')),'items');
ev=ev.concat(recurOcc(rec,from,to));}catch(e){}}
S.calEv=calClean(ev).map(e=>({id:e.id,kind:e.kind||e.type||'',date:String(e.dueDate||e.date||'').slice(0,10),
title:e.title||e.invoiceNo||e.billNo||e.chequeNo||e.reference||e.kind||'',
contactName:e.contactName||'',contactId:e.contactId||'',contactPhone:e.contactPhone||'',
amount:e.amount||e.totalAmount||e.balanceDue||'',totalAmount:e.totalAmount||e.amount||'',paidAmount:e.paidAmount||'',chequePaid:e.chequePaid||'',balanceDue:e.balanceDue!=null?e.balanceDue:'',issueDate:String(e.issueDate||e.date||'').slice(0,10),status:e.status||'',approvalStatus:e.approvalStatus||'',dueDate:String(e.dueDate||e.date||'').slice(0,10),
direction:e.direction||(/invoice|incoming/i.test(e.kind||e.type||'')?'IN':'OUT'),type:e.type||'',chequeNo:e.chequeNo||'',invoiceNo:e.invoiceNo||'',billNo:e.billNo||'',bankAccountId:e.bankAccountId||'',bankName:e.bankName||'',accountNumber:e.accountNumber||'',recurring:e.recurring,linkedInvoiceId:e.linkedInvoiceId||e.linked_invoice_id||'',linkedBillId:e.linkedBillId||e.linked_bill_id||''}));
}catch(e){app.innerHTML=errBox(e);return;}
const byDay={};S.calEv.forEach(e=>{(byDay[e.date]=byDay[e.date]||[]).push(e);});
let refs=null;try{refs=await loadRefs();}catch(e){}
const dailySales=Math.max(0,Number(S.me&&S.me.tenant&&S.me.tenant.dailyAverageSales)||0);
const cn=calNet(S.calEv,dailySales,today(),refs,grid.map(c=>c.date).concat([S.calDay]));
let calBank=null;
try{const dash=demo?DEMO.dash:await dc('dash',()=>R('rpc_dashboard'),'cal');
if(dash&&dash.totalCash!=null)calBank=Number(dash.totalCash);}catch(e){}
if(calBank==null)calBank=((refs&&refs.banks)||[]).reduce((a,b)=>a+(Number(b.currentBalance)||0),0);
const calBuffer=bankBufferTotal(refs&&refs.banks);
const calBal=calBalances(S.calEv,cn,calBank,today(),grid.map(c=>c.date));
const name=new Date(S.calY,S.calM,1).toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const selEv=calDayEvents(S.calEv,S.calDay);
const selNet=(cn.byDay[S.calDay]||{net:0,sales:0});
const selName=new Date(S.calDay+'T00:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
const netCls=v=>v>0?'pos':v<0?'neg':'zero';
const netExact=v=>(v>0?'+':v<0?'\u2212':'')+fmtMoney(Math.abs(v));
app.innerHTML='<h2>Calendar</h2><div class="row"><button class="ghost fix" data-a="calmove" data-v="-1">Prev</button>'
+'<b style="text-align:center">'+esc(name)+'</b><button class="ghost fix" data-a="calmove" data-v="1">Next</button></div>'
+'<div class="callegend"><span><b class="pos">+45k</b> money in more</span><span><b class="neg">\u221272k</b> money out more</span><span>\u25cf danger day</span><span>past = recorded money</span></div>'
+'<div class="cal">'+['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>'<div class="dow">'+d+'</div>').join('')
+grid.map(c=>{const all=byDay[c.date]||[],open=all.filter(e=>!isSettled(e));
const dn=cn.byDay[c.date]||{net:0};
const danger=open.some(e=>e.direction==='OUT'&&c.date<today()&&(cn.counted[e.id]||0)>0)
||(c.date>=today()&&calBal[c.date]!=null&&calBal[c.date]<calBuffer);
return '<button class="day '+(c.inMonth?'':'off')+(c.date===today()?' today':'')+(c.date===S.calDay?' sel':'')+'" data-a="calday" data-v="'+c.date+'" title="NET '+esc(netExact(dn.net))+(danger?' \u00b7 Danger day':'')+'"><span class="n">'+c.day+'</span>'+(danger?'<span class="dangerdot" aria-label="Danger"></span>':'')
+'<span class="calnet '+netCls(dn.net)+'">'+calNetShort(dn.net)+'</span></button>';}).join('')
+'</div><div class="card" style="margin-top:10px"><h3 class="caldayhead"><span>'+esc(selName)+(S.calDay===today()?' \u00b7 Today':'')+'</span><span class="calnetbig '+netCls(selNet.net)+'">NET '+esc(netExact(selNet.net))+'</span></h3>'
+(selNet.sales?'<p class="mut" style="margin:4px 0">Daily sales +'+esc(fmtMoney(selNet.sales))+' included in NET</p>':'')
+(selEv.length?selEv.map(e=>{const counted=cn.counted[e.id]||0,full=Math.max(0,Number(e.amount)||0);
const pastDay=S.calDay<today();
const detail=String(e.approvalStatus||'').toUpperCase()==='PENDING'?'approval pending, not counted'
:pastDay&&isSettled(e)?(counted?'recorded in NET':'done, not counted')
:isSettled(e)?'done, not counted'
:(counted<full?'cheque covers rest, counted once':'');
return txCard(Object.assign({},e,{label:e.title,detail}));}).join('')
:'<p class="mut">Nothing on this day. Tap Add.</p>')
+'<div class="actions" style="display:flex"><button class="ghost" data-a="caladd">Add new entry on '+esc(S.calDay)+'</button></div></div>'
+xpd('Download','<button class="ghost" data-a="reportpdf">PDF</button>');
S.report={name:'calendar',title:'Calendar Report',file:['Calendar',S.calDay],rows:S.calEv,
filters:'Month-'+name+' \u2022 Sort-Due earliest'};}
async function loadRefs(force){if(S.refs&&!force)return S.refs;
if(demo){S.refs={banks:DEMO.dash.bankAccounts,contacts:[{id:'c1',name:'Alpha Traders'},{id:'c2',name:'Beta Supplies'}],
invoices:DEMO.dash.overdueInvoices,bills:DEMO.bills,cheques:DEMO.chqs};return S.refs;}
const t=encodeURIComponent(tid());
const bankQ='tenant_id=eq.'+t+'&archived_at=is.null&order=created_at&limit=200';
const [banks,contacts,invoices,bills,cheques]=await Promise.all([
table('bank_accounts',bankQ+'&select=id,bank_name,account_number,account_title,current_balance,buffer_amount,is_primary')
.catch(()=>table('bank_accounts',bankQ+'&select=id,bank_name,account_number,account_title,current_balance,buffer_amount')
.catch(()=>table('bank_accounts',bankQ+'&select=id,bank_name,account_number,account_title,current_balance'))),
table('contacts','tenant_id=eq.'+t+'&select=id,name,type,phone,email,credit_balance&order=name&limit=1000'),
table('invoices','tenant_id=eq.'+t+'&approval_status=eq.APPROVED&status=neq.PAID&select=id,invoice_no,contact_id,total_amount,paid_amount,due_date,status&order=due_date&limit=500'),
table('bills','tenant_id=eq.'+t+'&approval_status=eq.APPROVED&status=neq.PAID&select=id,bill_no,contact_id,total_amount,paid_amount,due_date,status&order=due_date&limit=500'),
table('cheques','tenant_id=eq.'+t+'&approval_status=eq.APPROVED&status=eq.PENDING&select=id,contact_id,amount,linked_bill_id,linked_invoice_id,bank_account_id,type,due_date&order=due_date&limit=500')]);
const cname={},cphone={};contacts.forEach(c=>{cname[c.id]=c.name;cphone[c.id]=c.phone||'';});
const doc=(d,no)=>({id:d.id,no:d[no],contactId:d.contact_id,contactName:cname[d.contact_id]||'',contactPhone:cphone[d.contact_id]||'',balanceDue:(Number(d.total_amount)-Number(d.paid_amount)).toFixed(2),dueDate:d.due_date});
const trunc=[['banks',banks,200],['contacts',contacts,1000],
['open invoices',invoices,500],['open bills',bills,500],
['pending cheques',cheques,500]]
.filter(x=>x[1].length>=x[2]).map(x=>x[0]+' first '+x[2]);
S.refs={banks:banks.map(b=>({id:b.id,bankName:b.bank_name,accountNumber:b.account_number,accountTitle:b.account_title,currentBalance:b.current_balance,bufferAmount:b.buffer_amount,isPrimary:b.is_primary===true})),
contacts:contacts,invoices:invoices.map(d=>doc(d,'invoice_no')),bills:bills.map(d=>doc(d,'bill_no')),
cheques:cheques.map(c=>({id:c.id,contactId:c.contact_id,amount:c.amount,linkedBillId:c.linked_bill_id,linkedInvoiceId:c.linked_invoice_id,bankAccountId:c.bank_account_id,type:c.type,dueDate:c.due_date})),
trunc:trunc};
snapSave({refs:S.refs});return S.refs;}
const KINDS=[['invoice','Invoice'],['bill','Bill'],['chqIn','Cheque-in'],['chqOut','Cheque-out'],
['deposit','Deposit'],['withdraw','Withdraw'],['transfer','Transfer'],['vendor','Pay-supplier'],
['invPay','Receipts'],['billPay','Pay-bill'],['recurring','Recurring']];
let addKind='chqOut';
const qamtRow=()=>'<div class="qrow">'+[10000,15000,20000,25000,30000,35000,40000,50000]
.map(n=>'<button type="button" data-a="qamt" data-v="'+n+'">'+(n/1000)+'k</button>').join('')+'</div>';
function amtVal(el){try{return calcExpr(el?el.value:'');}catch(e){return NaN;}}
function updateCalc(){document.querySelectorAll('.calcamt').forEach(el=>{
const out=el.parentElement&&el.parentElement.querySelector('.calcval');
if(!out)return;const v=amtVal(el);
out.textContent=/[+\-*/()]/.test(el.value)
?(isFinite(v)?'= '+money(v):'Check the amount') :'';});}
function updateBalPrev(){const el=document.getElementById('balprev');if(!el)return;
const selEl=document.querySelector('[name=bankAccountId],[name=fromAccountId]');
const amtEl=document.querySelector('.calcamt');
const bank=selEl&&S.refs&&S.refs.banks.find(b=>b.id===selEl.value);
if(!bank){el.textContent='';return;}
const bal=Number(bank.currentBalance)||0,amt=amtVal(amtEl);
const sign=['deposit','chqIn','invPay'].includes(addKind)?1:-1;
if(!isFinite(amt)||!amt){el.textContent='Bank balance: '+money(bal);return;}
const after=bal+sign*amt;
el.innerHTML='Bank balance: '+money(bal)+' to after: <b class="'
+(after<0?'bad':'good')+'">'+money(after)+'</b>'+(after<0?' Warning: balance goes below zero.':'');}
async function vAdd(){load();try{await loadRefs();}catch(e){app.innerHTML=errBox(e);return;}
const r=S.refs;
const bankSel=(n,req,blank)=>fld('Bank',xsel(n,xopts(r.banks,'id',b=>b.bankName+' ('+money(b.currentBalance)+')',blank||'Pick bank'),(S.dup&&S.dup.bankAccountId)||bestBank(r.banks)||''));
const dupC=S.dup&&S.dup.contactId?r.contacts.find(c=>c.id===S.dup.contactId):null;
const partyName=(S.dup&&S.dup.contactName)||(dupC?dupC.name:'');
const contactF=fld('Customer / Supplier','<div class="xpd partyxpd">'
+'<input type="hidden" name="contactId" value="'+esc((S.dup&&S.dup.contactId)||'')+'">'
+'<input name="contactName" class="partyin" type="text" value="'+esc(partyName)
+'" placeholder="- party name -" autocomplete="off" enterkeyhint="next">'
+'<div class="xpd-b partyopts">'+(r.contacts.length>50?'<p class="mut">Showing first 50 of '+r.contacts.length+'. Type name to search all.</p>':'')+r.contacts.slice(0,50).map(c=>
'<button type="button" class="xopt" data-a="partyopt" data-v="'+esc(c.id)
+'" data-name="'+esc(c.name)+'">'+esc(c.name)+'</button>').join('')+'</div></div>');
const amt=fld('Amount (you can type 50000+25000)','<input name="amount" type="text" class="bigamt calcamt" inputmode="decimal" enterkeyhint="next" autocomplete="off" required value="'
+esc(addKind==='billPay'?(S.payAmount||''):((S.dup&&S.dup.amount)||''))+'"><p class="mut calcval"></p>')
+qamtRow();
const baseDate=S.addDate||today();
const dueDate=(()=>{const d=new Date(baseDate+'T00:00:00');d.setDate(d.getDate()+30);
return d.toLocaleDateString('en-CA');})();
const dateF=(n,l)=>fld(l||'Date',inp(n,'date',baseDate,'1'));
const reason=fld('Reason',inp('reason','text',(S.dup&&S.dup.reason)||''));
let f='';
if(addKind==='invoice'||addKind==='bill'){const inv=addKind==='invoice';
f=fld(inv?'Invoice no':'Bill no',inp('no','text',(S.dup&&S.dup.number)||'','1'))+contactF
+fld('Total amount (you can type 50000+25000)','<input name="totalAmount" type="text" class="bigamt calcamt" inputmode="decimal" enterkeyhint="next" autocomplete="off" required value="'+esc((S.dup&&S.dup.amount)||'')+'"><p class="mut calcval"></p>')
+qamtRow()
+dateF('issueDate','Date given')+fld('Pay / receive date',inp('dueDate','date',dueDate,'1'))
+fld(inv?'Money goes to bank (if known)':'Money paid from bank (if known)',
xsel('targetBankAccountId',xopts(r.banks,'id','bankName','— not sure —'),''));}
else if(addKind==='chqIn'||addKind==='chqOut')
f=fld('Cheque no',inp('chequeNo','text',(S.dup&&S.dup.number)
||nextChequeNo(S.txAll,lsGet('cp_last_cheque_no')),'1'))+contactF+bankSel('bankAccountId','1')+amt
+(addKind==='chqOut'?'<p class="mut" id="safehint">Safe cheque amount: checking…</p>':'')
+'<p class="mut" id="balprev"></p>'
+dateF('issueDate','Date given')+fld('Pay / receive date',inp('dueDate','date',dueDate,'1'))
+fld('Cheque status',xsel('status',[['PENDING','Pending'],['CLEARED','Cleared'],['BOUNCED','Bounced'],['CANCELLED','Cancelled']],'PENDING'));
else if(addKind==='deposit')f=amt+bankSel('bankAccountId','1')+'<p class="mut" id="balprev"></p>'+dateF('date')+reason+contactF;
else if(addKind==='withdraw')f=amt+bankSel('bankAccountId','1')+'<p class="mut" id="balprev"></p>'+dateF('date')+reason;
else if(addKind==='transfer')f=amt+fld('From bank',xsel('fromAccountId',xopts(r.banks,'id','bankName','Pick bank'),bestBank(r.banks)||''))
+fld('To bank',xsel('toAccountId',xopts(r.banks,'id','bankName','Pick bank'),''))
+'<p class="mut" id="balprev"></p>'+dateF('date')+reason;
else if(addKind==='vendor'||addKind==='invPay')
f=(addKind==='invPay'&&S.invDoc?'<p class="mut">Paying: <b>'
+esc(S.invDoc.no)+'</b></p><div class="row">'
+'<button type="button" class="chip'+(S.invMode!=='fifo'?' on':'')+'" data-a="invmode" data-v="doc">Invoice</button>'
+'<button type="button" class="chip'+(S.invMode==='fifo'?' on':'')+'" data-a="invmode" data-v="fifo">Oldest</button></div>'
+'<p class="mut">'+(S.invMode==='fifo'?'Money pays oldest invoice first, then next.':'Money pays this invoice only. Extra becomes customer credit.')+'</p>':'')
+contactF+amt+bankSel('bankAccountId','1')+'<p class="mut" id="balprev"></p>'+dateF('date');
else if(addKind==='recurring')
f=fld('Title (you type)',inp('title','text','','1','Rent / Salary / EPF'))
+fld('Bill or Invoice',xsel('recKind',[['BILL','Bill'],['INVOICE','Invoice']],'BILL'))
+contactF+amt
+fld('Every ___ days',inp('intervalDays','number','30','1','30'))
+'<p class="mut">1 = daily · 7 = weekly · 14 = 2 weeks · 30 = monthly · 90 = 3 months · 365 = yearly. Any number works.</p>'
+fld('Start date',inp('startDate','date',baseDate,'1'))
+fld('Ending date (blank = until pause/delete)',inp('endingDate','date',''))
+'<p class="mut" id="recprev"></p>';
else f=fld('Bill not fully paid',xsel('docId',xopts(r.bills,'id',d=>d.no+' · '+d.contactName+' · balance '+money(d.balanceDue),'Pick bill'),S.payDocId||''))
+amt+bankSel('bankAccountId','1')+'<p class="mut" id="balprev"></p>'+dateF('date')+reason;
const kindLabel=(KINDS.find(k=>k[0]===addKind)||KINDS[3])[1];
app.innerHTML='<div class="addrow"><h2>Add</h2>'
+'<div class="xpd adddd'+(S.kindOpen?' open':'')+'"><button type="button" class="xpd-h" data-a="xpd" aria-label="Add type" aria-expanded="'+!!S.kindOpen+'"><span>'+esc(kindLabel)+'</span><i>\u25be</i></button>'
+'<div class="xpd-b addlist">'+KINDS.map(k=>'<button type="button" class="xopt'+(addKind===k[0]?' on':'')+'" data-a="kind" data-v="'+k[0]+'">'+esc(k[1])+(addKind===k[0]?'<span>\u2713</span>':'')+'</button>').join('')+'</div></div></div>'
+truncHtml(r.trunc)
+'<div class="card" id="addform"><h3>'+esc(kindLabel)+'</h3><form data-form="entry">'+f
+(addKind==='recurring'?'':fld('Photo (if you want)','<input id="photo" type="file" accept="image/*" capture="environment">'))
+'<div id="photoprev"></div>'
+'<div class="actions" style="display:flex"><button name="mode" value="save">Save</button>'
+'<button name="mode" value="again" class="ghost">Again</button></div></form></div>';
S.kindOpen=false;if(S.addScroll){S.addScroll=false;requestAnimationFrame(()=>{const fc=document.getElementById('addform');if(fc)window.scrollTo(0,Math.max(0,fc.getBoundingClientRect().top+window.scrollY-($('#top').offsetHeight+8)));});}const amtEl=document.querySelector('.bigamt');if(amtEl&&!S.dup)setTimeout(()=>amtEl.focus({preventScroll:true}),50);
updateBalPrev();updateCalc();
if(addKind==='chqOut')(async()=>{const el=document.getElementById('safehint');if(!el)return;
try{const f=demo?DEMO.fc:await dc('fc90',()=>R('rpc_forecast',{p_days:90}));
const dash=demo?DEMO.dash:await dc('dash',()=>R('rpc_dashboard')).catch(()=>null);
const bank=dash&&dash.totalCash!=null?dash.totalCash
:(r.banks||[]).reduce((a,b)=>a+(Number(b.currentBalance)||0),0);
const daily=Math.max(0,Number(S.me&&S.me.tenant&&S.me.tenant.dailyAverageSales)||0);
const buffer=bankBufferTotal(r.banks);
const ser=applyDailySales(((f&&f.series)||[]).slice(0,30),daily,30);
if(!ser.length){el.textContent='';return;}
const story=dashStory(ser,bank,buffer);
el.innerHTML='Safe cheque today: give up to <b>'+money(safeChequeAmt(story))
+'</b> (30 days. Lowest balance '+money(story.lowestBalance)+' on '
+esc(story.low.date)+' \u2212 '+money(buffer)+' buffer (all bank accounts))';
}catch(e){el.textContent='';}})();}
async function submitEntry(fd,again){const g=n=>{const v=(fd.get(n)||'').toString().trim();return v||undefined;};
const pk={invoice:'invoice',bill:'bill',chqIn:'cheque',chqOut:'cheque',
deposit:'ledger',withdraw:'ledger',transfer:'ledger',vendor:'ledger',
invPay:'ledger',billPay:'ledger'}[addKind];
const calc=n=>{const v=g(n);if(v==null)return undefined;
const x=calcExpr(v);if(!isFinite(x))throw new Error('Check the amount and try again.');return String(x);};
const base={p_idempotency_key:uuid()};
const contact={p_contact_id:g('contactId'),p_contact_name:g('contactId')?undefined:g('contactName')};
if(!(Number(calc('amount')||calc('totalAmount'))>0))throw new Error('Amount must be more than 0. Type the amount.');
if(addKind==='recurring'){
if(!g('title'))throw new Error('Type recurring title.');
const iv=Math.round(Number(g('intervalDays'))||0);
if(iv<1||iv>3650)throw new Error('Every days must be 1 to 3650.');
if(g('endingDate')&&g('endingDate')<g('startDate'))
throw new Error('Ending date must be after start date.');}
if(['invoice','bill','chqIn','chqOut','vendor','invPay','recurring'].includes(addKind)
&&!contact.p_contact_id&&!contact.p_contact_name)
throw new Error('Type party name.');
if(['chqIn','chqOut','deposit','withdraw','vendor','invPay','billPay'].includes(addKind)&&!g('bankAccountId'))
throw new Error('Pick a bank.');
if(addKind==='transfer'&&(!g('fromAccountId')||!g('toAccountId')))
throw new Error('Pick From bank and To bank.');
if(addKind==='billPay'&&!g('docId'))
throw new Error('Pick bill.');
if(['invoice','bill','chqIn','chqOut'].includes(addKind)
&&g('issueDate')&&g('dueDate')&&g('dueDate')<g('issueDate'))
throw new Error('Pay / receive date cannot be before date given.');
if(addKind.startsWith('chq')&&!g('chequeNo'))
throw new Error('Type cheque number.');
if(addKind==='transfer'&&g('fromAccountId')===g('toAccountId'))
throw new Error('From bank and To bank must be different.');
{const outKinds=['chqOut','withdraw','transfer','vendor','billPay'];
const bid=g('bankAccountId')||g('fromAccountId');
const bank=bid&&S.refs&&S.refs.banks.find(b=>b.id===bid);
const amtN=Number(calc('amount')||0);
if(bank&&outKinds.includes(addKind)&&Number(bank.currentBalance)-amtN<0
&&S.negOk!==bid+':'+amtN){
const form=document.querySelector('form[data-form="entry"]');
askInline(form,'Warning: bank balance will go below zero ('
+money(Number(bank.currentBalance)-amtN)+'). Save anyway?',()=>{
S.negOk=bid+':'+amtN;if(form&&form.requestSubmit)form.requestSubmit();});
throw new Error('Check the warning in the form, then tap Yes or No.');}}
if(demo){toast('Demo only. Nothing is saved.');if(again)vAdd();else go('home',true);return;}
const jobs={
invoice:['rpc_create_invoice',Object.assign({},base,contact,{p_invoice_no:g('no'),p_total_amount:calc('totalAmount'),p_issue_date:g('issueDate'),p_due_date:g('dueDate'),p_target_bank_account_id:g('targetBankAccountId')})],
bill:['rpc_create_bill',Object.assign({},base,contact,{p_bill_no:g('no'),p_total_amount:calc('totalAmount'),p_issue_date:g('issueDate'),p_due_date:g('dueDate'),p_target_bank_account_id:g('targetBankAccountId')})],
chqIn:['rpc_create_cheque',Object.assign({},base,contact,{p_cheque_no:g('chequeNo'),p_bank_account_id:g('bankAccountId'),p_amount:calc('amount'),p_issue_date:g('issueDate'),p_due_date:g('dueDate'),p_type:'INCOMING',p_status:g('status')||'PENDING'})],
chqOut:['rpc_create_cheque',Object.assign({},base,contact,{p_cheque_no:g('chequeNo'),p_bank_account_id:g('bankAccountId'),p_amount:calc('amount'),p_issue_date:g('issueDate'),p_due_date:g('dueDate'),p_type:'OUTGOING',p_status:g('status')||'PENDING'})],
deposit:['rpc_deposit',Object.assign({},base,contact,{p_amount:calc('amount'),p_bank_account_id:g('bankAccountId'),p_date:g('date'),p_reason:g('reason')})],
withdraw:['rpc_withdraw',Object.assign({},base,{p_amount:calc('amount'),p_bank_account_id:g('bankAccountId'),p_date:g('date'),p_reason:g('reason')})],
transfer:['rpc_transfer',Object.assign({},base,{p_amount:calc('amount'),p_from_account_id:g('fromAccountId'),p_to_account_id:g('toAccountId'),p_date:g('date'),p_reason:g('reason')})],
vendor:['rpc_pay_vendor',Object.assign({},base,contact,{p_amount:calc('amount'),p_bank_account_id:g('bankAccountId'),p_date:g('date')})],
invPay:(S.invDoc&&S.invMode!=='fifo')
?['rpc_pay_invoice',Object.assign({},base,{p_invoice_id:S.invDoc.id,p_amount:calc('amount'),p_bank_account_id:g('bankAccountId'),p_date:g('date')})]
:['rpc_receive_customer',Object.assign({},base,contact,{p_amount:calc('amount'),p_bank_account_id:g('bankAccountId'),p_date:g('date')})],
recurring:['rpc_recurring_create',Object.assign({},base,contact,{
p_kind:g('recKind')||'BILL',p_title:g('title'),p_amount:calc('amount'),
p_interval_days:Math.round(Number(g('intervalDays'))||30),
p_start_date:g('startDate'),p_next_run_date:g('startDate'),
p_ending_date:g('endingDate')||undefined,
p_day_of_month:Number(String(g('startDate')||'').slice(8,10))||1})],
billPay:['rpc_pay_bill',Object.assign({},base,{p_bill_id:g('docId'),p_amount:calc('amount'),p_bank_account_id:g('bankAccountId'),p_date:g('date'),p_reason:g('reason')})]};
const job=jobs[addKind];
let created=null;
try{
if(navigator.onLine===false){const e=new Error('offline');e.code='NET';throw e;}
try{created=await R(job[0],job[1]);}
catch(e2){if(job[0]==='rpc_pay_invoice'
&&/rpc_pay_invoice|schema cache|Could not find/i.test(String(e2&&e2.message||e2))){
toast('Invoice-only pay needs database update. Using oldest first.');
created=await R('rpc_receive_customer',Object.assign({},base,contact,
{p_amount:calc('amount'),p_bank_account_id:g('bankAccountId'),p_date:g('date')}));}
else throw e2;}
}catch(e){
if(e.code==='NET'||e.code==='TIMEOUT'){
const item={rpc:job[0],args:job[1],label:addKind,at:Date.now(),
tenantId:tid(),userId:myUid()};
if(S.photoData&&pk)item.photo={kind:pk,b64:S.photoData.b64,mime:S.photoData.mime};
if(!queuePush(item))throw new Error('Phone storage full. Entry NOT saved. Free space, Save again.');
const hadPhoto=!!item.photo;S.photoData=null;S.addDate=null;
toast('No internet. Saved on phone'+(hadPhoto?' with photo':'')
+'. It will send when internet comes.');
if(again)vAdd();else go('home',true);return;}
throw e;}
if(addKind.startsWith('chq')&&g('chequeNo')){
const n=parseInt(String(g('chequeNo')).replace(/\D/g,''),10);
if(n)lsSet('cp_last_cheque_no',String(n));}
let photoMsg='';
if(S.photoData){const pid=created&&(created.id||(created.entry&&created.entry.id));
if(pk&&pid){try{await uploadPhoto(pk,pid,S.photoData);toast('Photo saved.');}
catch(e){const pi=photoQueueItem(pk,pid,S.photoData,tid(),myUid());
if(e.code==='NET'||e.code==='TIMEOUT'){
photoMsg=queuePush(pi)?'Entry saved. Photo on phone, sends later.'
:'Entry saved. Phone storage full, photo NOT saved.';}
else{deadPush(pi,e);
photoMsg='Entry saved, photo could not send. See Settings, Saved entries.';}}}
else toast('Saved. You can add a photo from the Search card.');
S.photoData=null;}
S.refs=null;S.payDocId=null;S.payAmount=null;S.dup=null;S.addDate=null;S.invDoc=null;S.negOk=null;stampUpdated();toast(photoMsg||'Saved');
if(again){await loadRefs().catch(()=>{});vAdd();}else go('home',true);}
async function vRecurring(){load();try{
const rows=demo?[{id:'r1',title:'Shop rent',kind:'BILL',contactName:'Alpha Traders',
amount:'85000',intervalDays:30,nextRunDate:plusDays(5),endingDate:null,active:true,
approvalStatus:'APPROVED'}]
:asList(await dc('recurring',()=>R('rpc_recurring_list'),'recurring'),'items');
app.innerHTML='<h2>Recurring</h2>'
+'<div class="card"><p class="mut">Auto-create bill/invoice every N days. '
+'Tap Add, then Recurring.</p>'
+'<button data-a="addrecurring">Add</button></div>'
+(rows.length?rows.map(r=>{const iv=r.intervalDays||30;
const next=recurringNextDates(r.nextRunDate,iv,r.endingDate,3);
return '<div class="card entry txcard"><div class="card-h"><div class="card-main"><b class="card-name">'+esc(r.title||'Recurring')
+'</b><small class="card-meta">'+esc([r.contactName,'Every '+iv+' days','next '+(r.nextRunDate||''),r.endingDate?'ends '+r.endingDate:'no ending date','Next: '+(next.join(', ')||'ended')].filter(Boolean).join(' · '))
+'</small><div class="card-pills"><span class="pill '+(r.kind==='INVOICE'?'in':'out')+'">'+(r.kind==='INVOICE'?'Invoice · Incoming':'Bill · Outgoing')+'</span>'
+(r.active?'':'<span class="pill st-cancelled">Paused</span>')
+(r.approvalStatus==='PENDING'?'<span class="pill st-appr">Approval pending</span>':'')
+'</div></div><b class="card-amt '+(r.kind==='INVOICE'?'good':'bad')+'">'+money(r.amount)+'</b></div>'
+(S.recEdit===r.id?'<form data-form="recedit" data-id="'+esc(r.id)+'">'
+fld('Title',inp('title','text',r.title||'','1'))
+fld('Amount',inp('amount','number',r.amount,'1'))
+fld('Every ___ days',inp('intervalDays','number',iv,'1'))
+fld('Start date',inp('startDate','date',String(r.startDate||r.nextRunDate||today()).slice(0,10),'1'))
+fld('Ending date (blank keeps old ending)',inp('endingDate','date',String(r.endingDate||'').slice(0,10)))
+'<button>Save</button></form>':'')
+'<div class="actions card-actions"><div class="actrow primaryrow"><button class="primarybtn" data-a="recgen" data-v="'+esc(r.id)
+'" data-key="'+uuid()+'">✓ Create</button>'
+'<button class="ghost cardbtn" data-a="recpause" data-v="'+esc(r.id)
+'" data-active="'+(r.active?'0':'1')+'">'+(r.active?'Pause':'Resume')+'</button></div>'
+'<div class="actrow"><button class="ghost cardbtn editbtn" data-a="recedit" data-v="'+esc(r.id)+'">📝 Edit</button>'
+'<button class="ghost cardbtn cancelbtn" data-a="recdel" data-v="'+esc(r.id)+'">Delete</button></div></div></div>';}).join('')
:'<div class="card">No recurring yet.</div>');
}catch(e){app.innerHTML=errBox(e);}}
function vMore(){const n=nat();let ver='';
ver=WEB_VER;try{if(n&&n.version)ver=effVer(n.version());}catch(e){}
const adm=isAdmin(),ten=S.me.tenant,usr=S.me.user;
const owner=String(usr.email||'').toLowerCase()==='chromosys002@gmail.com';
const short=v=>(cur()==='LKR'?'Rs ':cur()+' ')
+Math.round(Number(v)||0).toLocaleString('en-US');
const sales=Number(ten.dailyAverageSales)||0;
const banks=(S.refs&&S.refs.banks)||(demo?DEMO.dash.bankAccounts:[]);
const buffer=bankBufferTotal(banks);
const approveN=Number(S.badges&&S.badges.more)||0;
const qAll=queueList(),dAll=deadList(),t=tid(),uid=myUid();
const qMine=queueMine(qAll,t,uid),
dMine=dAll.filter(x=>queueMine([x],t,uid).length||!x.tenantId||!x.userId);
const savedN=qMine.length+dMine.length;
const other=qAll.length-qMine.length+dAll.length-dMine.length;
const st=String(ten.subscriptionStatus||'').toUpperCase();
let planTxt=demo?'Trial · 9 days left'
:st==='TRIAL'?'Trial'+(ten.trialEndsAt?' · '
+Math.max(0,Math.ceil((new Date(ten.trialEndsAt)-Date.now())/864e5))
+' days left':'')
:statusWord(ten.subscriptionStatus||ten.plan||'Free')
+(ten.subscriptionEndsAt?' · ends '+String(ten.subscriptionEndsAt).slice(0,10):'');
const usersN=S.setUsers!=null?S.setUsers:(demo?2:memberCount||null);
const badge=n=>n?'<i class="badge">'+esc(n)+'</i>':'';
const row=(id,ic,label,sub,right,act)=>{const p=act?act.split(':'):null;
return '<div class="setrow'+(S.setHit===id?' hit':'')+'" data-setrow="'+id+'"'
+(p?' data-a="'+p[0]+'"'+(p[1]?' data-v="'+p[1]+'"':''):'')
+'><i class="sic '+ic[0]+'">'+ic.slice(1)+'</i><div class="setmain"><b>'+label
+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div>'+(right||'')+'</div>';};
const chev=v=>(v?'<span class="sval">'+esc(v)+'</span>':'')+'<span class="schev">\u203a</span>';
const goBtn=(v,val)=>'<button class="svalbtn" data-a="go" data-v="'
+v+'" aria-label="'+esc(val||'Open')+'">'+chev(val)+'</button>';
const editBtn=(id,val)=>'<button class="svalbtn" data-a="setedit" data-v="'
+id+'" aria-label="Edit">'+chev(val)+'</button>';
const actBtn=(a,label,cls)=>'<button class="sact '+(cls||'')
+'" data-a="'+a+'">'+label+'</button>';
const swBtn=(a,v,on,aria)=>'<button class="ssw'+(on?' on':'')
+'" data-a="'+a+'"'+(v?' data-v="'+v+'"':'')+' aria-label="'+esc(aria)
+'" aria-pressed="'+!!on+'"></button>';
const sec=(title,body,hint)=>body?'<div class="setsec"><h3>'+title+'</h3>'
+(hint?'<p class="sethint">'+hint+'</p>':'')+body+'</div>':'';
const hid=(name,val)=>'<input type="hidden" name="'+name+'" value="'+esc(val||'')+'">';
const bizForm=part=>'<form data-form="business" data-auto="business" class="setform">'
+(part==='details'
?fld('Business name',inp('businessName','text',ten.businessName,'1'))
+fld('Phone',inp('phone','tel',ten.phone||''))
+fld('Email',inp('email','email',ten.email||''))
+fld('Address',inp('address','text',ten.address||''))
+fld('Currency',inp('currency','text',cur(),'1'))
+hid('dailyAverageSales',ten.dailyAverageSales||'0')
:fld('Daily average sales',inp('dailyAverageSales','number',
ten.dailyAverageSales||'0','','0'))
+'<p class="mut">Expected sales per day, from today. Always included. Put 0 for none.</p>'
+hid('businessName',ten.businessName)+hid('phone',ten.phone)
+hid('email',ten.email)+hid('address',ten.address)+hid('currency',cur()))
+(adm&&!readOnly()?'<p class="mut">Auto save. <span class="savedok" hidden>Saved \u2713</span></p><p class="err autoerr" hidden></p>'
:'<p class="mut">Admin only to change.</p>')+'</form>';
const pinForm=lsGet('cp_pin')
?'<p class="mut">PIN is on.</p>'
+'<form data-form="pinchange" class="setform">'
+fld('Current PIN',inp('pinold','password','','1'))
+fld('New PIN (4 or 6 digits, blank = remove)',inp('pinnew','password'))
+'<button>Save</button></form>'
:'<p class="mut">Set a 4 or 6-digit PIN. You stay signed in.</p>'
+'<form data-form="pinset" class="setform">'
+fld('New PIN (4 or 6 digits)',inp('pinnew','password','','1'))
+fld('Type PIN again',inp('pinnew2','password','','1'))
+'<button>Set</button></form>';
const savedBody=(savedN||other)
?row('saved','a\u2709','Saved entries',savedN+' waiting to send on this phone'
+(other?' \u00b7 '+other+' other business/user':''),
(qMine.length?actBtn('sendqueue','Send'):''))
+(qMine.length?'<p class="mut">Waiting: '+esc(qMine.map(queueLabel).join(', '))+'</p>':'')
+(dMine.length?'<p class="err">Could not send. Nothing deleted. Retry, or Discard.</p>'
+dMine.map(x=>'<div class="entry"><div class="item"><div><b>'+esc(queueLabel(x))
+'</b><small>'+esc(x.error||'')+'</small></div></div><div class="actions">'
+(x.tenantId&&x.userId?'<button class="ghost" data-a="deadretry" data-v="'
+esc(x.id||'')+'">Retry</button>':'')
+'<button class="danger" data-a="deaddiscard" data-v="'+esc(x.id||'')
+'">Discard</button></div></div>').join(''):'')
+(other?'<p class="mut">Other saved entries: sign in there to send.</p>':''):'';
const dark=lsGet('cp_dark')==='1',big=lsGet('cp_big')==='1',
smart=lsGet('cp_smart_rem')!=='0',pinOn=!!lsGet('cp_pin');
const remDays=reminderDays(ten.reminderDays),remTy=reminderTypes(ten);
const remSw=(k,label,on)=>'<div class="setrow"><div class="setmain"><b>'+label
+'</b></div><button type="button" class="ssw'+(on?' on':'')
+'" data-a="remtype" data-v="'+k+'" aria-label="'+label+'" aria-pressed="'+!!on+'"></button></div>';
const remEdit=adm&&!readOnly();
const remForm='<div data-auto="reminders" class="setform">'
+'<div class="setrow"><i class="sic a">\uD83D\uDD14</i><div class="setmain"><b>Remind '
+'<input name="reminderDays" class="remnum" type="number" min="0" max="60" step="1" value="'
+remDays+'" aria-label="Reminder days"'+(remEdit?'':' disabled')+'> days before</b>'
+'<small>Push \u00b7 this phone \u00b7 7:00 AM</small></div>'
+swBtn('smartrem','',smart,'Push notifications on this phone')+'</div>'
+remSw('cheque','Cheques',remTy.cheque)+remSw('bill','Bills',remTy.bill)
+remSw('invoice','Invoices',remTy.invoice)
+'<p class="mut">Overdue always. Days and kinds: whole business, auto save. '
+'<span class="savedok" hidden>Saved \u2713</span></p>'
+'<p class="err autoerr" hidden></p>'
+(remEdit?'':'<p class="mut">Admin only to change days and kinds.</p>')+'</div>';
app.innerHTML='<div class="setpage"><h2>Settings</h2>'
+'<p class="setsub">Everything on one page. Just scroll.</p>'
+'<div class="setprof"><i class="setava">'+esc(String(ten.businessName||'F').trim().charAt(0).toUpperCase())
+'</i><div class="setmain"><b>'+esc(ten.businessName)+'</b><small>'
+esc((usr.email||'')+' \u00b7 '+statusWord(usr.role||''))+'</small></div>'
+'<span class="setplan">Plan '+esc(planTxt.split(' \u00b7 ')[0])+'</span></div>'
+'<input id="setfind" type="search" placeholder="Find setting" value="'
+esc(S.setFind||'')+'" autocomplete="off" enterkeyhint="search" aria-label="Find setting">'
+'<p class="mut" id="setnote" hidden>No setting found.</p>'
+sec('Business',
row('details','b🏢','Details','Name \u00b7 Phone \u00b7 Email \u00b7 Address',
editBtn('details',cur()),'setedit:details')
+(S.setEdit==='details'?bizForm('details'):'')
+row('users','t👥','Users','Who can sign in',
goBtn('users',usersN?usersN+' people':''),'go:users')
+row('plan','a\u2605','Plan','Payment plan',
goBtn('billing',planTxt),'go:billing')
+(owner?row('owner','v👑','Owner','Owner only',
goBtn('super',''),'go:super'):''))
+sec('Money \u2014 every day',
row('banks','b🏦','Banks','Accounts, balances',
goBtn('banks',banks.length+(banks.length===1?' account':' accounts')),'go:banks')
+row('buffer','g🛡','Buffer','Keep-safe per bank',
goBtn('banks',short(buffer)),'go:banks')
+row('sales','g📈','Daily sales','Always counted',
editBtn('sales',short(sales)+' / day'),'setedit:sales')
+(S.setEdit==='sales'?bizForm('sales'):'')
+row('recurring','v\u21BB','Recurring','Every N days',
goBtn('recurring',''),'go:recurring')
+row('reminders','a🔔','Reminders','Cheques \u00b7 Bills \u00b7 Invoices',
editBtn('reminders',remDays+' days before'),'setedit:reminders')
+(S.setEdit==='reminders'?remForm:''))
+sec('Needs you',(adm&&approveN?row('approve','r\u2713','Approve',
'Waiting for you',badge(approveN)+chev(''),'go:approvals'):'')
+savedBody,'When something is waiting.')
+sec('This phone',
row('dark','x🌙','Dark','At night',
swBtn('pref','cp_dark',dark,'Dark mode'),'pref:cp_dark')
+row('text','xA','Big text','Larger words',
swBtn('pref','cp_big',big,'Big text'),'pref:cp_big')
+'<p class="sethint">Saved data is plain on this phone \u2014 keep it locked.</p>'
+row('pin','b🔒','PIN lock','PIN on open. Stay signed in',
actBtn('setedit',pinOn?'Change':'Set'),'setedit:pin')
+(S.setEdit==='pin'?pinForm:'')
+row('order','x\u22EE\u22EE','Dashboard order','Hold and drag to move',
actBtn('dashreset','Reset')))
+sec('Your data',
(adm?row('backup','g\u2B07','Backup','Save a copy file',
actBtn('backup','Backup'),'backup')
+row('restore','b\u21BA','Restore','From a backup file',
goBtn('data',''),'go:data'):'')
+row('import','t\u2B06','Import','Add from a CSV file',
goBtn('data',''),'go:data')
+row('export','t\u2B07','Export','CSV \u00b7 PDF reports',
goBtn('data',''),'go:data')
+(adm?row('history','x🕐','History','Audit log',
goBtn('audit',''),'go:audit'):''))
+sec('Help',
row('support','b💬','Support','Send a message',
goBtn('support',''),'go:support')
+row('update','g\u21BB','Update','FlowMind '+ver,
actBtn('update','Check'),'update')
+row('about','x\u2139','About','Version',
editBtn('about',''),'setedit:about')
+(S.setEdit==='about'?'<p class="mut">FlowMind '+esc(ver)+' \u00b7 '
+esc(ten.businessName)+' \u00b7 '+esc(usr.name||'')+' \u00b7 '+esc(usr.email||'')
+' \u00b7 '+esc(statusWord(usr.role||''))+'<br>FlowMind by ChromoSys \u00b7 '+COPY+'. All rights reserved.</p>':''))
+sec('Account',
row('profile','b👤','Profile',statusWord(usr.role||'')+' \u00b7 '+(usr.email||''),chev(''))
+row('password','x🔑','Password','Code by email',
actBtn('pwchange','Change'),'pwchange')
+row('logout','r\u21AA','Logout','This phone',
actBtn('logout','Logout','red'),'logout'))
+(adm?'<div class="setsec setdanger" data-setrow="danger">'
+xpd('<b>Danger</b><small>Delete entries / business \u2014 admin only</small>',
'<p class="err">Danger: these cannot be undone. '
+'Download a backup first.</p>'
+'<form data-form="wipe">'+fld('Delete all entries, keep banks and users. Type WIPE',inp('confirm','text','','1'))
+fld('Your password',inp('password','password','','1'))
+'<button class="danger">Delete</button></form>'
+'<form data-form="deleteaccount">'+fld('Delete this whole business. Type DELETE',inp('confirm','text','','1'))
+fld('Type business name exactly',inp('confirmBusinessName','text','','1'))
+fld('Your password',inp('password','password','','1'))
+'<button class="danger">Delete</button></form>',false,'')+'</div>':'')
+'<p class="setfoot">FlowMind '+esc(ver)+' by ChromoSys \u00b7 Know your cash. Know your safe cheque.<br>'+COPY+'. All rights reserved.</p></div>';
if(S.setHit&&S.setScroll){S.setScroll=false;
const hit=document.querySelector('[data-setrow="'+S.setHit+'"]');
if(hit)hit.scrollIntoView({block:'center'});}
if(!demo&&!S.setLoading&&(!S.refs||S.setUsers==null)){
S.setLoading=true;
Promise.all([loadRefs().catch(()=>null),
dc('users',()=>R('rpc_list_members'),'users')
.then(r=>{S.setUsers=asList(r,'members').length;memberCount=S.setUsers;})
.catch(()=>{S.setUsers=memberCount||0;})])
.then(()=>{S.setLoading=false;
if(S.view==='more'&&!document.querySelector('input:focus,textarea:focus'))vMore();});}}
async function vApprovals(){load();try{
const items=normApprovals(demo?{items:[{kind:'invoice',id:'d1',invoiceNo:'INV-102',totalAmount:'75000',dueDate:today(),contactName:'Alpha Traders',status:'UNPAID',approvalStatus:'PENDING'}],counts:{total:1}}
:await dc('appr',()=>R('rpc_approvals'),'approvals'));
app.innerHTML='<h2>To approve</h2><p class="mut">These entries do not count until you approve. Tick many to approve together.</p>'
+(S.apprMsg?'<p class="err" role="alert">'+esc(S.apprMsg)+'</p>':'')
+(items.length?xpd('Bulk actions','<div class="actions" style="display:flex">'
+'<button class="ok" data-a="approveall">Approve</button>'
+'<button class="ghost" data-a="checkall">Tick</button></div>'):'')
+(items.length?items.map(i=>txCard(Object.assign({},i,{label:i.title,approvalStatus:i.approvalStatus||'PENDING',detail:[i.detail].filter(Boolean).join(' · ')}),
'<label class="pick"><input type="checkbox" class="apprcheck" data-kind="'+esc(i.kind)+'" data-v="'+esc(i.id)+'"> Pick</label>',
isAdmin()&&!readOnly()?'<div class="actions card-actions appr-actions"><div class="actrow primaryrow"><button class="primarybtn" data-a="approve" data-kind="'+esc(i.kind)+'" data-v="'+esc(i.id)+'">✓ Approve</button>'
+'<button class="ghost cardbtn cancelbtn" data-a="reject" data-kind="'+esc(i.kind)+'" data-v="'+esc(i.id)+'">⊘ Reject</button></div></div>':'')).join('')
:'<div class="card">Nothing waiting for approval.</div>')
+xpd('Download','<button class="ghost" data-a="reportpdf">PDF</button>');
S.report={name:'approvals',title:'To Approve Report',file:['Approvals','Pending',today()],rows:items,filters:'Status-Approval pending'};
}catch(e){app.innerHTML=errBox(e);}}
async function vReminders(){load();try{
const r=demo?{count:2,currentBalance:'1250000',projectedBalanceAfterTomorrow:'1100000',items:DEMO.cal.map(e=>({id:e.id,kind:e.kind,title:e.title,contactName:e.contactName,amount:e.amount,dueDate:e.date,direction:e.direction,bucket:'today'}))}
:await dc('rem',()=>R('rpc_reminders'),'reminders');
let items=asList(r,'items');
if(!demo){try{const rec=asList(await dc('recurring',()=>R('rpc_recurring_list')),'items');
items=items.concat(recurOcc(rec,today(),plusDays(reminderDays(S.me&&S.me.tenant&&S.me.tenant.reminderDays))).map(x=>Object.assign({},x,
{title:x.label,bucket:x.dueDate===today()?'today':x.dueDate===plusDays(1)?'tomorrow':'dueSoon'})));}
catch(e){}}
app.innerHTML='<h2>Reminders</h2><div class="card"><p>Cash now <b>'+money(r&&r.currentBalance)+'</b></p>'
+'<p class="mut">Cash after tomorrow: '+money(r&&r.projectedBalanceAfterTomorrow)+' \u00b7 '+items.length+' due within '+reminderDays((r&&r.reminderDays)!=null?r.reminderDays:S.me&&S.me.tenant&&S.me.tenant.reminderDays)+' days + overdue. 7 AM phone note.</p></div>'
+'<div class="card">'+(items.length?items.map(i=>txCard(Object.assign({},i,{label:i.title,balanceDue:i.amount}))).join('')
:'<p class="mut">Nothing due soon. Good.</p>')+'</div>'
+xpd('Download','<button class="ghost" data-a="reportpdf">PDF</button>');
S.report={name:'reminders',title:'Reminders Report',file:['Reminders','Due',today()],rows:items,filters:'Due soon \u2022 Sort-Due earliest'};
}catch(e){app.innerHTML=errBox(e);}}
async function vBanks(){load();try{await loadRefs(true);const b=S.bankEdit;
app.innerHTML='<h2>Banks</h2>'
+truncHtml(S.refs.trunc)
+'<div class="card">'
+(S.refs.banks.length?S.refs.banks.map(x=>{const prim=bankIsPrimary(S.refs.banks,x);
return '<div class="entry"><div class="item"><div><b>'+esc(x.bankName)+'</b>'+(prim?' <span class="pill in">Primary</span>':'')+'<small>'+esc(x.accountNumber||'')+'</small></div>'
+'<b>'+money(x.currentBalance)+'</b></div><p class="mut">Buffer '+money(x.bufferAmount!=null?x.bufferAmount:0)+(prim?' · Primary account cannot be deleted, archive only.':'')+'</p>'
+(isAdmin()&&!readOnly()?'<div class="actions"><button class="ghost" data-a="bankedit" data-v="'+esc(x.id)+'">Edit</button>'
+(prim?'<button class="ghost" data-a="bankarchive" data-v="'+esc(x.id)+'">Archive</button>'
:'<button class="danger" data-a="bankdelete" data-v="'+esc(x.id)+'">Delete</button>')
+ab('history','History',regCard({kind:'bank',id:x.id,bankName:x.bankName}))+'</div>':'<div class="actions">'+ab('history','History',regCard({kind:'bank',id:x.id,bankName:x.bankName}))+'</div>')+'</div>';}).join('')
:'<p class="mut">No banks yet.</p>')+'</div>'
+(isAdmin()&&!readOnly()?'<div class="card"><h3 style="margin-top:0">'+(b?'Edit bank':'Add bank')+'</h3><form data-form="bank">'
+fld('Bank name',inp('bankName','text',b?b.bankName:'','1'))
+fld('Account number',inp('accountNumber','text',b?b.accountNumber:''))
+fld('Name on account',inp('accountTitle','text',b?b.accountTitle:''))
+(b?'':fld('Balance when starting',inp('openingBalance','number','0')))
+fld('Buffer amount (keep safe in this account)',inp('bufferAmount','number',b?(b.bufferAmount!=null?b.bufferAmount:'0'):'0'))
+'<label class="pick" style="display:flex;padding:7px 0"><input type="checkbox" name="isPrimary"'+(b&&bankIsPrimary(S.refs.banks,b)?' checked':'')+'> Primary account (cannot be deleted, archive only)</label>'
+'<p class="mut">Total buffer = sum of all bank account buffers. Used in verdict, safe cheque, helpers, graph and safe dates.</p>'
+'<button>'+(b?'Save':'Add')+'</button></form>'
+'</div>':'<div class="card"><p class="mut">Admin only to add or change banks.</p></div>');
}catch(e){app.innerHTML=errBox(e);}}
async function vUsers(){load();try{
const ms=demo?[{id:'u1',name:'Demo Admin',email:'demo@flowmind.local',role:'ADMIN',isLocked:false}]
:asList(await dc('users',()=>R('rpc_list_members'),'users'),'members');
const adm=isAdmin();
app.innerHTML='<h2>Users</h2><p class="mut">New person must sign up first. Then add the same email here.</p>'
+'<div class="card">'+ms.map(m=>'<div class="entry"><div class="item"><div><b>'+esc(m.name||'')+'</b><small>'+esc(m.email||'')+' · '+esc(statusWord(m.role||''))+(m.isLocked?' · cannot sign in':'')+'</small></div></div>'
+(adm?'<div class="actions">'+xsel('role_'+m.id,[['ADMIN','Admin'],['STAFF','Staff']],m.role,'data-role="'+esc(m.id)+'"')
+'<button class="ghost" data-a="userrole" data-v="'+esc(m.id)+'">Save</button>'
+'<button class="ghost" data-a="userlock" data-v="'+esc(m.id)+'" data-lock="'+(m.isLocked?'0':'1')+'">'+(m.isLocked?'Unlock':'Lock')+'</button>'
+'<button class="ghost" data-a="userreset" data-v="'+esc(m.email||'')+'">Reset</button>'
+'<button class="danger" data-a="userremove" data-v="'+esc(m.id)+'">Remove</button>'
+ab('history','History',regCard({kind:'user',id:m.id,name:m.name}))+'</div>':'')+'</div>').join('')+'</div>'
+(adm?'<div class="card"><h3 style="margin-top:0">Add user</h3><form data-form="user">'
+fld('Email',inp('email','email','','1'))+fld('Name',inp('name'))
+fld('Can do what?',xsel('role',[['STAFF','Staff'],['ADMIN','Admin']],'STAFF'))+'<button>Add</button></form></div>'
:'<div class="card"><p class="mut">Staff can see users only. Admin adds, locks or removes users.</p></div>');
}catch(e){app.innerHTML=errBox(e);}}
async function vBilling(){load();try{
const b=demo?{plan:'FREE',subscriptionStatus:'TRIAL',trialDaysLeft:9,usage:{bankAccounts:2,users:1,documentsThisMonth:12},
limits:{bankAccounts:2,users:2,documentsThisMonth:50},businessPrice:{amount:'2500',currency:'LKR',period:'month'},bankInstructions:'',paymentRequests:[]}
:await dc('bill',()=>R('rpc_billing'),'billing');
if(S.me&&S.me.tenant){S.me.tenant.readOnly=!!b.readOnly;S.me.tenant.isLocked=!!b.isLocked;
S.me.tenant.subscriptionStatus=b.subscriptionStatus;}
const u=b.usage||{},l=b.limits||{},lim=v=>v==null?'∞':v;
const price=b.businessPrice?Number(b.businessPrice.amount):2500;S.planPrice=price;
const st=String(b.subscriptionStatus||'').toUpperCase();
const banner=b.readOnly||b.isLocked?'<p class="err" role="alert">Plan '+(st==='PAST_DUE'?'payment late':st==='CANCELLED'?'cancelled':'ended')
+'. You can look at data and send payment, but not add or change entries.</p>'
:st==='TRIAL'?'<p class="err" role="alert">Free trial'+(b.trialDaysLeft!=null?': '+esc(b.trialDaysLeft)+' day(s) left':'')+'. Pay before it ends to keep adding entries.</p>':'';
const pending=(b.paymentRequests||[]).filter(x=>String(x.status||'').toUpperCase()==='PENDING');
S.payPending=pending;
app.innerHTML='<h2>Payment plan</h2><div class="card">'+banner+'<p>Plan <b>'+esc(statusWord(b.effectivePlan||b.plan||''))+'</b> · '+esc(statusWord(b.subscriptionStatus||''))+'</p>'
+(b.trialDaysLeft!=null?'<p class="mut">Free trial days left: '+esc(b.trialDaysLeft)+'</p>':'')
+(b.subscriptionEndsAt?'<p class="mut">Plan ends: '+esc(String(b.subscriptionEndsAt).slice(0,10))+'</p>':'')
+'<p class="mut">Banks '+esc(u.bankAccounts||0)+'/'+lim(l.bankAccounts)+' · Users '+esc(u.users||0)+'/'+lim(l.users)
+' · Entries this month '+esc(u.documentsThisMonth||0)+'/'+lim(l.documentsThisMonth)+'</p>'
+(b.businessPrice?'<p>Business plan: <b>'+esc(fmtMoney(b.businessPrice.amount,b.businessPrice.currency))+' / '+esc(b.businessPrice.period||'month')+'</b></p>':'')
+(b.bankInstructions?'<p>'+esc(b.bankInstructions).replace(/\n/g,'<br>')+'</p>'
:'<p class="err">Owner bank details not set yet. Do not pay yet. Ask the FlowMind owner.</p>')+'</div>'
+(isAdmin()?'<div class="card"><h3 style="margin-top:0">I paid - tell us</h3>'
+(pending.length?'<p class="mut">One payment is already waiting to check ('+esc(pending[0].reference)+'). Wait for approval before sending another.</p>':'')
+'<form data-form="payreq">'
+fld('Amount (plan price, cannot change)','<input name="amount" type="number" value="'+esc(price)+'" readonly>')
+fld('Bank slip / reference number',inp('reference','text','','1'))+fld('Note',inp('note'))
+'<button '+(pending.length?'disabled':'')+'>Send</button></form></div>'
:'<div class="card"><p class="mut">Staff cannot send payment. Ask your Admin.</p></div>')
+((b.paymentRequests||[]).length?'<div class="card"><h3 style="margin-top:0">Requests</h3>'
+b.paymentRequests.map(p=>'<div class="item"><div><b>'+esc(p.reference)+'</b><small>'+esc(String(p.createdAt||'').slice(0,10))+' · '+money(p.amount)+'</small></div><span class="pill warn">'+esc(statusWord(p.status))+'</span></div>').join('')+'</div>':'');
}catch(e){app.innerHTML=errBox(e);}}
async function vSuper(){const em=String(S.me&&S.me.user&&S.me.user.email||'').toLowerCase();
if(!demo&&em!=='chromosys002@gmail.com'){app.innerHTML='<h2>Owner</h2><div class="card">Owner only.</div>';return;}
load();let rows=null,err=null,ownerBank=null;
if(demo){rows=[
{id:'demo-delta',businessName:'DELTA PHARMACY',subscriptionStatus:'TRIAL',trialEndsAt:plusDays(194),users:1,pendingRequestId:'demo-pay',pendingReference:'FT26123456',pendingAmount:'2500.00',pendingCreatedAt:today()},
{id:'demo-chromo',businessName:'ChromoSys',subscriptionStatus:'TRIAL',trialEndsAt:plusDays(6),users:1}];}
else{try{const r=await rpc('rpc_super_tenants',{});
rows=asList(r,'tenants');ownerBank=r&&r.ownerBank||null;}catch(e){err=e;}}
S.superRows=rows||[];S.superBank=ownerBank;
const q=S.superQ||'',filter=S.superFilter||'all',counts=superCounts(S.superRows);
const shown=superFilter(S.superRows,q,filter);
const waiting=S.superRows.filter(t=>t.pendingRequestId);
const bankSet=!!(ownerBank&&ownerBank.accountNumber);
const chip=(k,label)=>'<button class="chip'+(filter===k?' on':'')+'" data-a="superfilter" data-v="'+k+'">'+label+'</button>';
const pill=t=>{const s=superStatus(t);
return '<span class="pill sup-'+s.key+'">'+esc(s.label)+'</span>';};
const meta=t=>{const s=superStatus(t);
return esc(s.label)+(s.ends?' · ends '+esc(String(s.ends).slice(0,10)):'')
+(s.key==='trial'&&s.daysLeft!=null?' · '+esc(s.daysLeft)+' day(s) left':'')
+' · '+esc(t.users==null?0:t.users)+' user'+(Number(t.users)===1?'':'s');};
app.innerHTML='<h2>👑 Owner · Businesses</h2>'
+'<p class="mut">All tenants, one page. Tap a business to open it.</p>'
+(err?'<div class="card"><p class="mut">Super-admin database tools are not switched on yet ('+esc(err.message)+'). Screen is ready: payment approve/reject, extend trial, stop/start, your bank details. Nothing was changed.</p></div>':'')
+'<div class="supsum"><div class="card"><b>'+counts.total+'</b><small>Businesses</small></div>'
+'<div class="card"><b class="supwarn">'+counts.waiting+'</b><small>Payment waiting</small></div>'
+'<div class="card"><b class="supbad">'+counts.endingSoon+'</b><small>Trial ending soon</small></div></div>'
+'<input id="superq" type="search" placeholder="Search business name…" value="'+esc(q)+'" aria-label="Search business name">'
+'<div class="supchips">'+chip('all','All')+chip('waiting','Waiting')+chip('trial','Trial')
+chip('active','Active')+chip('stopped','Stopped')+'</div>'
+(waiting.length?'<div class="card supcard suppay"><div class="suphead"><h3>💰 Payment waiting</h3>'
+'<span class="pill sup-wait">Check first</span></div>'
+waiting.map(t=>'<div class="suprow"><div><b>'+esc(t.businessName||t.name||t.id)+'</b>'
+(demo?' <span class="suptag">EXAMPLE</span>':'')
+'<small>Slip / ref: '+esc(t.pendingReference||'')
+(t.pendingCreatedAt?' · '+esc(String(t.pendingCreatedAt).slice(0,10)):'')
+(t.pendingNote?' · '+esc(t.pendingNote):'')+'</small></div>'
+'<b class="supamt">'+money(t.pendingAmount)+'</b></div>'
+'<div class="actions supbtns"><button class="ok" data-a="superapprove" data-v="'+esc(t.id)
+'" data-req="'+esc(t.pendingRequestId)+'" data-amt="'+esc(t.pendingAmount||'')+'">Approve</button>'
+'<button class="ghost supdanger" data-a="superreject" data-v="'+esc(t.id)
+'" data-req="'+esc(t.pendingRequestId)+'">Reject</button>'
+'<small class="mut">Approve = Active +30 days</small></div>').join('')+'</div>':'')
+'<div class="card supcard supbank"><div class="suphead"><h3>🏦 Your bank details</h3>'
+'<span class="pill '+(bankSet?'sup-active':'sup-trial')+'">'+(bankSet?'Set':'Not set')+'</span></div>'
+(bankSet?'<p class="mut">Users see these on their Payment plan page.</p>'
:'<p class="err">Users cannot pay yet. Type once here — users see it on their Payment plan page.</p>')
+'<form data-form="ownerbank"><div class="supgrid">'
+'<div>'+fld('Bank',inp('bankName','text',ownerBank&&ownerBank.bankName||'','1','e.g. HNB'))+'</div>'
+'<div>'+fld('Account name',inp('accountName','text',ownerBank&&ownerBank.accountName||'','1','Your name / ChromoSys'))+'</div>'
+'<div>'+fld('Account number',inp('accountNumber','text',ownerBank&&ownerBank.accountNumber||'','1','Account number'))+'</div>'
+'<div>'+fld('Branch',inp('branch','text',ownerBank&&ownerBank.branch||'','','Branch'))+'</div>'
+'</div><button>Save</button><p class="mut">Important — Save button kept. Never in app code.</p></form></div>'
+(shown.length?shown.map(t=>{const open=S.superOpen===t.id;const s=superStatus(t);
return '<div class="card supcard supbiz"><button class="supbizhead" data-a="supertoggle" data-v="'+esc(t.id)
+'" aria-expanded="'+(open?'true':'false')+'"><span><b>'+esc(t.businessName||t.name||t.id)+'</b>'
+'<small>'+meta(t)+'</small></span>'+pill(t)+'</button>'
+(open?'<div class="supopen"><div class="actions supbtns"><span class="mut"><b>Extend</b></span>'
+'<input class="supdays" type="number" min="1" max="365" value="30" data-days="'+esc(t.id)+'" aria-label="Extend days">'
+'<span class="mut">days</span>'
+'<button class="ghost" data-a="supertrial" data-v="'+esc(t.id)+'">Extend</button>'
+(t.isLocked?'<button class="ok" data-a="superstop" data-v="'+esc(t.id)+'" data-lock="0">Start</button>'
:'<button class="ghost supdanger" data-a="superstop" data-v="'+esc(t.id)+'" data-lock="1">Stop</button>')
+'<button class="ghost" data-a="superhist" data-v="'+esc(t.id)+'">History</button></div>'
+'<p class="mut">Stop = read-only, data safe. Start again any time. Every action saved in History.</p>'
+(S.superHistId===t.id?'<div class="suphist">'+((S.superHist||[]).length
?S.superHist.map(h=>'<div class="item"><div><b>'+esc(h.summary||h.action||'')+'</b><small>'
+esc(String(h.createdAt||'').slice(0,16).replace('T',' '))+'</small></div></div>').join('')
:'<p class="mut">No owner actions yet.</p>')+'</div>':'')
+'</div>':'')+'</div>';}).join('')
:'<div class="card"><p class="mut">'+(S.superRows.length?'No business matches. Clear search or tap All.':'No businesses yet.')+'</p></div>');}
async function vAudit(more){if(!isAdmin()){app.innerHTML='<h2>History log</h2><div class="card">Admin only.</div>';return;}
if(!more){S.auditRows=[];S.auditTotal=null;load();}
try{const off=S.auditRows.length;
const r=demo?{items:[{summary:'Demo entry added',userName:'Demo',createdAt:today()}],total:1}
:await R('rpc_audit',{p_limit:50,p_offset:off});
S.auditRows=S.auditRows.concat(asList(r,'items'));
S.auditTotal=r&&r.total!=null?r.total:S.auditRows.length;
app.innerHTML='<h2>History log</h2><div class="card">'
+(S.auditRows.length?S.auditRows.map(x=>'<div class="entry"><div class="item"><div><b>'
+esc(x.summary||x.action||'')+'</b><small>'+esc([x.userName,String(x.createdAt||'').slice(0,16).replace('T',' ')].filter(Boolean).join(' · '))
+'</small></div></div></div>').join('')
:'<p class="mut">Nothing yet.</p>')
+(S.auditRows.length<S.auditTotal?'<button class="ghost" data-a="auditmore">Load more ('
+S.auditRows.length+' of '+S.auditTotal+')</button>':'')+'</div>';
}catch(e){app.innerHTML=errBox(e);}}
function vSupport(){app.innerHTML='<h2>Help</h2><div class="card"><form data-form="support">'
+fld('Topic',inp('subject','text','','1'))+fld('Message','<textarea name="message" rows="5" required></textarea>')
+'<button>Send</button></form></div>';}
const CSV_KINDS={invoices:['invoiceNo','contactName','totalAmount','issueDate','dueDate'],
bills:['billNo','contactName','totalAmount','issueDate','dueDate'],
cheques:['chequeNo','contactName','amount','bankAccount','type','status','issueDate','dueDate'],
contacts:['name','type','phone','email']};
const CSV_EXAMPLES={
invoices:{invoiceNo:'EXAMPLE-INV-1',contactName:'ABC Traders',totalAmount:'50000',issueDate:'2026-12-24',dueDate:'2027-01-23'},
bills:{billNo:'EXAMPLE-BILL-1',contactName:'Beta Supplies',totalAmount:'30000',issueDate:'2026-12-24',dueDate:'2027-01-23'},
cheques:{chequeNo:'EXAMPLE-9001',contactName:'ABC Traders',amount:'50000',bankAccount:'12345678',type:'IN',status:'PENDING',issueDate:'2026-12-24',dueDate:'2026-12-30'},
contacts:{name:'EXAMPLE ABC Traders',type:'CUSTOMER',phone:'0771234567',email:'abc@abctraders.lk'}};
function csvCheck(kind,rows){const errs=[],good=[];
const req={invoices:['invoiceno','contactname','totalamount','issuedate','duedate'],
bills:['billno','contactname','totalamount','issuedate','duedate'],
cheques:['chequeno','contactname','amount','bankaccount','type'],
contacts:['name']}[kind]||[];
if(rows.length>1000)errs.push('Too many lines: first 1,000 only. Split the file.');
rows.slice(0,1000).forEach((raw,i)=>{const row={};
if(Object.values(raw).some(x=>String(x).trim().toUpperCase().startsWith('EXAMPLE')))return;
Object.keys(raw).forEach(k=>row[csvNorm(k)]=String(raw[k]).trim());
const g=k=>row[k]||'';
const bad=[];
req.forEach(k=>{if(!g(k))bad.push(k+' is empty');});
['issuedate','duedate'].forEach(k=>{if(g(k)&&!realDate(g(k)))
bad.push(k+' must be a real date like 2026-12-24');});
if(g('issuedate')&&g('duedate')&&realDate(g('issuedate'))&&realDate(g('duedate'))
&&g('duedate')<g('issuedate'))bad.push('due date is before date given');
const amt=g('totalamount')||g('amount');
if(amt&&!(amtParse(amt)>0))bad.push('amount must be more than 0 (commas and Rs are ok)');
if(kind==='contacts'&&g('type')
&&!['CUSTOMER','SUPPLIER','VENDOR','BOTH'].includes(g('type').toUpperCase()))
bad.push('person type must be Customer, Supplier or Both');
if(kind==='cheques'&&g('type')&&!['IN','OUT','INCOMING','OUTGOING'].includes(g('type').toUpperCase()))
bad.push('type must be IN or OUT');
if(kind==='cheques'&&g('status')&&!['PENDING','CLEARED','BOUNCED','CANCELLED','WAITING'].includes(g('status').toUpperCase()))
bad.push('status is wrong. Use Pending, Cleared, Bounced or Cancelled');
if(bad.length)errs.push('Row '+(i+2)+': '+bad.join(', '));
else good.push(row);});
return{good:good,errs:errs};}
function readFileText(file){if(file.text)return file.text();
return new Promise((res,rej)=>{const r=new FileReader();
r.onload=()=>res(String(r.result||''));r.onerror=()=>rej(new Error('File could not be read. Pick file again.'));
r.readAsText(file);});}
function vData(){const pv=S.csvPreview,adm=isAdmin(),rp=S.restorePv;
const locked=readOnly();
app.innerHTML='<h2>Backup & add old data</h2>'
+(pv?'<div class="card"><h3 style="margin-top:0">Check before adding: '+esc(kindWord(pv.kind))+'</h3>'
+'<p>'+pv.good.length+' good lines, '+pv.errs.length+' problem lines. Nothing added yet.</p>'
+(pv.errs.length?'<p class="err">'+pv.errs.slice(0,8).map(esc).join('<br>')+'</p>':'')
+pv.good.slice(0,20).map(r=>'<div class="item"><div>'+esc(Object.values(r).join(' · '))+'</div></div>').join('')
+(pv.good.length>20?'<p class="mut">…and '+(pv.good.length-20)+' more lines</p>':'')
+'<div class="actions" style="display:flex"><button class="ok" data-a="importconfirm">Add</button>'
+'<button class="ghost" data-a="importcancel">Cancel</button></div></div>':'')
+(adm?xpd('<b>Backup</b>','<p class="mut">Plain file (not locked): bank account numbers can be read by anyone with the file. Keep it safe. Includes buffer, primary bank, daily sales. Photos included only if whole file stays under 8 MB; app and file say so. Not included: history log, payment requests, help messages.</p>'
+'<button data-a="backup">Backup</button>',false)
+xpd('<b>Bring back backup</b>',
locked?'<p class="err">Business is locked or plan ended. Restore is blocked until payment is approved. See Payment plan, then come back.</p>'
+'<button class="ghost" data-a="go" data-v="billing">Billing</button>'
:'<p class="mut">First pick the file. You will see what is inside before anything changes. Restore replaces all data.</p>'
+'<form data-form="restorepick">'+fld('Backup file','<input name="file" type="file" accept="*/*" required>')
+'<button class="ghost">Check</button></form>'
+(rp?'<p><b>Inside '+esc(rp.name)+':</b> '
+esc(Object.keys(rp.counts).map(k=>k+' '+rp.counts[k]).join(' · ')||'no lists found')+'</p>'
+'<p class="mut">Business in file: '+esc((rp.backup.tenant&&rp.backup.tenant.businessName)||'unknown')
+' · made '+esc(String(rp.backup.exportedAt||'').slice(0,10))+'</p>'
+'<p class="err">Safety first: download a backup of today before restoring.</p>'
+'<button class="ghost" data-a="backup">Backup</button>'
+'<form data-form="restore">'
+fld('Type business name to confirm',inp('confirmBusinessName','text','','1'))
+fld('Your password',inp('password','password','','1'))
+'<button class="danger">Restore</button></form>'
+'<button class="ghost" data-a="restorecancel">Cancel</button>':'')
,!!rp)
:'<div class="card"><p class="mut">Backup and restore are Admin only.</p></div>')
+xpd('<b>Add from CSV file</b>','<form data-form="import">'
+fld('What are you adding?',xsel('kind',Object.keys(CSV_KINDS).map(k=>[k,kindWord(k)]),Object.keys(CSV_KINDS)[0]))
+fld('CSV file','<input name="file" type="file" accept="*/*" required>')
+'<p class="mut" id="csvsel">Tap CSV file box, pick file. It checks by itself.</p><button>Check</button></form>'
+xpd('CSV templates','<div class="row">'
+Object.keys(CSV_KINDS).map(k=>'<button class="ghost" data-a="template" data-v="'+k+'">'+'Template</button>').join('')
+'</div>',false)+'<p class="mut">Sample file has 1 EXAMPLE line. Delete it and add your lines. Dates like 2026-12-24. Amounts can have commas or Rs. Cheque type: IN = money in, OUT = money out. Cheque status: Pending, Cleared, Bounced or Cancelled (blank = Pending). Person type: Customer, Supplier or Both. Max 1,000 lines.</p><p class="mut" id="importmsg"></p>',false)
+(adm?xpd('Try with sample data','<div class="row">'
+'<button class="ghost" data-a="sampleload">Sample</button>'
+'<button class="ghost" data-a="sampledel">Delete</button></div>',false):'');}
async function importCsv(kind,rows){let ok=0;const errs=[];
if(kind==='cheques'&&!demo)await loadRefs();
const bankId=v=>{if(!v)return undefined;const banks=(S.refs&&S.refs.banks)||[];
const hit=banks.find(b=>b.id===v||String(b.accountNumber||'')===v
||String(b.bankName||'').toLowerCase()===v.toLowerCase());
if(!hit)throw new Error('Bank not found: '+v+'. Use account number or bank name.');
return hit.id;};
for(let i=0;i<rows.length;i++){const row=rows[i];
const g=k=>row[csvNorm(k)]||undefined;
const amt=k=>{const v=amtParse(g(k));return isFinite(v)?String(v):g(k);};
try{if(kind==='invoices')await R('rpc_create_invoice',{p_invoice_no:g('invoiceNo'),p_contact_name:g('contactName'),p_total_amount:amt('totalAmount'),p_issue_date:g('issueDate'),p_due_date:g('dueDate'),p_idempotency_key:uuid()});
else if(kind==='bills')await R('rpc_create_bill',{p_bill_no:g('billNo'),p_contact_name:g('contactName'),p_total_amount:amt('totalAmount'),p_issue_date:g('issueDate'),p_due_date:g('dueDate'),p_idempotency_key:uuid()});
else if(kind==='cheques'){const ty=String(g('type')||'').toUpperCase();
await R('rpc_create_cheque',{p_cheque_no:g('chequeNo'),p_contact_name:g('contactName'),p_amount:amt('amount'),p_bank_account_id:bankId(g('bankAccount')),p_type:ty==='IN'?'INCOMING':ty==='OUT'?'OUTGOING':ty,p_status:({WAITING:'PENDING'}[String(g('status')||'PENDING').toUpperCase()]||String(g('status')||'PENDING').toUpperCase()),p_issue_date:g('issueDate'),p_due_date:g('dueDate'),p_idempotency_key:uuid()});}
else await R('rpc_upsert_contact',{p_name:g('name'),p_type:({CUSTOMER:'CUSTOMER',SUPPLIER:'VENDOR',VENDOR:'VENDOR',BOTH:'BOTH'}[String(g('type')||'BOTH').toUpperCase()]),p_phone:g('phone'),p_email:g('email')});
ok++;}catch(e){errs.push('Row '+(i+2)+': '+e.message);}}
return{ok:ok,errs:errs};}
document.addEventListener('click',async e=>{
if(S.dragMoved)return;
document.querySelectorAll('.xsel.open,.partyxpd.open,.adddd.open').forEach(x=>{
if(!x.contains(e.target)){x.classList.remove('open');
const h=x.querySelector('.xpd-h');if(h)h.setAttribute('aria-expanded','false');}});
if(!e.target.closest('.entry'))
document.querySelectorAll('.entry.open').forEach(x=>x.classList.remove('open'));
const th=e.target.closest('.thumb');
if(th){const ov=document.createElement('div');ov.className='photo-overlay';
ov.innerHTML='<img alt="Photo" src="'+th.src+'"><button class="ghost" aria-label="Back to card">‹ Back</button>';
ov.onclick=()=>ov.remove();document.body.appendChild(ov);return;}
if(!e.target.closest('button,input,select,textarea,a,label')){
const en=e.target.closest('.entry');
if(en){const was=en.classList.contains('open');
document.querySelectorAll('.entry.open').forEach(x=>x.classList.remove('open'));
if(!was)en.classList.add('open');return;}}
if(S.me&&e.target.closest('#hdrclock')){const n=new Date();
S.calY=n.getFullYear();S.calM=n.getMonth();S.calDay=today();S.addFrom=false;
if(S.view==='cal'){shell();vCal();window.scrollTo({top:0,behavior:'smooth'});}else go('cal');return;}
if(S.me&&e.target.closest('#top')&&!e.target.closest('button,input,select,textarea,a,label')){
if(S.view!=='home')go('home');else window.scrollTo({top:0,behavior:'smooth'});return;}
const b=e.target.closest('[data-a]');if(!b)return;
const a=b.dataset.a,v=b.dataset.v;
if(['approve','reject','approveall','sendqueue','backup','sampleload','userrole','userlock','importconfirm','txmore','txcsv','txpdf'].includes(a)){
if(S.clickBusy)return;S.clickBusy=true;setTimeout(()=>S.clickBusy=false,1200);}
try{
if(a==='askyes'){const fn=S.askFn;S.askFn=null;
document.querySelectorAll('.inlineask').forEach(x=>x.remove());if(fn)await fn();}
else if(a==='askextra'){const fn=S.askExtra;S.askFn=null;S.askExtra=null;
document.querySelectorAll('.inlineask').forEach(x=>x.remove());if(fn)await fn();}
else if(a==='askno'){S.askFn=null;
document.querySelectorAll('.inlineask').forEach(x=>x.remove());}
else if(a==='eye'){const i=b.parentElement.querySelector('input');const show=i.type==='password';
i.type=show?'text':'password';b.setAttribute('aria-label',show?'Hide password':'Show password');
b.setAttribute('aria-pressed',show?'true':'false');b.classList.toggle('on',show);i.focus();}
else if(a==='back'){goBack(b);}
else if(a==='go'){const now=Date.now();
if(v==='home'&&S.view==='home'&&now-(S.homeTap||0)<450){
S.homeTap=0;dcClear();S.refs=null;window.scrollTo(0,0);
stampUpdated();toast('Updating…');vHome();}
else{S.homeTap=v==='home'?now:0;
if(MAIN_VIEWS.includes(v))S.addFrom=false;
if(v==='tx')txResetDefault(S);
if(v==='add'){if(S.addHold){S.addHold=false;return;}
addKind='chqOut';S.kindOpen=false;S.addScroll=true;if(S.view==='add'){shell();vAdd();return;}}
go(v);}}
else if(a==='xpd'){const x=b.closest('.xpd'),was=x.classList.contains('open');
if(!was&&x.classList.contains('acc'))x.parentElement
.querySelectorAll('.xpd.acc.open').forEach(o=>{o.classList.remove('open');
o.querySelector('.xpd-h').setAttribute('aria-expanded','false');});
x.classList.toggle('open',!was);b.setAttribute('aria-expanded',String(!was));
}
else if(a==='xopt'){const x=b.closest('.xsel'),hid=x.querySelector('input[type=hidden]');
hid.value=v;x.querySelector('.xpd-h span').textContent=b.textContent;
x.querySelectorAll('.xopt').forEach(o=>o.classList.toggle('on',o===b));
x.classList.remove('open');updateBalPrev();}
else if(a==='partyopt'){const x=b.closest('.partyxpd');
x.querySelector('[name=contactId]').value=v;
x.querySelector('.partyin').value=b.dataset.name;
x.classList.remove('open');}
else if(a==='jump'){S.jump=v;S.txFilter=v;S.txQ='';S.txIn='all';S.txStatus='all';go('tx');}
else if(a==='smartrem'){const turnOn=lsGet('cp_smart_rem')==='0';
if(!turnOn){lsSet('cp_smart_rem','0');S.notified=false;
scheduleReminders();vMore();toast('Push notifications off on this phone.');}
else{lsSet('cp_smart_rem','1');vMore();
const nn=nat();let granted=null;
if(nn&&nn.requestNotifications){nn.requestNotifications();
const check=()=>{try{return nn.notificationStatus
&&String(nn.notificationStatus()).startsWith('on');}catch(e){return false;}};
if(check())granted=true;
else{const t0=Date.now();const iv=setInterval(()=>{
if(check()){clearInterval(iv);S.notified=false;scheduleReminders();
toast('Push notifications on. 7:00 AM daily.');}
else if(Date.now()-t0>90000)clearInterval(iv);},1000);
const onBack=()=>{setTimeout(()=>{if(check()||document.hidden)return;
clearInterval(iv);lsSet('cp_smart_rem','0');S.notified=false;
scheduleReminders();if(S.view==='more')vMore();
toast('Notifications not allowed. Switch on to try again.');},700);};
window.addEventListener('focus',onBack,{once:true});}}
else if('Notification' in window){
granted=(await Notification.requestPermission())==='granted';}
else granted=true;
if(granted===true){S.notified=false;scheduleReminders();
toast('Push notifications on. 7:00 AM daily.');}
else if(granted===false){lsSet('cp_smart_rem','0');vMore();
toast('Notifications not allowed. Switch on to try again.');}}}
else if(a==='remtype'){if(!isAdmin()||readOnly()){
toast('Admin only to change.');return;}
b.classList.toggle('on');
b.setAttribute('aria-pressed',String(b.classList.contains('on')));
autoQueue(b.closest('[data-auto]'),true);}
else if(a==='caladd'){S.addDate=S.calDay;S.addFrom=true;addKind='chqOut';S.kindOpen=false;go('add');toast('Date picked: '+S.calDay);}
else if(a==='top')window.scrollTo({top:0,behavior:'smooth'});
else if(a==='auditmore')await vAudit(true);
else if(a==='sendqueue')await flushQueue(true);
else if(a==='rangeretry'){delete DC.range;vHome();}
else if(a==='deadretry'){const d=deadList(),item=d.find(x=>x.id===v);
if(item){deadSave(d.filter(x=>x!==item));
const rest=Object.assign({},item);delete rest.error;delete rest.failedAt;
if(!queuePush(rest)){deadPush(item,'Phone storage is full. Entry kept here.');
toast('Phone storage is full. Entry kept in Saved entries.');}
else await flushQueue(true);}
if(S.view==='more')vMore();}
else if(a==='deaddiscard'){const d=deadList(),item=d.find(x=>x.id===v);
if(item)askInline(b,'Discard this saved '+queueLabel(item).toLowerCase()
+'? It was never sent. This cannot be undone.',()=>{
deadSave(deadList().filter(x=>x.id!==item.id));toast('Discarded.');
if(S.view==='more')vMore();});}
else if(a==='cardshare')shareCard(v,b);
else if(a==='checkall')document.querySelectorAll('.apprcheck').forEach(c=>c.checked=true);
else if(a==='approveall'){const picks=[...document.querySelectorAll('.apprcheck:checked')];
if(!picks.length){toast('Tick at least one entry.');return;}
busy(1);let ok=0;const fails=[];
for(const c of picks){try{if(!demo)await R('rpc_approve',{p_kind:c.dataset.kind,p_id:c.dataset.v});
ok++;}catch(e){fails.push(c.dataset.kind+' '+String(c.dataset.v).slice(0,8)+': '+e.message);}}
dcClear();S.apprMsg=ok+' approved'+(fails.length?'. Could not approve '+fails.length+': '+fails.join(' | '):'.');
toast(S.apprMsg);vApprovals();}
else if(a==='restorecancel'){S.restorePv=null;vData();toast('Restore cancelled. Nothing changed.');}
else if(a==='importcancel'){S.csvPreview=null;vData();toast('Cancelled. Nothing added.');}
else if(a==='importconfirm'){const pv=S.csvPreview;if(!pv)return;busy(1);
const res=demo?{ok:pv.good.length,errs:[]}:await importCsv(pv.kind,pv.good);
S.csvPreview=null;S.refs=null;dcClear();
const msg='Added '+res.ok+', could not add '+res.errs.length
+(res.errs.length?'. '+res.errs.slice(0,5).join(' '):'');
vData();const el=$('#importmsg');if(el)el.textContent=msg;toast(msg);}
else if(a==='txsaved'){try{const f=JSON.parse(lsGet('cp_saved_filter')||'{}');S.txQ=f.q||'';S.txIn=f.in||'all';S.txStatus=f.status||'all';S.txSort=f.sort||'dateDesc';S.txFilter=f.filter||'all';}catch(e){}vTx();}
else if(a==='txclear'){S.txQ='';S.txIn='all';S.txStatus='all';S.txSort='dateDesc';S.txFilter='all';vTx();}
else if(a==='txmore'){b.disabled=true;b.textContent='Loading…';await loadTx(S.txQ||'',true);}
else if(a==='txfilter'){S.txFilter=v;txRemember();vTx();}
else if(a==='txin'){S.txIn=v;txRemember();vTx();}
else if(a==='txsort'){S.txSort=v;txRemember();vTx();}
else if(a==='txstatus'){S.txStatus=v;txRemember();vTx();}
else if(a==='qamt'){const el=document.querySelector('.bigamt');if(el){el.value=v;el.focus();updateCalc();updateBalPrev();}}
else if(a==='pref'){lsSet(v,lsGet(v)==='1'?'0':'1');applyPrefs();vMore();}
else if(a==='setedit'){S.setEdit=S.setEdit===v?null:v;vMore();
const f=document.querySelector('.setform input');if(f)f.focus();}
else if(a==='pwchange'){busy(1);S.otpEmail=S.me.user.email;
if(!demo)await authPost('/email-otp/send-verification-otp',
{email:S.otpEmail,type:'forget-password'});
toast('Password reset code sent to '+S.otpEmail);vAuth('forgot2');}
else if(a==='undo'){clearTimeout(undoTimer);const t=$('#toast');t.classList.remove('show','undo');toast('Cancelled. Nothing changed.');}
else if(a==='auth')vAuth(v);
else if(a==='histdays'){S.histDays=v==='all'?'all':Number(v);snapSave({histDays:S.histDays},1);vHome();}
else if(a==='dashreset'){try{localStorage.removeItem(dashOrderKey());localStorage.removeItem(dashStateKey());}catch(x){}S.dashState=null;S.boxClosed={};S.dashSession=false;toast('Dashboard order reset.');vMore();}
else if(a==='period'){S.boxClosed={};S.dashResetClosed=true;S.period=normTopDay(v);
S.days=S.period==='all'?90:S.period;
S.cardDays=S.cardDays||{};
['verdict','story','donext','safecard','timeline','health','risk','trend','danger','helpers','safe','graph']
.forEach(id=>S.cardDays[id]=S.period);
S.histDays=S.period==='all'?'all':S.period<=7?7:S.period<=14?14
:S.period<=30?30:90;
snapSave({days:S.days,period:S.period,histDays:S.histDays},1);vHome();}
else if(a==='carddays'){S.cardDays=S.cardDays||{};
S.cardDays[b.dataset.box]=normTopDay(v);
S.restoreScroll=window.scrollY;vHome();}
else if(a==='dashbox'){S.boxClosed=S.boxClosed||{};
S.boxClosed[v]=!S.boxClosed[v];
const st=S.dashState||dashStateLoad()||{v:6,migrated:true,custom:false};
dashStateSave({v:6,migrated:true,custom:!!st.custom,closed:S.boxClosed});
const box=b.closest('.opsec');box.classList.toggle('closed',!!S.boxClosed[v]);
b.setAttribute('aria-expanded',String(!S.boxClosed[v]));}
else if(a==='graphpt'){S.graphPt=Number(v);vHome();}
else if(a==='kind'){addKind=v;lsSet('cp_add_kind',v);S.kindOpen=false;S.photoData=null;if(v!=='invPay'){S.invDoc=null;}vAdd();}
else if(a==='invmode'){S.invMode=v;vAdd();}
else if(a==='calmove'){S.calM+=Number(v);if(S.calM<0){S.calM=11;S.calY--;}if(S.calM>11){S.calM=0;S.calY++;}vCal();}
else if(a==='calday'){S.calDay=v;const d=new Date(v+'T00:00:00Z');S.calY=d.getUTCFullYear();S.calM=d.getUTCMonth();vCal();}
else if(a==='resend'){busy(1);await authPost('/email-otp/send-verification-otp',{email:S.otpEmail,type:'email-verification'});toast('Code sent to your email.');}
else if(a==='logout'){const t0=tid(),u0=myUid();
const mine=queueMine(queueList(),t0,u0).length+queueMine(deadList(),t0,u0).length;
const doOut=async discard=>{const n=nat();
if(n&&n.cancelNotifications)try{n.cancelNotifications();}catch(x){}
if(discard)clearMyQueue(t0,u0);
if(!demo)await authPost('/sign-out',{}).catch(()=>{});
S.jwt=null;S.me=null;S.refs=null;S.notified=false;dcClear();snapClear();S.fromCache=false;S.syncing=false;S.offline=false;S.hist=[];localStorage.removeItem('cp_tenant_id');vAuth('login');};
if(mine)askInline(b,mine+' saved entr'+(mine>1?'ies':'y')
+' not sent yet. Sign out and KEEP them on this phone for your next sign-in? They will not show to another user.',
()=>doOut(false),['Sign out, discard them',()=>doOut(true)]);
else await doOut(false);}
else if(a==='update'){toast('Checking for update…');updVer=updVer||WEB_VER;updBusy=1;updMsg='Checking for update… please wait';updBar();
window.__fmUpd=(ok,msg)=>{updBusy=ok?2:0;updMsg='';updBar();toast(ok?'Update ready. Tap Refresh.':(msg||''));};
const n=nat();try{if(n&&n.checkUpdate)n.checkUpdate();else{toast('Reloading latest version…');setTimeout(()=>location.reload(),400);}}
catch(e){window.__fmUpd(0,'Update failed. Tap Check for update again.');}
setTimeout(()=>{if(updBusy===1){updBusy=0;updMsg='Still checking or failed. Check internet, tap Update now.';updBar();}},30000);}
else if(a==='updnow'){const n=nat();if(!n||!n.checkUpdate){toast('Reloading latest version\u2026');setTimeout(()=>location.reload(),400);return;}if(n&&n.checkUpdate){updBusy=1;updMsg='';updBar();
window.__fmUpd=(ok,msg)=>{updBusy=ok?2:0;updMsg=ok?'':(msg||'Update failed. Check internet, tap Update now.');updBar();};
try{n.checkUpdate();}catch(e){window.__fmUpd(0,'Update failed. Tap Update now again.');}
setTimeout(()=>{if(updBusy===1){updBusy=0;updMsg='Still downloading or failed. Check internet, tap Update now.';updBar();}},25000);}}
else if(a==='updrefresh'){try{localStorage.removeItem('cp_upd_ver');}catch(x){}
const n=nat();
if(n&&n.applyUpdate){try{if(n.applyUpdate())return;}catch(e){}}
location.reload();}
else if(a==='updlater'){lsSet('cp_upd_later',updVer+'|'+today());updBar();}
else if(a==='txpdf'||a==='txcsv'){busy(1);toast('Getting all matching entries…');
let rows=S.tx||[],capped=false;
if(!demo){const all=await fetchAllTx(5000);rows=all.rows;capped=all.capped;}
rows=sortTx(rows.map(r=>Object.assign({},r,{bankName:bankNameOf(r)}))
.concat(S.txOcc||[]),S.txSort||'dateDesc',today());
const tot=rows.reduce((x,r)=>x+(Number(r.amount||r.totalAmount||r.balanceDue)||0),0);
if(capped)toast('Very many entries: file has first 5,000. Narrow search for the rest.');
const inL=(TX_IN.find(x=>x[0]===(S.txIn||'all'))||TX_IN[0])[1];
const stL=(TX_STATUS.find(x=>x[0]===(S.txStatus||'all'))||TX_STATUS[0])[1];
const isChq=['chqIn','chqOut'].includes(S.txIn)||(rows.length&&rows.every(r=>String(r.kind||'').toLowerCase()==='cheque'));
const stPart=!S.txStatus||S.txStatus==='all'?''
:S.txStatus==='waiting'?(isChq?'Pending':'Waiting')
:S.txStatus==='pending'?'Approval-Pending':stL;
const dirPart=S.txIn==='chqOut'?'Outgoing':S.txIn==='chqIn'?'Incoming'
:isChq&&rows.length&&rows.every(r=>txDirection(r)==='OUT')?'Outgoing'
:isChq&&rows.length&&rows.every(r=>txDirection(r)==='IN')?'Incoming':'';
const showPart=S.txFilter&&S.txFilter!=='all'
?({overdue:'Overdue',today:'Today',week:'Week'}[S.txFilter]
||(/^d\d+$/.test(S.txFilter)?S.txFilter.slice(1)+'-Days':S.txFilter)):'';
const searchParts=isChq?['Cheque-Report',stPart,dirPart,today()]
:['Search',inL==='All'?'':inL,stPart,
showPart&&showPart!==stPart?showPart:'',today()];
if(a==='txcsv')saveFile(dlName(searchParts,'csv'),'text/csv',
csvMake(rows.map(r=>({Date:String(r.date||'').slice(0,10),Type:r.type||r.kind||'',Reference:txLabel(r),Contact:r.contactName||'',Bank:bankNameOf(r),Amount:r.amount||r.totalAmount||'',Status:statusLabel(r,today())}))));
else{try{await loadRefs();}catch(e){}
const soL=(TX_SORT.flatMap(g=>g[1]).find(x=>x[0]===(S.txSort||'dateDesc'))||[])[1]||'';
const filt=['Status-'+(stL==='Waiting/Pending'?'Pending':stL),
'Type-'+(inL==='All types'?'All':inL),'Bank-All banks',
'Sort-'+(S.txSort==='dueSoon'?'Due earliest':soL),
(S.txFilter&&S.txFilter!=='all'?'Show-'+S.txFilter:''),
(S.txQ?'Search-'+S.txQ:'')].filter(Boolean).join(' \u2022 ');
saveFile(dlName(searchParts,'pdf'),'application/pdf',
txReport(isChq?'Cheque Report':'Search Report',rows,filt));}}
else if(a==='reportpdf'&&S.report){try{await loadRefs();}catch(e){}
saveFile(dlName(S.report.file||[S.report.title,today()],'pdf'),'application/pdf',
S.report.rows?txReport(S.report.title,S.report.rows,S.report.filters)
:pdfMake(S.report.title,S.report.lines,Object.assign(bizPdf(),
{filters:S.report.filters})));}
else if(['history','whatsapp','chqclear','chqbounce','chqcancel','editentry','delentry','receive','paydoc','duplicate','photo','delphoto','cardpdf'].includes(a)){
const r=cardReg[b.dataset.k]||{},kind=String(r.kind||'').toLowerCase();
if(a==='history'){
const hk=['invoice','bill','cheque','bank','user','contact'].includes(kind)?kind
:(r.bankAccountId||r.fromAccountId||r.toAccountId)?'bank':'contact';
const hid=hk==='bank'&&kind==='ledger'?(r.bankAccountId||r.fromAccountId||r.toAccountId):r.id;
S.histView={kind:hk,id:hid,title:r.contactName||r.label||r.title||r.bankName||r.name||'History'};
go('history');}
else if(a==='whatsapp'){
const text='Hello '+(r.contactName||'')+', friendly reminder from '
+((S.me&&S.me.tenant.businessName)||'FlowMind')+': '+(r.label||r.title||kind)
+' '+money(r.balanceDue==null?r.amount:r.balanceDue)
+(r.dueDate?', due date '+String(r.dueDate).slice(0,10):'')+'. Please let us know. Thank you.';
let phone=r.contactPhone;
if(!phone&&S.refs){const c=S.refs.contacts.find(x=>
(r.contactId&&x.id===r.contactId)||x.name===r.contactName);
if(c)phone=c.phone;}
if(!phone){toast('No phone number for this person. Add phone in contacts first.');return;}
try{location.href=waUrl(phone,text);}catch(e){toast('WhatsApp could not open.');}}
else if(a==='photo'){if(demo){toast('Demo only. Nothing is saved.');}
else{S.photoTarget={kind:kind,id:r.id};
let inpEl=document.getElementById('cardphoto');
if(!inpEl){inpEl=document.createElement('input');inpEl.type='file';
inpEl.id='cardphoto';inpEl.accept='image/*';
inpEl.setAttribute('capture','environment');inpEl.style.display='none';
document.body.appendChild(inpEl);}
inpEl.value='';inpEl.click();}}
else if(a==='delphoto'){if(demo)toast('Demo only. Nothing is saved.');
else askInline(b,'Delete this photo?',async()=>{busy(1);
await R('rpc_delete_entry_photo',{p_kind:kind,p_entry_id:r.id});
if(S.photos)delete S.photos[photoKey(r)];toast('Photo deleted.');go(S.view,true);});}
else if(a==='cardpdf'){try{await loadRefs();}catch(e){}
const isChq=kind==='cheque';
const cardNo=r.chequeNo||r.invoiceNo||r.billNo
||String(r.label||r.title||'').replace(/^(Invoice|Bill|Cheque)\s+/i,'');
if(saveFile(dlName([kindWord(kind),cardNo,r.contactName,
String(r.dueDate||r.date||today()).slice(0,10)],'pdf'),
'application/pdf',txReport(isChq?'Cheque Report':kindWord(kind)+' Report',[r],
'Reference-'+(r.label||r.title||kind))))
toast('PDF ready to share.');}
else if(a==='receive'){S.addFrom=true;addKind='invPay';S.invMode='doc';
S.invDoc={id:r.id,no:r.label||r.title||'invoice'};
S.dup={contactId:r.contactId,contactName:r.contactName,
amount:r.balanceDue==null?r.amount:r.balanceDue};go('add');}
else if(a==='paydoc'){S.addFrom=true;addKind='billPay';
S.payDocId=r.id;S.payAmount=r.balanceDue==null?r.amount:r.balanceDue;go('add');}
else if(a==='editentry'){
if(kind==='ledger'&&['CHEQUE_CLEARANCE','CHEQUE_REVERSAL'].includes(String(r.type||'').toUpperCase())){
if(demo||!r.referenceId){toast('Edit the cheque itself, so money is not counted twice.');}
else{try{const rows=await table('cheques','tenant_id=eq.'+encodeURIComponent(tid())
+'&id=eq.'+encodeURIComponent(r.referenceId)
+'&select=id,cheque_no,contact_id,amount,issue_date,due_date,type,status,approval_status,bank_account_id,linked_invoice_id,linked_bill_id');
const c=rows&&rows[0];if(!c)throw new Error('Cheque not found.');
S.editRow={id:c.id,kind:'cheque',label:'Cheque '+c.cheque_no,chequeNo:c.cheque_no,
contactId:c.contact_id,contactName:r.contactName,amount:c.amount,
issueDate:c.issue_date,dueDate:c.due_date,type:c.type,status:c.status,
approvalStatus:c.approval_status,bankAccountId:c.bank_account_id,
linkedInvoiceId:c.linked_invoice_id,linkedBillId:c.linked_bill_id};go('edit');}
catch(e){toast(e.message);}}}
else{S.editRow=r;go('edit');}}
else if(a==='duplicate'){
const no=String(r.label||r.title||'').replace(/^(Invoice|Bill|Cheque)\s+/,'');
const bump=/\d+$/.test(no)?no.replace(/\d+$/,m=>String(Number(m)+1).padStart(m.length,'0')):'';
S.addFrom=true;addKind=kind==='invoice'?'invoice':kind==='bill'?'bill':txDirection(r)==='IN'?'chqIn':'chqOut';
S.dup={number:bump,amount:r.amount||r.totalAmount||r.balanceDue,contactId:r.contactId,
bankAccountId:r.bankAccountId||r.fromAccountId||r.toAccountId};
go('add');toast('Copy ready. Check it, then Save.');}
else if(a==='delentry'){
const staffDel=!(S.me&&S.me.user&&S.me.user.role==='ADMIN')
&&String(r.approvalStatus||'APPROVED').toUpperCase()==='APPROVED';
const clearRow=kind==='ledger'
&&['CHEQUE_CLEARANCE','CHEQUE_REVERSAL'].includes(String(r.type||'').toUpperCase());
askInline(b,'Delete this '+(clearRow?'cheque':kindWord(kind).toLowerCase())+'? '
+(staffDel?'It sends for admin approval. Nothing changes until approved. '
:'Bank balance, dashboard NET and calendar NET recalculate. '
+'Linked payment/cheque money is reversed too. History is saved.'),async()=>{
if(demo){toast('Demo only. Nothing is saved.');return;}
try{const res=await R('rpc_delete_entry',{p_kind:kind,p_id:r.id});
S.refs=null;dcClear();
toast(res&&res.approvalPending?'Sent for approval. Nothing changes until admin approves.':'Deleted');
go(S.view==='edit'?((S.hist||[]).pop()||'tx'):S.view,true);}
catch(e){toast(e.code==='NET'||e.code==='TIMEOUT'
?'No internet. Delete was NOT saved. Try again when online.':e.message);}},null,'Delete');}
else if(demo)toast('Demo only. Nothing is saved.');
else if(a==='chqcancel'){const doCancel=()=>toastUndo(
'Cancelling cheque… Tap Undo to stop.',async()=>{
try{await R('rpc_cancel_cheque',{p_id:r.id});
S.refs=null;toast('Cancelled');go(S.view,true);}
catch(e){if(e.code==='NET'||e.code==='TIMEOUT'){
queueCard('rpc_cancel_cheque',{p_id:r.id},'Cancel cheque');
toast('No internet. Saved on phone, sends later.');}
else toast(e.message);}});
if(String(r.status||'').toUpperCase()==='CLEARED')
askInline(b,'Cancel this cleared cheque? Money movement will be reversed.',doCancel);
else doCancel();}
else{const rpcName={chqclear:'rpc_clear_cheque',chqbounce:'rpc_bounce_cheque'}[a];
const word={chqclear:'Cleared',chqbounce:'Bounced'}[a];
askInline(b,'Mark this cheque as '+word.toLowerCase()+'?'
+(String(r.status||'').toUpperCase()==='CLEARED'
?' Money movement will be reversed.':''),async()=>{busy(1);
try{await R(rpcName,{p_id:r.id});S.refs=null;S.notified=false;scheduleReminders();toast(word);go(S.view,true);}
catch(e){if(e.code==='NET'||e.code==='TIMEOUT'){queueCard(rpcName,{p_id:r.id},word);toast('No internet. Saved on phone, sends later.');}
else toast(e.message);}finally{busy(0);}});}}
else if(a==='approve'||a==='reject'){busy(1);
try{if(!demo)await R(a==='approve'?'rpc_approve':'rpc_reject',{p_kind:b.dataset.kind,p_id:v});
toast(a==='approve'?'Approved':'Rejected');}
catch(e){if(e.code==='NET'||e.code==='TIMEOUT'){
queueCard(a==='approve'?'rpc_approve':'rpc_reject',{p_kind:b.dataset.kind,p_id:v},a);
toast('No internet. Saved on phone, sends later.');}
else toast(e.message);}
vApprovals();}
else if(a==='recedit'){S.recEdit=S.recEdit===v?null:v;vRecurring();}
else if(a==='addrecurring'){S.addFrom=true;addKind='recurring';S.kindOpen=false;go('add');}
else if(a==='recpause'){if(!demo)await R('rpc_recurring_update',{p_id:v,p_active:b.dataset.active==='1'});
dcClear();toast(b.dataset.active==='1'?'Recurring resumed.':'Recurring paused.');vRecurring();}
else if(a==='recgen'){
S.recBusy=S.recBusy||{};if(S.recBusy[v])return;
S.recBusy[v]=1;b.disabled=true;b.textContent='Creating…';
try{if(!demo){const r=await R('rpc_recurring_generate',
{p_template_id:v,p_idempotency_key:b.dataset.key||uuid()});
toast('Created '+(r&&r.count!=null?r.count:0)+' document(s).');}
dcClear();S.refs=null;vRecurring();}
finally{delete S.recBusy[v];if(b.isConnected)b.textContent='✓ Create';}}
else if(a==='recdel')askInline(b,'Delete this recurring? Old bills/invoices stay safe.',async()=>{
if(!demo)await R('rpc_recurring_delete',{p_id:v});dcClear();toast('Recurring deleted.');vRecurring();});
else if(a==='bankedit'){S.bankEdit=S.bankEdit&&S.bankEdit.id===v?null:S.refs.banks.find(x=>x.id===v)||null;vBanks();}
else if(a==='bankarchive')askInline(b,
'Archive this primary bank account? Primary account cannot be deleted. It will be hidden, old records stay safe, and the next account becomes primary.'+bankWarn(v).replace(/\n+/g,' '),async()=>{busy(1);
if(demo){toast('Demo only. Nothing is saved.');}
else{await R('rpc_archive_bank',{p_id:v});toast('Primary account archived.');}
S.bankEdit=null;S.refs=null;vBanks();});
else if(a==='bankdelete')askInline(b,
'Delete this bank account? No records linked: account is deleted. Records linked (cheques, payments, transfers): account is hidden instead, old records stay safe.'+bankWarn(v).replace(/\n+/g,' '),async()=>{busy(1);
if(demo){toast('Demo only. Nothing is saved.');}
else{try{const r=await R('rpc_delete_bank',{p_id:v});toast(bankDeleteMsg(r));}
catch(e){
if(!/rpc_delete_bank|schema cache|Could not find/i.test(String(e&&e.message||e)))throw e;
askInline(b,'Delete needs database update first. Hide this account now instead? Old records stay safe, but its balance will be removed from Dashboard totals.',async()=>{
await R('rpc_archive_bank',{p_id:v});toast('Bank hidden.');
S.bankEdit=null;S.refs=null;vBanks();});return;}}
S.bankEdit=null;S.refs=null;vBanks();});
else if(a==='userrole'){busy(1);const role=document.querySelector('[data-role="'+CSS.escape(v)+'"]').value;
if(!demo)await R('rpc_update_member',{p_user_id:v,p_role:role,p_locked:null,p_name:null});toast('Saved.');vUsers();}
else if(a==='userlock'){busy(1);
if(!demo)await R('rpc_update_member',{p_user_id:v,p_role:null,p_locked:b.dataset.lock==='1',p_name:null});toast('Saved');vUsers();}
else if(a==='superfilter'){S.superFilter=v;vSuper();}
else if(a==='supertoggle'){S.superOpen=S.superOpen===v?null:v;vSuper();}
else if(a==='superapprove'){const price=S.planPrice||2500;
if(Number(b.dataset.amt)!==price){toast('Amount is not the plan price ('+money(price)+'). Not approved.');return;}
askInline(b,'Approve this payment? Plan gets +30 days.',async()=>{
if(demo){toast('Demo only. Nothing is saved.');return;}
await rpc('rpc_super_approve_payment',{p_tenant_id:v,p_request_id:b.dataset.req});
toast('Approved. +30 days.');dcClear();vSuper();});}
else if(a==='superreject')askInline(b,'Reject this payment? Plan does not change. User can send again.',async()=>{
if(demo){toast('Demo only. Nothing is saved.');return;}
await rpc('rpc_super_reject_payment',{p_tenant_id:v,p_request_id:b.dataset.req});
toast('Rejected.');dcClear();vSuper();});
else if(a==='supertrial'){const inpEl=document.querySelector('[data-days="'+CSS.escape(v)+'"]');
const days=Math.round(Number(inpEl&&inpEl.value)||0);
if(days<1||days>365){toast('Days must be 1 to 365.');return;}
askInline(b,'Extend trial by '+days+' days?',async()=>{
if(demo){toast('Demo only. Nothing is saved.');return;}
await rpc('rpc_super_extend_trial',{p_tenant_id:v,p_days:days});
toast('Trial extended '+days+' days.');dcClear();vSuper();});}
else if(a==='superstop'){const stop=b.dataset.lock==='1';
askInline(b,stop?'Stop this business? Read-only, data safe. Start again any time.'
:'Start this business again?',async()=>{
if(demo){toast('Demo only. Nothing is saved.');return;}
await rpc('rpc_super_set_locked',{p_tenant_id:v,p_locked:stop});
toast(stop?'Stopped. Read-only.':'Started again.');dcClear();vSuper();});}
else if(a==='superhist'){busy(1);
if(demo){S.superHistId=v;S.superHist=[{summary:'Demo owner action',createdAt:today()}];}
else{const r=await rpc('rpc_super_history',{p_tenant_id:v});
S.superHistId=v;S.superHist=asList(r,'items');}
vSuper();}
else if(a==='userremove')askInline(b,'Remove this user from the business? Their entries stay.',async()=>{
if(!demo)await R('rpc_remove_member',{p_user_id:v});
toast('User removed.');dcClear();vUsers();});
else if(a==='userreset'){busy(1);
await authPost('/email-otp/send-verification-otp',{email:v,type:'forget-password'});
toast('Password reset code sent to '+v);}
else if(a==='backup'){busy(1);const data=demo?{demo:true}:await R('rpc_backup');
let text=JSON.stringify(data);
if(new Blob([text]).size>10*1024*1024&&data.entryPhotos&&data.entryPhotos.length){
data.entryPhotos=[];data.photos=Object.assign({},data.photos,
{included:false,excluded:true,warning:'Photos left out: backup over 10 MB.'});
text=JSON.stringify(data);
toast('Backup too big with photos. Making file without photos.');}
if(new Blob([text]).size>10*1024*1024){
toast('Backup is over 10 MB even without photos. Nothing was shared. Ask for help.');}
else if(saveFile(dlName(['Backup',today(),
String(new Date().getHours()).padStart(2,'0')
+String(new Date().getMinutes()).padStart(2,'0')],'json'),
'application/json',text)){lsSet('cp_last_backup',today());
toast(data.photos&&data.photos.excluded?data.photos.warning
:'Backup file ready. Keep it safe: bank numbers are readable in the file.'
+(data.photos&&data.photos.count?' Photos included: '+data.photos.count+'.':''));}}
else if(a==='template')saveFile(exportName(['FlowMind','Import-Template',kindWord(v)],'csv'),'text/csv',csvMake([CSV_EXAMPLES[v]],CSV_KINDS[v]));
else if(a==='sampleload'){busy(1);if(!demo)await R('rpc_sample_load');S.refs=null;toast('Sample data added.');go('home');}
else if(a==='sampledel')askInline(b,'Delete sample data? Your real data stays safe.',async()=>{busy(1);
if(!demo)await R('rpc_sample_delete');S.refs=null;toast('Sample data deleted.');go('home');});
}catch(err){toast(err.message);}finally{busy(0);}});
let formBusy=false;
document.addEventListener('submit',async e=>{e.preventDefault();
if(formBusy)return;formBusy=true;
const form=e.target,kind=form.dataset.form;
const fd=new FormData(form),g=n=>(fd.get(n)||'').toString().trim();busy(1);
try{
if(kind==='login')await doLogin(g('email'),g('password'));
else if(kind==='signup'){localStorage.setItem('cp_pending_business',JSON.stringify(
{businessName:g('businessName'),name:g('name'),currency:g('currency')||'LKR',email:g('email')}));
await authPost('/sign-up/email',{email:g('email'),password:g('password'),name:g('name')});
S.otpEmail=g('email');S.otpPass=g('password');vAuth('otp');toast('Code sent to your email.');}
else if(kind==='forgot'){S.otpEmail=g('email');
await authPost('/email-otp/send-verification-otp',{email:g('email'),type:'forget-password'});
vAuth('forgot2');toast('Reset code sent to your email.');}
else if(kind==='forgot2'){
await authPost('/email-otp/reset-password',{email:S.otpEmail,otp:g('code'),password:g('password')});
await doLogin(S.otpEmail,g('password'));}
else if(kind==='otp'){await authPost('/email-otp/verify-email',{email:S.otpEmail,otp:g('code')});
if(S.otpPass)await doLogin(S.otpEmail,S.otpPass);else vAuth('login');}
else if(kind==='entry')await submitEntry(fd,g('mode')==='again');
else if(kind==='editentry'){const r=S.editRow||{};
const amtNum=calcExpr(g('amount'));
if(!(amtNum>0))throw new Error('Amount must be more than 0. Type the amount.');
const isLedger=String(r.kind||'').toLowerCase()==='ledger';
if(!isLedger&&g('dueDate')<g('issueDate'))
throw new Error('Pay / receive date cannot be before date given.');
if(demo)toast('Demo only. Nothing is saved.');
else{const res=await R('rpc_update_entry',{p_kind:String(r.kind||'').toLowerCase(),p_id:r.id,
p_fields:isLedger?{amount:String(amtNum),date:g('date'),reason:g('reason'),
fromAccountId:g('fromAccountId')||undefined,toAccountId:g('toAccountId')||undefined}
:{number:g('number'),amount:String(amtNum),issueDate:g('issueDate'),
dueDate:g('dueDate'),bankAccountId:g('bankAccountId')||undefined,
type:g('type')||undefined}});
toast(res&&res.approvalPending?'Sent for approval. Nothing changes until admin approves.':'Saved');}
S.refs=null;dcClear();const prev=(S.hist||[]).pop()||'tx';go(prev,true);}
else if(kind==='bank'){if(demo)toast('Demo only. Nothing is saved.');
else{const buf=String(Math.max(0,Number(g('bufferAmount'))||0));
const prim=g('isPrimary')==='on'?true:undefined;
try{if(S.bankEdit)await R('rpc_update_bank',{p_id:S.bankEdit.id,p_bank_name:g('bankName'),p_account_number:g('accountNumber')||undefined,p_account_title:g('accountTitle')||undefined,p_buffer_amount:buf,p_is_primary:prim});
else await R('rpc_create_bank',{p_bank_name:g('bankName'),p_account_number:g('accountNumber')||undefined,p_account_title:g('accountTitle')||undefined,p_opening_balance:g('openingBalance')||'0',p_buffer_amount:buf,p_is_primary:prim});}
catch(e){
if(!/buffer|primary|schema cache|Could not find/i.test(String(e&&e.message||e)))throw e;
if(S.bankEdit)await R('rpc_update_bank',{p_id:S.bankEdit.id,p_bank_name:g('bankName'),p_account_number:g('accountNumber')||undefined,p_account_title:g('accountTitle')||undefined});
else await R('rpc_create_bank',{p_bank_name:g('bankName'),p_account_number:g('accountNumber')||undefined,p_account_title:g('accountTitle')||undefined,p_opening_balance:g('openingBalance')||'0'});
toast('Bank saved. Buffer/primary needs database update first.');}}
S.bankEdit=null;S.refs=null;toast('Bank saved.');vBanks();}
else if(kind==='business'){await autoSend('business',
{businessName:g('businessName'),phone:g('phone'),email:g('email'),
address:g('address'),currency:g('currency').toUpperCase(),
daily:g('dailyAverageSales')},form);}
else if(kind==='user'){if(!demo)await R('rpc_add_member',{p_email:g('email'),p_name:g('name')||undefined,p_role:g('role')||'STAFF'});
toast('User added.');vUsers();}
else if(kind==='payreq'){const price=S.planPrice||2500;
if(Number(g('amount'))!==price)throw new Error('Amount must be the plan price: '+money(price)+'.');
if((S.payPending||[]).length)throw new Error('One payment is already waiting to check. Wait for approval.');
if(Date.now()-(S.payAt||0)<60000)throw new Error('Wait a minute before sending again.');
S.payAt=Date.now();
if(!demo)await R('rpc_payment_request',{p_reference:g('reference'),p_note:g('note')||undefined,p_amount:String(price)});
toast('Sent. We will check and update your plan.');vBilling();}
else if(kind==='recedit'){const iv=Math.round(Number(g('intervalDays'))||0);
if(iv<1||iv>3650)throw new Error('Every days must be 1 to 3650.');
if(!(Number(g('amount'))>0))throw new Error('Amount must be more than 0.');
if(g('endingDate')&&g('endingDate')<g('startDate'))throw new Error('Ending date must be after start date.');
if(!demo)await R('rpc_recurring_update',{p_id:form.dataset.id,p_title:g('title'),
p_amount:g('amount'),p_interval_days:iv,p_start_date:g('startDate'),
p_ending_date:g('endingDate')||undefined});
S.recEdit=null;dcClear();toast('Recurring saved.');vRecurring();}
else if(kind==='wipe'){
if(g('confirm')!=='WIPE')throw new Error('Type WIPE exactly. Nothing was changed.');
askInline(form,'Really delete ALL entries? Banks and users stay. This cannot be undone.',
async()=>{try{
if(!demo){await authPost('/sign-in/email',{email:S.me.user.email,password:g('password')});
S.jwt=null;await getToken();
await R('rpc_wipe_data',{p_confirm:'WIPE'});}
S.refs=null;dcClear();snapClear();toast('All data deleted. Bank balances reset.');go('home',true);}
catch(e){toast(e.message);}});}
else if(kind==='deleteaccount'){
if(g('confirm')!=='DELETE')throw new Error('Type DELETE exactly. Nothing was changed.');
if(g('confirmBusinessName')!==S.me.tenant.businessName)
throw new Error('Business name is not exact. Nothing was changed.');
askInline(form,'Really delete this whole business and all its data? This cannot be undone.',
async()=>{try{
if(!demo){await authPost('/sign-in/email',{email:S.me.user.email,password:g('password')});
S.jwt=null;await getToken();
await R('rpc_delete_account',{p_confirm:'DELETE',p_confirm_business_name:g('confirmBusinessName')});}
S.me=null;S.refs=null;dcClear();snapClear();
try{localStorage.removeItem('cp_tenant_id');}catch(e){}
toast('Business deleted.');vAuth('signup');}
catch(e){toast(e.message);}});}
else if(kind==='ownerbank'){
if(!g('bankName').trim()||!g('accountName').trim()||!g('accountNumber').trim())
throw new Error('Bank, account name and account number are needed.');
if(demo)toast('Demo only. Nothing is saved.');
else{await rpc('rpc_super_save_bank',{p_bank_name:g('bankName').trim(),
p_account_name:g('accountName').trim(),p_account_number:g('accountNumber').trim(),
p_branch:g('branch').trim()||undefined});
toast('Bank details saved. Users can pay now.');dcClear();vSuper();}}
else if(kind==='support'){if(!demo)await R('rpc_support',{p_subject:g('subject'),p_message:g('message')});
toast('Message sent. Thank you.');go('more');}
else if(kind==='restorepick'){const file=fd.get('file');
if(!file||!file.size)throw new Error('Pick a backup file first.');
if(file.size>10*1024*1024)throw new Error('Backup over 10 MB restore limit. Nothing changed.');
let backup;try{backup=JSON.parse(await readFileText(file));}
catch(e){throw new Error('This is not a FlowMind backup file. Nothing changed.');}
if(!backup||backup.kind!=='flowmind-backup')
throw new Error('This is not a FlowMind backup file. Nothing changed.');
S.restorePv={backup:backup,counts:backupCounts(backup),name:file.name};
vData();window.scrollTo(0,0);toast('Check what is inside, then confirm.');}
else if(kind==='restore'){const rp=S.restorePv;
if(!rp)throw new Error('Pick and check the backup file first.');
let res=null;
if(!demo){await authPost('/sign-in/email',{email:S.me.user.email,password:g('password')});S.jwt=null;await getToken();
res=await R('rpc_restore',{p_confirm_business_name:g('confirmBusinessName'),p_backup:rp.backup});}
const inserted=Object.keys(rp.counts).map(k=>k+' '+rp.counts[k]).join(' · ');
S.restorePv=null;S.refs=null;dcClear();
toast(((res&&res.message)||'Backup brought back.')+' Put in: '+inserted);go('home',true);}
else if(kind==='import'){const file=fd.get('file');
if(!file||!file.size)throw new Error('No file picked. Tap CSV file box and pick your file.');
const rows=csvParse(await readFileText(file));
if(!rows.length)throw new Error('No lines in this file. Check the file and try again.');
const chk=csvCheck(g('kind'),rows);
S.csvPreview={kind:g('kind'),good:chk.good,errs:chk.errs};
vData();window.scrollTo(0,0);toast('Check the lines, then tap Yes, add these.');}
else if(kind==='pinset'){
if(!pinOk(g('pinnew')))throw new Error('PIN must be 4 or 6 numbers.');
if(g('pinnew')!==g('pinnew2'))throw new Error('PINs are not the same. Type again.');
await pinSet(g('pinnew'));toast('PIN set.');vMore();}
else if(kind==='pinchange'){
if(!await pinCheck(g('pinold')))throw new Error('Current PIN is wrong. Try again.');
if(!g('pinnew')){localStorage.removeItem('cp_pin');toast('PIN removed.');}
else{if(!pinOk(g('pinnew')))throw new Error('PIN must be 4 or 6 numbers.');
await pinSet(g('pinnew'));toast('PIN changed.');}
vMore();}
}catch(err){
if(['login','signup','otp','forgot','forgot2'].includes(kind))vAuth(kind==='forgot'?'login':kind,err);
else{toast(err.message);const im=$('#importmsg');if(im&&kind==='import')im.textContent=err.message;
const cs=$('#csvsel');if(cs&&kind==='import')cs.textContent=err.message;}
}finally{busy(0);formBusy=false;}});
document.addEventListener('keydown',e=>{
if(e.key!=='Enter'||!e.target.matches||!e.target.matches('input,select'))return;
if(e.target.type==='search'||e.target.type==='file'||e.target.type==='checkbox')return;
const form=e.target.closest('form');if(!form)return;
const fields=[...form.querySelectorAll('input,select,textarea')]
.filter(x=>x.type!=='hidden'&&x.type!=='file'&&!x.disabled);
const i=fields.indexOf(e.target);if(i<0)return;
e.preventDefault();
if(i<fields.length-1)fields[i+1].focus();
else if(form.requestSubmit)form.requestSubmit();});
document.addEventListener('focusin',e=>{
if(e.target.classList&&e.target.classList.contains('partyin')){
const x=e.target.closest('.partyxpd');
if(x.querySelector('.partyopts .xopt'))x.classList.add('open');}});
document.addEventListener('input',e=>{
const af=e.target.closest&&e.target.closest('[data-auto]');
if(af){if(isAdmin()&&!readOnly())autoQueue(af);return;}
if(['title','intervalDays','startDate','endingDate'].includes(e.target.name)){
const el=document.getElementById('recprev');
if(el){const g=n=>{const x=document.querySelector('[name='+n+']');return x?x.value:'';};
const next=recurringNextDates(g('startDate'),Number(g('intervalDays'))||30,g('endingDate'),5);
el.textContent=next.length?'Next dates: '+next.join(', '):'No date. Check ending date.';}
return;}
if(['paywaitamt','whatsales','whatpay'].includes(e.target.id)&&S.helpCtx){
const ctx=S.helpCtx;
if(e.target.id==='paywaitamt'){const out=document.getElementById('paywaitout');
const r=payWait(ctx.series,Number(e.target.value)||0,ctx.buffer,ctx.story&&ctx.story.bank);
if(out)out.innerHTML=r.amount?(r.yes?'<b class="good">YES</b> pay '+money(r.amount)+' today, buffer kept.'
:'<b class="bad">WAIT</b> '+(r.date?'safe date '+esc(r.date):'not safe in this period')+' for '+money(r.amount)+'.')
:'Type amount. Answer uses this period only.';}
else{const out=document.getElementById('whatout');
const r=whatIf(ctx.story,ctx.dailySales,
Number((document.getElementById('whatsales')||{}).value)||0,
Number((document.getElementById('whatpay')||{}).value)||0);
if(out)out.innerHTML='What-if period net <b class="'+(r.net<0?'bad':'good')+'">'
+(r.net<0?'−':'+')+money(Math.abs(r.net))+'</b> · END <b class="'
+(r.end<0?'bad':'good')+'">'+money(r.end)+'</b> · not saved.';}
return;}
if(e.target.classList&&e.target.classList.contains('xfilter')){
const q=e.target.value.trim().toLowerCase();
e.target.closest('.xpd-b').querySelectorAll('.xopt').forEach(o=>{
o.style.display=!q||o.textContent.toLowerCase().includes(q)?'':'none';});return;}
if(e.target.id==='superq'){S.superQ=e.target.value;
const pos=e.target.selectionStart;vSuper();
const el=document.getElementById('superq');if(el){el.focus();
try{el.setSelectionRange(pos,pos);}catch(x){}}return;}
if(e.target.id==='setfind'){S.setFind=e.target.value;
const m=settingsMatch(S.setFind);
const note=document.getElementById('setnote');
if(!S.setFind.trim()){if(S.setHit){S.setHit=null;vMore();
const i2=document.getElementById('setfind');i2.focus();}return;}
if(!m){if(note)note.hidden=false;return;}
if(note)note.hidden=true;
if(S.setHit!==m.row){
S.setHit=m.row;S.setScroll=true;vMore();
const i2=document.getElementById('setfind');i2.focus();
i2.setSelectionRange(i2.value.length,i2.value.length);}return;}
if(e.target.id==='pcq'){S.txQ=e.target.value.trim();clearTimeout(txTimer);
txTimer=setTimeout(()=>{if(S.view!=='tx')go('tx');},450);return;}
if(e.target.id==='txq'){S.txQ=e.target.value.trim();txRemember();
clearTimeout(txTimer);txTimer=setTimeout(()=>loadTx(S.txQ),300);return;}
if(e.target.classList&&e.target.classList.contains('partyin')){
const x=e.target.closest('.partyxpd'),q=e.target.value.trim().toLowerCase();
x.querySelector('[name=contactId]').value='';
const opts=x.querySelector('.partyopts');
const hits=((S.refs&&S.refs.contacts)||[])
.filter(c=>!q||String(c.name||'').toLowerCase().includes(q)).slice(0,50);
if(opts)opts.innerHTML=hits.map(c=>'<button type="button" class="xopt" data-a="partyopt" data-v="'
+esc(c.id)+'" data-name="'+esc(c.name)+'">'+esc(c.name)+'</button>').join('');
let any=hits.length>0;
x.classList.toggle('open',any&&!!q);return;}
if(e.target.classList&&(e.target.classList.contains('calcamt')
||e.target.name==='bankAccountId'||e.target.name==='fromAccountId')){
updateCalc();updateBalPrev();}});
document.addEventListener('focusout',e=>{
const af=e.target.closest&&e.target.closest('[data-auto]');
if(af&&isAdmin()&&!readOnly()&&autoPend)autoQueue(af,true);});
document.addEventListener('change',e=>{
if(e.target.classList&&e.target.classList.contains('closechk')){
let done={};try{done=JSON.parse(lsGet('cp_close_'+today())||'{}');}catch(x){}
done[e.target.dataset.v]=e.target.checked;
lsSet('cp_close_'+today(),JSON.stringify(done));
if(Object.values(done).filter(Boolean).length>=4)toast('Today close done.');
return;}
if(e.target.name==='bankAccountId'||e.target.name==='fromAccountId')updateBalPrev();});
window.addEventListener('scroll',()=>{
const tb=document.getElementById('topbtn');
if(tb)tb.hidden=!(S.me&&S.view==='tx'&&window.scrollY>600);startClock();updBar();},{passive:true});
let tStart=null;
document.addEventListener('touchstart',e=>{const t=e.changedTouches[0];
tStart={x:t.clientX,y:t.clientY,at:Date.now(),
bad:!!e.target.closest('input,select,textarea,.cal,#nav,header,.advgraph')};},{passive:true});
document.addEventListener('touchend',e=>{
if(S.dragMoved){tStart=null;return;}
if(!tStart||tStart.bad||!S.me)return;
const t=e.changedTouches[0],dx=t.clientX-tStart.x,dy=t.clientY-tStart.y,dt=Date.now()-tStart.at;
tStart=null;if(dt>700)return;
if(dy>90&&Math.abs(dx)<60&&window.scrollY<=0){
dcClear();S.refs=null;stampUpdated();toast('Updating…');go(S.view,true);return;}
if(Math.abs(dx)>80&&Math.abs(dy)<55){
const tabs=TABS.map(x=>x[0]),i=tabs.indexOf(S.view);if(i<0)return;
const n=i+(dx<0?1:-1);if(n>=0&&n<tabs.length){if(tabs[n]==='tx')txResetDefault(S);go(tabs[n]);}}},{passive:true});
function shrinkPhoto(file,cb){
const img=new Image(),url=URL.createObjectURL(file);
img.onload=()=>{URL.revokeObjectURL(url);
const scale=Math.min(1,160/Math.max(img.width,img.height));
const c=document.createElement('canvas');
c.width=Math.max(1,Math.round(img.width*scale));
c.height=Math.max(1,Math.round(img.height*scale));
c.getContext('2d').drawImage(img,0,0,c.width,c.height);
let dataUrl=c.toDataURL('image/webp',0.5),mime='image/webp';
if(!dataUrl.startsWith('data:image/webp')){dataUrl=c.toDataURL('image/jpeg',0.5);mime='image/jpeg';}
const b64=dataUrl.split(',')[1]||'';
if(b64.length>40960){toast('Photo is too big. Try another photo.');return;}
cb({b64:b64,mime:mime,dataUrl:dataUrl});};
img.onerror=()=>toast('Photo could not be opened. Try again.');
img.src=url;}
document.addEventListener('change',e=>{
if(e.target.type==='file'&&e.target.name==='file'&&e.target.files&&e.target.files[0]){
const f=e.target.files[0],form=e.target.closest('form');
const msg=$('#csvsel');if(msg)msg.textContent='Picked: '+f.name+' — checking…';
toast('Picked: '+f.name);
if(form&&form.dataset.form==='import'&&form.requestSubmit)form.requestSubmit();
return;}
if(!e.target.files||!e.target.files[0])return;
if(e.target.id==='photo'){shrinkPhoto(e.target.files[0],photo=>{
S.photoData=photo;const pv=$('#photoprev');
if(pv)pv.innerHTML='<img class="thumb" alt="Photo preview" src="'+photo.dataUrl+'">'
+'<p class="mut">Small photo. No internet? Saves on phone, sends later.</p>';});}
else if(e.target.id==='cardphoto'&&S.photoTarget){
const target=S.photoTarget;S.photoTarget=null;
shrinkPhoto(e.target.files[0],async photo=>{
const pi=photoQueueItem(target.kind,target.id,photo,tid(),myUid());
const queueIt=()=>toast(queuePush(pi)
?'No internet. Photo saved on phone, sends later.'
:'Phone storage full. Photo NOT saved.');
if(navigator.onLine===false){queueIt();return;}
try{busy(1);await uploadPhoto(target.kind,target.id,photo);
toast('Photo saved.');go(S.view,true);}
catch(err){if(err.code==='NET'||err.code==='TIMEOUT')queueIt();
else{deadPush(pi,err);toast('Photo could not send. See Settings, Saved entries.');}}
finally{busy(0);}});}});
async function pinHash(salt,pin){
try{const buf=await crypto.subtle.digest('SHA-256',
new TextEncoder().encode(salt+':'+pin));
return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');}
catch(e){let h=5381;const t=salt+':'+pin;
for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))>>>0;
return 'fnv'+h.toString(16);}}
async function pinSet(pin){const salt=uuid();
lsSet('cp_pin',JSON.stringify({salt:salt,hash:await pinHash(salt,pin)}));}
async function pinCheck(pin){try{const o=JSON.parse(lsGet('cp_pin')||'null');
return !!o&&o.hash===await pinHash(o.salt,pin);}catch(e){return false;}}
let pinTries=0;
function showPinLock(done){if(demo||!lsGet('cp_pin')){if(done)done();return;}
if(document.getElementById('pinlock'))return;
const ov=document.createElement('div');ov.id='pinlock';
ov.innerHTML='<div class="pin-card"><h2>App locked</h2>'
+'<p class="mut">Type your PIN</p>'
+'<input id="pininput" type="password" inputmode="numeric" maxlength="6" '
+'autocomplete="off" placeholder="PIN">'
+'<p class="err" id="pinerr" hidden>Wrong PIN. Try again.</p>'
+'<button id="pinunlock">Unlock</button>'
+'<button class="ghost" id="pinforgot">Logout</button></div>';
document.body.appendChild(ov);
const inpEl=ov.querySelector('#pininput');setTimeout(()=>inpEl.focus(),60);
const tryUnlock=async()=>{
if(await pinCheck(inpEl.value)){pinTries=0;ov.remove();if(done)done();}
else{pinTries++;inpEl.value='';
ov.querySelector('#pinerr').hidden=false;
ov.classList.remove('shake');void ov.offsetWidth;ov.classList.add('shake');
if(pinTries>=3){const b=ov.querySelector('#pinunlock');
b.disabled=true;b.textContent='Wait 10 seconds';
setTimeout(()=>{b.disabled=false;b.textContent='Unlock';pinTries=0;},10000);}}};
ov.querySelector('#pinunlock').onclick=tryUnlock;
inpEl.onkeydown=e=>{if(e.key==='Enter')tryUnlock();};
ov.querySelector('#pinforgot').onclick=async()=>{
try{localStorage.removeItem('cp_pin');}catch(e){}
ov.remove();
if(!demo)await authPost('/sign-out',{}).catch(()=>{});
S.jwt=null;S.me=null;dcClear();snapClear();S.fromCache=false;S.syncing=false;S.hist=[];
localStorage.removeItem('cp_tenant_id');vAuth('login');};}
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{
if(document.hidden){hiddenAt=Date.now();
const cm=nat();if(cm&&cm.flushCookies)try{cm.flushCookies();}catch(e){}}
else{updCheck();
if(S.me&&S.day&&S.day!==today()){S.day=today();dcClear();S.refs=null;
S.notified=false;scheduleReminders();go(S.view,true);}
if(S.me&&hiddenAt&&Date.now()-hiddenAt>5*60*1000)showPinLock();}
});
window.__fmBack=function(){return goBack(null);};
(async function(){applyPrefs();shell();fmBootOk();updCheck();
if(demo){const staff=new URLSearchParams(location.search).get('role')==='staff';
S.me={user:{name:staff?'Demo Staff':'Demo',email:'demo@flowmind.local',role:staff?'STAFF':'ADMIN'},
tenant:{id:'demo',businessName:'Demo Business',currency:'LKR',dailyAverageSales:'25000',reminderDays:3,reminderCheques:true,reminderBills:true,reminderInvoices:true}};S.badges={more:2,cal:3};go('home');return;}
showPinLock(async()=>{
const s=snapRead();
if(s){S.me=s.me;S.refs=s.refs||null;S.days=s.days||30;S.period=s.period||S.days;
S.fromCache=true;S.syncing=true;S.snapAt=s.at||0;
DC.dash={d:s.dash,at:s.at||0};DC.fc90={d:s.fc,at:s.at||0};
if(s.period&&s.period!=='all')DC['fc'+s.period]={d:s.fc,at:s.at||0};
if(s.hist)DC.hist={d:s.hist,at:s.at||0};S.histDays=s.histDays||30;
const dt=new Date(s.at||Date.now());
S.updated=(dt.toLocaleDateString('en-CA')===today()?''
:dt.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' ')
+dt.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
go('home');}
try{await getToken();await ensureSession();flushQueue();}
catch(e){
if(s&&(e.code==='NET'||e.code==='TIMEOUT')){
S.syncing=false;S.offline=true;shell();
toast('Offline. Showing saved data.');}
else{if(s)snapClear();S.me=null;S.fromCache=false;S.syncing=false;
dcClear();vAuth('login');}}});
})();
})();}
