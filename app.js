(function(){
"use strict";
/* ───── 肌群、器材 ───── */
const MUS={chest:'胸',back:'背',shoulders:'肩',biceps:'二頭',triceps:'三頭',core:'核心',quads:'大腿前側',posterior:'臀與腿後側',calves:'小腿'};
const MUS_ORDER=['chest','back','shoulders','biceps','triceps','core','quads','posterior','calves'];
const BIG=['chest','back','quads','posterior'];
const UPPER=['chest','back','shoulders','biceps','triceps'],LOWER=['quads','posterior','calves','core'];
const EQ={barbell:'槓鈴',rack:'深蹲架',bench:'臥推椅',db:'啞鈴',kb:'壺鈴',cable:'纜繩機',lat:'滑輪下拉機',row:'坐姿划船機',chestpress:'胸推機',pecdeck:'蝴蝶機',smith:'史密斯機',legpress:'腿推機',legext:'腿伸屈機',legcurl:'腿彎舉機',pullup:'引體向上架',dip:'雙槓',triceppress:'三頭下壓機',shoulderpress:'肩推機',backext:'坐姿背部伸展機',pronelegcurl:'趴姿彎腿機',torsorot:'腰部旋轉機',lateralm:'側平舉機',curlm:'二頭彎舉機',seatlegpress:'坐姿腿推機（插銷）',hipthrustm:'臀推機'};
const MACHINE=['chestpress','pecdeck','lat','row','legpress','legext','legcurl','triceppress','shoulderpress','backext','pronelegcurl','torsorot','lateralm','curlm','seatlegpress','hipthrustm'];
/* 器材清單依台大健身中心實地調查（docs/equipment-survey.md，王紹恩 12/6）：以上器材台大都有 */
/* 台大的機器都是公斤（12/18 實地拍照，對照 Life Fitness／Hammer Strength 官方規格：划船機配重 138 kg、肩推機 95 kg，和配重片上最大的數字一樣）。
   STACK 是台大每台機器配重片上的數字（公斤），選台大時建議的重量只會是這些數字。L([起點,每格,終點],…) 產生一段一段的數字。
   標「推測」的是照片看不到下半部，照同品牌機器的規律補上。沒列的機器照加重單位 e.inc 對齊。 */
const L=(...segs)=>segs.flatMap(([a,d,b])=>{const r=[];for(let w=a;w<=b+1e-9;w+=d)r.push(+w.toFixed(2));return r});
const HS=L([5,5,25],[32,7,95]);   // Hammer Strength／Life Fitness 常見：上面五片每格 5，下面每格 7
const STACK={shoulderpress:HS,lateralm:HS,curlm:HS,legcurl:HS/*推測*/,legext:L([5,7,96])/*推測，看得到 5–75*/,row:L([5,7,138]),torsorot:L([5,7.5,80]),
  seatlegpress:L([5,10,135])/*推測，看得到 5–65*/,cable:L([2.5,2.5,17.5],[21.25,3.75,47.5])};
// 同樣用纜繩、但在另一台機器上做的動作，照動作 id 另外指定：纜繩坐姿划船在 Life Fitness 雙邊滑輪（Low Row）
const STACK_EX={cablerow:L([5,7.5,50],[60,10,130])};
const LB_STEP=10;   // 使用者把某個動作改用磅時，每格幾磅

/* ───── 動作資料：id, 名稱, 英文, 主要肌群, 次要, 動作模式, 器材, 難度, 多關節, 加重單位, 單位, 中等程度起始重量(kg), 要點, 示意圖 ───── */
const EX=[];
function X(id,n,en,m,s,pat,eq,lv,comp,inc,unit,st,cue,img){EX.push({id,n,en,m,s,pat,eq,lv,comp:!!comp,inc,unit,st,cue,img:img||pat})}
X('bench','槓鈴臥推','barbell bench press','chest',['triceps','shoulders'],'hpress',['barbell','bench'],1,1,2.5,'kg',30,'肩胛後收下沉，槓下放到胸線，雙腳踩穩地面。');
X('dbbench','啞鈴臥推','dumbbell bench press','chest',['triceps','shoulders'],'hpress',['db','bench'],1,1,2,'each',10,'啞鈴下放到胸側，手肘約 45 度。');
X('incdb','上斜啞鈴臥推','incline dumbbell press','chest',['shoulders','triceps'],'ipress',['db','bench'],1,1,2,'each',8,'椅背調 30 度左右，推向眼睛上方。');
X('smithbench','史密斯臥推','smith machine bench press','chest',['triceps'],'hpress',['smith','bench'],1,1,2.5,'kg',20,'先調好安全擋，槓落點對準胸線。');
X('chestpress','坐姿胸推機','machine chest press','chest',['triceps'],'hpress',['chestpress'],1,1,2.5,'kg',25,'握把對準胸口高度，推出時肩膀不要聳起。','mpress');
X('pushup','伏地挺身','push up','chest',['triceps','core'],'hpress',[],1,1,0,'bw',0,'身體成一直線，胸口接近地面再推起。','pushup');
X('pecdeck','蝴蝶機夾胸','pec deck fly','chest',[],'fly',['pecdeck'],1,0,2.5,'kg',20,'手肘微彎固定，用胸口把手臂合起來。');
X('cablefly','纜繩夾胸','cable crossover','chest',['shoulders'],'fly',['cable'],1,0,2.5,'kg',7.5,'身體微前傾，雙手在胸前畫弧線合攏。');
X('dip','雙槓撐體','chest dip','chest',['triceps'],'hpress',['dip'],2,1,0,'bw',0,'身體微前傾，下到肩膀略低於手肘即可。','dip');
X('pullup','引體向上','pull up','back',['biceps'],'vpull',['pullup'],2,1,0,'bw',0,'先把肩胛往下拉，再把胸口帶向橫桿。','pullup');
X('latpd','滑輪下拉','lat pulldown','back',['biceps'],'vpull',['lat'],1,1,2.5,'kg',30,'拉到上胸，手肘往下往後，不要後仰太多。');
X('straightpd','直臂下壓','straight arm pulldown','back',[],'pullover',['cable'],1,0,2.5,'kg',15,'手臂伸直，用背闊肌把繩子壓到大腿前。');
X('mrow','坐姿划船機','seated row machine','back',['biceps'],'hrow',['row'],1,1,2.5,'kg',30,'胸口貼墊，拉到肚臍，最後擠一下肩胛。');
X('dbrow','單手啞鈴划船','one arm dumbbell row','back',['biceps'],'hrow',['db','bench'],1,1,2,'kg',12,'一手一膝撐椅，把啞鈴拉向髖部。','dbrow');
X('bbrow','槓鈴划船','barbell row','back',['biceps','posterior'],'hrow',['barbell'],2,1,2.5,'kg',30,'髖部後推、背打直，槓拉向下腹。','bbrow');
X('cablerow','纜繩坐姿划船','seated cable row','back',['biceps'],'hrow',['cable'],1,1,2.5,'kg',30,'坐直不晃，拉到肚臍時肩胛收緊。');
X('dbpress','啞鈴肩推','dumbbell shoulder press','shoulders',['triceps'],'vpress',['db','bench'],1,1,2,'each',8,'椅背調直，啞鈴從耳朵高度推到頭頂。');
X('ohp','槓鈴肩推','overhead press','shoulders',['triceps','core'],'vpress',['barbell','rack'],2,1,2.5,'kg',20,'臀腹收緊，槓沿臉前推過頭頂。','ohp');
X('smithpress','史密斯肩推','smith machine shoulder press','shoulders',['triceps'],'vpress',['smith','bench'],1,1,2.5,'kg',15,'槓落在下巴高度，不要撞到頭。');
X('mshpress','機械式肩推','machine shoulder press','shoulders',['triceps'],'vpress',['shoulderpress'],1,1,2.5,'kg',15,'座椅調到握把與肩同高，背貼椅背往上推，頂端手肘不要鎖死。');
X('lateralm','側平舉機','lateral raise machine','shoulders',[],'lateral',['lateralm'],1,0,2.5,'kg',15,'手肘靠在護墊上，用手肘往外抬到肩膀高度，慢慢放下。');
X('lateral','啞鈴側平舉','dumbbell lateral raise','shoulders',[],'lateral',['db'],1,0,1,'each',4,'手肘微彎，舉到肩膀高度，慢慢放下。');
X('cablelat','纜繩側平舉','cable lateral raise','shoulders',[],'lateral',['cable'],1,0,1.25,'kg',2.5,'站在纜繩側邊，從身體對側拉起。');
X('facepull','臉拉','face pull','shoulders',['back'],'rear',['cable'],1,0,2.5,'kg',15,'繩子拉向眉心，手肘抬高。');
X('revfly','反向蝴蝶機','reverse pec deck','shoulders',['back'],'rear',['pecdeck'],1,0,2.5,'kg',15,'面向椅背，手臂往後打開，練後三角。','revfly');
X('curlm','二頭彎舉機','biceps curl machine','biceps',[],'curl',['curlm'],1,0,2.5,'kg',15,'上臂貼平護墊，彎到最高點停一下，再慢慢放下。');
X('dbcurl','啞鈴彎舉','dumbbell curl','biceps',[],'curl',['db'],1,0,1,'each',6,'上臂貼緊身體，不要用身體甩。');
X('bbcurl','槓鈴彎舉','barbell curl','biceps',[],'curl',['barbell'],1,0,2.5,'kg',15,'手肘固定在身側，控制下放速度。');
X('cablecurl','纜繩彎舉','cable curl','biceps',[],'curl',['cable'],1,0,2.5,'kg',15,'全程保持張力，頂點停一下。');
X('hammer','錘式彎舉','hammer curl','biceps',[],'curl',['db'],1,0,1,'each',6,'掌心相對，也會練到前臂。');
X('pushdown','纜繩下壓','triceps pushdown','triceps',[],'ext',['cable'],1,0,2.5,'kg',15,'上臂固定，只動前臂，壓到手臂伸直。');
X('ohext','啞鈴過頭伸展','overhead triceps extension','triceps',[],'ext',['db'],1,0,1,'kg',8,'手肘朝前，不要往外打開。','ohext');
X('cgbench','窄握臥推','close grip bench press','triceps',['chest'],'press',['barbell','bench'],2,1,2.5,'kg',25,'握距約與肩同寬，手肘貼近身體。','hpress');
X('benchdip','板凳撐體','bench dip','triceps',['chest'],'press',['bench'],1,1,0,'bw',0,'肩膀不適就停，下到手肘約 90 度。','benchdip');
X('mtripress','機械式三頭下壓','machine triceps press','triceps',['chest'],'press',['triceppress'],1,0,2.5,'kg',20,'手肘貼近身體往下壓到手臂伸直，回放時控制速度，肩膀不要聳起。','benchdip');
X('plank','平板支撐','plank','core',[],'anti',[],1,0,0,'sec',0,'手肘在肩膀正下方，臀部不要塌。','plank');
X('deadbug','死蟲式','dead bug','core',[],'anti',[],1,0,0,'bw',0,'下背貼地，對側手腳慢慢伸出。','deadbug');
X('hlr','懸垂抬腿','hanging leg raise','core',[],'flex',['pullup'],2,0,0,'bw',0,'不要晃，用腹部把腿抬起。','hlr');
X('cablecrunch','纜繩捲腹','cable crunch','core',[],'flex',['cable'],1,0,2.5,'kg',20,'跪姿，用腹部把胸口捲向骨盆。','crunch');
X('torsorot','腰部旋轉機','torso rotation machine','core',[],'rot',['torsorot'],1,0,2.5,'kg',15,'雙膝夾緊固定下半身，用腹部慢慢轉動上半身，左右各做一樣的次數。','rot');
X('squat','槓鈴深蹲','barbell back squat','quads',['posterior','core'],'squat',['barbell','rack'],2,1,5,'kg',30,'先調好安全槓，膝蓋跟腳尖同方向。');
X('smithsq','史密斯深蹲','smith machine squat','quads',['posterior'],'squat',['smith'],1,1,5,'kg',30,'腳站在槓的稍前方，蹲到大腿約水平。');
X('legpress','腿推機','leg press','quads',['posterior'],'squat',['legpress'],1,1,5,'kg',60,'下背貼緊椅背，膝蓋不要完全鎖死。','legpress');
X('goblet','高腳杯深蹲','goblet squat','quads',['posterior','core'],'squat',['db'],1,1,2,'kg',10,'啞鈴抱在胸前，挺胸往下蹲。','goblet');
X('bss','保加利亞分腿蹲','bulgarian split squat','quads',['posterior'],'lunge',['db','bench'],2,1,2,'each',6,'後腳放椅上，重心在前腳。');
X('seatlp','坐姿腿推機（插銷）','seated leg press','quads',['posterior'],'squat',['seatlegpress'],1,1,5,'kg',50,'背貼椅背，腳踩踏板中間，膝蓋不要完全鎖死。','legpress');
X('legext','腿伸屈機','leg extension','quads',[],'kneeext',['legext'],1,0,2.5,'kg',25,'膝蓋對準機器轉軸，頂點停一下。');
X('rdl','羅馬尼亞硬舉','romanian deadlift','posterior',['back'],'hinge',['barbell'],2,1,5,'kg',30,'膝微彎、髖往後推，槓貼著腿下滑。');
X('backextm','坐姿背部伸展機','seated back extension','back',['posterior'],'hinge',['backext'],1,0,2.5,'kg',25,'骨盆固定在座椅上，用下背把靠墊往後推到身體打直，不要過度後仰。','backext');
X('dbrdl','啞鈴羅馬尼亞硬舉','dumbbell romanian deadlift','posterior',['back'],'hinge',['db'],1,1,2,'each',10,'背打直，大腿後側有拉長感就回來。');
X('thrustm','臀推機','hip thrust machine','posterior',['quads'],'thrust',['hipthrustm'],1,1,5,'kg',30,'上背靠墊、繫好腰帶，頂點夾臀停一下，下巴微收。');
X('hipthrust','槓鈴臀推','barbell hip thrust','posterior',['quads'],'thrust',['barbell','bench'],1,1,5,'kg',30,'上背靠椅，頂點夾臀，下巴微收。');
X('smiththrust','史密斯臀推','smith machine hip thrust','posterior',[],'thrust',['smith','bench'],1,1,5,'kg',30,'槓墊放在髖部，頂點停一秒。');
X('legcurl','腿彎舉機','leg curl','posterior',[],'kneeflex',['legcurl'],1,0,2.5,'kg',20,'髖部貼墊，慢慢放回去。');
X('pronecurl','趴姿腿彎舉機','prone leg curl','posterior',[],'kneeflex',['pronelegcurl'],1,0,2.5,'kg',20,'膝蓋對齊機器轉軸，滾墊放在腳踝上方，勾腿時髖部不要翹起。');
X('kbswing','壺鈴擺盪','kettlebell swing','posterior',['core'],'hinge',['kb'],1,1,4,'kg',12,'用髖部發力，手臂只是掛著。','kbswing');
X('calfstand','站姿提踵','standing calf raise','calves',[],'calf',[],1,0,0,'bw',0,'站在階梯邊，腳跟放到最低再踮到最高。');
X('smithcalf','史密斯提踵','smith machine calf raise','calves',[],'calf',['smith'],1,0,5,'kg',30,'腳尖踩在槓片上，頂點停一下。');
X('lpcalf','腿推機提踵','leg press calf raise','calves',[],'calf',['legpress'],1,0,5,'kg',50,'只用腳尖推，膝蓋保持微彎。','lpcalf');
const BYID=Object.fromEntries(EX.map(e=>[e.id,e]));
function applyLoc(){const ntu=loc()==='ntu';for(const e of EX){if(e.inc0==null)e.inc0=e.inc;
  e.lb=e.unit==='kg'&&(S.units||{})[e.id]==='lb';e.inc=e.lb?LB_STEP/Logic.LB:e.inc0;
  const q=e.eq.find(k=>STACK[k]),st=STACK_EX[e.id]||(q&&STACK[q]);e.stack=ntu&&!e.lb&&e.unit==='kg'&&st?st:null}}
const showW=(e,w)=>e.lb?String(Math.round(w*Logic.LB*2)/2):fmtW(w),wTxt=Logic.wTxt;
const GOALS={muscle:'增肌',str:'力量',fat:'減脂',health:'健康'};
const COUNT={30:4,45:5,60:6,75:7};
// 第一次做某個動作時，問使用者這個動作對他來說吃不吃力：吃力 → 起始重量輕一點（low）
const LV={low:'吃力',mid:'普通',high:'輕鬆'};
const EXP={none:'完全沒練過',lt6:'不到半年',gt6:'半年以上'};
const SEXT={m:'男',f:'女',na:'不想回答'},AGET={a18:'18–29 歲',a30:'30–49 歲',a50:'50–64 歲',a65:'65 歲以上'};
const FEEL={light:'太輕',ok:'剛好',heavy:'太重'},FEELD={light:1,ok:0,heavy:-1};

/* ───── 示意圖：每個動作模式畫「起始 → 結束」兩格線條圖（100×90 一格，地板 y=84） ─────
   l: 身體線段（折線座標）, h: 頭, p: 器材 ['r' 方塊]['l' 線]['c' 重量]['k' 纜繩] */
const STAND={h:[50,11],l:[[50,18,50,46],[50,46,51,65,50,84]]};
const POSE={
 hpress:[{h:[19,51],l:[[25,54,60,54],[60,54,70,61,73,84],[30,54,37,62,34,43]],p:[['r',14,57,64,4],['l',22,61,22,84],['l',72,61,72,84],['c',34,41,4.5]]},
         {h:[19,51],l:[[25,54,60,54],[60,54,70,61,73,84],[30,54,32,38,31,24]],p:[['r',14,57,64,4],['l',22,61,22,84],['l',72,61,72,84],['c',31,22,4.5]]}],
 mpress:[{h:[38,22],l:[[40,29,42,60],[42,60,60,60,62,84],[41,32,50,40,58,32]],p:[['l',34,26,36,64],['r',36,60,24,4],['l',64,22,64,44],['r',58,28,8,8]]},
         {h:[38,22],l:[[40,29,42,60],[42,60,60,60,62,84],[41,32,56,32,70,32]],p:[['l',34,26,36,64],['r',36,60,24,4],['l',76,22,76,44],['r',68,28,8,8]]}],
 ipress:[{h:[31,37],l:[[36,44,56,66],[56,66,68,68,70,84],[37,46,45,52,42,37]],p:[['l',28,42,52,70],['r',48,68,22,4],['c',42,35,4]]},
         {h:[31,37],l:[[36,44,56,66],[56,66,68,68,70,84],[37,46,37,30,34,15]],p:[['l',28,42,52,70],['r',48,68,22,4],['c',34,13,4]]}],
 pushup:[{h:[23,55],l:[[29,58,58,68,88,82],[31,59,32,71,32,84]],p:[]},
         {h:[23,73],l:[[29,76,58,79,88,82],[30,76,40,72,30,84]],p:[]}],
 fly:[{h:[50,11],l:[[50,18,50,46],[50,46,43,84],[50,46,57,84],[50,21,30,25,15,23],[50,21,70,25,85,23]],p:[['k',4,6,15,23],['k',96,6,85,23]]},
      {h:[50,11],l:[[50,18,50,46],[50,46,43,84],[50,46,57,84],[50,21,40,31,48,36],[50,21,60,31,52,36]],p:[['k',4,6,48,36],['k',96,6,52,36]]}],
 dip:[{h:[46,10],l:[[46,17,47,44],[47,44,53,58,45,68],[48,19,53,30,54,40]],p:[['l',30,40,62,40],['l',34,40,34,84],['l',58,40,58,84]]},
      {h:[49,26],l:[[47,33,47,60],[47,60,53,74,45,84],[46,34,36,30,45,40]],p:[['l',30,40,62,40],['l',34,40,34,84],['l',58,40,58,84]]}],
 benchdip:[{h:[40,14],l:[[40,21,42,48],[42,48,62,50,78,84],[40,24,34,36,28,46]],p:[['r',14,46,20,4],['l',18,50,18,84]]},
           {h:[42,28],l:[[42,35,44,62],[44,62,62,62,78,84],[42,38,30,40,28,46]],p:[['r',14,46,20,4],['l',18,50,18,84]]}],
 pullup:[{h:[55,16],l:[[50,22,50,50],[50,50,52,66,50,80],[50,22,50,13,50,4]],p:[['l',30,4,70,4]]},
         {h:[55,6],l:[[50,13,50,41],[50,41,52,57,50,71],[50,14,42,19,50,4]],p:[['l',30,4,70,4]]}],
 vpull:[{h:[50,22],l:[[50,29,50,60],[50,60,64,60,64,84],[50,31,52,17,52,5]],p:[['r',38,62,24,4],['l',38,4,66,4],['k',52,0,52,4],['r',58,52,10,4]]},
        {h:[50,22],l:[[50,29,50,60],[50,60,64,60,64,84],[50,31,43,41,52,30]],p:[['r',38,62,24,4],['l',40,30,64,30],['k',52,0,52,30],['r',58,52,10,4]]}],
 pullover:[{h:[42,15],l:[[45,22,50,48],[50,48,52,66,50,84],[45,24,56,14,66,5]],p:[['k',72,0,66,5]]},
           {h:[42,15],l:[[45,22,50,48],[50,48,52,66,50,84],[45,24,52,36,56,46]],p:[['k',72,0,56,46]]}],
 hrow:[{h:[40,23],l:[[40,30,40,60],[40,60,56,56,70,64],[40,32,54,38,68,40]],p:[['r',28,62,22,4],['l',74,52,74,70],['k',68,40,94,42]]},
       {h:[40,23],l:[[40,30,40,60],[40,60,56,56,70,64],[40,32,28,40,44,44]],p:[['r',28,62,22,4],['l',74,52,74,70],['k',44,44,94,42]]}],
 dbrow:[{h:[22,30],l:[[28,34,62,36],[62,36,64,60,66,84],[30,36,30,50,30,62],[40,35,40,46]],p:[['r',18,46,36,4],['l',22,50,22,84],['l',50,50,50,84],['r',24,62,12,5]]},
        {h:[22,30],l:[[28,34,62,36],[62,36,64,60,66,84],[30,36,40,26,36,42],[40,35,40,46]],p:[['r',18,46,36,4],['l',22,50,22,84],['l',50,50,50,84],['r',30,40,12,5]]}],
 bbrow:[{h:[70,32],l:[[64,34,40,46],[40,46,46,64,46,84],[62,36,62,50,62,60]],p:[['c',62,62,5]]},
        {h:[70,32],l:[[64,34,40,46],[40,46,46,64,46,84],[62,36,52,40,58,50]],p:[['c',58,52,5]]}],
 vpress:[{h:[46,19],l:[[46,26,46,58],[46,58,60,60,62,84],[48,28,58,35,57,22]],p:[['l',40,28,40,62],['r',36,58,24,4],['r',52,18,10,5]]},
         {h:[46,19],l:[[46,26,46,58],[46,58,60,60,62,84],[48,28,55,15,54,3]],p:[['l',40,28,40,62],['r',36,58,24,4],['r',49,-1,10,5]]}],
 ohp:[{h:STAND.h,l:[...STAND.l,[52,21,58,29,61,21]],p:[['c',62,20,4.5]]},
      {h:STAND.h,l:[...STAND.l,[50,20,52,8,51,-3]],p:[['c',52,-4,5]]}],
 lateral:[{h:[50,11],l:[[50,18,50,46],[50,46,43,84],[50,46,57,84],[50,21,41,33,39,45],[50,21,59,33,61,45]],p:[['r',35,45,8,4],['r',57,45,8,4]]},
          {h:[50,11],l:[[50,18,50,46],[50,46,43,84],[50,46,57,84],[50,21,32,22,18,22],[50,21,68,22,82,22]],p:[['r',14,20,8,4],['r',78,20,8,4]]}],
 rear:[{h:STAND.h,l:[...STAND.l,[50,21,62,22,74,20]],p:[['k',96,18,74,20]]},
       {h:STAND.h,l:[...STAND.l,[50,21,42,17,57,13]],p:[['k',96,18,57,13]]}],
 revfly:[{h:[50,11],l:[[50,18,50,46],[50,46,43,84],[50,46,57,84],[50,21,46,31,50,38],[50,21,54,31,50,38]],p:[]},
         {h:[50,11],l:[[50,18,50,46],[50,46,43,84],[50,46,57,84],[50,21,32,22,18,22],[50,21,68,22,82,22]],p:[]}],
 curl:[{h:STAND.h,l:[...STAND.l,[52,21,55,33,58,45]],p:[['r',54,45,9,4]]},
       {h:STAND.h,l:[...STAND.l,[52,21,55,33,64,23]],p:[['r',60,20,9,4]]}],
 ext:[{h:STAND.h,l:[...STAND.l,[52,21,56,33,65,26]],p:[['k',68,-6,65,26]]},
      {h:STAND.h,l:[...STAND.l,[52,21,56,33,59,45]],p:[['k',68,-6,59,45]]}],
 ohext:[{h:[47,11],l:[[50,18,50,46],[50,46,51,65,50,84],[53,20,58,3,49,-3]],p:[['r',44,-6,9,5]]},
        {h:[47,11],l:[[50,18,50,46],[50,46,51,65,50,84],[53,20,58,3,61,-6]],p:[['r',57,-8,9,4]]}],
 plank:[{h:[18,54],l:[[24,57,58,61,90,68],[25,58,25,70,36,70]],p:[['l',8,72,96,72]],nf:1},
        {h:[18,54],l:[[24,57,58,61,90,68],[25,58,25,70,36,70]],p:[['l',8,72,96,72]],nf:1}],
 deadbug:[{h:[14,70],l:[[20,74,54,74],[54,74,56,58,70,58],[24,74,24,60,24,46]],p:[['l',4,79,96,79]],nf:1},
          {h:[14,70],l:[[20,74,54,74],[54,74,72,72,90,72],[24,74,14,70,4,70]],p:[['l',4,79,96,79]],nf:1}],
 hlr:[{h:[55,16],l:[[50,22,50,50],[50,50,51,67,50,84],[50,22,50,13,50,4]],p:[['l',30,4,70,4]],nf:1},
      {h:[55,16],l:[[50,22,50,50],[50,50,67,46,85,44],[50,22,50,13,50,4]],p:[['l',30,4,70,4]],nf:1}],
 crunch:[{h:[50,30],l:[[50,37,50,62],[50,62,50,84,66,84],[50,38,56,34,54,30]],p:[['k',56,0,54,30]]},
         {h:[70,62],l:[[64,57,50,62],[50,62,50,84,66,84],[64,57,66,52,70,56]],p:[['k',56,0,70,56]]}],
 squat:[{h:[51,10],l:[[50,18,50,46],[50,46,53,65,50,84],[50,21,43,27,45,21]],p:[['c',45,21,4.5]]},
        {h:[51,29],l:[[46,36,36,60],[36,60,58,64,50,84],[45,38,37,44,40,39]],p:[['c',40,39,4.5]]}],
 goblet:[{h:[50,11],l:[[50,18,50,46],[50,46,53,65,50,84],[50,22,56,32,54,28]],p:[['r',53,26,7,9]]},
         {h:[49,29],l:[[46,36,36,60],[36,60,58,64,50,84],[46,40,52,50,52,46]],p:[['r',51,44,7,9]]}],
 legpress:[{h:[22,37],l:[[25,44,38,64],[38,64,44,44,56,50],[26,46,34,54,38,62]],p:[['l',18,42,34,68],['r',30,64,16,4],['l',53,40,59,60]]},
           {h:[22,37],l:[[25,44,38,64],[38,64,55,54,72,46],[26,46,34,54,38,62]],p:[['l',18,42,34,68],['r',30,64,16,4],['l',69,36,75,56]]}],
 lunge:[{h:[48,11],l:[[48,18,48,46],[48,46,60,64,62,84],[48,46,40,62,24,60],[48,21,46,32,46,42]],p:[['r',8,60,22,4],['l',12,64,12,84],['r',42,42,8,4]]},
        {h:[46,29],l:[[46,36,44,62],[44,62,64,66,62,84],[44,62,38,80,24,60],[46,38,44,48,44,58]],p:[['r',8,60,22,4],['l',12,64,12,84],['r',40,58,8,4]]}],
 kneeext:[{h:[40,23],l:[[40,30,40,56],[40,56,56,56,58,76],[40,32,46,44,48,56]],p:[['l',32,30,32,58],['r',30,58,30,5],['c',58,76,3.5]]},
          {h:[40,23],l:[[40,30,40,56],[40,56,56,56,74,50],[40,32,46,44,48,56]],p:[['l',32,30,32,58],['r',30,58,30,5],['c',74,50,3.5]]}],
 hinge:[{h:[50,11],l:[[50,18,50,46],[50,46,52,65,50,84],[50,21,50,33,50,44]],p:[['c',50,47,5]]},
        {h:[70,34],l:[[64,36,40,46],[40,46,44,65,46,84],[63,38,63,49,63,58]],p:[['c',63,61,5]]}],
 kbswing:[{h:[70,34],l:[[64,36,40,46],[40,46,46,65,46,84],[63,38,56,50,48,58]],p:[['c',47,62,5]]},
          {h:[50,11],l:[[50,18,50,46],[50,46,52,65,50,84],[50,21,62,26,74,24]],p:[['c',78,24,5]]}],
 thrust:[{h:[17,43],l:[[22,48,40,70],[40,70,56,60,60,84],[23,50,32,60,40,66]],p:[['r',4,47,18,4],['l',8,51,8,84],['c',40,66,5]]},
         {h:[17,43],l:[[22,48,42,52],[42,52,58,54,60,84],[23,50,33,52,42,48]],p:[['r',4,47,18,4],['l',8,51,8,84],['c',42,47,5]]}],
 backext:[{h:[57,24],l:[[53,31,42,60],[42,60,60,60,62,84],[52,34,57,40,52,44]],p:[['r',30,60,24,4],['l',44,22,38,36]]},
          {h:[38,22],l:[[40,29,42,60],[42,60,60,60,62,84],[41,32,46,39,41,43]],p:[['r',30,60,24,4],['l',31,24,31,40]]}],
 rot:[{h:[44,22],l:[[44,29,46,60],[46,60,62,60,64,84],[44,32,36,38,32,34]],p:[['r',36,60,24,4],['l',30,28,30,40]]},
      {h:[48,22],l:[[46,29,46,60],[46,60,62,60,64,84],[46,32,56,38,60,34]],p:[['r',36,60,24,4],['l',62,28,62,40]]}],
 kneeflex:[{h:[15,53],l:[[21,56,52,56],[52,56,70,56,86,56],[24,57,30,64,34,58]],p:[['r',10,60,72,4],['l',16,64,16,84],['l',76,64,76,84],['c',86,52,3.5]]},
           {h:[15,53],l:[[21,56,52,56],[52,56,70,56,76,40],[24,57,30,64,34,58]],p:[['r',10,60,72,4],['l',16,64,16,84],['l',76,64,76,84],['c',76,36,3.5]]}],
 calf:[{h:[50,11],l:[[50,18,50,46],[50,46,51,64,50,76],[50,76,58,78],[50,21,50,34,50,44]],p:[['r',46,78,18,6]]},
       {h:[50,5],l:[[50,12,50,40],[50,40,51,58,50,70],[50,70,58,78],[50,15,50,28,50,38]],p:[['r',46,78,18,6]]}],
 lpcalf:[{h:[22,37],l:[[25,44,38,64],[38,64,58,52,66,54],[26,46,34,54,38,62]],p:[['l',18,42,34,68],['r',30,64,16,4],['l',64,44,70,64]]},
         {h:[22,37],l:[[25,44,38,64],[38,64,58,52,68,48],[26,46,34,54,38,62]],p:[['l',18,42,34,68],['r',30,64,16,4],['l',66,38,72,58]]}],
};
POSE.press=POSE.hpress;
/* 繪製：把每段折線依位置判斷成軀幹／腿／手臂，畫成有厚度、有輪廓的人形；主要肌群用紅色標示 */
function chains(sp){const L=sp.l.map(a=>{const p=[];for(let i=0;i<a.length;i+=2)p.push([a[i],a[i+1]]);return p});
  const hip=L[0][1],out=[{pts:L[0],kind:'body'}],legEnds=[];
  for(const c of L.slice(1)){const near=(q,r)=>Math.hypot(q[0]-r[0],q[1]-r[1])<3.5;
    if(near(c[0],hip)){out.push({pts:c,kind:'leg'});legEnds.push(c[c.length-1])}
    else if(legEnds.some(q=>near(c[0],q)))out.push({pts:c,kind:'foot'})
    else out.push({pts:c,kind:'arm'})}
  return out}
function boneW(kind,i,n){if(kind==='body')return i===0?11:7.5;if(kind==='leg')return n===2?7:(i===0?8.2:6.4);if(kind==='arm')return n===2?4.8:(i===0?5.8:4.8);return 4.4}
const P2=p=>p[0].toFixed(1)+' '+p[1].toFixed(1);
function bonesSvg(chs,cls,dx,dy){let ol='',fi='';for(const c of chs){const n=c.pts.length;for(let i=0;i<n-1;i++){const a=[c.pts[i][0]+dx,c.pts[i][1]+dy],b=[c.pts[i+1][0]+dx,c.pts[i+1][1]+dy],w=boneW(c.kind,i,n),d=`M${P2(a)}L${P2(b)}`;ol+=`<path class="ol" d="${d}" stroke-width="${w+2.6}"/>`;fi+=`<path class="fi" d="${d}" stroke-width="${w}"/>`}}return`<g class="${cls}">${ol}${fi}</g>`}
function highlight(chs,m){let s='';const seg=(a,b,f0,f1,w)=>{const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];s+=`<path class="hl" d="M${P2(p(f0))}L${P2(p(f1))}" stroke-width="${w}"/>`};
  const body=chs[0],legs=chs.filter(c=>c.kind==='leg'),arms=chs.filter(c=>c.kind==='arm'&&c.pts.length===3);
  if(m==='chest'||m==='back')seg(body.pts[0],body.pts[1],.12,.55,8);
  if(m==='core')seg(body.pts[0],body.pts[1],.5,.92,8);
  if(m==='shoulders')for(const a of arms)s+=`<circle class="hlc" cx="${a.pts[0][0].toFixed(1)}" cy="${a.pts[0][1].toFixed(1)}" r="4.2"/>`;
  if(m==='biceps'||m==='triceps')for(const a of arms)seg(a.pts[0],a.pts[1],.15,.9,3.8);
  if(m==='quads'||m==='posterior'){if(legs.length)for(const l of legs)seg(l.pts[0],l.pts[1],.12,.88,l.pts.length===2?4.6:5.6);else if(body.pts.length>2)seg(body.pts[1],body.pts[2],.1,.55,5.2)}
  if(m==='calves'){if(legs.length)for(const l of legs){const n=l.pts.length;seg(l.pts[n-2],l.pts[n-1],n===2?.55:.12,.8,4.2)}else if(body.pts.length>2)seg(body.pts[1],body.pts[2],.6,.92,4.6)}
  return s}
function propsSvg(ps,front){let s='';for(const p of ps){
  if(p[0]==='r'&&!front)s+=`<rect class="pf" x="${p[1]}" y="${p[2]}" width="${p[3]}" height="${p[4]}" rx="1.8"/>`;
  else if(p[0]==='l'&&!front)s+=`<line class="pr" x1="${p[1]}" y1="${p[2]}" x2="${p[3]}" y2="${p[4]}"/>`;
  else if(p[0]==='k'&&!front)s+=`<line class="ca" x1="${p[1]}" y1="${p[2]}" x2="${p[3]}" y2="${p[4]}"/><circle class="pul" cx="${p[1]}" cy="${p[2]}" r="2.6"/>`;
  else if(p[0]==='c'&&front)s+=`<circle class="plate" cx="${p[1]}" cy="${p[2]}" r="${p[3]+.6}"/><circle class="hole" cx="${p[1]}" cy="${p[2]}" r="1.3"/>`}return s}
function drawPose(sp,m){const chs=chains(sp),side=!(chs.filter(c=>c.kind==='leg').length>1&&chs.filter(c=>c.kind==='arm').length>1);
  const legs=chs.filter(c=>c.kind==='leg'||c.kind==='foot'),arms=chs.filter(c=>c.kind==='arm');
  let s='';if(!sp.nf){const feet=legs.length?legs.map(c=>c.pts[c.pts.length-1]):[chs[0].pts[chs[0].pts.length-1]];const xs=feet.map(f=>f[0]);s+=`<line class="fl" x1="2" y1="84.5" x2="98" y2="84.5"/><ellipse class="sh" cx="${((Math.min(...xs)+Math.max(...xs))/2).toFixed(1)}" cy="85" rx="${(Math.max(...xs)-Math.min(...xs))/2+9}" ry="2"/>`}
  s+=propsSvg(sp.p,false);
  if(side){const farL=chs.filter(c=>c.kind==='leg').length===1?legs:[],farA=arms.length===1?arms:[];s+=bonesSvg([...farL,...farA],'far',2.6,-1.2)}
  s+=bonesSvg(chs.filter(c=>c.kind!=='arm'),'near',0,0)+bonesSvg(arms,'near',0,0)+highlight(chs,m);
  s+=`<circle class="hd" cx="${sp.h[0].toFixed(1)}" cy="${sp.h[1].toFixed(1)}" r="6.3"/>`+propsSvg(sp.p,true);return s}
function lerpPose(a,b,t){const same=a.l.length===b.l.length&&a.l.every((x,i)=>x.length===b.l[i].length);if(!same)return t<.5?a:b;
  const L=(x,y)=>x+(y-x)*t,pr=a.p.length===b.p.length&&a.p.every((q,i)=>q[0]===b.p[i][0])?a.p.map((q,i)=>q.map((v,j)=>j?L(v,b.p[i][j]):v)):(t<.5?a.p:b.p);
  return{h:[L(a.h[0],b.h[0]),L(a.h[1],b.h[1])],l:a.l.map((x,i)=>x.map((v,j)=>L(v,b.l[i][j]))),p:pr,nf:a.nf}}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function figure(e){const ps=POSE[e.img]||POSE[e.pat];if(!ps)return'';const lab=`${esc(e.n)}動作示意，紅色是主要練到的${MUS[e.m]}`;
  if(RM)return`<div class="fig"><svg viewBox="-2 -12 214 108" role="img" aria-label="${lab}：起始與結束姿勢">${drawPose(ps[0],e.m)}<path class="ar" d="M101 38 l8 5 -8 5z"/><g transform="translate(110,0)">${drawPose(ps[1],e.m)}</g><text x="50" y="94" text-anchor="middle">起始</text><text x="160" y="94" text-anchor="middle">結束</text></svg><span class="fig-k"><i></i>${MUS[e.m]}</span></div>`;
  return`<div class="fig" data-fx="${e.id}"><svg viewBox="-4 -12 108 100" role="img" aria-label="${lab}，動畫示範起始到結束姿勢">${drawPose(ps[0],e.m)}</svg><span class="fig-k"><i></i>${MUS[e.m]}</span><span class="fig-l">起始</span></div>`}
/* 動畫：起始停一下 → 做到結束 → 停一下 → 回到起始，約 3 秒一輪 */
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
function phase(c){return c<.14?0:c<.47?ease((c-.14)/.33):c<.62?1:c<.95?1-ease((c-.62)/.33):0}
(function loop(){if(!RM&&!document.hidden){const c=(performance.now()%3000)/3000,t=phase(c);
  for(const el of document.querySelectorAll('.fig[data-fx]')){const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const e=BYID[el.dataset.fx],ps=POSE[e.img]||POSE[e.pat];
    el.firstElementChild.innerHTML=drawPose(lerpPose(ps[0],ps[1],t),e.m);el.lastElementChild.textContent=t<.5?'起始':'結束'}}
  setTimeout(loop,40)})();

/* ───── 台大健身中心：最適與上限人數 ───── */
const NTU = { best: 80, max: 161 };

/* ───── 開放時間與「現在去，還是晚點去？」 ───── */

// 官方開放時間（從 0 點起算的分鐘），0＝星期一：平日 6–22、週六 9–22、週日 9–18
const OPEN_HOURS = [
  [360, 1320], [360, 1320], [360, 1320], [360, 1320], [360, 1320],
  [540, 1320], [540, 1080]
];

// 台灣現在是星期幾（0＝星期一）、幾點幾分（分鐘）
function twNow() {
  const now = new Date(Date.now() + 8 * 60 * 60 * 1000);
  return {
    day: (now.getUTCDay() + 6) % 7,
    min: now.getUTCHours() * 60 + now.getUTCMinutes()
  };
}

// 分鐘轉成 HH:MM
function clock(m) {
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}

function isOpen(t) {
  const [open, close] = OPEN_HOURS[t.day];
  return t.min >= open && t.min < close;
}

// 下次開門：今天還沒開就是今天，不然是明天
function nextOpen(t) {
  if (t.min < OPEN_HOURS[t.day][0]) {
    return { day: t.day, word: '今天', min: OPEN_HOURS[t.day][0] };
  }
  const day = (t.day + 1) % 7;
  return { day, word: '明天', min: OPEN_HOURS[day][0] };
}

// 某天某個半小時的歷史平均人數，沒有資料回傳 null
function slotAvg(day, m) {
  const dayData = weekly.gym.find(d => d.weekday === day);
  const slot = dayData?.slots.find(s => s.time === clock(m));
  return slot && Number.isFinite(slot.avg) && slot.avg >= 0 ? slot.avg : null;
}

// 長條圖＋一句建議
function goPanel(title, bars, tone, tip, note, mood) {
  const max = Math.max(1, ...bars.map(b => b.n));
  return `
    <h3>${title}</h3>
    <div class="go-bars">
      ${bars.map(b => `
        <div class="${b.cls || ''}" title="${b.t} 約 ${b.n} 人">
          <b><i style="height:${Math.max(4, Math.round(b.n / max * 100))}%"></i></b>
          <span>${b.label}</span>
        </div>
      `).join('')}
    </div>
    ${mood ? `<div class="go-say">${mascot(mood, 52)}<div class="go-tip ${tone}">${tip}</div></div>` : `<div class="go-tip ${tone}">${tip}</div>`}
    <p class="small muted">${note}</p>
  `;
}

// 開放中：比較現在和接下來 3 小時；閉館或快關門：推薦下次開館那天比較空的時段
function goCard() {
  const t = twNow();
  const close = OPEN_HOURS[t.day][1];
  const slot0 = t.min - t.min % 30;

  if (isOpen(t) && close - t.min > 30) {
    const base = slotAvg(t.day, slot0);
    const fresh = crowd.state === 'ok' && Date.now() - crowd.updated <= 30 * 60000;
    const now = fresh ? crowd.count : base;

    if (now !== null) {
      // 今天比平常多或少：用現在人數校正後面的預估（平常太少人時不校正）
      const ratio = fresh && base >= 10
        ? Math.min(1.5, Math.max(0.5, crowd.count / base))
        : 1;

      const next = [];
      for (let m = slot0 + 30; m <= slot0 + 180 && m < close; m += 30) {
        const avg = slotAvg(t.day, m);
        if (avg !== null) next.push({ m, n: Math.round(avg * ratio) });
      }

      if (next.length) {
        // 只推薦離關門還有 1 小時以上的時段，不然去了也練不完
        const ok = next.filter(x => close - x.m >= 60);
        const best = ok.length ? ok.reduce((a, b) => (b.n < a.n ? b : a)) : null;
        const n0 = Math.round(now);

        // 晚點去要少四分之一以上、而且至少少 10 人，才建議等
        const later = !!best && best.n <= n0 * 0.75 && n0 - best.n >= 10;
        const left = close - t.min;

        const bars = [
          { label: '現在', t: '現在', n: n0, cls: later ? 'now' : 'now go' },
          ...next.map(x => ({
            label: clock(x.m), t: clock(x.m), n: x.n,
            cls: later && x === best ? 'pick' : ''
          }))
        ];

        const tip = later
          ? `<b>${clock(best.m)} 去，大約少 ${n0 - best.n} 人</b>
             <span>預估約 ${best.n} 人，比現在空很多</span>`
          : `<b>現在去就好</b>
             <span>${left < 120 ? `${clock(close)} 關門，現在去還有 ${left} 分鐘`
               : next.every(x => x.n >= n0) ? '接下來只會越來越多人' : '接下來 3 小時人數差不多'}</span>`;

        const note = fresh
          ? `「現在」是即時人數；之後是同時段的歷史平均${ratio !== 1 ? '，並依今天的人數調整' : ''}。`
          : '暫時沒有即時人數，以下都是同時段的歷史平均。';

        return goPanel('現在去，還是晚點去？', bars, later ? 'pick' : 'ok', tip, note, later ? 'happy' : 'go');
      }
    }
  }

  // 閉館或快關門：看下次開館那天，每小時一條，跳過剛開門的第一小時
  const o = isOpen(t) ? nextOpen({ day: t.day, min: close }) : nextOpen(t);
  const end = OPEN_HOURS[o.day][1];
  const hours = [];

  for (let m = o.min + 60; m < end; m += 60) {
    const vals = [slotAvg(o.day, m), slotAvg(o.day, m + 30)].filter(v => v !== null);
    if (vals.length) {
      hours.push({ m, n: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) });
    }
  }

  const title = `${o.word}什麼時候去比較空？`;

  if (!hours.length) {
    return `<h3>${title}</h3><p class="small muted">還沒有足夠的歷史資料。</p>`;
  }

  // 早上、下午、晚上各挑人最少的 1 小時，讓使用者選自己有空的
  const parts = [['早上', 0, 720], ['下午', 720, 1020], ['晚上', 1020, 1440]];
  const picks = parts
    .map(([name, from, to]) => {
      const inPart = hours.filter(h => h.m >= from && h.m < to);
      if (!inPart.length) return null;
      return { name, h: inPart.reduce((a, b) => (b.n < a.n ? b : a)) };
    })
    .filter(Boolean);

  const bars = hours.map(h => ({
    label: h.m % 180 === 0 ? String(h.m / 60) : '',
    t: clock(h.m),
    n: h.n,
    cls: picks.some(p => p.h === h) ? 'pick' : ''
  }));

  const tip = picks.map(p => `
    <span class="go-row"><em>${p.name}</em><b>${clock(p.h.m)}–${clock(p.h.m + 60)}</b><small>約 ${p.h.n} 人</small></span>
  `).join('');

  return goPanel(title, bars, 'pick list', tip,
    `每條是 1 小時的歷史平均，${clock(o.min)} 開門；不含剛開門的第一小時。`);
}
/* ───── 狀態與儲存 ───── */
/* 小組版（kobechiu.github.io/pocket-coach）和個人版在同一個網域，localStorage 共用。
   個人版用自己的鍵；第一次打開時從小組版的鍵 OLD_KEY 複製資料過來，小組版的資料不動。 */
