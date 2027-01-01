'use strict';
/* SEMEL: Diagnóstico Orquestral. Cadastro da orquestra e comparação com a formação ideal */
{
// quantidade de cada instrumento por etapa, de 4 em 4 musicos: [instrumentos, voz, formacao completa, formacao simples]
const MOO=[
 ['violino',0,'1 2 4 5 7 8 9 10 12 14 15 16 18 19 20 21 22 24 25 26 27 28 28 30 30','1 2 4 5 7 8 9 10 12 14 15 16 18 19 20 21'],
 ['viola',2,'0 1 1 2 2 2 3 4 4 4 5 6 6 7 7 8 8 8 9 9 10 10 11 11 12','0 1 1 2 2 2 3 4 4 4 5 6 6 7 7 8'],
 ['violoncelo',3,'1 1 1 1 1 2 2 2 2 2 2 2 2 2 3 3 4 4 4 5 5 6 7 7 8','1 1 1 1 1 2 2 2 2 2 2 2 2 2 3 3'],
 ['flauta',0,'0 0 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 3 3 3 3 3 3 3','0 0 1 1 1 1 2 2 2 2 3 3 3 3 3 3'],
 ['oboe',0,'0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2',0],
 ['oboedamore',0,'0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1',0],
 ['coneingles',1,'0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 2',0],
 ['fagote',3,'0 0 0 0 0 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2',0],
 ['clarinete',0,'1 1 1 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2 3 3','1 1 1 1 1 1 1 2 2 2 2 2 2 2 3 3'],
 ['clarinetealto',2,'0 0 0 0 0 0 0 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2',0],
 ['clarinetebaixo',3,'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1','0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1'],
 ['saxofonesoprano',0,'0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 2 3','0 0 0 0 1 1 1 1 1 1 1 1 1 2 2 3'],
 ['saxofonealto',1,'0 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2 3 3 3 3 3','0 1 1 1 1 2 2 2 2 2 2 2 3 3 3 3'],
 ['saxofonetenor',2,'0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2','0 0 0 1 1 1 1 1 1 2 2 2 2 2 2 2'],
 ['saxofonebaritono',3,'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1','0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1'],
 ['cornet trompete',0,'0 0 0 1 1 1 1 1 2 2 2 2 3 4 4 4 5 5 5 5 5 5 5 6 6','0 0 0 1 1 1 1 1 2 2 2 2 3 4 4 4'],
 ['flugelhorn trompa',1,'0 0 1 1 1 2 2 3 3 3 3 3 3 3 4 4 4 4 4 5 6 6 6 6 6','0 0 1 1 1 2 2 3 3 3 3 3 3 3 4 4'],
 ['trombone trombonito',2,'1 1 1 1 2 2 2 2 2 2 2 3 3 3 3 3 3 4 4 4 4 4 5 5 5','1 1 1 1 2 2 2 2 2 2 2 3 3 3 3 3'],
 ['baritono eufonio',3,'0 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2','0 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2'],
 ['tuba',3,'0 0 0 0 0 0 1 1 1 1 2 2 2 2 2 3 3 3 4 4 4 5 5 5 6','0 0 0 0 0 0 1 1 1 1 2 2 2 2 2 3']],
 // primeiros violinos (soprano) de cada etapa: o restante dos violinos e contralto
 V1=['0 1 2 3 4 5 6 6 8 9 10 10 11 11 11 12 13 13 14 15 16 17 17 17 17','0 1 2 3 4 5 6 6 8 9 10 10 11 11 11 12'];
const VOZES=['Soprano 8ª Acima','Soprano','Contralto','Tenor','Baixo','Baixo 8ª Abaixo'],CVOZ=Array(6).fill('#1E6F9F'),FC=['#1F6FC4','#038B59','#E07B00'],
 TABS=[2,3].map((k,x)=>({max:x?64:100,v1:V1[x].split(' ').map(Number),l:MOO.map(m=>m[k]?m[k].split(' ').map(Number):null)})),
 NOMES=Object.fromEntries(IDS.map((i,k)=>[i,INST[k]])),famI=i=>FAM.findIndex(f=>f.g.flat().includes(NOMES[i])),
 // nas duplas, a sugestao usa o nome da formacao simplificada
 PRINC={'cornet trompete':'trompete','flugelhorn trompa':'trompa','trombone trombonito':'trombone','baritono eufonio':'eufonio'},princ=k=>PRINC[MOO[k][0]]||MOO[k][0],
 TIPO={cadastrada:['Santa Ceia','Orquestra Santa Ceia'],real:['Culto','Orquestra Culto']},OR=Object.keys(TIPO),TELAS={sim:'Simulador',cad:'Cadastrar Músicos'},
 tot=o=>soma(IDS.map(i=>+o?.[i]||0)),copia=x=>JSON.parse(JSON.stringify(x||{})),pl=(n,a,b)=>`${n} ${n==1?a:b}`,sinal=n=>n>0?'+'+n:n<0?'−'+-n:'0',junta=(a,b)=>Object.fromEntries(IDS.map(i=>[i,(+a?.[i]||0)+(+b?.[i]||0)]));
// sempre a etapa de cima: 25 musicos usam a de 28. Depois do fim da tabela, soma a ultima etapa com a do que sobrar
const etapa=n=>Math.ceil(n/4)*4,daTab=(l,n,max)=>{const e=etapa(n),r=e%max;return Math.floor(e/max)*l[max/4-1]+(r?l[r/4-1]:0)};
// tam: tamanho da orquestra usado para achar o ideal. Sem ele, vale o total de musicos que ela tem
function diagnostico(o,simples,tam){const T=TABS[simples?1:0],q=tot(o),n=tam??q,val=i=>+o[i]||0,
  linhas=MOO.map((m,k)=>{const ids=m[0].split(' '),real=soma(ids.map(val)),ideal=T.l[k]?daTab(T.l[k],n,T.max):null;return{k,ids,n:ids.map(i=>NOMES[i]).join(' / '),voz:ids[0]=='flauta'?0:ids[0]=='tuba'?5:m[1]+1,fam:famI(ids[0]),real,ideal,dif:ideal==null?null:real-ideal}}),
  fams=[0,1,2].map(f=>{const l=linhas.filter(x=>x.fam==f);return{n:FAM[f].n,c:FC[f],real:soma(l.map(x=>x.real)),ideal:soma(l.map(x=>x.ideal||0))}}),
  // no cadastro o violino e um so: ele e dividido entre soprano e contralto na proporcao da tabela, e a cada 4 sopranos 1 toca oitava acima
  vi=linhas[0],s1=daTab(T.v1,n,T.max),vs=vi.ideal?Math.round(vi.real*s1/vi.ideal):0,viol=(s,t)=>{const o=Math.floor(s/4);return[o,s-o,t-s,0,0,0]},vr=viol(vs,vi.real),vd=viol(s1,vi.ideal||0),
  vozes=VOZES.map((v,k)=>{const l=linhas.slice(1).filter(x=>x.voz==k);return{n:v,c:CVOZ[k],real:soma(l.map(x=>x.real))+vr[k],ideal:soma(l.map(x=>x.ideal||0))+vd[k]}}),
  falta=linhas.filter(x=>x.dif<0).sort((a,b)=>a.dif-b.dif),sobra=linhas.filter(x=>x.dif>0).sort((a,b)=>b.dif-a.dif);
 return{n:q,etapa:etapa(n),linhas,fams,vozes,outros:val('outros'),falta,sobra,tf:-soma(falta.map(x=>x.dif)),ts:soma(sobra.map(x=>x.dif))}}
const NVOZ='Os violinos são divididos entre soprano e contralto na proporção da tabela. A cada 4 sopranos, 1 toca a 8ª acima.';
// distribui os candidatos que vao escolher, um por um: primeiro a familia que mais precisa, depois o instrumento.
// No empate, segue todos os caminhos: min e o que vale em todos eles; quando max passa de min, e opcao da pessoa
function distribui(d,q){const fd=d.fams.map(f=>f.ideal-f.real),df=d.linhas.map(x=>x.dif==null?0:-x.dif),fm=d.linhas.map(x=>x.fam);let l=[df.map(()=>0)];
 for(let c=0;c<q;c++){const nv=new Map;for(const a of l){const f=[...fd],r=df.map((x,k)=>{f[fm[k]]-=a[k];return x-a[k]}),tem=f.map((_,i)=>r.some((x,k)=>x>0&&fm[k]==i)),mf=Math.max(...f.filter((_,i)=>tem[i]));
   f.forEach((x,i)=>{if(!tem[i]||x!=mf)return;const m=Math.max(...r.filter((_,k)=>fm[k]==i));r.forEach((y,k)=>{if(fm[k]==i&&y==m&&nv.size<2000){const b=[...a];b[k]++;nv.set(b.join(),b)}})})}if(!nv.size)break;l=[...nv.values()]}
 return df.map((_,k)=>{const v=l.map(a=>a[k]);return{min:Math.min(...v),max:Math.max(...v)}})}
self.diagnostico=diagnostico;self.distribui=distribui;

let dc='',aba='ver',qual='real',edq='cadastrada',simples=store.get('dmodo')=='s',D=null,base='',S=null;
const OC=[...OR,'candidatos'],salva=()=>ORQ.find(x=>x.igreja==dc),temO=(o,k)=>!!o?.[k]&&tot(o[k])>0,chD=()=>'dgr-'+usuario+'-'+dc,limpoD=x=>{const r={definir:+x?.definir||0};for(const k of OC)r[k]=Object.fromEntries(IDS.map(i=>[i,+x?.[k]?.[i]||0]));return r},texto=()=>JSON.stringify(limpoD(D)),mudou=()=>!!D&&texto()!=base;
function abreD(n){dc=n;store.set('dcong-'+usuario,n);D=limpoD(salva());base=texto();S=null;const s=salva();
 try{const r=JSON.parse(store.get(chD())||'null');if(r){const x=limpoD(r);D.cadastrada=x.cadastrada;D.real=x.real}}catch{}
 qual=temO(s,'real')?'real':'cadastrada';edq=temO(s,'cadastrada')&&etapas()?'real':'cadastrada';tinhaO=jaTem();if(etapas())aba='cad';else if(aba=='cad')aba='ver'}
// enquanto falta a Orquestra Culto, o cadastro segue em duas etapas
let tinhaO='';const etapas=()=>!temO(salva(),'cadastrada')||!temO(salva(),'real'),jaTem=()=>OR.map(k=>temO(salva(),k)).join();
const guardaD=()=>store.set(chD(),mudou()?texto():'');
function escolheD(){const l=IG;$('sc').innerHTML=`<div class="sh"><h2>Congregação</h2><button class="t" id="cx">Cancelar</button></div>${l.length>7?'<input id="cb" placeholder="Buscar" aria-label="Buscar congregação">':''}${l.map(i=>{const o=ORQ.find(x=>x.igreja==i[0]);return`<button class="op" data-c="${esc(i[0])}" aria-pressed="${dc==i[0]}"><span>${esc(i[0])}<small>${o&&temO(o,'cadastrada')?pl(tot(o.cadastrada),'músico cadastrado','músicos cadastrados'):'Orquestra não cadastrada'}</small></span>${OK}</button>`}).join('')}`;
 $('cx').onclick=()=>fecha('sh');if($('cb'))$('cb').oninput=e=>$('sc').querySelectorAll('.op').forEach(o=>o.hidden=!norm(o.dataset.c).includes(norm(e.target.value)));
 $('sc').querySelectorAll('.op').forEach(o=>o.onclick=()=>{abreD(o.dataset.c);fecha('sh');telaD();scrollTo(0,0)});mostraD('sh')}
const seg=(id,l,v,rot)=>`<div class="seg${l.length==2?' dois':''}" id="${id}" role="group" aria-label="${rot}">${l.map(([k,t])=>`<button type="button" data-k="${k}" aria-pressed="${k==v}">${t}</button>`).join('')}</div>`,
 vazio=(h,t,ir,b)=>`<section class="card vaz"><h2>${h}</h2><p class="m2">${t}</p><button type="button" class="p" data-ir="${ir}">${b}</button></section>`,
 semCad=()=>vazio('Orquestra não cadastrada','Cadastre quantos músicos a comum tem em cada instrumento para ver o diagnóstico.','cadastrada','Cadastrar Orquestra'),
 
 tiles=l=>`<dl class="tri">${l.map(([t,v,s])=>`<div><dt>${t}</dt><dd>${v}${s?`<small>${s}</small>`:''}</dd></div>`).join('')}</dl>`;

/* diagnostico */
// anel das familias: por fora a orquestra, por dentro o ideal
const setor=(r,R,a,b)=>{b=Math.min(b,a+.99999);const q=(R_,t)=>[100+R_*Math.sin(t*2*Math.PI),100-R_*Math.cos(t*2*Math.PI)].map(x=>x.toFixed(2)).join(' '),g=b-a>.5?1:0;return`M${q(R,a)}A${R} ${R} 0 ${g} 1 ${q(R,b)}L${q(r,b)}A${r} ${r} 0 ${g} 0 ${q(r,a)}Z`},
 fatias=(l,k)=>{const t=soma(l.map(f=>f[k]))||1;let a=0;return l.filter(f=>f[k]).map(f=>{const b=a+f[k]/t,x=[f,a,b];a=b;return x})},pcD=(v,l,k)=>Math.round(v/(soma(l.map(f=>f[k]))||1)*100);
const anel=l=>`<div class="anel"><svg viewBox="0 0 200 200" role="img" aria-label="${l.map(f=>`${f.n}: ${pcD(f.real,l,'real')}%, ideal ${pcD(f.ideal,l,'ideal')}%`).join('. ')}">${fatias(l,'real').map(([f,a,b])=>`<path d="${setor(67,96,a,b)}" fill="${f.c}"/>`).join('')}${fatias(l,'ideal').map(([f,a,b])=>`<path class="idr" d="${setor(53,62,a,b)}" fill="${f.c}"/>`).join('')}<text x="100" y="104" class="ct">${soma(l.map(f=>f.real))}</text><text x="100" y="121" class="cs">músicos</text></svg><ul>${l.map(f=>`<li><i style="background:${f.c}"></i><span>${f.n}<small>${f.real} de ${f.ideal}</small></span><b>${pcD(f.real,l,'real')}%<small>ideal ${pcD(f.ideal,l,'ideal')}%</small></b></li>`).join('')}</ul></div><p class="nota anl">Anel de fora: a orquestra. Anel de dentro: o ideal.</p>`;
// massa sonora: quantidade e porcentagem de cada voz, real e ideal
const sitN=x=>x<0?'abaixo':x?'acima':'ok',massa=l=>`<table class="cp mas"><thead><tr><th rowspan="2">Voz</th><th class="n" colspan="2">Quantidade</th><th class="n" colspan="2">Porcentagem</th></tr><tr><th class="n">Real</th><th class="n">Ideal</th><th class="n">Real</th><th class="n">Ideal</th></tr></thead><tbody>${l.map(f=>`<tr><td>${f.n}</td><td class="n"><b class="id ${sitN(f.real-f.ideal)}">${f.real}</b></td><td class="n">${f.ideal}</td><td class="n"><b>${pcD(f.real,l,'real')}%</b></td><td class="n">${pcD(f.ideal,l,'ideal')}%</td></tr>`).join('')}<tr class="f tz"><td>Total</td><td class="n">${soma(l.map(f=>f.real))}</td><td class="n">${soma(l.map(f=>f.ideal))}</td><td class="n">100%</td><td class="n">100%</td></tr></tbody></table><div class="leg">${[['ok','Igual ao ideal'],['abaixo','Falta'],['acima','Sobra']].map(([c,t])=>`<span><i class="${c}"></i>${t}</span>`).join('')}</div>`;
const ols=(l,c,v=x=>Math.abs(x.dif))=>l.length?`<ol>${l.map(x=>`<li><span>${esc(x.n)}</span><b class="id ${c}">${v(x)}</b></li>`).join('')}</ol>`:'<p class="m2">Nenhum.</p>';
const marca=x=>`<b class="id ${x.dif==null?'':x.dif>0?'acima':x.dif<0?'abaixo':'ok'}">${x.dif==null?'–':x.dif?sinal(x.dif):'Certo'}</b>`;
// a partir de quantos musicos o instrumento entra na tabela
const desde=k=>{const l=TABS[simples?1:0].l[k],i=l?l.findIndex(x=>x>0):-1;return i<0?0:4*(i+1)},zero=x=>!x.real&&!x.ideal,
 // todos os instrumentos do modo escolhido, mesmo os que ainda nao entram pela quantidade de musicos
 daFam=(d,f)=>d.linhas.filter(x=>x.fam==f&&x.ideal!=null);
const txV=v=>v.max>v.min?v.min?`${v.min} a ${v.max}`:'Opção':v.min||'';
// tabela por instrumento: a orquestra de hoje, os candidatos que ja tem instrumento, o ideal com todos eles e as vagas de quem vai escolher
const vgI=(g,x)=>txV(g.vaga(x))?`<b class="id ${g.vaga(x).min?'ok':'abaixo'}">${txV(g.vaga(x))}</b>`:'–';
function tabela(d,g){const cel=(...v)=>v.filter(x=>x!==null).map(x=>`<td class="n">${x}</td>`).join(''),c=g.ci>0,v=g.q>0,e=g.ent,sm=(l,f)=>soma(l.map(f)),mais=x=>x?'+'+x:'–';
 return`<table class="cp ct${c+v}"><thead><tr><th>Instrumento</th><th class="n">Atual</th>${c?'<th class="n">Cand.</th>':''}<th class="n">Ideal</th><th class="n">${c&&v?'Dif.':'Diferença'}</th>${v?'<th class="n">Vagas</th>':''}</tr></thead><tbody>${[0,1,2].map(f=>{const l=daFam(d,f),lt=d.linhas.filter(x=>x.fam==f),t=d.fams[f];
  return`<tr class="f"><td>${t.n}</td>${cel(t.real,c?mais(sm(lt,e)):null,t.ideal,sinal(t.real+sm(lt,e)-t.ideal),v?sm(l,x=>g.vaga(x).min)||'–':null)}</tr>${l.map(x=>`<tr${zero(x)&&!e(x)?' class="ze"':''}><td>${esc(x.n)}${zero(x)&&desde(x.k)?`<small>a partir de ${desde(x.k)}</small>`:''}</td>${cel(x.real,c?e(x)?`<b class="id ${passou(x,e(x))?'acima':'ok'}">+${e(x)}</b>`:'–':null,x.ideal??'–',zero(x)&&!e(x)?'–':marca({dif:x.dif==null?null:x.dif+e(x)}),v?vgI(g,x):null)}</tr>`).join('')}`}).join('')}${d.outros||g.entra.outros?`<tr><td>Outros</td>${cel(d.outros,c?mais(+g.entra.outros||0):null,'–','–',v?'–':null)}</tr>`:''}</tbody></table>`}
function foraT(d,g){const fora=d.linhas.filter(x=>x.ideal==null&&(x.real||g?.ent(x))),ou=d.outros||g?.entra.outros;return fora.length||ou?`${[fora.length&&juntaE(fora.map(x=>`${x.n} (${x.real+(g?.ent(x)||0)})`))+(fora.length>1?' não fazem':' não faz')+' parte da orquestra simplificada',ou&&'Outros não têm quantidade ideal'].filter(Boolean).join('. ')}. ${fora.length+(ou?1:0)>1?'Contam':'Conta'} no total de músicos.`:''}
const notaFora=(d,g)=>{const t=foraT(d,g);return t?`<p class="nota">${esc(t)}</p>`:''};
// junta a orquestra escolhida com os candidatos. O ideal e um so: o da orquestra com todos eles
function dadosO(s,k,com=1){const entra=com?s.candidatos:{},q=com?s.definir:0,ci=tot(entra),n=tot(s[k])+ci+q,d=diagnostico(s[k],simples,n),dc_=diagnostico(junta(s[k],entra),simples,n),v=distribui(dc_,q),ent=x=>soma(x.ids.map(i=>+entra[i]||0));return{d,n,ci,q,entra,ent,falta:dc_.falta,sobra:dc_.sobra,vaga:x=>v[x.k],op:v.some(x=>x.max>x.min)}}
// o candidato deixa o instrumento acima do ideal?
const passou=(x,e)=>x.real+e>(x.ideal||0),
 notaG=g=>{const c=g.ci+g.q;return[c?`Ideal para ${g.n} músicos, contando ${c==1?'o candidato':`os ${c} candidatos`}`:'',g.ci?'Candidato em verde entra onde a orquestra precisa; em vermelho, passa do ideal':'',g.q?'As vagas vão primeiro para a família e o instrumento que mais precisam':'',g.op?'Em Opção, a necessidade é igual e a pessoa escolhe':''].filter(Boolean).map(x=>x+'.').join(' ')};
function ver(){const s=salva();if(!temO(s,'cadastrada'))return semCad();const g=dadosO(s,qual),d=g.d,nc=g.ci+g.q;
 return`<section class="card fim dgr">${tiles([[TIPO[qual][1],d.n],['Candidatos',nc],['Formação Ideal',d.etapa]])}${nc?`<div><h3 class="lct">Candidatos</h3><ul class="lcd">${IDS.filter(i=>s.candidatos[i]).map(i=>`<li><span>${NOMES[i]}</span><b>${s.candidatos[i]}</b></li>`).join('')}${g.q?`<li><span>Sem instrumento</span><b>${g.q}</b></li>`:''}</ul></div>`:''}</section>
 <section class="card dgt"><h2>Instrumentos</h2>${tabela(d,g)}${notaG(g)?`<p class="nota">${notaG(g)}</p>`:''}${notaFora(d,g)}</section>
 <section class="card fim dgr"><div class="filt"><div><h3>Falta</h3>${ols(g.falta,'abaixo')}</div><div><h3>Sobra</h3>${ols(g.sobra,'acima')}</div></div></section>
 <section class="card fim dgr"><div><h2>Famílias</h2>${anel(d.fams)}</div></section>
 <section class="card fim dgr"><div><h2>Massa Sonora</h2>${massa(d.vozes)}</div>${d.linhas[0].real?`<p class="nota">${NVOZ}</p>`:''}</section>`}

/* cadastro: um botao so, que pergunta o que a pessoa quer cadastrar */
function novoCad(){const it=(k,c,t,x)=>`<button type="button" data-nv="${k}" style="--k:${c}"><i class="im"><svg class="ic" viewBox="0 0 24 24">${ICO[k]}</svg></i><span>${t}<small>${x}</small></span></button>`;
 $('sc').innerHTML=`<div class="sh"><h2>O que deseja cadastrar?</h2><button class="t" id="cx">Cancelar</button></div><div class="mop">${it('mus','#1F6FC4','Músico','Quem já faz parte da orquestra')}${it('can','#E07B00','Candidato','Quem ainda vai entrar')}</div>`;
 $('cx').onclick=()=>fecha('sh');$('sc').querySelectorAll('[data-nv]').forEach(b=>b.onclick=()=>{if(b.dataset.nv=='can')return cadCan();fecha('sh');abreCad()});mostraD('sh')}
const abreCad=()=>{edq=etapas()&&temO(salva(),'cadastrada')?'real':qual;aba='cad';telaD();scrollTo(0,0)};
// editar dados: troca ou remove um musico ou candidato
function editaD(tipo='mus',de0=''){const s=salva(),mus=tipo=='mus',de=mus?s.cadastrada:{...s.candidatos,sem:s.definir},nm=i=>i=='sem'?'Sem instrumento':i=='outros'?'Outros Instrumentos':NOMES[i],tem=[...IDS,'sem'].filter(i=>+de[i]),op=(l,v)=>l.map(([k,t])=>`<option value="${k}"${k==v?' selected':''}>${esc(t)}</option>`).join('');
 const e={de:tem.includes(de0)?de0:'',pa:'',n:1,cu:1};
 $('sc').innerHTML=`<div class="sh"><h2>Editar Dados</h2><button class="t" id="cx">Cancelar</button></div><div class="seg dois" id="edt" role="group" aria-label="O que editar">${[['mus','Músico'],['can','Candidato']].map(([k,t])=>`<button type="button" data-k="${k}" aria-pressed="${k==tipo}">${t}</button>`).join('')}</div>${tem.length?`<label class="slt"><span>Instrumento atual</span><select id="ede">${op([['','Selecionar'],...tem.map(i=>[i,`${nm(i)} (${de[i]})`])],e.de)}</select></label><label class="slt"><span>Trocar para</span><select id="epa"></select></label><div class="inst stp" id="eqt"><span>Quantidade</span><button type="button" data-x="-1" aria-label="Diminuir">−</button><b id="enq"></b><button type="button" data-x="1" aria-label="Aumentar">+</button></div>${mus?'<button type="button" class="chv" role="switch" id="ecu"><span>Toca no culto<small id="ecs"></small></span><i></i></button>':''}<p class="epv" id="epv" role="status"></p><p id="cer" class="erro" role="alert" hidden></p><button class="p vd" id="cok">Salvar Alteração</button>`:`<p class="m2 evz">${mus?'Nenhum músico cadastrado.':'Nenhum candidato cadastrado.'}</p>`}<button type="button" class="t cheio" id="etd">${mus?'Ver Todos os Músicos':'Ver Todos os Candidatos'}</button>`;
 $('cx').onclick=()=>fecha('sh');$('edt').onclick=x=>{const k=x.target.dataset.k;if(k&&k!=tipo)editaD(k)};$('etd').onclick=()=>{if(!mus)return cadCan();fecha('sh');abreCad()};
 if(tem.length){
  // quantos dos que saem tocam no culto: quem nao toca sai primeiro, a nao ser que a pessoa diga o contrario
  const cul=()=>{const c=+s.real[e.de]||0,fora=(+de[e.de]||0)-c,min=Math.max(0,e.n-fora),max=Math.min(e.n,c);return{min,max,q:e.cu?max:min}};
  const pinta=()=>{const max=+de[e.de]||1;e.n=Math.min(max,Math.max(1,e.n));$('enq').textContent=e.n;const[a,b]=$('eqt').querySelectorAll('button');a.disabled=e.n<2;b.disabled=!e.de||e.n>=max;$('eqt').hidden=max<2;
   const dest=[['','Selecionar'],...(mus?[]:[['sem','Sem instrumento']]),...IDS.map(i=>[i,nm(i)])].filter(([k])=>k!=e.de||!k);$('epa').innerHTML=op([...dest,['x',mus?'Remover da orquestra':'Remover candidato']],e.pa);if(e.pa==e.de)e.pa='';
   if(mus){const c=cul();$('ecu').hidden=!e.de||!c.max;$('ecu').disabled=c.min==c.max;$('ecu').setAttribute('aria-checked',!!c.q);$('ecs').textContent=e.n>1&&c.q?`${c.q} de ${e.n}`:`${+s.real[e.de]||0} de ${de[e.de]} tocam no culto`}
   const ok=e.de&&e.pa;$('cok').disabled=!ok;$('epv').hidden=!ok;if(ok)$('epv').innerHTML=[[e.de,-e.n],[e.pa,e.n]].filter(([i])=>i!='x').map(([i,x])=>`<span>${esc(nm(i))} <b>${+de[i]||0}</b> para <b>${(+de[i]||0)+x}</b></span>`).join('')};
  pinta();$('ede').onchange=x=>{e.de=x.target.value;e.n=1;e.cu=1;if(e.pa==e.de)e.pa='';pinta()};$('epa').onchange=x=>{e.pa=x.target.value;pinta()};$('eqt').onclick=x=>{const d=x.target.closest('[data-x]');if(d){e.n+=+d.dataset.x;pinta()}};if(mus)$('ecu').onclick=()=>{e.cu=e.cu?0:1;pinta()};
  $('cok').onclick=async()=>{const n=limpoD(s),move=(o,q)=>{o[e.de]=(+o[e.de]||0)-q;if(e.pa!='x')o[e.pa]=(+o[e.pa]||0)+q},b=$('cok');
   if(mus){move(n.cadastrada,e.n);move(n.real,cul().q)}else{const o={...n.candidatos,sem:n.definir};move(o,e.n);n.definir=o.sem;delete o.sem;n.candidatos=o}
   if(mus&&!tot(n.cadastrada)){$('cer').textContent='A orquestra não pode ficar sem nenhum músico.';$('cer').hidden=false;return}
   if(mudou()){$('cer').textContent='Há um cadastro não salvo. Salve em Cadastrar Músicos antes de editar.';$('cer').hidden=false;return}
   b.disabled=true;b.textContent='Salvando...';$('cx').disabled=true;const q=qual;await envia(n,()=>{aba='ver';qual=temO(salva(),q)?q:'cadastrada';fecha('sh');avisa(e.pa=='x'?'Removido.':'Alteração salva.')},m=>{$('cx').disabled=false;b.textContent='Salvar Alteração';b.disabled=false;$('cer').textContent=m;$('cer').hidden=false})}}
 mostraD('sh');$('sh').scrollTop=0}
// − quantidade +, usado em todos os cadastros. O numero tambem pode ser digitado
const conta=(id,t,v,sub='',cl='')=>`<div class="inst stp${cl}"><label for="q-${id}">${esc(t)}${sub?`<small>${sub}</small>`:''}</label><button type="button" data-q="${id}" data-x="-1" aria-label="Tirar ${esc(t)}"${v?'':' disabled'}>−</button><input id="q-${id}" data-d="${id}" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="0" value="${v||''}"><button type="button" data-q="${id}" data-x="1" aria-label="Colocar ${esc(t)}">+</button></div>`;
// liga os botoes e o campo. ajusta devolve o valor permitido, e avisa quando precisa. fim = a pessoa terminou de digitar
function ligaConta(raiz,le,poe,depois,ajusta=(i,v)=>v){const muda=(id,v,fim)=>{const q=raiz.querySelector('#q-'+id),n=ajusta(id,Math.max(0,v),fim);if(n===null)return;poe(id,n);q.value=n||'';q.previousElementSibling.disabled=!n;depois(id)},lido=e=>+e.target.value.replace(/\D/g,'').slice(0,3)||0;
 raiz.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)muda(b.dataset.q,le(b.dataset.q)+ +b.dataset.x,1)});
 raiz.addEventListener('input',e=>{const id=e.target.dataset.d;if(id)muda(id,lido(e),0)});
 raiz.addEventListener('change',e=>{const id=e.target.dataset.d;if(id)muda(id,lido(e),1)});
 raiz.addEventListener('keydown',e=>{if(e.key!='Enter'||!e.target.dataset?.d)return;e.preventDefault();const l=[...raiz.querySelectorAll('[data-d]')],n=l[l.indexOf(e.target)+1];n?n.focus():e.target.blur()})}
