const $=id=>document.getElementById(id);

const PACK_DESC='Custom head skin for Java Redstone+ & Bare Redstone+ [JE]! PUT THIS PACK ABOVE ANY OTHER PACK. By TsPlaysMC';
const PACK_NAME='Head Pack';

// ADD NEW VERSIONS HERE (newest last). Set min_format / max_format to null to leave them out of pack.mcmeta.
// min_format / max_format can be a number (69) or [major, minor] (e.g. [75, 0]).
const VERSIONS=[
  {label:'1.21.4',          pack_format:46, min_format:null, max_format:null},
  {label:'1.21.5',          pack_format:55, min_format:null, max_format:null},
  {label:'1.21.6',          pack_format:63, min_format:null, max_format:null},
  {label:'1.21.7 – 1.21.8', pack_format:64, min_format:null, max_format:null},
  {label:'1.21.9 – 1.21.10',pack_format:69, min_format:69,   max_format:69},
  {label:'1.21.11',         pack_format:75, min_format:75,   max_format:75},
  {label:'26.1',         pack_format:null, min_format:84,   max_format:84},
  {label:'26.2',         pack_format:null, min_format:88,   max_format:88},
  {label:'26.3',         pack_format:null, min_format:97.1,   max_format:97.1},
  {label:'26.4',         pack_format:null, min_format:104.0,   max_format:104.0}
];
VERSIONS.forEach((v,i)=>{const o=document.createElement('option');o.value=i;o.textContent=v.label;$('ver').appendChild(o);});
$('ver').value=VERSIONS.length-1;
const FACES={top:[8,0],bottom:[16,0],right:[0,8],front:[8,8],left:[16,8],back:[24,8]};
let skin=null,scale=1;

function msg(t,err){const m=$('msg');m.textContent=t;m.style.color=err?'#ff7b6b':'';}

async function loadFile(f){
  if(!f)return;
  try{
    const bmp=await createImageBitmap(f);
    const w=bmp.width,h=bmp.height;
    const ok=(w===h&&w%64===0)||(w===h*2&&w%64===0);
    if(!ok){skin=null;$('go').disabled=true;msg('Skin is '+w+'×'+h+'. Use 64×64, 64×32 or 128×128.',true);return;}
    skin=bmp;scale=w/64;
    const sp=$('skinPrev');sp.width=w;sp.height=h;sp.style.display='block';
    const c=sp.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,w,h);c.drawImage(bmp,0,0);
    $('go').disabled=false;msg(f.name+' ('+w+'×'+h+') – '+(isSlim()?'slim (3 px) arms':'wide (4 px) arms'));
    update();
  }catch(e){msg('Could not read that image.',true);}
}

// Returns a canvas of the head face at `size`×`size`
function renderHead(size,face,hat){
  const s=scale,[fx,fy]=FACES[face];
  const base=document.createElement('canvas');base.width=base.height=8*s;
  const b=base.getContext('2d');b.imageSmoothingEnabled=false;
  b.drawImage(skin,fx*s,fy*s,8*s,8*s,0,0,8*s,8*s);
  if(hat)b.drawImage(skin,(fx+32)*s,fy*s,8*s,8*s,0,0,8*s,8*s);
  const out=document.createElement('canvas');out.width=out.height=size;
  const o=out.getContext('2d');o.imageSmoothingEnabled=false;
  o.drawImage(base,0,0,8*s,8*s,0,0,size,size);
  return out;
}

function update(){
  if(!skin)return;
  const size=+$('size').value;
  const c=renderHead(size,'front',$('hat').checked);
  const hp=$('headPrev');hp.width=hp.height=size;hp.style.display='block';
  hp.getContext('2d').drawImage(c,0,0);
}

const toBlob=c=>new Promise(r=>c.toBlob(r,'image/png'));