const KEY='pocket-coach-personal-v1',OLD_KEY='zujian-proto-v2';
const DAY=864e5;
function defaults(){const gym={};for(const k in EQ)gym[k]=true;return{tab:'today',profile:null,ob:{step:0,ans:{}},time:45,pick:false,sel:[],draft:null,active:null,summary:null,gym,history:[]}}
let S;
try{S=JSON.parse(localStorage.getItem(KEY))||JSON.parse(localStorage.getItem(OLD_KEY))}catch(e){S=null}
if(!S||!S.gym||!Array.isArray(S.history))S=defaults();
S.history=S.history.filter(h=>!h.sample);   // 舊版預設的範例紀錄一律拿掉，免得新使用者以為自己練過
S.selCleared=false;
// 不認得的動作（例如別的版本存的）直接略過，不要讓整個畫面當掉
if(S.draft&&!Array.isArray(S.draft.items))S.draft=null;
if(S.draft){S.draft.items=S.draft.items.filter(en=>en&&BYID[en.id]);if(!S.draft.items.length)S.draft=null}
if(S.active&&!Array.isArray(S.active.entries))S.active=null;
if(S.active)S.active.entries=S.active.entries.filter(en=>en&&BYID[en.id]);
for(const k in EQ)if(!(k in S.gym))S.gym[k]=true;   // 舊使用者也補上新增的器材
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const P=()=>S.profile||{exp:'none',freq:3,time:45,goal:'muscle',strength:'mid',sex:'na',age:null};
const WHO=()=>({sex:P().sex,age:P().age});
const loc=()=>S.loc||'ntu';   // 在哪裡練：ntu（台大健身中心）／other（其他健身房）
applyLoc();