// candidatos: a pessoa diz quantos sao, e cada instrumento escolhido sai do numero dos sem instrumento
function cadCan(){const s=salva(),v=copia(s.candidatos),com=()=>soma(IDS.map(i=>+v[i]||0));let total=com()+s.definir;const foto=()=>JSON.stringify([total,IDS.map(i=>+v[i]||0)]),ini=foto();
 $('sc').innerHTML=`<div class="sh"><h2>Cadastrar Candidatos</h2><button class="t" id="cx">Cancelar</button></div><div id="dcc">${conta('total','Candidatos',total,'Quantos são ao todo',' dst')}<div class="inst stp smi"><span>Sem instrumento</span><b id="smi"></b></div>${FAM.map((f,k)=>`<h3 class="fnm">${f.n}</h3>${IDS.filter(i=>famI(i)==k).map(i=>conta(i,i=='outros'?'Outros Instrumentos':NOMES[i],v[i])).join('')}`).join('')}</div><p id="cer" class="erro" role="alert" hidden></p><button class="p vd" id="cok">Salvar</button>`;
 const pinta=()=>{$('smi').textContent=Math.max(0,total-com());$('cok').disabled=foto()==ini};pinta();
 ligaConta($('dcc'),i=>i=='total'?total:+v[i]||0,(i,x)=>{if(i=='total')total=x;else v[i]=x},pinta,(i,x,fim)=>{const c=com();
  if(i=='total'){if(x>=c)return x;if(!fim){$('cok').disabled=true;return null}avisa(`${pl(c,'candidato já tem','candidatos já têm')} instrumento. Tire o instrumento primeiro.`);return c}
  const livre=total-c+(+v[i]||0);if(x<=livre)return x;avisa(total?'Todos os candidatos já têm instrumento. Aumente o número de candidatos.':'Informe primeiro quantos são os candidatos.');return livre});$('cx').onclick=()=>fecha('sh');
 $('cok').onclick=async()=>{const b=$('cok');b.disabled=true;b.textContent='Salvando...';$('dcc').inert=$('cx').disabled=true;const a=aba,q=qual,e=edq,rasc=mudou()?copia(D):null;
  await envia({...limpoD(salva()),definir:total-com(),candidatos:v},()=>{aba=a=='cad'?'cad':'ver';qual=q;edq=e;if(rasc){D.cadastrada=rasc.cadastrada;D.real=rasc.real;guardaD()}fecha('sh');avisa('Candidatos salvos.')},m=>{$('dcc').inert=$('cx').disabled=false;b.textContent='Salvar';pinta();$('cer').textContent=m;$('cer').hidden=false})};mostraD('sh');$('sh').scrollTop=0}

