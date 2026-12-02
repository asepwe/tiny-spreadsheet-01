import{readdirSync as R,readFileSync as F,mkdirSync as M,writeFileSync as W}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),EV=E('#VALUE!'),ED=E('#DIV/0!'),EN=E('#NUM!'),ER=E('#REF!'),EA=E('#N/A'),EM=E('#NAME?'),EC=E('#CIRC!');
const isE=v=>v!==null&&typeof v=='object';
let s,i,n,cells,memo,cyc;
const sk=()=>{while(s[i]<=' ')i++};
const OPS={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function P(mp){let l=U();for(;;){sk();if(s[i]=='%'&&mp<=6){i++;l=['%',l];continue}let o=null;for(const k of['<>','<=','>=','=','<','>','&','+','-','*','/','^'])if(s.startsWith(k,i)){o=k;break}if(!o||OPS[o]<mp)return l;i+=o.length;l=['o',o,l,P(OPS[o]+1)]}}
function U(){sk();if(s[i]=='-'){i++;return['-',P(7)]}if(s[i]=='+'){i++;return['+',P(7)]}return A()}
function A(){sk();const ch=s[i];
if(ch=='('){i++;const e=P(0);sk();i++;return e}
if(ch=='"'){i++;let t='';while(i<n){if(s[i]=='"'){if(s[i+1]=='"'){t+='"';i+=2}else{i++;break}}else t+=s[i++]}return['s',t]}
if(ch>='0'&&ch<='9'){const m=/^\d+(\.\d+)?/.exec(s.slice(i));i+=m[0].length;return['n',+m[0]]}
const m=/^\$?[A-Za-z][A-Za-z0-9$]*/.exec(s.slice(i));if(!m){i++;return['e']}
const w=m[0];i+=w.length;sk();
if(s[i]=='('){i++;const a=[];sk();if(s[i]==')')i++;else for(;;){a.push(P(0));sk();if(s[i]==','){i++;continue}i++;break}return['c',w.replace(/[^A-Za-z]/g,'').toUpperCase(),a]}
const r=/^\$?([A-Z])\$?([1-9]\d{0,2})$/.exec(w);
if(r){const c=r[1].charCodeAt(0)-64,rr=+r[2];sk();if(s[i]==':'){i++;sk();const m2=/^\$?[A-Za-z][A-Za-z0-9$]*/.exec(s.slice(i));if(m2){i+=m2[0].length;const r2=/^\$?([A-Z])\$?([1-9]\d{0,2})$/.exec(m2[0]);if(r2)return['g',Math.min(c,r2[1].charCodeAt(0)-64),Math.min(rr,+r2[2]),Math.max(c,r2[1].charCodeAt(0)-64),Math.max(rr,+r2[2])]}return['e']}return['r',c,rr]}
if(/^true$/i.test(w))return['b',true];
if(/^false$/i.test(w))return['b',false];
return['e']}
function toNum(v){if(typeof v=='number')return v;if(typeof v=='boolean')return v?1:0;if(v===null)return 0;if(typeof v=='object')return v;const m=/^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(\s*%)?$/.exec(v.trim());return m?+m[1]/(m[2]?100:1):EV}
const toInt=v=>{const x=toNum(v);return isE(x)?x:Math.trunc(x)};
function toText(v){return typeof v=='string'?v:v===null?'':typeof v=='boolean'?v?'TRUE':'FALSE':v===0?'0':String(Number(v.toPrecision(15)))}
function toBool(v){return typeof v=='boolean'?v:typeof v=='number'?v!==0:v===null?false:/^true$/i.test(v)?true:/^false$/i.test(v)?false:EV}
function cmpV(a,b){if(a===null&&b===null)return 0;if(a===null)a=typeof b=='number'?0:typeof b=='string'?'':false;if(b===null)b=typeof a=='number'?0:typeof a=='string'?'':false;const ra=typeof a=='number'?0:typeof a=='string'?1:2,rb=typeof b=='number'?0:typeof b=='string'?1:2;if(ra!==rb)return ra<rb?-1:1;if(ra===0)return a<b?-1:a>b?1:0;if(ra===1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0}return a===b?0:a?1:-1}
function dfc(y,m,d){y-=m<=2?1:0;const e=Math.floor(y/400),o=y-e*400,p=m>2?m-3:m+9,q=Math.floor((153*p+2)/5)+d-1;return e*146097+o*365+Math.floor(o/4)-Math.floor(o/100)+q-719468}
function cfs(z){z=z-25569+719468;const e=Math.floor(z/146097),o=z-e*146097,t=Math.floor((o-Math.floor(o/1460)+Math.floor(o/36524)-Math.floor(o/146096))/365),q=o-(365*t+Math.floor(t/4)-Math.floor(t/100)),p=Math.floor((5*q+2)/153),d=q-Math.floor((153*p+2)/5)+1,m=p+(p<10?3:-9);return[e*400+t+(m<=2?1:0),m,d]}
function gv(c,r){const k=r*32+c,cell=cells.get(k);if(!cell)return null;if(!cell.a)return cell.v;if(cyc.has(k))return EC;if(memo.has(k))return memo.get(k);const v=ev(cell.a);memo.set(k,v);return v}
function rect(nd){return nd[0]=='r'?[nd[1],nd[2],nd[1],nd[2]]:nd[0]=='g'?[nd[1],nd[2],nd[3],nd[4]]:null}
function vals(rc){const out=[];for(let r=rc[1];r<=rc[3];r++)for(let c=rc[0];c<=rc[2];c++)out.push(gv(c,r));return out}
function ev(nd){switch(nd[0]){
case'n':case's':case'b':return nd[1];
case'e':return EM;
case'r':return gv(nd[1],nd[2]);
case'g':return EV;
case'+':return ev(nd[1]);
case'-':{const x=toNum(ev(nd[1]));return isE(x)?x:x?-x:0}
case'%':{const x=toNum(ev(nd[1]));return isE(x)?x:x/100}
case'o':return bin(nd[1],nd[2],nd[3]);
case'c':return call(nd[1],nd[2]);
}}
function bin(op,l,r){
if(op=='&'){const a=ev(l);if(isE(a))return a;const b=ev(r);return isE(b)?b:toText(a)+toText(b)}
if('=<>'.includes(op[0])){const a=ev(l);if(isE(a))return a;const b=ev(r);if(isE(b))return b;const c=cmpV(a,b);return op=='='?c===0:op=='<>'?c!==0:op=='<'?c<0:op=='>'?c>0:op=='<='?c<=0:c>=0}
const x=toNum(ev(l));if(isE(x))return x;const y=toNum(ev(r));if(isE(y))return y;let z;
if(op=='+')z=x+y;else if(op=='-')z=x-y;else if(op=='*')z=x*y;else if(op=='/'){if(y===0)return ED;z=x/y}else{if(x===0&&y===0)return EN;if(x===0&&y<0)return ED;z=Math.pow(x,y)}
return Number.isFinite(z)?z:EN}
function lk(vs,v,t){let cand=-1;for(let k=0;k<vs.length;k++){const c=vs[k];if(c===null||isE(c)||typeof c!=typeof v)continue;const q=cmpV(c,v);if(t===0){if(q===0)return k}else if(t===1){if(q>0)break;cand=k}else{if(q<0)break;cand=k}}return cand}
function agg(name,args){const ns=[];for(const a of args){const rc=rect(a);if(rc){for(const v of vals(rc)){if(isE(v))return v;if(typeof v=='number')ns.push(v)}}else{const x=toNum(ev(a));if(isE(x))return x;ns.push(x)}}
if(name=='SUM'||name=='AVERAGE'){let s2=0;for(const x of ns)s2+=x;if(!Number.isFinite(s2))return EN;return name=='SUM'?s2:ns.length?s2/ns.length:ED}
if(!ns.length)return 0;let m=ns[0];for(const x of ns)m=name=='MIN'?Math.min(m,x):Math.max(m,x);return m}
function call(name,args){switch(name){
case'SUM':case'AVERAGE':case'MIN':case'MAX':return agg(name,args);
case'COUNT':{let cnt=0;for(const a of args){const rc=rect(a);if(rc){for(const v of vals(rc))if(typeof v=='number')cnt++}else{const v=ev(a);if(isE(v))continue;if(typeof v=='number'||typeof v=='boolean')cnt++;else if(typeof v=='string'&&!isE(toNum(v)))cnt++}}return cnt}
case'CONCAT':{let out='';for(const a of args){const rc=rect(a);if(rc){for(const v of vals(rc)){if(isE(v))return v;out+=toText(v)}}else{const v=ev(a);if(isE(v))return v;out+=toText(v)}}return out}
case'IF':{if(args.length<2||args.length>3)return EV;const cv=ev(args[0]);if(isE(cv))return cv;const b=toBool(cv);if(isE(b))return b;return b?ev(args[1]):args.length==3?ev(args[2]):false}
case'LEFT':case'RIGHT':{if(args.length<1||args.length>2)return EV;const tv=ev(args[0]);if(isE(tv))return tv;const str=toText(tv);let cnt=1;if(args.length==2){cnt=toInt(ev(args[1]));if(isE(cnt))return cnt}if(cnt<0)return EV;return name=='LEFT'?str.slice(0,cnt):cnt>=str.length?str:str.slice(str.length-cnt)}
case'LEN':{if(args.length!=1)return EV;const v=ev(args[0]);return isE(v)?v:toText(v).length}
case'DATE':{if(args.length!=3)return EV;const p=[];for(const a of args){const t=toInt(ev(a));if(isE(t))return t;p.push(t)}const[y,m,d]=p;if(y<1900||y>9999)return EN;const tot=y*12+m-1,yy=Math.floor(tot/12),mm=tot-yy*12+1,ser=dfc(yy,mm,1)+d-1+25569;return ser<61||ser>2958465?EN:ser}
case'YEAR':case'MONTH':case'DAY':{if(args.length!=1)return EV;const x=toNum(ev(args[0]));if(isE(x))return x;const ser=Math.floor(x);if(ser<61||ser>2958465)return EN;const p=cfs(ser);return name=='YEAR'?p[0]:name=='MONTH'?p[1]:p[2]}
case'VLOOKUP':{if(args.length<3||args.length>4)return EV;const vv=ev(args[0]);if(isE(vv))return vv;if(vv===null)return EA;const rc=rect(args[1]);if(!rc)return EV;const col=toInt(ev(args[2]));if(isE(col))return col;let ap=true;if(args.length==4){const av=ev(args[3]);if(isE(av))return av;ap=toBool(av);if(isE(ap))return ap}if(col<1)return EV;if(col>rc[2]-rc[0]+1)return ER;const vs=[];for(let r=rc[1];r<=rc[3];r++)vs.push(gv(rc[0],r));const idx=lk(vs,vv,ap?1:0);return idx<0?EA:gv(rc[0]+col-1,rc[1]+idx)}
case'INDEX':{if(args.length<2||args.length>3)return EV;const rc=rect(args[0]);if(!rc)return EV;const h=rc[3]-rc[1]+1,w=rc[2]-rc[0]+1,t1=toInt(ev(args[1]));if(isE(t1))return t1;let row,col;if(args.length==2){if(h==1&&w>1){row=1;col=t1}else{row=t1;col=1}}else{row=t1;col=toInt(ev(args[2]));if(isE(col))return col}if(row<1||col<1)return EV;if(row>h||col>w)return ER;return gv(rc[0]+col-1,rc[1]+row-1)}
case'MATCH':{if(args.length<2||args.length>3)return EV;const vv=ev(args[0]);if(isE(vv))return vv;if(vv===null)return EA;const rc=rect(args[1]);if(!rc)return EV;let t=1;if(args.length==3){const ti=toInt(ev(args[2]));if(isE(ti))return ti;t=Math.sign(ti)}if(rc[3]>rc[1]&&rc[2]>rc[0])return EA;const idx=lk(vals(rc),vv,t);return idx<0?EA:idx+1}
default:return EM}}
function refsOf(nd,out){if(nd[0]=='r')out.push(nd[2]*32+nd[1]);else if(nd[0]=='g'){for(let r=nd[2];r<=nd[4];r++)for(let c=nd[1];c<=nd[3];c++)out.push(r*32+c)}else if(nd[0]=='c')nd[2].forEach(a=>refsOf(a,out));else if(nd[0]=='o'){refsOf(nd[2],out);refsOf(nd[3],out)}else if(nd[0]=='-'||nd[0]=='+'||nd[0]=='%')refsOf(nd[1],out)}
function findCyc(keys,edges){for(const k of keys){const seen=new Set(),st=[...(edges.get(k)||[])];while(st.length){const x=st.pop();if(x===k){cyc.add(k);break}if(seen.has(x))continue;seen.add(x);for(const y of edges.get(x)||[])st.push(y)}}}
function cval(ct){if(ct[0]=="'")return ct.slice(1);if(ct=='TRUE')return true;if(ct=='FALSE')return false;return /^-?\d+(\.\d+)?$/.test(ct)?+ct:ct}
function fmt(v){return isE(v)?v.e:v===null?'0':typeof v=='number'?String(v):typeof v=='boolean'?v?'TRUE':'FALSE':JSON.stringify(v)}
function evaluate(text){cells=new Map();memo=new Map();cyc=new Set();const order=[];
for(const line of text.split('\n')){if(!line)continue;const t=line.indexOf('\t'),ref=line.slice(0,t),ct=line.slice(t+1),k=+ref.slice(1)*32+ref.charCodeAt(0)-64;if(ct[0]=='='){s=ct.slice(1);i=0;n=s.length;cells.set(k,{a:P(0)});order.push([ref,k])}else cells.set(k,{v:cval(ct)})}
const edges=new Map();for(const[,k]of order){const out=[];refsOf(cells.get(k).a,out);edges.set(k,out.filter(x=>cells.get(x)&&cells.get(x).a))}
findCyc(order.map(o=>o[1]),edges);
let out='';for(const[ref,k]of order)out+=ref+'\t'+fmt(gv(k%32,Math.floor(k/32)))+'\n';return out}
for(const id of R(I).sort()){M(O+'/'+id,{recursive:true});W(O+'/'+id+'/values.txt',evaluate(F(I+'/'+id+'/workbook.txt','utf8')))}