/* ───── 計算 ───── */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmtW=w=>Number.isInteger(+w)?String(+w):String(+(+w).toFixed(2));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const maxLv=()=>P().exp==='none'?1:2;
function lastTrained(){const t={};for(const h of S.history)for(const en of h.entries){const e=BYID[en.id];if(!e||!en.sets.length)continue;if(!t[e.m]||h.t>t[e.m])t[e.m]=h.t}return t}
function recovery(){const t=lastTrained(),now=Date.now(),out={};for(const m of MUS_ORDER){if(!t[m]){out[m]={st:'ready',h:Infinity,txt:'還沒有紀錄'};continue}const h=(now-t[m])/36e5;out[m]={st:Logic.recoveryStatus(h),h,txt:h<24?Math.max(1,Math.round(h))+' 小時前練過':Math.floor(h/24)+' 天前練過'}}return out}
function lastSets(id){let best=null;for(const h of S.history){if(h.sample)continue;const en=h.entries.find(x=>x.id===id&&x.sets.length);if(en&&(!best||h.t>best.t))best={t:h.t,sets:en.sets}}return best}
function avail(e,occ){return e.eq.every(q=>S.gym[q]&&!(occ||[]).includes(q))}
const minW = e => Logic.minW(e);
// 往上或往下跳 n 格：台大有配重片數字的機器跳到下一片，其他照加重單位
const stepN=(e,w,n)=>{for(let k=0;k<Math.abs(n);k++)w=Logic.stepW(e,w,Math.sign(n));return w};
const startW = (e, lvl) => Logic.startW(e, lvl, +(P().bw || 0), WHO());
const rx = e => Logic.rx(e, P());
function suggest(e,r,lvl){ return Logic.suggest(e, r, lvl, lastSets(e.id), +(P().bw || 0), WHO()); }
// extra：課表找不到不同模式的動作時，主要動作多做的組數（最多 5 組）
function mkEntry(e,lvl,extra){lvl=lvl||P().strength||'mid';let r=rx(e);if(extra)r={...r,sets:Math.min(5,r.sets+extra)};const sg=suggest(e,r,lvl);return{id:e.id,rx:r,sg,lvl,extra:extra||0,sets:Array.from({length:r.sets},()=>({w:sg.w,r:sg.reps,done:false}))}}
// 大肌群的第二個動作也偏好多關節（例如背：引體向上之後排划船，不是直臂下壓）
function score(e,ctx){let s=0;if(ctx.first&&e.comp)s+=4;if(ctx.second&&e.comp)s+=1.5;if(!ctx.first&&!e.comp)s+=1;if(!ctx.pats.has(e.pat))s+=2;if(lastSets(e.id))s+=1.5;if(P().exp==='none'&&e.eq.some(q=>MACHINE.includes(q)))s+=2.5;return s}
function makePlan(ms){
  const n=COUNT[S.time]||5,order=[...ms].sort((a,b)=>(BIG.includes(b)-BIG.includes(a))||MUS_ORDER.indexOf(a)-MUS_ORDER.indexOf(b));
  const alloc=Object.fromEntries(order.map(m=>[m,0]));let left=n;
  for(const m of order){if(left<=0)break;alloc[m]++;left--}
  let guard=0;while(left>0&&guard++<20){for(const m of order){if(left<=0)break;const cap=BIG.includes(m)?3:2;if(alloc[m]<cap&&(BIG.includes(m)||guard>1)){alloc[m]++;left--}}}
  const used=new Set(),items=[],short=[],extra={};
  for(const m of order){const pats=new Set(),one=new Set(EX.filter(e=>e.m===m).map(e=>e.pat)).size===1;let main=null;for(let k=0;k<alloc[m];k++){
    let c=EX.filter(e=>e.m===m&&!used.has(e.id)&&avail(e)&&e.lv<=maxLv());
    if(!c.length){if(!main)short.push(MUS[m]);break}
    // 同一部位不排相同模式的動作（例如槓鈴臥推＋啞鈴臥推）；二頭、小腿只有一種模式，可以排不同器材的
    if(k>0&&!one){c=c.filter(e=>!pats.has(e.pat));if(!c.length){extra[main.id]=(extra[main.id]||0)+1;continue}}
    const ctx={first:!main,second:!!main&&pats.size===1&&BIG.includes(m),pats};c.sort((a,b)=>score(b,ctx)-score(a,ctx));const e=c[0];used.add(e.id);pats.add(e.pat);items.push(e);if(!main)main=e}}
  items.sort((a,b)=>(b.comp-a.comp)||((a.m==='core')-(b.m==='core'))||order.indexOf(a.m)-order.indexOf(b.m));
  return{items:items.map(e=>mkEntry(e,null,extra[e.id])),short:[...new Set(short)]}}