/* simulador: nada do que se faz aqui muda o cadastro */
const base_=()=>salva()[qual],novoS=()=>{S={q:qual,o:copia(base_())}};
// no simulador as duplas contam juntas, como na tabela
const GR=[...MOO.map((m,k)=>({ids:m[0].split(' '),p:princ(k),k})),{ids:['outros'],p:'outros',k:-1}].map(g=>({...g,n:g.ids.map(i=>NOMES[i]).join(' / ')})),qG=(o,g)=>soma(g.ids.map(i=>+o[i]||0)),mudS=()=>GR.map(g=>[g.n,qG(S.o,g)-qG(base_(),g)]).filter(x=>x[1]),
 poeS=(p,x)=>{const g=GR.find(y=>y.p==p),i=x>0?p:g.ids.slice().sort((a,b)=>(+S.o[b]||0)-(+S.o[a]||0))[0];S.o[i]=Math.max(0,(+S.o[i]||0)+x)};
function sim(){const s=salva();if(!temO(s,'cadastrada'))return semCad();
 if(!S||S.q!=qual)novoS();const nc=tot(s.candidatos)+s.definir,d=diagnostico(S.o,simples),a=diagnostico(base_(),simples),mu=mudS();
 const era=(x,y)=>x==y?'':'antes '+y;
 return`<section class="card fim dgr"><div><div class="cbt"><h2>${TIPO[qual][1]}</h2><button type="button" class="pdf" id="spdf">Gerar PDF</button></div><p class="m2">Teste à vontade: nada aqui muda o cadastro.${nc?' Os candidatos não entram na conta.':''}</p></div>${tiles([['Músicos',d.n,era(d.n,a.n)],['Falta',d.tf,era(d.tf,a.tf)],['Sobra',d.ts,era(d.ts,a.ts)]])}${mu.length?`<div><h3 class="lct">O que mudou</h3><ul class="lcd">${mu.map(([n,x])=>`<li><span>${esc(n)}</span><b>${sinal(x)}</b></li>`).join('')}</ul></div>`:''}</section>
 ${FAM.map((f,k)=>k>2&&!S.o.outros&&!base_().outros?'':`<section class="fam"><h2>${f.n}<b>${soma(f.g.flat().map(n=>S.o[IDS[INST.indexOf(n)]]||0))}</b></h2><div class="lista">${GR.filter(g=>famI(g.p)==k&&(g.k<0||d.linhas[g.k].ideal!=null)).map(g=>{const x=d.linhas[g.k],q=qG(S.o,g);return`<div class="inst stp"><span>${esc(g.n)}<small>${!x||x.ideal==null?'sem ideal':`ideal ${x.ideal}`}</small></span><button type="button" data-p="${g.p}" data-x="-1" aria-label="Tirar ${esc(g.n)}"${q?'':' disabled'}>−</button><b class="id ${!x||x.dif==null?'':x.dif>0?'acima':x.dif<0?'abaixo':'ok'}">${q}</b><button type="button" data-p="${g.p}" data-x="1" aria-label="Colocar ${esc(g.n)}">+</button></div>`}).join('')}</div></section>`).join('')}${notaFora(d)}`}