// ---- Skin → slim "steve" ----
// Draws a region mirrored left-right
function flipFace(x,src,sx,sy,w,h,dx,dy){
  const s=scale;x.save();x.translate((dx+w)*s,dy*s);x.scale(-1,1);
  x.drawImage(src,sx*s,sy*s,w*s,h*s,0,0,w*s,h*s);x.restore();
}
// Mirrors a 4-wide limb (legacy skin → left limb)
function flipLimb(x,src,ox,oy,dx,dy){
  flipFace(x,src,ox+4,oy,4,4,dx+4,dy);
  flipFace(x,src,ox+8,oy,4,4,dx+8,dy);
  flipFace(x,src,ox+8,oy+4,4,12,dx,dy+4);
  flipFace(x,src,ox+4,oy+4,4,12,dx+4,dy+4);
  flipFace(x,src,ox,oy+4,4,12,dx+8,dy+4);
  flipFace(x,src,ox+12,oy+4,4,12,dx+12,dy+4);
}
// Full 64-grid skin canvas; legacy 64x32 skins get their left limbs filled in
function skinCanvas(){
  const s=scale,c=document.createElement('canvas');c.width=64*s;c.height=64*s;
  const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  x.drawImage(skin,0,0);
  if(skin.height*2===skin.width){
    const tmp=document.createElement('canvas');tmp.width=c.width;tmp.height=c.height;
    tmp.getContext('2d').drawImage(c,0,0);
    flipLimb(x,tmp,0,16,16,48);
    flipLimb(x,tmp,40,16,32,48);
  }
  return c;
}
// Slim skins leave the last 2 columns of the right arm's back area empty
function isSlim(){
  if(skin.height*2===skin.width)return false;
  const s=scale,c=document.createElement('canvas');c.width=2*s;c.height=12*s;
  const x=c.getContext('2d',{willReadFrequently:true});
  x.drawImage(skin,54*s,20*s,2*s,12*s,0,0,2*s,12*s);
  const a=x.getImageData(0,0,c.width,c.height).data;
  for(let i=3;i<a.length;i+=4)if(a[i]>0)return false;
  return true;
}
// Converts wide (4 px) arms + sleeves to slim (3 px) by dropping one column
function slimSkin(src){
  const s=scale,out=document.createElement('canvas');out.width=src.width;out.height=src.height;
  const x=out.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(src,0,0);
  const sq=(sx,sy,h,dx,dy)=>[0,1,3].forEach((k,i)=>x.drawImage(src,(sx+k)*s,sy*s,s,h*s,(dx+i)*s,dy*s,s,h*s));
  [[40,16],[40,32],[32,48],[48,48]].forEach(([ox,oy])=>{
    x.clearRect(ox*s,oy*s,16*s,16*s);
    sq(ox+4,oy,4,ox+4,oy);
    sq(ox+8,oy,4,ox+7,oy);
    x.drawImage(src,ox*s,(oy+4)*s,4*s,12*s,ox*s,(oy+4)*s,4*s,12*s);
    sq(ox+4,oy+4,12,ox+4,oy+4);
    x.drawImage(src,(ox+8)*s,(oy+4)*s,4*s,12*s,(ox+7)*s,(oy+4)*s,4*s,12*s);
    sq(ox+12,oy+4,12,ox+11,oy+4);
  });
  return out;
}
function steveSkin(){const c=skinCanvas();return isSlim()?c:slimSkin(c);}

async function build(){
  const size=+$('size').value,face='front',hat=$('hat').checked;
  const zip=new JSZip();
  const v=VERSIONS[+$('ver').value];
  const pack={pack_format:v.pack_format,description:PACK_DESC};
  if(v.min_format!=null)pack.min_format=v.min_format;
  if(v.max_format!=null)pack.max_format=v.max_format;
  zip.file('pack.mcmeta',JSON.stringify({pack},null,2));
  zip.file('pack.png',await toBlob(renderHead(128,'front',true)));
  const tex=await toBlob(renderHead(size,face,hat));
  zip.file('assets/minecraft/textures/block/nb/head.png',tex);
  if($('steve').checked)zip.file('assets/minecraft/textures/entity/player/slim/steve.png',await toBlob(steveSkin()));
  const blob=await zip.generateAsync({type:'blob'});
  const fname=PACK_NAME+'.zip';
  try{
    let dl=null;
    try{dl=(typeof claude!=='undefined'&&claude.use)?await claude.use('downloads'):null;}catch(_){}
    if(dl){
      await dl.save({filename:fname,data:blob});
    }else{
      // Normal browser / localhost: regular download
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;a.download=fname;document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),10000);
    }
    msg('Saved '+fname);
  }catch(e){if(e&&e.code!=='declined')msg('Save failed: '+(e.message||e.code),true);}
}

// ---- Skin fetcher ----
// Java: minotar / mc-heads by username. Bedrock: GeyserMC global API (gamertag -> xuid -> texture).
async function getBlob(url){const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);return r.blob();}
async function fetchSkin(){
  const name=$('fname').value.trim();
  if(!name){msg('Enter a username or gamertag first.',true);return;}
  msg('Fetching…');$('fetchBtn').disabled=true;
  try{
    let blob=null;
    if($('ftype').value==='java'){
      const n=encodeURIComponent(name);
      for(const u of ['https://minotar.net/skin/'+n,'https://mc-heads.net/skin/'+n]){
        try{blob=await getBlob(u);break;}catch(_){}
      }
    }else{
      const x=await (await fetch('https://api.geysermc.org/v2/xbox/xuid/'+encodeURIComponent(name))).json();
      if(!x||!x.xuid)throw new Error('gamertag not found');
      const s=await (await fetch('https://api.geysermc.org/v2/skin/'+x.xuid)).json();
      if(!s||!s.texture_id)throw new Error('no skin on record');
      blob=await getBlob('https://textures.minecraft.net/texture/'+s.texture_id);
    }
    if(!blob)throw new Error('all sources failed');
    await loadFile(new File([blob],name+'.png',{type:'image/png'}));
  }catch(e){
    msg('Could not fetch that skin ('+(e.message||'blocked')+'). Download it and upload the PNG instead.',true);
  }
  $('fetchBtn').disabled=false;
}
$('fetchBtn').onclick=fetchSkin;
$('fname').addEventListener('keydown',e=>{if(e.key==='Enter')fetchSkin();});

$('drop').onclick=()=>$('file').click();
$('file').onchange=e=>loadFile(e.target.files[0]);
['dragover','dragenter'].forEach(ev=>$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.add('on')}));
['dragleave','drop'].forEach(ev=>$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.remove('on')}));
$('drop').addEventListener('drop',e=>loadFile(e.dataTransfer.files[0]));
['hat','size'].forEach(id=>$(id).onchange=update);
$('go').onclick=build;