function alts(e,occ,inPlan){
  return EX.filter(x=>x.id!==e.id&&x.m===e.m&&!inPlan.includes(x.id)&&avail(x,occ)&&x.lv<=maxLv())
    .map(x=>({x,s:(x.pat===e.pat?3:0)+(x.comp===e.comp?1:0)+x.s.filter(q=>e.s.includes(q)).length*.5+(lastSets(x.id)?.5:0)+(P().exp==='none'&&x.eq.some(q=>MACHINE.includes(q))?.8:0)}))
    .sort((a,b)=>b.s-a.s).slice(0,4).map(o=>o.x)}
function todayPlanMs(){const p=P(),rec=recovery(),n=COUNT[S.time]||5,last=[...S.history].sort((a,b)=>b.t-a.t)[0],lastMs=last?last.ms:[];
  const ok=list=>{const r=list.filter(m=>rec[m].st!=='fresh');return r.length?r:list};
  const skipNote=list=>{const sk=list.filter(m=>rec[m].st==='fresh');return sk.length?'已避開 48 小時內練過的'+sk.map(m=>MUS[m]).join('、')+'。':''};
  if(p.exp!=='none'&&p.freq>=4){const wasLower=lastMs.some(m=>['quads','posterior','calves'].includes(m)),pool=wasLower?UPPER:LOWER;
    return{ms:ok(pool).slice(0,Math.min(n,4)),why:`每週 4 次以上適合上下半身輪流；上次練${wasLower?'下':'上'}半身，今天練${wasLower?'上':'下'}半身。${skipNote(pool)}`}}
  if(p.exp!=='none'&&p.freq===3){const PPL=[['推','chest','shoulders','triceps'],['拉','back','biceps'],['腿','quads','posterior','calves']];
    const score=d=>d.slice(1).filter(m=>lastMs.includes(m)).length;const li=last?PPL.reduce((bi,d,i)=>score(d)>score(PPL[bi])?i:bi,0):2;const nx=PPL[(li+1)%3];
    return{ms:ok(nx.slice(1)),why:`每週 3 次適合推／拉／腿輪流；${last?`上次以「${PPL[li][0]}」為主，`:''}今天練「${nx[0]}」。`}}
  const base=['quads','chest','back','posterior','shoulders','core'];
  return{ms:ok(base).slice(0,n),why:`${p.exp==='none'?'剛開始練':'每週 1–2 次'}最適合全身訓練，每個大肌群各一個動作。${skipNote(base)}`}}