// redesenha sem a tela pular do lugar em que a pessoa tocou
function fica(sel,f){const y=()=>$('dcorpo').querySelector(sel)?.getBoundingClientRect().top,a=y();f();telaD();const b=y();if(a!=null&&b!=null)scrollBy(0,b-a)}


/* PDF: a pessoa escolhe as orquestras e as partes */
const PDFP={fs:'Falta e Sobra',fam:'Famílias',voz:'Massa Sonora',tab:'Tabela de Instrumentos',can:'Candidatos e Vagas'};
function opcoesPDF(){const si=aba=='sim'&&!!S,s=si?{real:copia(S.o),candidatos:{},definir:0}:salva(),rs=si?['real']:OR.filter(k=>temO(s,k));if(si&&!tot(S.o))return avisa('A simulação está sem nenhum músico.');let on;try{on=JSON.parse(store.get('dpdf')||'null')}catch{}on={cadastrada:1,real:1,...Object.fromEntries(Object.keys(PDFP).map(k=>[k,1])),...on};
 if(!si&&mudou())avisa('Há um cadastro não salvo. O PDF sai com os dados já salvos.');
 const padrao=limpo(`${si?'Simulação Orquestral':`Diagnóstico Orquestral - ${dc}`} - ${br(hoje()).replace(/\//g,'-')}`),ch=(k,t)=>`<button type="button" class="chv" role="switch" data-k="${k}" aria-checked="${!!on[k]}"><span>${t}</span><i></i></button>`;
 $('sc').innerHTML=`<div class="sh"><h2>Gerar PDF</h2><button class="t" id="cx">Cancelar</button></div><p class="dica">Modo Orquestra ${simples?'Simplificada':'Completa'}. ${si?'O PDF é só da simulação, sem o nome da comum. ':''}Escolha o que deve aparecer.</p><div class="dop">${si?'':`<span class="rot">Orquestras</span>${rs.map(k=>ch(k,TIPO[k][1])).join('')}`}<span class="rot">Conteúdo</span>${Object.entries(PDFP).filter(([k])=>!si||k!='can').map(([k,t])=>ch(k,t)).join('')}</div><label for="np"><span>Nome do Arquivo</span></label><textarea id="np" rows="2" maxlength="120" enterkeyhint="done">${esc(padrao)}</textarea><button class="p vm" id="gp">Gerar PDF</button>`;
 const pode=()=>$('gp').disabled=!(si||rs.some(k=>on[k]))||!Object.keys(PDFP).some(k=>on[k]&&k!='can');pode();
 $('sc').querySelectorAll('.chv').forEach(b=>b.onclick=()=>{const k=b.dataset.k;on[k]=on[k]?0:1;b.setAttribute('aria-checked',!!on[k]);store.set('dpdf',JSON.stringify(on));pode()});
 $('cx').onclick=()=>fecha('sh');$('np').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();e.target.blur()}};
 $('gp').onclick=async()=>{const n=(limpo($('np').value)||padrao)+'.pdf';$('gp').disabled=true;try{await carregaPDF();entrega(fazPDFD(s,si?rs:rs.filter(k=>on[k]),on,si),n)}catch(e){console.error(e);avisa('Não foi possível gerar o PDF. Tente de novo.')}fecha('sh')};mostraD('sh')}
