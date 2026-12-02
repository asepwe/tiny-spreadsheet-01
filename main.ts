import{readdirSync as R,readFileSync as F,mkdirSync as M,writeFileSync as W}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),EV=E('#VALUE!'),ED=E('#DIV/0!'),EN=E('#NUM!'),ER=E('#REF!'),EA=E('#N/A'),EM=E('#NAME?'),EC=E('#CIRC!');
const isE=v=>v!==null&&typeof v=='object';
let s,i,n,cells,memo,cyc;
const sk=()=>{while(s[i]<=' ')i++};
function P(mp){let l=U();for(;;){sk();if(s[i]=='%'&&mp<=6){i++;l=['%',l];continue}const m=/^(<>|<=|>=|=|<|>|&|\+|-|\*|\/|\^)/.exec(s.slice(i));if(!m)return l;const o=m[1],p=o=='^'?5:'*/'.includes(o)?4:'+-'.includes(o)?3:o=='&'?2:1;if(p<mp)return l;i+=o.length;l=['o',o,l,P(p+1)]}}
function U(){sk();if(s[i]=='-'){i++;return['-',P(7)]}if(s[i]=='+'){i++;return['+',P(7)]}return A()}
const Wd=()=>/^\$?[A-Za-z][A-Za-z0-9$]*/.exec(s.slice(i));
const RF=w=>/^\$?([A-Z])\$?([1-9]\d{0,2})$/.exec(w);
function A(){sk();const ch=s[i];
if(ch=='('){i++;const e=P(0);sk();i++;return e}
if(ch=='"'){i++;let t='';while(i<n){if(s[i]=='"'){if(s[i+1]=='"'){t+='"';i+=2}else{i++;break}}else t+=s[i++]}return['s',t]}
if(ch>='0'&&ch<='9'){const m=/^\d+(\.\d+)?/.exec(s.slice(i));i+=m[0].length;return['n',+m[0]]}
const m=Wd();if(!m){i++;return['e']}
const w=m[0];i+=w.length;sk();
if(s[i]=='('){i++;const a=[];sk();if(s[i]==')')i++;else for(;;){a.push(P(0));sk();if(s[i]==','){i++;continue}i++;break}return['c',w.replace(/[^A-Za-z]/g,'').toUpperCase(),a]}
const r=RF(w);
if(r){const c=r[1].charCodeAt(0)-64,rr=+r[2];sk();if(s[i]==':'){i++;sk();const m2=Wd();if(m2){i+=m2[0].length;const r2=RF(m2[0]);if(r2)return['g',Math.min(c,r2[1].charCodeAt(0)-64),Math.min(rr,+r2[2]),Math.max(c,r2[1].charCodeAt(0)-64),Math.max(rr,+r2[2])]}return['e']}return['r',c,rr]}
return /^true$/i.test(w)?['b',true]:/^false$/i.test(w)?['b',false]:['e']}
function toNum(v){if(typeof v=='number')return v;if(typeof v=='boolean')return v?1:0;if(v===null)return 0;const m=/^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(\s*%)?$/.exec(v.trim());if(!m)throw EV;return +m[1]/(m[2]?100:1)}
const toInt=v=>Math.trunc(toNum(v));
function toText(v){return typeof v=='string'?v:v===null?'':typeof v=='boolean'?v?'TRUE':'FALSE':v===0?'0':String(Number(v.toPrecision(15)))}
function toBool(v){if(typeof v=='boolean')return v;if(typeof v=='number')return v!==0;if(v===null)return false;if(/^true$/i.test(v))return true;if(/^false$/i.test(v))return false;throw EV}
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
function cmpV(a,b){if(a===null)a=rk(b)===0?0:rk(b)===1?'':false;if(b===null)b=rk(a)===0?0:rk(a)===1?'':false;const ra=rk(a),rb=rk(b);if(ra!==rb)return ra<rb?-1:1;if(ra===0)return a<b?-1:a>b?1:0;if(ra===1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0}return a===b?0:a?1:-1}
function gv(c,r){const k=r*32+c,cell=cells.get(k);if(!cell)return null;if(!cell.a)return cell.v;if(cyc.has(k))return EC;if(memo.has(k))return memo.get(k);let v;try{v=ev(cell.a)}catch(e){v=isE(e)?e:EV}memo.set(k,v);return v}
function rect(nd){return nd[0]=='r'?[nd[1],nd[2],nd[1],nd[2]]:nd[0]=='g'?[nd[1],nd[2],nd[3],nd[4]]:null}
function vals(rc){const out=[];for(let r=rc[1];r<=rc[3];r++)for(let c=rc[0];c<=rc[2];c++)out.push(gv(c,r));return out}
function ev(nd){switch(nd[0]){
case'n':case's':case'b':return nd[1];
case'e':throw EM;
case'r':{const v=gv(nd[1],nd[2]);if(isE(v))throw v;return v}
case'g':throw EV;
case'+':return ev(nd[1]);
case'-':{const x=toNum(ev(nd[1]));return x?-x:0}
case'%':return toNum(ev(nd[1]))/100;
case'o':return bin(nd[1],nd[2],nd[3]);
case'c':{const v=call(nd[1],nd[2]);if(isE(v))throw v;return v}
}}
function bin(op,l,r){
if(op=='&')return toText(ev(l))+toText(ev(r));
if('=<>'.includes(op[0])){const c=cmpV(ev(l),ev(r));return op=='='?c===0:op=='<>'?c!==0:op=='<'?c<0:op=='>'?c>0:op=='<='?c<=0:c>=0}
const x=toNum(ev(l)),y=toNum(ev(r));let z;
if(op=='+')z=x+y;else if(op=='-')z=x-y;else if(op=='*')z=x*y;else if(op=='/'){if(y===0)throw ED;z=x/y}else{if(x===0&&y===0)throw EN;if(x===0&&y<0)throw ED;z=Math.pow(x,y)}
if(!Number.isFinite(z))throw EN;return z}
function lk(vs,v,t){let cand=-1;for(let k=0;k<vs.length;k++){const c=vs[k];if(c===null||isE(c)||typeof c!=typeof v)continue;const q=cmpV(c,v);if(t===0){if(q===0)return k}else if(t===1){if(q>0)break;cand=k}else{if(q<0)break;cand=k}}return cand}
function scan(args,fr,fv){for(const a of args){const rc=rect(a);if(rc)for(const v of vals(rc))fr(v);else fv(a)}}
function agg(name,args){const ns=[];scan(args,v=>{if(isE(v))throw v;if(typeof v=='number')ns.push(v)},a=>ns.push(toNum(ev(a))));
if(name=='SUM'||name=='AVERAGE'){let s2=0;for(const x of ns)s2+=x;if(!Number.isFinite(s2))throw EN;if(name=='SUM')return s2;if(!ns.length)throw ED;return s2/ns.length}
if(!ns.length)return 0;let m=ns[0];for(const x of ns)m=name=='MIN'?Math.min(m,x):Math.max(m,x);return m}
function call(name,args){switch(name){
case'SUM':case'AVERAGE':case'MIN':case'MAX':return agg(name,args);
case'COUNT':{let cnt=0;scan(args,v=>{if(typeof v=='number')cnt++},a=>{try{const v=ev(a);if(typeof v=='number'||typeof v=='boolean')cnt++;else if(typeof v=='string'){toNum(v);cnt++}}catch{}});return cnt}
case'CONCAT':{let out='';scan(args,v=>{if(isE(v))throw v;out+=toText(v)},a=>out+=toText(ev(a)));return out}
case'IF':{if(args.length<2||args.length>3)throw EV;return toBool(ev(args[0]))?ev(args[1]):args.length==3?ev(args[2]):false}
case'LEFT':case'RIGHT':{if(args.length<1||args.length>2)throw EV;const str=toText(ev(args[0])),cnt=args.length==2?toInt(ev(args[1])):1;if(cnt<0)throw EV;return name=='LEFT'?str.slice(0,cnt):cnt>=str.length?str:str.slice(str.length-cnt)}
case'LEN':{if(args.length!=1)throw EV;return toText(ev(args[0])).length}
case'DATE':{if(args.length!=3)throw EV;const[y,m,d]=args.map(a=>toInt(ev(a)));if(y<1900||y>9999||d===Infinity||d===-Infinity)throw EN;const ser=Date.UTC(y,m-1,d)/864e5+25569;if(ser<61||ser>2958465)throw EN;return ser}
case'YEAR':case'MONTH':case'DAY':{if(args.length!=1)throw EV;const ser=Math.floor(toNum(ev(args[0])));if(ser<61||ser>2958465)throw EN;const dt=new Date((ser-25569)*864e5);return name=='YEAR'?dt.getUTCFullYear():name=='MONTH'?dt.getUTCMonth()+1:dt.getUTCDate()}
case'VLOOKUP':{if(args.length<3||args.length>4)throw EV;const vv=ev(args[0]);if(vv===null)throw EA;const rc=rect(args[1]);if(!rc)throw EV;const col=toInt(ev(args[2])),ap=args.length==4?toBool(ev(args[3])):true;if(col<1)throw EV;if(col>rc[2]-rc[0]+1)throw ER;const vs=[];for(let r=rc[1];r<=rc[3];r++)vs.push(gv(rc[0],r));const idx=lk(vs,vv,ap?1:0);if(idx<0)throw EA;return gv(rc[0]+col-1,rc[1]+idx)}
case'INDEX':{if(args.length<2||args.length>3)throw EV;const rc=rect(args[0]);if(!rc)throw EV;const h=rc[3]-rc[1]+1,w=rc[2]-rc[0]+1,t1=toInt(ev(args[1]));let row,col;if(args.length==2){if(h==1&&w>1){row=1;col=t1}else{row=t1;col=1}}else{row=t1;col=toInt(ev(args[2]))}if(row<1||col<1)throw EV;if(row>h||col>w)throw ER;return gv(rc[0]+col-1,rc[1]+row-1)}
case'MATCH':{if(args.length<2||args.length>3)throw EV;const vv=ev(args[0]);if(vv===null)throw EA;const rc=rect(args[1]);if(!rc)throw EV;const t=args.length==3?Math.sign(toInt(ev(args[2]))):1;if(rc[3]>rc[1]&&rc[2]>rc[0])throw EA;const idx=lk(vals(rc),vv,t);if(idx<0)throw EA;return idx+1}
default:throw EM}}
function refsOf(nd,o){const t=nd[0];if(t=='r')o.push(nd[2]*32+nd[1]);else if(t=='g'){for(let r=nd[2];r<=nd[4];r++)for(let c=nd[1];c<=nd[3];c++)o.push(r*32+c)}else if(t=='c')nd[2].forEach(a=>refsOf(a,o));else if(t=='o'){refsOf(nd[2],o);refsOf(nd[3],o)}else if(t=='-'||t=='+'||t=='%')refsOf(nd[1],o)}
function cval(ct){if(ct[0]=="'")return ct.slice(1);if(ct=='TRUE')return true;if(ct=='FALSE')return false;return /^-?\d+(\.\d+)?$/.test(ct)?+ct:ct}
function fmt(v){return isE(v)?v.e:v===null?'0':typeof v=='number'?String(v):typeof v=='boolean'?v?'TRUE':'FALSE':JSON.stringify(v)}
function evaluate(text){cells=new Map();memo=new Map();cyc=new Set();const order=[],edges=new Map();
for(const line of text.split('\n')){if(!line)continue;const t=line.indexOf('\t'),ref=line.slice(0,t),ct=line.slice(t+1),k=+ref.slice(1)*32+ref.charCodeAt(0)-64;if(ct[0]=='='){s=ct.slice(1);i=0;n=s.length;cells.set(k,{a:P(0)});order.push([ref,k])}else cells.set(k,{v:cval(ct)})}
for(const[,k]of order){const o=[];refsOf(cells.get(k).a,o);edges.set(k,o.filter(x=>cells.get(x)&&cells.get(x).a))}
for(const[,k]of order){const seen=new Set(),st=[...edges.get(k)];while(st.length){const x=st.pop();if(x==k){cyc.add(k);break}if(!seen.has(x)){seen.add(x);st.push(...edges.get(x))}}}
let out='';for(const[ref,k]of order)out+=ref+'\t'+fmt(gv(k%32,Math.floor(k/32)))+'\n';return out}
for(const id of R(I).sort()){M(O+'/'+id,{recursive:true});W(O+'/'+id+'/values.txt',evaluate(F(I+'/'+id+'/workbook.txt','utf8')))}