let pendingImport=null,importErr='',importMsg=''
function exportBackup(){const d=new Date(),stamp=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`
  const data={app:'pocket-coach',version:1,exported:d.toISOString(),profile:S.profile||null,gym:S.gym||{},history:Array.isArray(S.history)?S.history.filter(x=>!x.sample):[]}
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download=`pocket-coach-備份-${stamp}.json`;document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),1000);importErr='';importMsg=`已匯出 ${data.history.length} 筆訓練紀錄。`;renderMe()}
function checkBackup(raw){let data;try{data=JSON.parse(raw)}catch(_){return{ok:false,err:'這不是有效的 JSON 檔案'}}
  if(!data||typeof data!=='object'||Array.isArray(data)||data.app!=='pocket-coach')return{ok:false,err:'這不是口袋教練的備份檔'}
  if(!Array.isArray(data.history))return{ok:false,err:'備份檔缺少訓練紀錄陣列（history）'}
  const bad=data.history.find(x=>!x||typeof x!=='object'||x.t==null||!Array.isArray(x.entries))
  if(bad)return{ok:false,err:'備份檔中有紀錄缺少時間（t）或動作明細（entries）'};return{ok:true,data}}
// 匯入的紀錄補齊欄位：缺 sets 的動作略過，缺 ms 就從動作推回部位，避免紀錄頁當掉
function fixRec(x){const entries=x.entries.filter(en=>en&&en.id&&Array.isArray(en.sets)).map(en=>({...en,sets:en.sets.filter(s=>s&&typeof s==='object')}));
  const ms=Array.isArray(x.ms)&&x.ms.every(m=>MUS[m])?x.ms:[...new Set(entries.map(en=>BYID[en.id]&&BYID[en.id].m).filter(Boolean))];
  return{...x,t:typeof x.t==='number'?x.t:Date.parse(x.t),ms,entries}}
function applyImport(mode){if(!pendingImport||!Array.isArray(pendingImport.history))return
  const incoming=pendingImport.history.filter(x=>x&&!x.sample).map(fixRec).filter(x=>x.entries.length&&Number.isFinite(x.t)),base=Array.isArray(S.history)?S.history.filter(x=>!x.sample):[]
  if(mode==='replace'){S.history=incoming.slice().sort((a,b)=>b.t-a.t)}
  else{const seen=new Set(base.map(x=>x.id).filter(id=>id!=null)),out=base.slice()
    for(const item of incoming){if(item.id!=null&&seen.has(item.id))continue;out.push(item);if(item.id!=null)seen.add(item.id)}
    S.history=out.sort((a,b)=>b.t-a.t)}
  if(pendingImport.profile&&typeof pendingImport.profile==='object')S.profile=pendingImport.profile
  if(pendingImport.gym&&typeof pendingImport.gym==='object')S.gym=Object.assign({},S.gym||{},pendingImport.gym)
  const cnt=incoming.length;pendingImport=null;importErr='';importMsg=`已匯入 ${cnt} 筆訓練紀錄。`
  if(S.loc)applyLoc();S.summary=null;S.active=null;S.draft=null;S.tab='today'
  save();render();toast(importMsg);scrollTo(0,0)}

/* ───── 趣味句子：同一天、同樣的選擇會拿到同一句，不會一直跳 ───── */
// 開頭是 ♥ 的句子，鼠肌肌會換成愛心眼說
const FUN={
  quads:['腿日，別想逃。','上半身再壯，也要有腿撐著。','深蹲架在等你。','♥最喜歡粗粗壯壯的腿了～'],
  posterior:['腿日，別想逃。','臀腿練好，走路都有風。','♥翹屁的你，誰不喜歡？'],
  calves:['♥我好喜歡小腿爆青筋的人'],
  chest:['胸肌不會自己長出來。','臥推椅空著嗎？快去。','♥大肌肌，愛了愛了～'],
  back:['背是練給別人看的。'],
  shoulders:['寬肩膀，帥死了。','♥倒三角，有誰不愛？'],
  biceps:['袖子準備好被撐開了嗎？','♥好喜歡裡面有小老鼠的手臂～'],
  triceps:['♥好喜歡三頭大大的人～'],
  core:['♥巧克力腹肌，還以為是竹北林漢呢！'],
  any:['你的肌肉在等你。','少滑一下手機，多做一組。','今天不練，明天的你會怪你。','別再站在器材前發呆了。','來都來了，練一下吧。','沙發會想你，但它可以等。'],
  done:['又變強一點了。','今天的你，贏過昨天的你。','記下來了，下次再加一點。','肌肉正在偷偷長大中。','喝水、吃飯、睡飽，剩下交給時間。'],
  rest:['休息結束，上吧！','下一組，你可以的。','時間到，別再滑手機囉。'],
  empty:['第一組總是最難的，開始吧。','空空的課表，等你來填。']};
function fun(list,seed){let h=0;for(const ch of new Date().toDateString()+seed)h=(h*31+ch.charCodeAt(0))>>>0;return list[h%list.length]}
// 跟著「最後點的部位」說話：S.sel 依點選順序排列，最後一個就是剛剛點的
function funFor(ms){const m=ms[ms.length-1];return m&&FUN[m]?fun(FUN[m],m):fun(FUN.any,'any')}

/* ───── 吉祥物「鼠肌肌」：顏色在 style.css 的 --ham 系列，動畫也在 style.css（.ms 開頭）
   mood：happy 開心、go 加油（舉啞鈴、眨眼）、tired 累了（流汗）、hi 揮手、sleep 睡覺、flex 秀肌肉、love 愛心眼 ───── */
function mascot(mood,size){const x=60,y=66,E=(a,b)=>`<path class="mi" d="${a}" stroke-width="${b}"/>`;
  const dumb=(x1,x2,yy)=>`<rect class="md" x="${x1}" y="${yy-2}" width="${x2-x1}" height="4" rx="2"/><rect class="md" x="${x1-4}" y="${yy-8}" width="7" height="16" rx="2"/><rect class="md" x="${x2-3}" y="${yy-8}" width="7" height="16" rx="2"/>`;
  const paw=(cx,cy,r)=>`<circle class="mb" cx="${cx}" cy="${cy}" r="${r||6}"/>`;
  const smile=`<path class="mm" d="M${x-7} ${y+5}q7 11 14 0z"/>`;
  const heart=cx=>`<path class="mh" d="M${cx} ${y+6}l-8.5-8.5a4.7 4.7 0 0 1 8.5-6a4.7 4.7 0 0 1 8.5 6z"/>`;
  let f=`<ellipse class="mk" cx="${x-20}" cy="${y+7}" rx="8.5" ry="5.5"/><ellipse class="mk" cx="${x+20}" cy="${y+7}" rx="8.5" ry="5.5"/>`,arms;
  if(mood==='happy'||mood==='hi')f+=E(`M${x-16} ${y-1}q5-7 10 0M${x+6} ${y-1}q5-7 10 0`,3)+smile;
  else if(mood==='go'||mood==='flex')f+=E(`M${x-18} ${y-11}l9 3M${x+18} ${y-11}l-9 3`+(mood==='go'?`M${x-6} ${y+8}h12`:''),2.6)+`<g class="m-blink"><circle class="me" cx="${x-11}" cy="${y-1}" r="3.6"/><circle class="me" cx="${x+11}" cy="${y-1}" r="3.6"/></g>`+(mood==='flex'?smile:'');
  else if(mood==='love')f+=`<g class="m-love">${heart(x-11)}${heart(x+11)}</g>`+smile;
  else if(mood==='sleep')f+=E(`M${x-15} ${y-2}q5 5 10 0M${x+5} ${y-2}q5 5 10 0`,2.6)+`<ellipse class="me" cx="${x}" cy="${y+9}" rx="2.6" ry="3"/><text class="mz mz1" x="80" y="46" style="font-size:40px">z</text><text class="mz mz2" x="100" y="28" style="font-size:30px">z</text>`;
  else f+=E(`M${x-15} ${y-1}h8M${x+7} ${y-1}h8M${x-7} ${y+9}q3.5-4 7 0q3.5 4 7 0`,2.6)+`<path class="ms-drop" d="M${x+27} ${y-18}q-4 7 0 9q4-2 0-9z"/>`;
  if(mood==='hi')arms=paw(30,96)+`<g class="m-wave">${paw(101,58,7)}<path class="mi" d="M108 44q5 4 3 10M113 40q7 6 4 15" stroke-width="2"/></g>`;
  else if(mood==='flex')arms=`<g class="m-flex"><path class="ma" d="M28 80L11 66L13 46"/>${paw(9,62,8.5)}${paw(13,42,7)}</g><g class="m-flex m-flex2"><path class="ma" d="M92 80L109 66L107 46"/>${paw(111,62,8.5)}${paw(107,42,7)}</g>`;
  else if(mood==='love')arms=paw(46,100)+paw(74,100);
  else if(mood==='tired'||mood==='sleep')arms=dumb(30,90,110)+paw(42,106)+paw(78,106);
  else arms=`<g class="${mood==='go'?'m-lift':''}">${dumb(24,96,96)+paw(30,96)+paw(90,96)}</g>`;
  return`<svg class="ms" viewBox="0 0 120 120" width="${size}" height="${size}" style="width:${size}px;height:${size}px" aria-hidden="true"><g class="m-breath"><circle class="mb" cx="34" cy="40" r="11"/><circle class="mb" cx="86" cy="40" r="11"/><circle class="mr" cx="34" cy="40" r="5.5"/><circle class="mr" cx="86" cy="40" r="5.5"/><ellipse class="mb" cx="60" cy="74" rx="41" ry="38"/><ellipse class="ml" cx="60" cy="92" rx="25" ry="18"/>${f}${arms}</g></svg>`}
// 鼠肌肌說話：一張小圖加對話框；sayFun 遇到 ♥ 開頭的句子改用愛心眼
const say=(mood,txt,size)=>`<div class="coach">${mascot(mood,size||64)}<p class="fun">${txt}</p></div>`;
const sayFun=t=>t[0]==='♥'?say('love',t.slice(1)):say('go',t);

/* ───── 畫面 ───── */
const V=document.getElementById('view');
const OB=[
 {k:'loc',m:'hi',q:'你在哪裡練？',sub:'選台大會套用實地調查的器材，並顯示即時人數。之後可以在「設定」修改。',opts:[['ntu','台大健身中心','機器重量照現場配重片上的數字建議'],['other','其他健身房','器材自己勾選，重量用公斤']]},
 {k:'exp',m:'happy',q:'你有重訓的經驗嗎？',opts:[['none','完全沒練過','第一次走進健身房'],['lt6','練過，但不到半年','知道一些動作，還不太會排課表'],['gt6','半年以上','想要更有系統地練']]},
 {k:'freq',m:'go',q:'每週想練幾次？',sub:'剛開始練的話，一週 2–3 次就很足夠，恢復跟訓練一樣重要。',opts:[[2,'1–2 次'],[3,'3 次'],[4,'4 次以上']]},
 {k:'time',m:'go',q:'每次大概有多少時間？',opts:[[30,'30 分鐘'],[45,'45 分鐘'],[60,'60 分鐘'],[75,'75 分鐘以上']]},
 {k:'goal',m:'flex',q:'主要目標是什麼？',opts:[['muscle','增肌','想變壯、線條更明顯'],['str','力量','想推得更重：重量大、次數少'],['fat','減脂','想變精實，搭配飲食效果最好'],['health','健康','維持體能、改善久坐姿勢']]},
 {k:'strength',m:'go',q:'你覺得自己目前的力量？',sub:'用伏地挺身估算，女生用跪姿。不確定就選「中」，之後會依你每組的回饋調整。',opts:[['low','低','伏地挺身做不到 10 下'],['mid','中','伏地挺身可以做 10～25 下'],['high','高','伏地挺身可以做 25 下以上']]},
 {k:'sex',m:'happy',q:'你的生理性別？',sub:'男女平均肌力不同，用來估算第一次的起始重量。資料只存在這支手機。',opts:[['m','男'],['f','女'],['na','不想回答','用中間值估算，之後依回饋調整']]},
 {k:'age',m:'happy',q:'你的年齡？',sub:'50 歲以後肌力會慢慢下降，起始重量會保守一點。',opts:[['a18','18–29 歲'],['a30','30–49 歲'],['a50','50–64 歲'],['a65','65 歲以上','開始前建議先諮詢醫師或專業人員']]},
 {k:'body',m:'love',q:'身高和體重（選填）',sub:'體重用來微調起始重量。資料只存在這支手機。',input:true}];
function renderOnboarding(){const o=S.ob,step=o.step;
  if(step<0){V.innerHTML=`<div class="ob hero-copy">${say('hi','嗨，我是鼠肌肌，你的口袋教練！回答幾個問題，我幫你排課表。',80)}<h1>進健身房，不用再想要練什麼</h1><ul><li>回答 ${OB.length} 個問題，約 1 分鐘</li><li>依你的經驗和時間排好今天的課表，每個動作都有示意圖</li><li>器材有人在用時一鍵換動作，練完自動建議下次重量</li></ul><button class="btn primary" type="button" data-act="ob-start">開始</button><button class="btn link" type="button" data-act="ob-skip">先用預設值逛逛</button></div>`;return}
  const q=OB[step],a=o.ans;
  let h=`<div class="ob"><div class="ob-prog" aria-label="第 ${step+1} 題，共 ${OB.length} 題">${OB.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div><div class="coach ob-ask">${mascot(q.m,72)}<h1 class="fun">${q.q}</h1></div>${q.sub?`<p class="sub">${q.sub}</p>`:''}`;
  if(q.input)h+=`<div class="inputs"><label for="ob-h">身高（公分）<input id="ob-h" inputmode="numeric" type="number" min="100" max="230" value="${a.h||''}" placeholder="170"></label><label for="ob-w">體重（公斤）<input id="ob-w" inputmode="decimal" type="number" min="30" max="200" value="${a.bw||''}" placeholder="65"></label></div><button class="btn primary" type="button" data-act="ob-finish">完成</button><button class="btn link" type="button" data-act="ob-finish" data-skip="1">略過這題</button>`;
  else h+=`<div class="choice">${q.opts.map(([v,t,d])=>`<button type="button" data-act="ob-pick" data-v="${v}" aria-pressed="${String(a[q.k])===String(v)}"><b>${t}</b>${d?`<span>${d}</span>`:''}</button>`).join('')}</div>`;
  h+=`<div class="row">${step>0?`<button class="btn sm ghost" type="button" data-act="ob-back">← 上一題</button>`:''}</div></div>`;
  V.innerHTML=h}

/* ───── 台大健身中心即時人數 ───── */

// 10 秒逾時；舊版 Safari（iOS 15）沒有 AbortSignal.timeout，就不設逾時
const timeout = ms => AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined;

const CROWD_URL =
  'https://raw.githubusercontent.com/kobechiu/gym-crowd/main/data/latest.json';

// 記錄目前的資料讀取狀態
let crowd = { state: 'loading' };
/* ───── 每週健身中心平均人數 #5 ───── */

// 歷史人數資料來源
const WEEKLY_URL =
  'https://raw.githubusercontent.com/kobechiu/gym-crowd/main/data/weekly_avg.json';

// 紀錄資料讀取狀態
let weekly = { state: 'loading' };

// 取得每週各時段的平均人數
async function loadWeekly() {
  try {
    const res = await fetch(WEEKLY_URL, {
      cache: 'no-store',
      signal: timeout(10000)
    });

    if (!res.ok) {
      throw new Error('歷史資料讀取失敗');
    }

    const data = await res.json();

    // 檢查資料格式
    if (
      !Array.isArray(data.gym) ||
      data.gym.length !== 7 ||
      !data.gym.every(day => Array.isArray(day.slots)) ||
      !Number.isInteger(data.range?.days) ||
      data.range.days <= 0
    ) {
      throw new Error('歷史資料格式錯誤');
    }

    // 儲存成功取得的資料
    weekly = {
      state: 'ok',
      gym: data.gym,
      days: data.range.days,
      updated: data.updated,
      best: data.best_capacity
    };

  } catch {
    // 網路異常或資料讀取失敗
    weekly = { state: 'error' };
  }

  // 只更新健身中心卡片
  const el = document.getElementById('crowd');

  if (el) {
    el.outerHTML = crowdCard();
  }
}

// 開啟網頁時讀取歷史資料
loadWeekly();

// 每小時重新取得一次歷史資料
setInterval(loadWeekly, 60 * 60 * 1000);
   
// 從 GitHub 取得最新健身房人數
async function loadCrowd() {
  try {
    const res = await fetch(CROWD_URL, {
      cache: 'no-store',
      signal: timeout(10000)
    });

    // 確認資料是否成功取得
    if (!res.ok) {
      throw new Error('讀取失敗');
    }

    // 將 JSON 資料轉換成 JavaScript 物件
    const data = await res.json();

    // 取得台大綜合體育館健身中心的資料
    const { count, capacity } =
      data.venues['台大綜合體育館'].gym;

    const updated = Date.parse(data.updated);

    // 檢查資料是否正常
    if (
      !Number.isInteger(count) ||
      count < 0 ||
      !Number.isInteger(capacity) ||
      capacity <= 0 ||
      count > capacity ||
      !Number.isFinite(updated)
    ) {
      throw new Error('資料格式錯誤');
    }

    // 成功取得資料
    crowd = {
      state: 'ok',
      count,
      capacity,
      updated
    };

  } catch {
    // 網路異常或資料讀取失敗
    crowd = { state: 'error' };
  }

  // 只更新人數卡片，避免影響其他功能
  const el = document.getElementById('crowd');

  if (el) {
    el.outerHTML = crowdCard();
  }
}

// 產生健身中心人數卡片
function crowdCard() {

  // 狀態一：讀取中
  let info = '<span>讀取最新人數中…</span>';

  // 狀態二：讀取失敗
  const t = twNow();

  // 閉館時間：不顯示人數，告訴使用者下次幾點開
  if (!isOpen(t)) {
    const o = nextOpen(t);
    info = `
      <div style="grid-column:1/-1">${say('sleep','健身房睡了，我也睡了。',56)}</div>
      <div><span class="big shut">現在不開放</span></div>

      <div><b>${o.word} ${clock(o.min)} 開</b></div>

      <div class="small muted" style="grid-column:1/-1">
        開放時間：平日 6–22、週六 9–22、週日 9–18
      </div>
    `;

  } else if (crowd.state === 'error') {
    info = `
      <div style="grid-column:1/-1">
        <b>暫時無法取得人數</b>
        <div class="small muted">
          其他功能照常使用，稍後會自動重試。
        </div>
      </div>
    `;

  } else if (crowd.state === 'ok') {

    const { count, capacity, updated } = crowd;

    // 計算資料距離現在多久
    const age = Math.max(0, Date.now() - updated);
    const minutes = Math.floor(age / 60000);

    // 超過30分鐘視為資料可能過舊
    const stale = age > 30 * 60000;

    // 判斷健身房擁擠程度
    const [color, label] =
      count < NTU.best / 2
        ? ['low', '人少']
        : count <= NTU.best
        ? ['mid', '適中']
        : ['high', '擁擠'];

    // 資料過舊時降低透明度
    const opacity = stale ? 0.45 : 1;

    // 狀態三、四：正常顯示或資料過舊
    info = `
      <div style="opacity:${opacity}">
        <span class="big">${count}</span> 人
      </div>

      <div class="stack" style="gap:3px">
        <span>
          <span class="lv ${color}"
                style="opacity:${opacity}">
            ${label}
          </span>
        </span>

        <span class="small muted">
          最適 ${NTU.best} 人 · 上限 ${capacity} 人
        </span>

        <span class="small muted">
          ${stale ? '資料可能過舊：' : ''}
          更新於 ${minutes} 分鐘前
        </span>
      </div>
    `;
  }

  // 組合即時人數與熱度圖
  return `
    <section id="crowd">
      <h2>台大健身中心</h2>

      <div class="panel crowd">

        ${info}

        <div class="small muted"
             style="grid-column:1/-1">
          資料來源：臺大體育室場地租借系統
        </div>

      </div>

      ${heatmapCard()}

    </section>
  `;
}


/* ───── 每週人數熱度圖與時段推薦 #5 ───── */

function heatmapCard() {

  // 狀態一：讀取中
  if (weekly.state === 'loading') {
    return `
      <div class="panel">
        <span class="small muted">
          正在讀取歷史人數資料…
        </span>
      </div>
    `;
  }

  // 狀態二：讀取失敗
  if (weekly.state === 'error') {
    return `
      <div class="panel">
        <b>暫時無法取得歷史人數</b>
        <p class="small muted">
          其他功能仍可正常使用。
        </p>
      </div>
    `;
  }

  // 星期名稱
  const days = ['一','二','三','四','五','六','日'];

  // 台灣今天星期幾
  const today = twNow().day;

  // 根據平均人數決定顏色等級 0–4（顏色寫在 style.css 的 .lv0–.lv4，深色模式也看得清楚）
  function getLevel(avg) {
    if (avg < 20) return 0;
    if (avg < 40) return 1;
    if (avg < 60) return 2;
    if (avg < 80) return 3;
    return 4;
  }

  // 產生熱度圖：step 是每格幾分鐘（30 給電腦、60 給手機）
  function buildHeat(step) {
    let html = '';

    days.forEach((label, index) => {

      const dayData = weekly.gym.find(
        day => day.weekday === index
      );

      // 今天所在的列加上粗框
      html += `<div class="hr${index === today ? ' today' : ''}"><span class="d">${label}</span>`;

      // 從06:00到22:00
      for (let m = 6 * 60; m < 22 * 60; m += step) {

        const time = hhmm(m);
        const range = time + '–' + hhmm(m + step);

        // 這一格涵蓋的半小時資料（1 小時一格時取兩筆的平均）
        const vals = [];
        for (let k = m; k < m + step; k += 30) {
          const slot = dayData?.slots.find(item => item.time === hhmm(k));
          if (slot && Number.isFinite(slot.avg)) vals.push(slot.avg);
        }

        // 閉館或沒有資料
        if (!vals.length) {
          const t = `星期${label} ${range} 閉館或無資料`;
          html += `<i class="c closed" data-act="heat" data-t="${t}" title="${t}"></i>`;
          continue;
        }

        // 有資料時根據人數呈現不同顏色
        const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
        const t = `星期${label} ${range} 平均 ${avg} 人`;
        html += `<i class="c lv${getLevel(avg)}" data-act="heat" data-t="${t}" title="${t}"></i>`;
      }

      html += '</div>';
    });

    return html;
  }

  // 分鐘轉成 HH:MM
  function hhmm(m) {
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  // 製作顏色圖例
  const legend = [0, 1, 2, 3, 4].map(n => `<i class="lv${n}"></i>`).join('');

  // 回傳完整畫面
  return `
    <div class="panel heatmap-panel">

      ${goCard()}

      <h3>每週各時段平均人數</h3>

      <div class="heat h30">
        ${buildHeat(30)}
      </div>

      <div class="heat h60">
        ${buildHeat(60)}
      </div>

      <div class="heat-axis h30">
        <i></i>
        <span>6</span>
        <span>9</span>
        <span>12</span>
        <span>15</span>
        <span>18</span>
        <span style="grid-column:span 2">21</span>
      </div>

      <div class="heat-axis h60">
        <i></i>
        <span>6</span>
        <span>9</span>
        <span>12</span>
        <span>15</span>
        <span>18</span>
        <span style="grid-column:span 1">21</span>
      </div>

      <p class="heat-info" id="heatInfo">點格子看平均人數</p>

      <div class="heat-legend">

        <span>人少</span>

        <span class="ramp">
          ${legend}
        </span>

        <span>人多</span>

        <span>
          <i class="closed-key"></i>
          閉館或無資料
        </span>

        <span>粗框＝今天</span>

      </div>

      <p class="small muted">
        每格代表 30 分鐘（手機上每格 1 小時）。
      </p>

    </div>
  `;
}

// 開啟網頁時立即讀取一次
loadCrowd();

// 每5分鐘自動重新取得最新人數
setInterval(loadCrowd, 5 * 60 * 1000);
/* 肌肉圖：只畫左半邊，右半邊用鏡像（scale(-1,1)），座標以身體中線為 x=0 */
const BODY_L=`<path d="M0 44 L-10 44 C-20 46 -29 50 -33 56 C-36 62 -32 70 -30 78 L-28 100 C-27 114 -25 124 -26 134 C-27 142 -28 148 -27 156 L0 162 Z"/>
<path d="M-35 57 C-44 59 -48 70 -47 82 L-48 104 C-49 111 -46 115 -42 115 C-38 115 -36 110 -36 104 L-33 82 C-33 72 -33 63 -35 57 Z"/>
<path d="M-47 117 C-51 129 -52 143 -52 155 C-52 161 -47 161 -46 155 L-40 129 C-39 123 -41 117 -47 117 Z"/><ellipse cx="-49" cy="166" rx="4.5" ry="7"/>
<path d="M-27 156 C-31 172 -30 192 -24 211 L-8 211 C-6 193 -4 176 -2 161 Z"/>
<path d="M-23 215 C-26 229 -24 245 -19 255 L-10 255 C-8 243 -8 229 -9 215 Z"/><path d="M-19 255 L-21 263 L-6 263 L-10 255 Z"/>`;
const MAP_F={shoulders:`<path d="M-34 56 C-43 57 -48 67 -47 81 C-43 75 -37 69 -31 67 C-30 62 -31 58 -34 56 Z"/>`,
 chest:`<path d="M-3 58 L-28 60 C-32 66 -31 75 -26 82 C-18 87 -8 87 -3 83 Z"/>`,
 biceps:`<path d="M-45 85 C-47 93 -47 103 -44 110 C-40 109 -37 101 -36 91 C-37 87 -40 85 -45 85 Z"/>`,
 core:`<rect x="-12" y="89" width="9" height="12" rx="3"/><rect x="-12" y="103" width="9" height="12" rx="3"/><rect x="-12" y="117" width="9" height="13" rx="3"/><path d="M-25 92 C-27 104 -26 118 -23 131 L-15 133 L-15 92 Z"/>`,
 quads:`<path d="M-25 162 C-28 176 -27 193 -21 208 C-17 210 -13 209 -11 205 C-9 191 -10 175 -12 163 Z"/>`,
 calves:`<path d="M-22 219 C-24 229 -23 239 -19 247 L-15 247 C-14 237 -15 227 -16 219 Z"/>`};
const MAP_B={back:`<path d="M0 44 L-12 48 C-20 52 -28 55 -32 58 L-16 64 C-10 72 -4 84 0 96 Z"/><path d="M-28 66 C-31 80 -29 98 -24 118 C-16 121 -8 117 -2 109 L-4 98 C-12 86 -20 75 -28 66 Z"/>`,
 shoulders:MAP_F.shoulders,
 triceps:`<path d="M-46 83 C-48 93 -47 103 -44 111 C-41 111 -38 105 -37 97 C-37 89 -40 83 -46 83 Z"/>`,
 posterior:`<path d="M-2 135 C-12 131 -24 133 -27 143 C-29 153 -24 163 -14 165 C-8 165 -3 161 -2 155 Z"/><path d="M-25 167 C-27 181 -25 196 -20 209 L-12 209 C-10 195 -10 181 -11 167 Z"/>`,
 calves:`<path d="M-23 217 C-26 227 -24 241 -18 249 C-14 245 -12 237 -11 227 C-12 221 -15 217 -18 217 Z"/>`};
function bodyMap(rec,sel){
  const both=p=>`${p}<g transform="scale(-1,1)">${p}</g>`;
  const g=(m,inner)=>`<g class="mz st-${rec[m].st}${sel.includes(m)?' sel':''}" data-act="mus" data-m="${m}"><title>${MUS[m]}：${rec[m].txt}</title>${both(inner)}</g>`;
  const fig=(cx,map)=>`<g transform="translate(${cx},2)"><ellipse class="base" cx="0" cy="22" rx="12.5" ry="15.5"/><rect class="base" x="-6" y="35" width="12" height="11" rx="3"/><g class="base">${both(BODY_L)}</g>${Object.entries(map).map(([m,p])=>g(m,p)).join('')}</g>`;
  return`<svg viewBox="0 0 300 282" role="img" aria-label="身體部位與恢復狀態，點選肌群可選擇要練的部位">${fig(75,MAP_F)}${fig(225,MAP_B)}<text x="75" y="280" text-anchor="middle">正面</text><text x="225" y="280" text-anchor="middle">背面</text></svg>`}
function seg(name,opts,cur,label,mini){return`<div class="field">${label?`<span id="lab-${name}">${label}</span>`:''}<div class="seg${mini?' mini':''}" role="group" ${label?`aria-labelledby="lab-${name}"`:`aria-label="${name}"`}>${opts.map(([v,t])=>`<button type="button" data-act="set" data-k="${name}" data-v="${v}" aria-pressed="${String(cur)===String(v)}">${t}</button>`).join('')}</div></div>`}
// 從課表拿掉一個動作；這個部位沒有其他動作時也從這次的部位拿掉。keep：面板還開著，課表空了也先不要清掉
function removeEntry(where,i,keep){const draft=where==='draft',list=draft?S.draft.items:S.active.entries,en=list.splice(i,1)[0];delArm=-1;
  const ms=draft?S.draftMs:S.active.ms,m=BYID[en.id].m;
  if(ms&&!list.some(x=>BYID[x.id].m===m)){if(draft)S.draftMs=ms.filter(x=>x!==m);else{const k=ms.indexOf(m);if(k>=0)ms.splice(k,1)}}
  if(draft&&!list.length&&!keep)S.draft=null}
let delArm=-1;   // 訓練中要刪掉已記錄的動作時，先問一次
function delBtn(e,i,where){return`<button type="button" class="x-del" data-act="del" data-i="${i}" data-where="${where}" aria-label="刪除 ${esc(e.n)}">✕</button>`}
// 只有機器和纜繩會遇到磅／公斤不一樣，槓鈴、啞鈴不顯示
function unitBtn(e){return e.unit==='kg'&&e.eq.some(q=>q==='cable'||MACHINE.includes(q))?`<button class="btn sm" type="button" data-act="unit" data-id="${e.id}">改用${e.lb?'公斤':'磅'}</button>`:''}
function eqChips(e,occ){return e.eq.length?e.eq.map(q=>`<span class="eq${(occ||[]).includes(q)?' busy':''}">${EQ[q]}</span>`).join(''):'<span class="eq">徒手</span>'}
function rxText(e,r){const u=e.unit==='sec'?'秒':'下';return`<span class="num">${r.sets}</span> 組 × <span class="num">${r.lo}–${r.hi}</span> ${u} · 休息 <span class="num">${r.rest>=60?(r.rest/60)+'</span> 分':r.rest+'</span> 秒'}`}
function lvlPicker(en,i,where){const e=BYID[en.id];if(!en.sg.first||e.unit==='bw'||e.unit==='sec')return'';if(where==='active'&&en.sets.some(s=>s.done))return'';
  return`<div class="lvl"><span>這個動作對你來說</span><div class="seg mini" role="group" aria-label="${esc(e.n)}對你來說吃不吃力">${Object.entries(LV).map(([v,t])=>`<button type="button" data-act="lvl" data-i="${i}" data-where="${where}" data-v="${v}" aria-pressed="${en.lvl===v}">${t}</button>`).join('')}</div></div>`}

function renderToday(){
  if(S.summary)return renderSummary();
  if(S.active)return renderWorkout();
  const rec=recovery(),p=P(),plan=todayPlanMs();
  // 一進來先幫忙選好建議的部位；使用者自己清空後就不再自動填
  if(!S.sel.length&&!S.draft&&!S.selCleared)S.sel=[...plan.ms];
  let h=loc()==='ntu'?crowdCard():'';
  const same=plan.ms.length===S.sel.length&&plan.ms.every(m=>S.sel.includes(m));
  h+=`<h2 class="h-main">今天想練哪？</h2>${sayFun(funFor(S.sel))}<div class="panel stack">
   <p class="small muted" style="margin:0">${S.history.length?'':'還沒有紀錄，每個部位都可以練。'}點身體或下面的名稱，可以自己選。</p>
   <div class="map">${bodyMap(rec,S.sel)}<div class="legend"><span><i class="dot d-ready"></i>可以練</span><span><i class="dot d-mid"></i>還在恢復</span><span><i class="dot d-fresh"></i>剛練過</span><span><i class="dot d-sel"></i>已選</span></div></div>
   <div class="names">${MUS_ORDER.map(m=>`<button type="button" class="nm" data-act="mus" data-m="${m}" aria-pressed="${S.sel.includes(m)}"><i class="dot d-${rec[m].st}"></i>${MUS[m]}</button>`).join('')}</div>
   <details class="why-rec"><summary>${same?'已選好建議的部位':'建議練'+plan.ms.map(m=>MUS[m]).join('、')}，為什麼？</summary><p>${esc(plan.why)}</p></details>${same?'':'<button class="btn link" type="button" data-act="apply-rec">依照建議</button>'}`;
  h+=seg('time',[[30,'30 分'],[45,'45 分'],[60,'60 分'],[75,'75 分']],S.time,'今天有多少時間')+
   `<button class="btn primary" type="button" data-act="gen" ${S.sel.length?'':'disabled'}>${S.sel.length?'產生課表：'+S.sel.map(m=>MUS[m]).join('、'):'先選要練的部位'}</button>${S.sel.length?'<button class="btn link" type="button" data-act="clear-sel">清除選擇</button>':''}</div>
   <div class="panel free"><div><b>已經知道要練什麼？</b><span class="small muted">不用建議，自己一個個挑動作，直接記錄。</span></div><button class="btn" type="button" data-act="free">自己挑動作</button></div>`;
  if(S.draft){const d=S.draft;
    h+=`<h2 id="draftHead">課表預覽 · ${d.items.length} 個動作 · ${GOALS[p.goal]}</h2><div class="stack">`+(d.short.length?`<div class="notice">這間健身房的器材不夠排 ${d.short.join('、')} 的動作，可以到「設定」調整器材。</div>`:'')+
    d.items.map((en,i)=>{const e=BYID[en.id];return`<article class="ex">${figure(e)}<div class="ex-head"><div><h3>${esc(e.n)}</h3><div class="rx">練${MUS[e.m]} · ${rxText(e,en.rx)}</div></div><span class="badge">${e.eq.some(q=>MACHINE.includes(q))?'器械':e.eq.length?'自由重量':'徒手'}</span>${delBtn(e,i,'draft')}</div>
      ${lvlPicker(en,i,'draft')}<div class="sugg${en.sg.cls?' '+en.sg.cls:''}">${esc(en.sg.txt)}</div><div class="eqs">${eqChips(e)}</div>
      <div class="ex-actions"><button class="btn sm" type="button" data-act="swap" data-i="${i}" data-where="draft">換一個</button>${unitBtn(e)}<a class="btn sm" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n+' '+e.en)}" target="_blank" rel="noopener">教學影片 ↗</a></div></article>`}).join('')+
    `<button class="btn" type="button" data-act="add-open" data-where="draft">＋ 加一個動作</button><button class="btn primary" type="button" data-act="start">開始訓練</button><p class="small muted">示意圖是簡化的線條圖，只表示起始與結束姿勢，正式版可換成實拍照片。</p></div>`}
  V.innerHTML=h}