function fazPDFD(s,rs,on,si){const ig=IG.find(i=>i[0]==dc)||[dc,'',''],f=si?folha('Simulação Orquestral','Estudo de formação com base no MOO (Manual de Orientação Orquestral)'):folha('Diagnóstico Orquestral',[ccb(dc),rot2('Setor',ig[1]),rot2('Regional',ig[2])].filter(Boolean).join(', ')),{d,L,W,S,pt}=f,FIM=284,CZ=[212,217,226],FF=FC.map(rgbH),
  lt=t=>lim(String(t).replace(/−/g,'-').replace(/–/g,'-')),
  // texto que diminui ate caber na largura
  tx=(t,x,y,z,c=pt,b=0,al='left',w=0)=>{S(z,c,b);t=lt(t);while(w&&z>5.5&&d.getTextWidth(t)>w)d.setFontSize(z-=.25);d.text(t,x,y,{align:al})},
  linha=(x,y,w)=>d.setDrawColor(...CZ).setLineWidth(.2).line(x,y,x+w,y),tit=(t,X,Y)=>tx(t,X,Y+3.4,10.5,AZUL,1),
  faixa=(t,v,y)=>{d.setFillColor(...AZUL);d.roundedRect(L,y,W,8.5,1.4,1.4,'F');tx(t,L+4,y+5.8,11,[255,255,255],1);tx(v,L+W-4,y+5.8,9.5,[255,255,255],0,'right');return y+13};
 let nova=0;const pag=()=>{if(nova++){d.addPage();return 16}const l=si?[['Músicos',String(tot(s.real))],['Formação Ideal',String(etapa(tot(s.real)))],['Modo','Orquestra '+(simples?'Simplificada':'Completa')]]:[...OR.filter(k=>temO(s,k)).map(k=>[TIPO[k][1],pl(tot(s[k]),'músico','músicos')]),['Modo','Orquestra '+(simples?'Simplificada':'Completa')],['Candidatos',String(tot(s.candidatos)+s.definir)],['Base','Tabelas do MOO']];return f.dados(l,37)+2};
 const duasL=(t,a,b,o)=>({h:z=>(t?6:0)+5.5+Math.max(1,a.l.length,b.l.length)*4.8*z+(o?4.5:0),d:(X,w,Y,z)=>{const y0=Y;if(t){tit(t,X,Y);Y+=6}const q=w/2-3,lado=(x,g)=>{tx(g.t,x,Y+3.2,9,AZUL,1);if(!g.l.length)tx('Nenhum',x,Y+3.5+4.8*z,8.5,[90,100,112]);g.l.forEach(([n,v],i)=>{const y=Y+3.5+(i+1)*4.8*z;tx(`${i+1}. ${n}`,x,y,8.5,pt,0,'left',q-(v?g.t=='Pode entrar'?10:6:1));if(v)tx(v,x+q,y,8.5,g.c,1,'right')})};lado(X,a);lado(X+w/2+3,b);const e=Y+5.5+Math.max(1,a.l.length,b.l.length)*4.8*z;d.setDrawColor(176,188,204).setLineWidth(.2).line(X+w/2,Y+.5,X+w/2,e-1);if(o)tx(o,X,e+2.8,7.5,[70,84,106],0,'left',w)}}),
  fatP=(X,Y,r,R,a,b,c)=>{const n=Math.max(2,Math.ceil((b-a)*90)),q=(k,t)=>[X+k*Math.sin(t*2*Math.PI),Y-k*Math.cos(t*2*Math.PI)],l=[];for(let i=0;i<=n;i++)l.push(q(R,a+(b-a)*i/n));for(let i=n;i>=0;i--)l.push(q(r,a+(b-a)*i/n));d.setFillColor(...c);d.lines(l.slice(1).map((p,i)=>[p[0]-l[i][0],p[1]-l[i][1]]),l[0][0],l[0][1],[1,1],'F',true)},
  claro=c=>c.map(x=>Math.round(x+(255-x)*.5)),
  anelP=l=>({h:z=>8+36*z+4,d:(X,w,Y,z)=>{tit('Famílias',X,Y);const R=Math.min(18*z,(w-45)/2),cx=X+R+1,cy=Y+8+18*z;fatias(l,'real').forEach(([f,a,b])=>fatP(cx,cy,R*.7,R,a,b,rgbH(f.c)));fatias(l,'ideal').forEach(([f,a,b])=>fatP(cx,cy,R*.55,R*.645,a,b,claro(rgbH(f.c))));d.setDrawColor(255,255,255).setLineWidth(.5);for(const[k,r1,r2]of[['real',.7,1],['ideal',.55,.645]]){const q=fatias(l,k);if(q.length>1)q.forEach(([,a])=>{const s_=Math.sin(a*2*Math.PI),c_=Math.cos(a*2*Math.PI);d.line(cx+R*r1*s_,cy-R*r1*c_,cx+R*r2*s_,cy-R*r2*c_)})}
   tx(soma(l.map(f=>f.real)),cx,cy+1.2,13*z,AZUL,1,'center');tx('músicos',cx,cy+4.6*z,7.5,[70,84,106],0,'center');const x0=cx+R+6,x1=X+w;l.forEach((f,i)=>{const y=cy+(i-1)*10.5*z;d.setFillColor(...rgbH(f.c));d.roundedRect(x0,y-2.4,2.8,2.8,.6,.6,'F');tx(f.n,x0+4.6,y,9,pt,1);tx(`${f.real} de ${f.ideal}`,x0+4.6,y+3.7,7.5,[70,84,106]);tx(pcD(f.real,l,'real')+'%',x1,y,9,pt,1,'right');tx(`ideal ${pcD(f.ideal,l,'ideal')}%`,x1,y+3.7,7.5,[70,84,106],0,'right')});tx('Anel de fora: a orquestra. Anel de dentro: o ideal.',X,Y+8+36*z+3.4,7,[70,84,106],0,'left',w)}}),
  colP=l=>({h:z=>16+(l.length+1)*6.6*z,d:(X,w,Y,z)=>{tit('Massa Sonora',X,Y);const a=6.6*z,y0=Y+15.5,c=[.5,.635,.79,.93].map(v=>X+w*v);tx('Quantidade',(c[0]+c[1])/2,Y+9,8,AZUL,1,'center');tx('Porcentagem',(c[2]+c[3])/2,Y+9,8,AZUL,1,'center');tx('Voz',X+1.5,Y+13.6,8,AZUL,1);['Real','Ideal','Real','Ideal'].forEach((t,i)=>tx(t,c[i],Y+13.6,8,AZUL,0,'center'));linha(X,y0,w);
   l.forEach((v,i)=>{const b=y0+a*i+a/2+1.1;tx(v.n,X+1.5,b,8.5,pt,0,'left',w*.42);tx(v.real,c[0],b,9,COR[sitN(v.real-v.ideal)],1,'center');tx(v.ideal,c[1],b,8.5,pt,0,'center');tx(pcD(v.real,l,'real')+'%',c[2],b,9,pt,1,'center');tx(pcD(v.ideal,l,'ideal')+'%',c[3],b,8.5,[70,84,106],0,'center');linha(X,y0+a*(i+1),w)});
   const y=y0+a*l.length,b=y+a/2+1.1;d.setFillColor(...FAZ.fillColor);d.rect(X,y,w,a,'F');tx('Total',X+1.5,b,8.5,AZUL,1);[soma(l.map(v=>v.real)),soma(l.map(v=>v.ideal)),'100%','100%'].forEach((t,i)=>tx(t,c[i],b,8.5,AZUL,1,'center'))}}),
  // tabela desenhada com a altura de linha que preenche a folha
  grade=(X,w,Y,H,cols,linhas)=>{const a=Math.min(9,H/(linhas.length+1)),z=Math.min(9,a*1.75),px=i=>X+w-soma(cols.slice(i+1).map(c=>c[1]))-cols[i][1]/2,nw=w-soma(cols.map(c=>c[1]));tx('Instrumento',X+2,Y+a*.66,z-.5,AZUL,1);cols.forEach((c,i)=>tx(c[0],px(i),Y+a*.66,z-.5,AZUL,1,'center',c[1]-1));linha(X,Y+a,w);
   linhas.forEach((l,i)=>{const y=Y+a*(i+1),b=y+a*.5+z*.125;if(l.f){d.setFillColor(...FAIXA.fillColor);d.rect(X,y,w,a,'F')}tx(l.n,X+2,b,z,l.f?[255,255,255]:l.ze?[120,130,142]:pt,l.f,'left',nw-(l.o?17:3));if(l.o)tx(l.o,X+nw-1,b,z-2,[120,130,142],0,'right');l.v.forEach((v,j)=>{const[q,c]=Array.isArray(v)?v:[v];tx(q,px(j),b,z,l.f?[255,255,255]:c||(l.ze?[120,130,142]:pt),l.f||!!c,'center')});if(!l.f)linha(X,y+a,w)});return Y+a*(linhas.length+1)};
 const corD=x=>COR[x>0?'acima':x<0?'abaixo':'ok'],linhasT=(d_,cel,tf)=>[0,1,2].flatMap(k=>[{f:1,n:FAM[k].n,v:tf(d_.fams[k],k)},...daFam(d_,k).map(x=>({n:x.n,ze:zero(x),o:zero(x)&&desde(x.k)?`desde ${desde(x.k)}`:'',v:cel(x)}))]);
 const com=on.can?1:0;
 for(const k of rs){const gg=dadosO(s,k,com),g=gg.d;let y=faixa(si?'Simulação':TIPO[k][1],`${pl(g.n,'músico','músicos')}${gg.ci+gg.q?`  |  ${pl(gg.ci+gg.q,'candidato','candidatos')}`:''}  |  Formação ideal: ${g.etapa}`,pag());
  const lst=(l,t,c,val)=>({t,c,l:l.map(x=>[x.n,val?String(val(x)):''])}),cards=[];
  if(on.fs)cards.push(duasL('',lst(gg.falta,'Falta',COR.abaixo,x=>-x.dif),lst(gg.sobra,'Sobra',COR.acima,x=>x.dif)));
  if(on.fam)cards.push(anelP(g.fams));if(on.voz)cards.push(colP(g.vozes));
  const e=gg.ent,ca=gg.ci>0,va=gg.q>0,mais=x=>x?'+'+x:'-',sl=l=>l.filter(x=>x!==null),lin=linhasT(g,x=>{const v=gg.vaga(x),t=txV(v),df=x.dif==null?null:x.dif+e(x);return sl([x.real,ca?e(x)?['+'+e(x),COR[passou(x,e(x))?'acima':'ok']]:'-':null,x.ideal??'-',zero(x)&&!e(x)||df==null?'-':df?[sinal(df),corD(df)]:['Certo',COR.ok],va?t?[t,v.min?COR.ok:COR.abaixo]:'-':null])},(t,f)=>{const l=g.linhas.filter(x=>x.fam==f),te=soma(l.map(e));return sl([t.real,ca?mais(te):null,t.ideal,sinal(t.real+te-t.ideal),va?soma(l.map(x=>gg.vaga(x).min))||'-':null])});if(g.outros||gg.entra.outros)lin.push({n:'Outros',v:sl([g.outros,ca?mais(+gg.entra.outros||0):null,'-','-',va?'-':null])});
  const obs=on.tab&&[com?notaG(gg):'',foraT(g,gg)].filter(Boolean).join(' '),ob=obs?(S(7.5,pt),d.splitTextToSize(lt(obs),W)):[],H=FIM-y-(obs?2+ob.length*3.1:0),tw=ca&&va?96:va?90:85,cb=sl([['Atual',11],ca?['Cand.',11]:null,['Ideal',11],['Diferença',va?15:17],va?['Vagas',13]:null]),rod=()=>{if(obs){S(7.5,[70,84,106]);d.text(ob,L,FIM+.6-(ob.length-1)*3.1)}};
  if(on.tab&&!cards.length){grade(L,W,y,H,cb.map(c=>[c[0],c[1]*(ca&&va?1.6:1.8)]),lin);rod();continue}
  const col=on.tab?[[],cards]:[[],[]];if(!on.tab){if(cards.length==1)col[0]=cards;else for(const c of cards){const a=col.map(l=>soma(l.map(x=>x.h(1)+6)));col[a[1]<a[0]?1:0].push(c)}}
  let z=1.3;const alt=l=>soma(l.map(c=>c.h(z)))+6*Math.max(0,l.length-1);while(z>.6&&Math.max(...col.map(alt))>H)z-=.02;
  if(on.tab)grade(L,tw,y,H,cb,lin);const um=!on.tab&&cards.length==1,mx=Math.max(...col.map(alt)),folga=l=>on.tab&&l.length>1?Math.min(9,Math.max(0,(Math.min(H,9*(lin.length+1))-alt(l))/(l.length-1))):0;
  col.forEach((l,i)=>{let Y=y;const e=folga(l);l.forEach((c,j)=>{const X=L+i*(on.tab?tw+8:93),w=um?W:on.tab?W-tw-8:85;c.d(X,w,Y,z);Y+=c.h(z)+(6+e);if(j<l.length-1)linha(X,Y-(6+e)/2-.5,w)})});
  if(!um)d.setDrawColor(176,188,204).setLineWidth(.2).line(L+(on.tab?tw+4:89),y,L+(on.tab?tw+4:89),y+Math.max(mx,on.tab?Math.min(H,9*(lin.length+1)):0));rod()}
 return f.fim()}
