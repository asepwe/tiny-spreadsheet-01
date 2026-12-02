import*as f from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const EV=[0],ED=[1],EN=[2],ER=[3],EA=[4],EM=[5],EC=[6],IE=Array.isArray,ET='#VALUE!|#DIV/0!|#NUM!|#REF!|#N/A|#NAME?|#CIRC!'.split('|'),PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5},TH=x=>{throw x};
let tk,i,cells,memo;
function P(mp){let l;if(tk[i]=='-'||tk[i]=='+')l=[tk[i++],P(7)];else l=A();for(;;){if(tk[i]=='%'&&mp<=6){i++;l=['%',l];continue}const o=tk[i],p=PR[o];if(!p||p<mp)return l;i++;l=[o,l,P(p+1)]}}
const Q=w=>/^\$?([A-Z])\$?([1-9]\d{0,2})$/.exec(w),cc=x=>x.charCodeAt(0)-64;
function A(){const t=tk[i++]||'';
if(t=='('){const e=P(0);i++;return e}
if(t[0]=='"')return['l',t.slice(1,-1).replace(/""/g,'"')];
if(/^\d/.test(t))return['l',+t];
const u=t.replace(/\$/g,'').toUpperCase();
if(tk[i]=='('){i++;const a=[];if(tk[i]!=')')for(;;){a.push(P(0));if(tk[i++]!=',')break}else i++;return['c',u,a]}
const r=Q(t);
if(r){const c=cc(r[1]),rr=+r[2];if(tk[i]==':'){i++;const r2=Q(tk[i++]||'');if(r2){const c2=cc(r2[1]),q=+r2[2];return['g',Math.min(c,c2),Math.min(rr,q),Math.max(c,c2),Math.max(rr,q)]}return['e']}return['r',c,rr]}
return u=='TRUE'?['l',true]:u=='FALSE'?['l',false]:['e']}
function N(v){const r=R(v);if(!r)return v;if(v===null)return 0;if(r===2)return v?1:0;const m=/^([+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)(\s*%)?$/.exec(v.trim());if(!m)TH(EV);return +m[1]/(m[4]?100:1)}
const J=v=>Math.trunc(N(v));
function T(v){const r=R(v);return v===null?'':r===1?v:r===2?v?'TRUE':'FALSE':v?+v.toPrecision(15)+'':'0'}
function B(v){const r=R(v);if(v===null)return false;if(!r)return v!==0;if(r===2)return v;return/^true$/i.test(v)?true:/^false$/i.test(v)?false:TH(EV)}
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
function C(a,b){if(a===null)a=[0,'',false][R(b)];if(b===null)b=[0,'',false][R(a)];const ra=R(a),rb=R(b);if(ra!==rb)return ra<rb?-1:1;if(ra===0)return a<b?-1:a>b?1:0;if(ra===1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0}return a===b?0:a?1:-1}
function G(c,r){const k=r*32+c,cell=cells[k];if(cell==null)return null;if(!IE(cell))return cell;let v=memo[k];if(v!==undefined)return v;try{v=ev(cell)}catch(e){v=IE(e)?e:EV}memo[k]=v;return v}
function X(d){return d[0]=='g'?d.slice(1):d[0]=='r'?[d[1],d[2],d[1],d[2]]:null}
function V(rc){const out=[],c1=rc[0],r1=rc[1],c2=rc[2],r2=rc[3];for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++)out.push(G(c,r));return out}
function ev(d){const t=d[0];
if(t=='l')return d[1];
if(t=='e'||t=='g')TH(t=='e'?EM:EV);
if(t=='r'||t=='c'){const v=t=='r'?G(d[1],d[2]):L(d[1],d[2]);if(IE(v))TH(v);return v}
if(d.length==2){const x=ev(d[1]);if(t=='+')return x;const y=N(x);return t=='-'?y?-y:0:y/100}
return H(t,d[1],d[2])}
function H(op,l,r){
if(op=='&')return T(ev(l))+T(ev(r));
if('=<>'.includes(op[0])){const c=C(ev(l),ev(r));return{'=':!c,'<>':!!c,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[op]}
const x=N(ev(l)),y=N(ev(r));let z={'+':x+y,'-':x-y,'*':x*y}[op];
if(z===undefined){if(op=='/'){if(!y)TH(ED);z=x/y}else{if(!x&&!y)TH(EN);if(!x&&y<0)TH(ED);z=x**y}}
if(!isFinite(z))TH(EN);return z}
function Y(vs,v,t){let cand=-1;for(const[k,c]of vs.entries()){if(c===null||IE(c)||R(c)!==R(v))continue;const q=C(c,v);if(t===0){if(q===0)return k;continue}if(t>0?q>0:q<0)break;cand=k}return cand}
function S(g,fr,fv){for(const a of g){const rc=X(a);if(rc)for(const v of V(rc))fr(v);else fv(a)}}
function AG(n,g){const ns=[];S(g,v=>{if(IE(v))TH(v);if(!R(v))ns.push(v)},a=>ns.push(N(ev(a))));
if(!'IA'.includes(n[1])){const s2=ns.reduce((a,b)=>a+b,0);if(!isFinite(s2))TH(EN);if(n[0]=='S')return s2;if(!ns.length)TH(ED);return s2/ns.length}
if(!ns.length)return 0;return n[1]=='I'?Math.min(...ns):Math.max(...ns)}
const CK=(a,lo,hi=lo)=>{if(a.length<lo||a.length>hi)TH(EV)},XR=a=>{const rc=X(a);if(!rc)TH(EV);return rc},VR=(a0,a1)=>{const v=ev(a0);if(v===null)TH(EA);return[v,XR(a1)]},SB=s=>{if(s<61||s>2958465)TH(EN);return s},YG=(vs,v,t)=>{const i=Y(vs,v,t);if(i<0)TH(EA);return i};
function L(n,g){const[a0,a1,a2,a3]=g,al=g.length;switch(n){
case'SUM':case'AVERAGE':case'MIN':case'MAX':return AG(n,g);
case'COUNT':{let cnt=0;S(g,v=>cnt+=!R(v),a=>{try{const v=ev(a);cnt+=v!==null&&(R(v)!==1||(N(v),1))}catch{}});return cnt}
case'CONCAT':{let out='';S(g,v=>{if(IE(v))TH(v);out+=T(v)},a=>out+=T(ev(a)));return out}
case'IF':{CK(g,2,3);return B(ev(a0))?ev(a1):al==3?ev(a2):false}
case'LEFT':case'RIGHT':{CK(g,1,2);const str=T(ev(a0)),cnt=al==2?J(ev(a1)):1;if(cnt<0)TH(EV);return n=='LEFT'?str.slice(0,cnt):cnt?str.slice(-cnt):''}
case'LEN':{CK(g,1);return T(ev(a0)).length}
case'DATE':{CK(g,3);const[y,m,d]=g.map(a=>J(ev(a)));if(y<1900||y>9999||d*d===Infinity)TH(EN);return SB(Date.UTC(y,m-1,d)/864e5+25569)}
case'YEAR':case'MONTH':case'DAY':{CK(g,1);const dt=new Date((SB(Math.floor(N(ev(a0))))-25569)*864e5);return dt['getUTC'+(n=='YEAR'?'FullYear':n=='MONTH'?'Month':'Date')]()+(n=='MONTH'?1:0)}
case'VLOOKUP':{CK(g,3,4);const[vv,rc]=VR(a0,a1),col=J(ev(a2)),ap=al==4?B(ev(a3)):true;if(col<1)TH(EV);if(col>rc[2]-rc[0]+1)TH(ER);return G(rc[0]+col-1,rc[1]+YG(V([rc[0],rc[1],rc[0],rc[3]]),vv,ap?1:0))}
case'INDEX':{CK(g,2,3);const rc=XR(a0),x1=rc[0],y1=rc[1],h=rc[3]-y1+1,w=rc[2]-x1+1,t1=J(ev(a1));let row=t1,col=1;if(al==3)col=J(ev(a2));else if(h==1&&w>1){row=1;col=t1}if(row<1||col<1)TH(EV);if(row>h||col>w)TH(ER);return G(x1+col-1,y1+row-1)}
case'MATCH':{CK(g,2,3);const[vv,rc]=VR(a0,a1),t=al==3?Math.sign(J(ev(a2))):1;if(rc[3]>rc[1]&&rc[2]>rc[0])TH(EA);return YG(V(rc),vv,t)+1}
default:TH(EM)}}
function RO(d,o){const t=d[0];if(t=='r')o.push(d[2]*32+d[1]);else if(t=='g'){for(let r=d[2];r<=d[4];r++)for(let c=d[1];c<=d[3];c++)o.push(r*32+c)}else for(const x of d)if(IE(x))RO(x,o)}
for(const id of f.readdirSync(I)){const p=O+'/'+id;f.mkdirSync(p,{recursive:true});cells=[];memo=[];const order=[],edges=[];
for(const line of f.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n')){if(!line)continue;const[ref,ct]=line.split('\t'),k=+ref.slice(1)*32+cc(ref[0]);if(ct[0]=='='){tk=ct.slice(1).match(/"(?:[^"]|"")*"|\d+\.?\d*|\$?[A-Za-z][\w$]*|<>|<=|>=|\S/g)||[];i=0;cells[k]=P(0);order.push([ref,k])}else cells[k]=ct[0]=="'"?ct.slice(1):ct=='TRUE'?true:ct=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(ct)?+ct:ct}
for(const[,k]of order){const o=[];RO(cells[k],o);edges[k]=o.filter(x=>IE(cells[x]))}
for(const[,k]of order){const seen=[],st=[...edges[k]];while(st.length){const x=st.pop();if(x==k){memo[k]=EC;break}if(!seen[x]){seen[x]=1;st.push(...edges[x])}}}
let out='';for(const[ref,k]of order){const v=G(k%32,(k/32)|0);out+=ref+'\t'+(IE(v)?ET[v[0]]:v===null?'0':R(v)===0?v+'':R(v)===1?'"'+v+'"':v?'TRUE':'FALSE')+'\n'}
f.writeFileSync(p+'/values.txt',out)}