function renderWorkout(){
  const a=S.active,mins=Math.max(0,Math.round((Date.now()-a.start)/6e4)),doneSets=a.entries.reduce((n,en)=>n+en.sets.filter(s=>s.done).length,0),total=a.entries.reduce((n,en)=>n+en.sets.length,0);
  let h=`<div class="panel live"><div><div class="small muted">訓練中 · ${a.free?'自己挑的動作':GOALS[a.goal]||''}</div><div><span class="big" id="mins">${mins}</span> 分鐘 · <span class="num" style="font-size:20px">${doneSets}/${total}</span> 組</div></div>
    ${a.occ.length?`<div class="small"><span class="muted">有人在用：</span><span class="occ" style="display:inline-flex">${a.occ.map(q=>`<button type="button" data-act="unocc" data-q="${q}" aria-pressed="true" aria-label="取消標記 ${EQ[q]}">${EQ[q]} ✕</button>`).join('')}</span></div>`:''}</div><div class="stack" style="margin-top:12px">`;
  if(!a.entries.length)h+=`${say('tired',fun(FUN.empty,'w'))}<div class="notice">按「＋ 加一個動作」挑今天要做的，重量會帶入你上次的紀錄。</div>`;
  h+=a.entries.map((en,i)=>{const e=BYID[en.id],allDone=en.sets.length&&en.sets.every(s=>s.done),busy=e.eq.some(q=>a.occ.includes(q));
    return`<article class="ex${allDone?' done':''}" id="ex-${i}"><div class="ex-head"><div><h3>${esc(e.n)}</h3><div class="rx">練${MUS[e.m]} · ${rxText(e,en.rx)}</div></div><span class="badge">${allDone?'完成':en.sets.filter(s=>s.done).length+'/'+en.sets.length}</span>${delBtn(e,i,'active')}</div>
      ${delArm===i?`<div class="confirm"><span>這個動作已經記錄 ${en.sets.filter(s=>s.done).length} 組，刪掉就不會存進紀錄。</span><button class="btn sm" type="button" data-act="del" data-i="${i}" data-where="active" data-force="1">刪除</button><button class="btn sm ghost" type="button" data-act="del-cancel">不要</button></div>`:''}
      ${allDone?'':figure(e)}${lvlPicker(en,i,'active')}<div class="sugg${en.sg.cls?' '+en.sg.cls:''}">${esc(en.sg.txt)}</div>
      ${busy&&!allDone?`<div class="notice">這個動作用的器材被標記為有人在用。</div>`:''}
      <div class="sets">${en.sets.map((s,j)=>setRow(e,en,i,j,s)).join('')}</div>
      <div class="cue">${esc(e.cue)}</div><div class="eqs">${eqChips(e,a.occ)}</div>
      <div class="ex-actions"><button class="btn sm" type="button" data-act="addset" data-i="${i}">＋ 加一組</button><button class="btn sm" type="button" data-act="swap" data-i="${i}" data-where="active">有人在用，換一個</button>${unitBtn(e)}<a class="btn sm" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n+' '+e.en)}" target="_blank" rel="noopener">教學影片 ↗</a></div></article>`}).join('');
  const left=total-doneSets;
  h+=`<button class="btn" type="button" data-act="add-open" data-where="active">＋ 加一個動作</button></div><div class="stack" style="margin-top:16px">${a.confirmEnd?`<div class="confirm"><span>還有 ${left} 組沒打勾，沒打勾的組不會存進紀錄。</span><button class="btn sm" type="button" data-act="finish" data-force="1">仍要結束</button><button class="btn sm ghost" type="button" data-act="cancel-end">繼續練</button></div>`:`<button class="btn primary" type="button" data-act="finish">結束訓練</button>`}
   ${a.confirmQuit?`<div class="confirm"><span>放棄這次訓練？已記錄的組數也會刪除。</span><button class="btn sm" type="button" data-act="quit" data-force="1">放棄</button><button class="btn sm ghost" type="button" data-act="cancel-quit">不要</button></div>`:`<button class="btn link" type="button" data-act="quit">放棄這次訓練</button>`}</div>`;
  V.innerHTML=h}