const rgbH=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
self.fazPDFD=fazPDFD;self.salvaD=salva;

/* cadastro */
const passa=i=>(+D.real[i]||0)>(+D.cadastrada[i]||0);
function cad(){const re=edq=='real',ids=IDS.filter(i=>!re||+D.cadastrada[i]||+D.real[i]);
 const et=etapas(),topo=`<section class="card fim">${et?`<div class="etp"><p>Etapa ${re?2:1} de 2</p><i><u style="width:${re?100:50}%"></u></i><h2>${TIPO[edq][1]}</h2></div>`:seg('de',OR.map(k=>[k,TIPO[k][1]]),edq,'Orquestra a cadastrar')}<p class="m2">${re?'Coloque somente os músicos que tocam no culto.':'Coloque todos os músicos que a comum tem.'}</p>${re&&(ids.length||et)?`<div class="ebt">${ids.length?'<button type="button" class="o" id="dtd">Começar com Todos</button>':''}${et?'<button type="button" class="o" id="det">Voltar à Etapa 1</button>':''}</div>`:''}</section>`;
 if(!ids.length)return topo+vazio('Comece pela Santa Ceia','Aqui aparecem só os instrumentos que a comum tem.','cadastrada','Cadastrar Orquestra');
 return topo+FAM.map((f,k)=>{const l=ids.filter(i=>famI(i)==k);return l.length?`<section class="fam"><h2>${f.n}<b data-f="${k}"></b></h2><div class="lista">${l.map(i=>conta(i,i=='outros'?'Outros Instrumentos':NOMES[i],D[edq][i],re?`de ${+D.cadastrada[i]||0}`:'',re&&passa(i)?' pas':'')).join('')}</div></section>`:''}).join('')+'<p id="d-erro" class="erro" role="alert" hidden></p>'}