function setRow(e,en,i,j,s){const isBw=e.unit==='bw'||e.unit==='sec',ru=e.unit==='sec'?'秒':'下',wu=e.lb?'磅':e.unit==='each'?'kg／每手':'kg';
  const w=isBw?`<div class="step bw">自身體重</div>`:`<div class="step"><button type="button" data-act="bump" data-i="${i}" data-j="${j}" data-f="w" data-d="-1" aria-label="減重量">−</button><label><input id="w-${i}-${j}" inputmode="decimal" type="number" step="0.5" min="0" data-i="${i}" data-j="${j}" data-f="w" value="${s.w==null?'':showW(e,s.w)}" placeholder="?" aria-label="第 ${j+1} 組重量"><small>${wu}</small></label><button type="button" data-act="bump" data-i="${i}" data-j="${j}" data-f="w" data-d="1" aria-label="加重量">＋</button></div>`;
  let row=`<div class="set${s.done?' isdone':''}"><span class="idx">${j+1}</span>${w}<div class="step"><button type="button" data-act="bump" data-i="${i}" data-j="${j}" data-f="r" data-d="-1" aria-label="減次數">−</button><label><input id="r-${i}-${j}" inputmode="numeric" type="number" min="0" data-i="${i}" data-j="${j}" data-f="r" value="${s.r==null?'':s.r}" aria-label="第 ${j+1} 組次數"><small>${ru}</small></label><button type="button" data-act="bump" data-i="${i}" data-j="${j}" data-f="r" data-d="1" aria-label="加次數">＋</button></div><button type="button" class="tick" data-act="tick" data-i="${i}" data-j="${j}" aria-pressed="${s.done}" aria-label="第 ${j+1} 組完成">✓</button></div>`;
  if(s.done)row+=`<div class="feel" role="group" aria-label="第 ${j+1} 組的感覺"><span>這組感覺</span>${Object.entries(FEEL).map(([k,t])=>`<button type="button" data-act="feel" data-i="${i}" data-j="${j}" data-v="${k}" aria-pressed="${s.f===k}">${t}</button>`).join('')}</div>`;
  return row}

function renderSummary(){const h=S.history.find(x=>x.id===S.summary);if(!h){S.summary=null;return renderToday()}
  let vol=0,sets=0;for(const en of h.entries)for(const s of en.sets){sets++;vol+=(s.w||0)*s.r}
  const dur=Math.max(1,Math.round((h.end-h.t)/6e4));
  V.innerHTML=`<h2 class="h-main">訓練完成</h2>${say('flex',fun(FUN.done,h.id),84)}<div class="panel stack"><div class="stats"><div class="stat"><div class="big">${dur}</div><span>分鐘</span></div><div class="stat"><div class="big">${sets}</div><span>組</span></div><div class="stat"><div class="big">${Math.round(vol).toLocaleString()}</div><span>總量 kg</span></div></div>
  <p class="small muted" style="margin:0">總量＝重量 × 次數的加總，啞鈴以單手重量計，徒手動作不計。</p></div>
  <h2>下次怎麼練</h2><div class="stack">${h.entries.map(en=>{const e=BYID[en.id];if(!e)return'';const r=rx(e),sg=suggest(e,r,P().strength),best=en.sets.reduce((b,s)=>(s.w||0)*s.r>(b.w||0)*b.r?s:b,en.sets[0]);
    return`<article class="ex"><div class="ex-head"><div><h3>${esc(e.n)}</h3><div class="rx">最佳一組 <span class="num">${e.unit==='bw'||e.unit==='sec'?best.r+(e.unit==='sec'?' 秒':' 下'):wTxt(e,best.w)+' × '+best.r}</span></div></div></div><div class="sugg${sg.cls?' '+sg.cls:''}">${esc(sg.txt)}</div></article>`}).join('')||'<p class="muted">這次沒有打勾的組。</p>'}
  <button class="btn primary" type="button" data-act="done-summary">回到今天</button></div>`}

function renderLog(){const list=[...S.history].sort((a,b)=>b.t-a.t);const wd='日一二三四五六',fm={light:'輕',heavy:'重'};
  let h=`<h2>訓練紀錄 · ${list.length} 次</h2>`;
  if(!list.length)h+=`${say('tired',fun(FUN.empty,'log'))}<div class="panel"><p>到「今天」產生課表，練完按「結束訓練」就會存在這裡。</p></div>`;
  h+=`<div class="stack">`+list.map(x=>{const d=new Date(x.t);return`<article class="panel log-item"><div class="ex-head"><div><h3>${d.getMonth()+1}/${d.getDate()}（${wd[d.getDay()]}）</h3><div class="rx">${x.ms.map(m=>MUS[m]).join('、')}${GOALS[x.goal]?' · '+GOALS[x.goal]:''}</div></div>${x.sample?'<span class="badge">範例</span>':''}</div>
    ${x.entries.map(en=>{const e=BYID[en.id];if(!e)return'';return`<div class="log-ex"><span>${esc(e.n)}</span><span>${en.sets.map(s=>(e.unit==='bw'||e.unit==='sec'?s.r+(e.unit==='sec'?'s':''):showW(e,s.w)+(e.lb?'磅':'')+'×'+s.r)+(fm[s.f]?'<small>·'+fm[s.f]+'</small>':'')).join(' ')}</span></div>`}).join('')}</article>`}).join('')+`</div>`;
  if(list.length)h+=`<p class="small muted" style="margin-top:8px">「·輕」「·重」是你當組回報的感覺，會影響下次的重量建議。</p>`;
  V.innerHTML=h}

function renderMe(){const p=P(),on=Object.keys(EQ).filter(k=>S.gym[k]).length;
  const goalT=GOALS[p.goal],freqT=p.freq>=4?'4 次以上':p.freq===3?'3 次':'1–2 次';
  let h=`<h2>我的設定</h2><div class="panel stack"><dl class="kvs" style="margin:0"><div><dt>重訓經驗</dt><dd>${EXP[p.exp]}</dd></div><div><dt>每週</dt><dd>${freqT}</dd></div><div><dt>每次</dt><dd>${p.time} 分鐘</dd></div><div><dt>目標</dt><dd>${goalT}</dd></div><div><dt>力量自評</dt><dd>${LV[p.strength]}</dd></div><div><dt>性別／年齡</dt><dd>${SEXT[p.sex]||'—'}／${AGET[p.age]||'—'}</dd></div><div><dt>身高／體重</dt><dd>${p.h?p.h+' 公分':'—'}／${p.bw?p.bw+' 公斤':'—'}</dd></div></dl>
   ${S.profile?'':'<p class="small muted">目前使用預設值。</p>'}<button class="btn" type="button" data-act="ob-redo">重新回答問卷</button></div>
  <h2>在哪裡練</h2><div class="panel stack"><div class="seg" role="group" aria-label="在哪裡練">${[['ntu','台大健身中心'],['other','其他健身房']].map(([v,t])=>`<button type="button" data-act="loc" data-v="${v}" aria-pressed="${loc()===v}">${t}</button>`).join('')}</div><p class="small muted">${loc()==='ntu'?'首頁會顯示台大即時人數與熱度圖，機器重量照現場配重片上的數字建議。':'首頁不顯示台大人數，重量都用公斤。'}</p></div>
  <h2>健身房器材 · 可用 ${on}／${Object.keys(EQ).length} 項</h2><div class="notice">${loc()==='ntu'?'依台大健身中心實地調查（12/6、12/18），以下器材現場都有；機器重量是公斤，建議的重量會對齊配重片上的數字。':'請關掉你的健身房沒有的器材。'}關掉的器材不會出現在課表和換動作裡。</div>
  <div class="panel" style="margin-top:10px">${Object.entries(EQ).map(([k,n])=>`<div class="toggle"><span>${n} <span class="small muted">· ${EX.filter(e=>e.eq.includes(k)).length} 個動作</span></span><button type="button" class="sw" data-act="eq" data-q="${k}" aria-pressed="${!!S.gym[k]}" aria-label="${n}"></button></div>`).join('')}</div>
  <h2>資料</h2><div class="panel stack">${S.confirmClear?`<div class="confirm"><span>刪除這台裝置上的所有紀錄和設定？無法復原。</span><button class="btn sm" type="button" data-act="reset" data-force="1">全部刪除</button><button class="btn sm ghost" type="button" data-act="cancel-clear">取消</button></div>`:`<button class="btn" type="button" data-act="reset">刪除全部紀錄並重新開始</button>`}</div>`+`<h2>備份與搬家</h2><div class="panel stack"><p class="small muted" style="margin:0">匯出或匯入個人設定、器材設定與訓練紀錄（不含範例紀錄）。</p><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" type="button" data-act="backup-export">匯出備份</button><button class="btn" type="button" data-act="backup-pick">匯入備份</button></div><input id="backup-file-input" type="file" accept="application/json" style="display:none">${importErr?`<div class="notice">${esc(importErr)}</div>`:''}${importMsg&&!pendingImport?`<div class="notice">${esc(importMsg)}</div>`:''}${pendingImport?`<div class="confirm stack" style="margin-top:8px"><span>將匯入 ${pendingImport.history.length} 筆訓練紀錄</span><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" type="button" data-act="backup-merge">合併（依 id 去重）</button><button class="btn" type="button" data-act="backup-replace">取代（先清空再匯入）</button><button class="btn" type="button" data-act="backup-cancel">取消</button></div></div>`:''}</div>`;
  V.innerHTML=h}

function render(){const ob=!S.profile&&!S.obSkipped;document.getElementById('tabs').hidden=ob;
  if(ob){renderOnboarding();return}
  for(const t of['today','log','me']){const b=document.getElementById('tab-'+t);if(S.tab===t)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');b.innerHTML={today:'今天',log:'紀錄',me:'設定'}[t]+(t==='today'&&S.active&&S.tab!=='today'?'<i class="pip" aria-label="訓練中"></i>':'')}
  if(S.tab==='log')renderLog();else if(S.tab==='me')renderMe();else renderToday()}

/* ───── 換動作面板 ───── */
let sheetCtx=null;
function openSwap(where,i){const list=where==='draft'?S.draft.items:S.active.entries,en=list[i],e=BYID[en.id];
  const occ=where==='active'?[...S.active.occ]:[];
  if(where==='active'&&e.eq.length&&!e.eq.some(q=>occ.includes(q)))occ.push(e.eq.find(q=>q!=='bench'&&q!=='barbell')||e.eq[0]);
  sheetCtx={where,i,occ};drawSheet();document.getElementById('sheet').hidden=false;setTimeout(()=>{const f=document.querySelector('#sheetIn .alt');f&&f.focus()},30)}
// 加動作：上排選部位，下面列出這個部位可用、還沒在課表裡的動作
function openAdd(where){const ms=where==='draft'?S.draftMs||[]:S.active.ms||[];sheetCtx={where,add:true,added:0,m:ms[ms.length-1]||S.sel[0]||'chest'};drawSheet();document.getElementById('sheet').hidden=false}
function lastTxt(e){const l=lastSets(e.id);if(!l)return'';const s=l.sets[0];return' · 上次 '+(e.unit==='bw'||e.unit==='sec'?s.r+(e.unit==='sec'?' 秒':' 下'):wTxt(e,s.w)+' × '+s.r)}
function drawAdd(){const {where,m}=sheetCtx,list=where==='draft'?S.draft.items:S.active.entries,ids=list.map(x=>x.id);
  const cand=EX.filter(x=>x.m===m&&(ids.includes(x.id)||avail(x,where==='active'?S.active.occ:[])&&x.lv<=maxLv()));
  document.getElementById('sheetIn').setAttribute('aria-label','加一個動作');
  document.getElementById('sheetIn').innerHTML=`<div class="ex-head"><div><div class="small muted">${sheetCtx.added?`已加入 ${sheetCtx.added} 個，可以繼續挑`:'可以連續挑好幾個，加到最後面'}</div><h3>要加什麼動作？</h3></div><button class="btn sm${sheetCtx.added?' primary':' ghost'}" type="button" data-act="close-sheet">${sheetCtx.added?'完成':'關閉'}</button></div>
   <div class="names">${MUS_ORDER.map(k=>`<button type="button" class="nm" data-act="add-mus" data-m="${k}" aria-pressed="${k===m}">${MUS[k]}</button>`).join('')}</div>
   <div class="stack">${cand.length?cand.map(x=>`<button type="button" class="alt${ids.includes(x.id)?' on':''}" data-act="add-pick" data-id="${x.id}" aria-pressed="${ids.includes(x.id)}">${figure(x)}<b>${esc(x.n)}${ids.includes(x.id)?'<span class="added">✓ 已加入</span>':''}</b><span class="why">${x.eq.length?'用'+x.eq.map(q=>EQ[q]).join('＋'):'徒手'}${lastTxt(x)}</span><span class="eqs">${eqChips(x)}</span></button>`).join(''):`<div class="notice">沒有其他可用的${MUS[m]}動作了。可以到「我的」確認器材清單。</div>`}</div>`}
function drawSheet(){if(sheetCtx.add)return drawAdd();document.getElementById('sheetIn').setAttribute('aria-label','換動作');const {where,i,occ}=sheetCtx,list=where==='draft'?S.draft.items:S.active.entries,e=BYID[list[i].id];
  const cand=alts(e,occ,list.map(x=>x.id));
  document.getElementById('sheetIn').innerHTML=`<div class="ex-head"><div><div class="small muted">${where==='active'?'有人在用，換一個':'換一個動作'}</div><h3>${esc(e.n)} → 同樣練${MUS[e.m]}</h3></div><button class="btn sm ghost" type="button" data-act="close-sheet">關閉</button></div>
   ${where==='active'&&e.eq.length?`<div class="stack" style="gap:6px"><span class="small muted">哪個器材有人在用？點一下切換</span><div class="occ">${e.eq.map(q=>`<button type="button" data-act="occ" data-q="${q}" aria-pressed="${occ.includes(q)}">${EQ[q]}</button>`).join('')}</div></div>`:''}
   <div class="stack">${cand.length?cand.map(x=>`<button type="button" class="alt" data-act="pick" data-id="${x.id}">${figure(x)}<b>${esc(x.n)}</b><span class="why">${x.pat===e.pat?'相同動作模式':'換個角度練'} · ${x.eq.length?'用'+x.eq.map(q=>EQ[q]).join('＋'):'徒手'}${lastSets(x.id)?' · 你做過':''}</span><span class="eqs">${eqChips(x)}</span></button>`).join(''):`<div class="notice">沒有其他可用的${MUS[e.m]}動作了。可以等一下，或到「我的」確認器材清單。</div>`}</div>`}
function closeSheet(){document.getElementById('sheet').hidden=true;sheetCtx=null}

/* ───── 組間計時 ───── */
let rest=null,restTimer=null,actx=null;
function beep(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const t=actx.currentTime;for(const [d,f] of [[0,880],[.22,880],[.44,1320]]){const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.25,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.18);o.connect(g).connect(actx.destination);o.start(t+d);o.stop(t+d+.2)}}catch(e){}try{navigator.vibrate&&navigator.vibrate([180,80,180])}catch(e){}}
function startRest(sec){rest={end:Date.now()+sec*1000,total:sec};try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume&&actx.resume()}catch(e){}document.getElementById('restbar').hidden=false;tickRest();clearInterval(restTimer);restTimer=setInterval(tickRest,250)}
function tickRest(){if(!rest)return;const left=Math.max(0,rest.end-Date.now()),s=Math.ceil(left/1000);document.getElementById('restTime').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');document.getElementById('restBar').style.width=(left/(rest.total*1000)*100)+'%';if(left<=0){stopRest();beep();toast(FUN.rest[Math.floor(Math.random()*FUN.rest.length)],'go')}}
function stopRest(){rest=null;clearInterval(restTimer);document.getElementById('restbar').hidden=true}
// mood 有值時，提示左邊會出現鼠肌肌
let toastT=null;function toast(t,mood){const el=document.getElementById('toast');el.innerHTML=mood?mascot(mood,40)+`<span>${esc(t)}</span>`:esc(t);el.classList.toggle('with-ms',!!mood);el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,mood?3600:2600)}
let wake=null;async function keepAwake(){try{wake=await navigator.wakeLock.request('screen')}catch(e){}}