function somaD(){$('dcorpo').querySelectorAll('[data-f]').forEach(b=>b.textContent=soma(FAM[b.dataset.f].g.flat().map(n=>+D[edq][IDS[INST.indexOf(n)]]||0)));
 $('dtt').innerHTML=`${pl(tot(D[edq]),'Músico','Músicos')}<small>${edq=='real'?`de ${tot(D.cadastrada)} da Santa Ceia`:TIPO[edq][1]}</small>`;const um=etapas()&&edq=='cadastrada';$('dsv').textContent=um?'Continuar':'Salvar';$('dsv').disabled=um?!tot(D.cadastrada):!mudou()||etapas()&&!tot(D.real)}
const erraD=t=>{const e=$('d-erro');if(!e)return avisa(t);e.textContent=t;e.hidden=false;e.scrollIntoView({block:'center'})};
function confere(){if(etapas()&&edq=='cadastrada'){edq='real';telaD();return scrollTo(0,0)}
 // ninguem entra na orquestra real sem estar na cadastrada
 if(!tot(D.cadastrada))return erraD('Preencha primeiro a Orquestra Santa Ceia.');
 const l=IDS.filter(passa);if(!l.length)return grava();
 $('sc').innerHTML=`<div class="sh"><h2>Quantidade maior que a da Santa Ceia</h2></div><p class="dica">Na Orquestra Culto, estes números passam do que está na Santa Ceia.</p><dl class="res">${l.map(i=>`<div><dt>${esc(NOMES[i])}</dt><dd>${D.real[i]} para ${D.cadastrada[i]}</dd></div>`).join('')}</dl><button class="p vd" id="ok">Ajustar e Salvar</button><button class="t cheio" id="rev">Voltar e Corrigir</button>`;
 $('rev').onclick=()=>fecha('sh');$('ok').onclick=()=>{for(const i of l)D.real[i]=D.cadastrada[i];fecha('sh');grava()};mostraD('sh')}
async function envia(n,bem,mal){const v=versao,ig=dc,d={igreja:ig,...n};
 try{await chama('orquestra',{orquestra:d})}catch(e){if(v!=versao)return;if(e.codigo=='sessao')return sai(e.message);return mal(e.message)}
 if(v!=versao)return;versao++;poeOrq([...ORQ.filter(x=>x.igreja!=ig),d]);store.set(chD(),'');abreD(ig);bem();telaD();scrollTo(0,0)}
async function grava(){const b=$('dsv'),q=edq,solta=()=>{b.textContent='Salvar';$('dcorpo').inert=$('dcg').disabled=false};
 b.disabled=true;b.textContent='Salvando...';$('dcorpo').inert=$('dcg').disabled=true;
 await envia(limpoD(D),()=>{aba='ver';qual=q;avisa('Orquestra salva.')},m=>{b.disabled=false;erraD(m+' O que você preencheu está guardado neste aparelho.')});solta()}