/* ───── 事件 ───── */
function finishWorkout(){const a=S.active,entries=a.entries.map(en=>({id:en.id,sets:en.sets.filter(s=>s.done&&s.r>0).map(s=>({w:+s.w||0,r:+s.r,f:s.f||null}))})).filter(en=>en.sets.length);
  const rec={id:'w'+a.start,t:a.start,end:Date.now(),ms:a.ms,goal:a.goal,entries};
  if(entries.length){S.history.push(rec);S.summary=rec.id}else toast('沒有打勾的組，這次不存紀錄');
  S.active=null;S.draft=null;stopRest();try{wake&&wake.release()}catch(e){}save();render();scrollTo(0,0)}
function applyLvl(en,v){const e=BYID[en.id];en.lvl=v;en.sg=suggest(e,en.rx,v);for(const s of en.sets)if(!s.done)s.w=en.sg.w}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const d=b.dataset,act=d.act;
  // 點熱度圖的格子：只更新下方說明，不重畫整個畫面
  if(act==='heat'){const info=document.getElementById('heatInfo');if(info)info.textContent=d.t;document.querySelectorAll('.heat .c.sel').forEach(c=>c.classList.remove('sel'));b.classList.add('sel');return}
  if(act==='ob-start'){S.ob={step:0,ans:{...(S.profile||{}),loc:loc()}}}
  else if(act==='ob-skip'){S.obSkipped=true;S.time=45}
  else if(act==='ob-pick'){const q=OB[S.ob.step];S.ob.ans[q.k]=isNaN(+d.v)?d.v:+d.v;if(q.k==='loc'){S.loc=d.v;applyLoc()}S.ob.step++}
  else if(act==='ob-back'){S.ob.step=Math.max(-1,S.ob.step-1)}
  else if(act==='ob-finish'){const a=S.ob.ans;if(!d.skip){const hv=+document.getElementById('ob-h').value,wv=+document.getElementById('ob-w').value;a.h=hv>=100&&hv<=230?hv:null;a.bw=wv>=30&&wv<=200?wv:null}
    S.profile={exp:a.exp||'none',freq:a.freq||3,time:a.time||45,goal:a.goal||'muscle',strength:a.strength||'mid',sex:a.sex||'na',age:a.age||null,h:a.h||null,bw:a.bw||null};S.time=S.profile.time;S.ob={step:0,ans:{}};S.tab='today';S.draft=null;S.sel=[];S.selCleared=false;toast('設定完成，可以產生今天的課表了','love');save();render();scrollTo(0,0);return}
  else if(act==='ob-redo'){S.ob={step:0,ans:{...P(),loc:loc()}};S.profile=null;S.obSkipped=false;save();render();scrollTo(0,0);return}
  else if(act==='tab'){S.tab=d.tab;save();render();scrollTo(0,0);return}
  else if(act==='apply-rec'){S.sel=[...todayPlanMs().ms];S.selCleared=false;S.draft=null}
  else if(act==='clear-sel'){S.sel=[];S.selCleared=true;S.draft=null}
  else if(act==='mus'){if(S.active||S.summary)return;const i=S.sel.indexOf(d.m);if(i>=0)S.sel.splice(i,1);else S.sel.push(d.m);S.selCleared=!S.sel.length;S.draft=null}
  else if(act==='loc'){S.loc=d.v;applyLoc();S.draft=null}
  else if(act==='set'){S[d.k]=+d.v;if(S.draft)S.draft=makePlan(S.draftMs||[])}
  else if(act==='gen'){const ms=S.sel;if(!ms.length)return;S.draftMs=ms;S.draft=makePlan(ms);save();render();const el=document.getElementById('draftHead');el&&el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return}
  else if(act==='lvl'){const list=d.where==='draft'?S.draft.items:S.active.entries;applyLvl(list[+d.i],d.v)}
  else if(act==='start'){delArm=-1;S.active={start:Date.now(),goal:P().goal,ms:[...S.draftMs],entries:S.draft.items,occ:[]};S.draft=null;keepAwake();save();render();scrollTo(0,0);return}
  else if(act==='swap'){openSwap(d.where,+d.i);return}
  else if(act==='occ'){const o=sheetCtx.occ,k=o.indexOf(d.q);if(k>=0)o.splice(k,1);else o.push(d.q);drawSheet();return}
  else if(act==='close-sheet'){const added=sheetCtx&&sheetCtx.added;closeSheet();if(S.draft&&!S.draft.items.length){S.draft=null;save();render()}if(added){const el=document.querySelectorAll('article.ex');el.length&&el[el.length-1].scrollIntoView({block:'center'})}return}
  else if(act==='free'){S.active={start:Date.now(),goal:P().goal,ms:[],entries:[],occ:[],free:true};S.draft=null;delArm=-1;keepAwake();save();render();scrollTo(0,0);openAdd('active');return}
  else if(act==='del-cancel'){delArm=-1}
  else if(act==='del'){const i=+d.i,draft=d.where==='draft',list=draft?S.draft.items:S.active.entries,en=list[i];
    if(!draft&&en.sets.some(s=>s.done)&&!d.force){delArm=i;render();return}
    removeEntry(d.where,i);toast('已刪除 '+BYID[en.id].n)}
  else if(act==='add-open'){delArm=-1;openAdd(d.where);return}
  else if(act==='add-mus'){sheetCtx.m=d.m;drawSheet();return}
  else if(act==='add-pick'){const {where}=sheetCtx,e=BYID[d.id],list=where==='draft'?S.draft.items:S.active.entries,ms=where==='draft'?(S.draftMs=[...(S.draftMs||[])]):S.active.ms,i=list.findIndex(x=>x.id===e.id);
    if(i>=0){if(list[i].sets.some(s=>s.done)){toast('這個動作已經記錄過組數，要刪除請按卡片上的 ✕');return}
      removeEntry(where,i,true);sheetCtx.added=Math.max(0,sheetCtx.added-1);toast('已取消 '+e.n)}
    else{list.push(mkEntry(e));if(!ms.includes(e.m))ms.push(e.m);sheetCtx.added++;toast('已加入 '+e.n)}
    save();render();drawSheet();return}
  else if(act==='unit'){const e=BYID[d.id];S.units=S.units||{};S.units[e.id]=e.lb?'kg':'lb';applyLoc();
    for(const en of [...(S.draft?S.draft.items:[]),...(S.active?S.active.entries:[])])if(en.id===e.id){const old=en.sg.w;en.sg=suggest(e,en.rx,en.lvl);for(const s of en.sets)if(!s.done&&s.w!=null)s.w=s.w===old?en.sg.w:Logic.snapW(e,s.w)}
    toast(e.n+' 改用'+(e.lb?'磅':'公斤'))}
  else if(act==='pick'){const {where,i,occ}=sheetCtx,e=BYID[d.id];
    if(where==='draft'){S.draft.items[i]=mkEntry(e,null,S.draft.items[i].extra)}
    else{const a=S.active,old=a.entries[i];a.occ=[...new Set(occ)];const ne=mkEntry(e,null,old.extra);if(old.sets.some(s=>s.done)){old.sets=old.sets.filter(s=>s.done);a.entries.splice(i+1,0,ne)}else a.entries[i]=ne}
    closeSheet();toast('換成 '+e.n);save();render();return}
  else if(act==='unocc'){S.active.occ=S.active.occ.filter(q=>q!==d.q)}
  else if(act==='bump'){const en=S.active.entries[+d.i],s=en.sets[+d.j],e=BYID[en.id],k=d.f==='w'?'w':'r',old=s[k];
    // 後面還沒做、而且和這組原本一樣的組，跟著改，不用每組都調一次
    const follow=en.sets.slice(+d.j+1).filter(q=>!q.done&&q[k]==old);
    if(d.f==='w'){if(e.stack)s.w=stepN(e,s.w||e.stack[0],+d.d);else{const stp=e.lb?e.inc:e.unit==='each'?1:(e.inc>=5?5:2.5);s.w=Math.max(0,+((s.w||0)+stp*(+d.d)).toFixed(2))}}else s.r=Math.max(0,(+s.r||0)+(+d.d)*(e.unit==='sec'?5:1));for(const q of follow)q[k]=s[k]}
  else if(act==='tick'){const en=S.active.entries[+d.i],s=en.sets[+d.j],e=BYID[en.id];
    if(!s.done&&e.unit!=='bw'&&e.unit!=='sec'&&(s.w==null||s.w==='')){toast('先填這組的重量');const inp=document.getElementById(`w-${d.i}-${d.j}`);inp&&inp.focus();return}
    s.done=!s.done;if(s.done){const next=en.sets[+d.j+1];if(next&&!next.done&&(next.w==null||next.w===''))next.w=s.w;const allDone=S.active.entries.every(x=>x.sets.every(q=>q.done));if(!allDone)startRest(en.rx.rest);else{stopRest();toast('全部完成，可以結束訓練了')}}}
  else if(act==='feel'){const en=S.active.entries[+d.i],s=en.sets[+d.j],e=BYID[en.id],delta=FEELD[d.v]-(FEELD[s.f]||0);s.f=d.v;
    const rest2=en.sets.slice(+d.j+1).filter(q=>!q.done);
    if(delta&&rest2.length){if(e.unit==='bw'||e.unit==='sec'){for(const q of rest2)q.r=Math.max(1,(+q.r||0)+delta*(e.unit==='sec'?5:2));toast(`下一組改成 ${rest2[0].r} ${e.unit==='sec'?'秒':'下'}`)}
      else{for(const q of rest2)q.w=stepN(e,+q.w||+s.w||minW(e),delta);toast(`下一組調整為 ${wTxt(e,rest2[0].w)}`)}}
    else if(!rest2.length)toast('已記下，下次會依這個感覺調整重量')}
  else if(act==='addset'){const en=S.active.entries[+d.i],l=en.sets[en.sets.length-1]||{w:null,r:en.rx.lo};en.sets.push({w:l.w,r:l.r,done:false})}
  else if(act==='finish'){const a=S.active,left=a.entries.some(en=>en.sets.some(s=>!s.done));if(left&&!d.force){a.confirmEnd=true;render();return}finishWorkout();return}
  else if(act==='cancel-end'){S.active.confirmEnd=false}
  else if(act==='quit'){if(!d.force){S.active.confirmQuit=true;render();return}S.active=null;stopRest();toast('已放棄這次訓練')}
  else if(act==='cancel-quit'){S.active.confirmQuit=false}
  else if(act==='done-summary'){S.summary=null;S.sel=[];S.selCleared=false}
  else if(act==='rest-add'){if(rest){rest.end+=30000;rest.total+=30;tickRest()}return}
  else if(act==='rest-skip'){stopRest();return}
  else if(act==='reset'){if(!d.force){S.confirmClear=true;render();return}stopRest();S=defaults();S.history=[];save();toast('已全部刪除');render();scrollTo(0,0);return}
  else if(act==='cancel-clear'){S.confirmClear=false}
  else if(act==='eq'){S.gym[d.q]=!S.gym[d.q];S.draft=null}
  else if(act==='backup-export'){exportBackup();return}
  else if(act==='backup-pick'){const f=document.getElementById('backup-file-input');if(f){f.value='';f.click()}return}
  else if(act==='backup-merge'){applyImport('merge');return}
  else if(act==='backup-replace'){applyImport('replace');return}
  else if(act==='backup-cancel'){pendingImport=null;importErr='';renderMe();return}
  save();render()});
document.addEventListener('change',ev=>{const t=ev.target;if(t&&t.id==='backup-file-input'){const file=t.files&&t.files[0];if(!file)return;const rd=new FileReader()
  rd.onload=()=>{const res=checkBackup(String(rd.result||''));if(!res.ok){pendingImport=null;importMsg='';importErr=res.err;renderMe();return}
    importErr='';importMsg='';pendingImport=res.data;renderMe()}
  rd.onerror=()=>{pendingImport=null;importMsg='';importErr='讀取檔案失敗，請重新選擇備份檔';renderMe()}
  rd.readAsText(file,'utf-8');return}
  if(!t.dataset||!t.dataset.f||!S.active)return;const en=S.active.entries[+t.dataset.i],j=+t.dataset.j,s=en.sets[j],k=t.dataset.f==='w'?'w':'r',old=s[k];const v=t.value===''?null:+t.value;if(t.dataset.f==='w'){const e=BYID[en.id];s.w=v!=null&&e.lb?+(v/Logic.LB).toFixed(3):v}else s.r=v==null?0:Math.round(v);
  // 後面還沒做、和這組原本一樣的組跟著改；直接改輸入框的值，不重畫，才不會打斷正在輸入的下一格
  en.sets.forEach((q,n)=>{if(n>j&&!q.done&&q[k]==old&&old!=null){q[k]=s[k];const box=document.querySelector(`input[data-i="${t.dataset.i}"][data-j="${n}"][data-f="${t.dataset.f}"]`);if(box&&box!==document.activeElement)box.value=t.value}});save()});
document.getElementById('sheet').addEventListener('click',ev=>{if(ev.target.id==='sheet')closeSheet()});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&sheetCtx)closeSheet()});
setInterval(()=>{const m=document.getElementById('mins');if(m&&S.active)m.textContent=Math.max(0,Math.round((Date.now()-S.active.start)/6e4))},20000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S.active&&!wake)keepAwake()});
if(!S.profile&&!S.obSkipped&&S.ob.step===0&&!S.ob.ans.exp)S.ob.step=-1;
render();
window.__zj={get S(){return S},EX,POSE,makePlan,todayPlanMs,suggest,startW,figure,drawPose,lerpPose};

// 離線使用只在 HTTPS 或 localhost 啟用，直接開本機檔案仍能正常訓練。
if (location.protocol !== 'file:' && window.isSecureContext && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'})
    .catch(err => console.warn('無法啟用離線功能', err));
  window.addEventListener('online', () => { loadCrowd(); loadWeekly(); });
}
})();