$('diag').innerHTML=`<div class="topoh" id="dtop"><button type="button" class="o dbt" id="dvo" aria-label="Voltar"><svg class="ic" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1 id="dh1"></h1><button type="button" class="o dbt" id="dnv" aria-label="Cadastrar"><svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button type="button" class="o dbt" id="dop" aria-label="Opções do Diagnóstico Orquestral"><svg class="ic" viewBox="0 0 24 24"><path d="M12.220 2h-.440a2 2 0 0 0-2 2v.180a2 2 0 0 1-1 1.730l-.430.250a2 2 0 0 1-2 0l-.150-.080a2 2 0 0 0-2.730.730l-.220.380a2 2 0 0 0 .730 2.730l.150.100a2 2 0 0 1 1 1.720v.510a2 2 0 0 1-1 1.740l-.150.090a2 2 0 0 0-.730 2.730l.220.380a2 2 0 0 0 2.730.730l.150-.080a2 2 0 0 1 2 0l.430.250a2 2 0 0 1 1 1.730V20a2 2 0 0 0 2 2h.440a2 2 0 0 0 2-2v-.180a2 2 0 0 1 1-1.730l.430-.250a2 2 0 0 1 2 0l.150.080a2 2 0 0 0 2.730-.730l.220-.390a2 2 0 0 0-.730-2.730l-.150-.080a2 2 0 0 1-1-1.740v-.500a2 2 0 0 1 1-1.740l.150-.090a2 2 0 0 0 .730-2.730l-.220-.380a2 2 0 0 0-2.730-.730l-.150.080a2 2 0 0 1-2 0l-.430-.250a2 2 0 0 1-1-1.730V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg></button></div><button type="button" id="dcg" class="card"><i><svg class="ic" viewBox="0 0 24 24"><path d="M4 20V10l8-6 8 6v10M2.5 20h19M9.5 20v-6h5v6"/></svg></i><span><small>CONGREGAÇÃO</small><em id="dcn"></em></span><svg class="ic" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button><div id="dcorpo"></div><p class="moo" id="dmoo"></p><p class="rod"></p><div class="barp" id="dbar"><b id="dtt" role="status"></b><button class="p vd" id="dsv">Salvar</button></div><div class="barp" id="sbr"><b id="stt" role="status"></b><button class="o" id="sdz">Desfazer Tudo</button></div>`;
// volta uma tela. No primeiro cadastro, a etapa 2 volta para a 1
function voltaD(){if(aba=='cad'&&edq=='real'&&!temO(salva(),'cadastrada'))edq='cadastrada';else aba='ver';telaD();scrollTo(0,0)}
self.telaD=()=>{if(!IG.some(i=>i[0]==dc)){const u=store.get('dcong-'+usuario),p=IG.length==1?IG[0][0]:IG.some(i=>i[0]==u)?u:IG.some(i=>i[0]==PREF.cg)?PREF.cg:IG.find(i=>ORQ.some(x=>x.igreja==i[0]))?.[0]||'';if(p)abreD(p);else{dc='';D=null}}
 $('dcn').textContent=dc||'Selecionar';$('dbar').hidden=!dc||aba!='cad';
 $('dmoo').innerHTML=`Dados com base no <b>MOO</b> (Manual de Orientação Orquestral). Você está no modo <b>Orquestra ${simples?'Simplificada':'Completa'}</b>.`;$('dmoo').hidden=!dc||aba=='cad';
 const tl=TELAS[aba];const tem=temO(salva(),'cadastrada');$('dh1').innerHTML=tl&&dc?`${tem?'<button type="button" id="dvb">Diagnóstico Orquestral</button>':'Diagnóstico Orquestral'} <i>/</i> <span>${tl}</span>`:'Diagnóstico Orquestral';$('dh1').classList.toggle('cam',!!(tl&&dc));if($('dvb'))$('dvb').onclick=voltaD;const e2=aba=='cad'&&edq=='real';$('dvo').hidden=!dc||!tl||!tem&&!e2;$('dtop').classList.toggle('fx',!!(tl&&dc));$('dnv').hidden=!dc||!!tl||!tem;
 $('dcorpo').innerHTML=!dc?'<section class="card vaz"><p class="m2">Selecione a congregação para começar.</p></section>':({ver,sim,cad})[aba]();if(dc&&aba=='cad')somaD();
 const m=dc&&aba=='sim'&&S?mudS():[];$('sbr').hidden=!m.length;if(m.length){const d=diagnostico(S.o,simples);$('stt').innerHTML=`${pl(d.n,'Músico','Músicos')}<small>Falta ${d.tf}, sobra ${d.ts}</small>`}};
// chegou novidade do sistema: so redesenha se a pessoa nao estiver no meio de alguma coisa
self.novaOrq=()=>{if(!dc||mudou()||S&&mudS().length||$('dcorpo').contains(document.activeElement))return;const a=aba,q=qual,e=edq,t=tinhaO;abreD(dc);if(t==tinhaO){aba=a;edq=e;if(temO(salva(),q))qual=q}if(!$('diag').hidden)telaD()};
self.limpaD=()=>{dc='';D=null;S=null;aba='ver';qual='real';edq='cadastrada'};
// menu proprio do diagnostico
const ICO={edi:'<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16z"/><path d="M13.500 6.500l4 4"/>',mus:'<path d="M9 18V5.500l11-2V16"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',orq:'<circle cx="9" cy="8" r="3.200"/><path d="M2.500 19.500c.5-3.400 3-5 6.500-5s6 1.600 6.500 5M15.500 5.200a3.200 3.200 0 0 1 0 5.600M18 14.900c2 .7 3.200 2.200 3.500 4.600"/>',can:'<circle cx="10" cy="8" r="3.600"/><path d="M3 20c.6-3.800 3.400-5.500 7-5.500 1.300 0 2.500.2 3.500.7M18 14v6M15 17h6"/>',cad:'<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>',sim:'<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',modo:'<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',pdf:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9.500 14.500L12 17l2.500-2.500"/>'};
function opcoes(){const tem=temO(salva(),'cadastrada'),outra=qual=='real'?'cadastrada':'real',it=(k,c,t,x)=>`<button type="button" data-op="${k}" style="--k:${c}"><i class="im"><svg class="ic" viewBox="0 0 24 24">${ICO[k]}</svg></i><span>${t}<small>${x}</small></span></button>`;
 $('sc').innerHTML=`<div class="sh"><h2>Opções</h2><button class="t" id="cx">Fechar</button></div><div class="mop">${tem&&aba!='cad'&&temO(salva(),outra)?it('orq','#0B5C8C',`Exibir ${TIPO[outra][1]}`,`Agora: ${TIPO[qual][1]}`):''}${tem?it('edi','#1F6FC4','Editar Dados','Trocar ou remover músico e candidato'):''}${tem&&aba!='sim'?it('sim','#5B34B5','Simular','Testar sem mudar o cadastro'):''}${it('modo','#E07B00',`Mudar para Orquestra ${simples?'Completa':'Simplificada'}`,`Você está na ${simples?'Simplificada':'Completa'}`)}${tem?it('pdf','#CA3438','Gerar PDF','Escolher o que deve aparecer'):''}</div>`;
 $('cx').onclick=()=>fecha('sh');$('sc').querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{const k=b.dataset.op;if(k=='pdf')return opcoesPDF();if(k=='edi')return editaD();fecha('sh');if(k=='orq'){qual=outra;telaD();scrollTo(0,0);return avisa(TIPO[qual][1]+'.')}
  if(k=='modo'){simples=!simples;store.set('dmodo',simples?'s':'c');telaD();avisa(`Modo Orquestra ${simples?'Simplificada':'Completa'}.`)}else{aba=k;telaD();scrollTo(0,0)}});mostraD('sh')}
$('dop').onclick=opcoes;$('dnv').onclick=novoCad;
$('dvo').onclick=voltaD;$('dcg').onclick=escolheD;$('dsv').onclick=confere;$('sdz').onclick=()=>{novoS();telaD();avisa('Simulação desfeita.')};
$('dcorpo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,g=b.parentElement.id,t=b.dataset;
 if(b.id=='spdf')opcoesPDF();else if(t.ir){aba='cad';edq=t.ir;telaD();scrollTo(0,0)}else if(g=='de'){edq=k;telaD()}
 else if(t.p)fica(`[data-p="${t.p}"]`,()=>poeS(t.p,+t.x));
 else if(b.id=='det'){edq='cadastrada';telaD();scrollTo(0,0)}
 else if(b.id=='dtd'){D.real=copia(D.cadastrada);guardaD();telaD()}});
// nas telas de cadastro: quem esta na real nunca passa do que a comum tem
ligaConta($('dcorpo'),i=>+D[edq][i]||0,(i,v)=>D[edq][i]=v,i=>{const q=$('q-'+i).parentElement;q.classList.toggle('pas',edq=='real'&&passa(i));$('d-erro').hidden=true;guardaD();somaD()},(i,v)=>{const t=edq=='real'?+D.cadastrada[i]||0:999;if(v>t)avisa(`A Orquestra Santa Ceia tem ${t}. Aumente lá primeiro.`);return Math.min(v,t)});
}
