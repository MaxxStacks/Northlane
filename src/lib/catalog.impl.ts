// @ts-nocheck
/* eslint-disable */
/**
 * Sample catalogue and marketplace rules, ported verbatim from the prototype's data layer.
 * This module is the single stand-in for the database and the Shopify sync.
 * Milestone 3 replaces it with Prisma models; keep every export name stable until then.
 */
const T0=Date.now();
const usd=n=>'$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const num=n=>Number(n).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CAT=['Bags and luggage','Watches','Fitness equipment',"Men's activewear","Women's activewear"];
const SUB=[['Backpacks','Duffels','Messenger bags','Totes'],['Digital','Analog'],['Yoga','Strength','Cardio','Hydration'],['Hoodies','Jackets','Tees','Tanks','Pants','Shorts'],['Hoodies','Jackets','Tees','Tanks','Pants','Shorts']];
const S=[
{id:1,h:'northfold-packs',n:'Northfold Packs',loc:'Portland, Oregon',since:2017,pos:99.8,fb:4212,sold:18420,fol:6210,ship:'1 business day',d:[4.9,4.8,5.0,4.9],tag:'Backpacks and messenger bags designed in Portland and built to be repaired, not replaced.'},
{id:2,h:'halden-carry',n:'Halden Carry Co.',loc:'Vancouver, British Columbia',since:2015,pos:99.6,fb:3105,sold:12890,fol:4105,ship:'2 business days',d:[4.9,4.7,4.8,4.9],tag:'Duffels, totes and travel bags for the gym, the office and the weekend.'},
{id:3,h:'meridian-time',n:'Meridian Time',loc:'Chicago, Illinois',since:2018,pos:99.9,fb:2841,sold:9640,fol:8940,ship:'1 business day',d:[5.0,4.9,4.9,5.0],tag:'Sport and outdoor watches, sold new with a two-year warranty.'},
{id:4,h:'second-lap-resale',n:'Second Lap Resale',loc:'Denver, Colorado',since:2013,pos:99.4,fb:6677,sold:21950,fol:4480,ship:'1 business day',d:[4.8,4.8,4.9,4.8],tag:'Pre-owned and refurbished gear, inspected, graded and photographed in-house. Most listings start as auctions.'},
{id:5,h:'core-studio-supply',n:'Core Studio Supply',loc:'Austin, Texas',since:2020,pos:99.7,fb:1312,sold:7640,fol:3380,ship:'2 business days',d:[4.9,4.8,4.8,4.9],tag:'Yoga and mobility equipment used by studios across Texas.'},
{id:6,h:'pace-lab',n:'Pace Lab',loc:'Toronto, Ontario',since:2019,pos:99.5,fb:1986,sold:11210,fol:2260,ship:'2 business days',d:[4.8,4.7,4.9,4.9],tag:'Strength and conditioning gear for home training.'},
{id:7,h:'tidewater-athletic',n:'Tidewater Athletic',loc:'Boston, Massachusetts',since:2014,pos:99.8,fb:5410,sold:31200,fol:12400,ship:'1 business day',d:[4.9,4.9,4.9,4.9],tag:'Men\'s training and running apparel from an independent Boston label.'},
{id:8,h:'ironline-apparel',n:'Ironline Apparel',loc:'Montréal, Québec',since:2016,pos:99.3,fb:2150,sold:14870,fol:5630,ship:'3 business days',d:[4.8,4.6,4.7,4.8],tag:'Men\'s gym basics, cut and sewn in small runs.'},
{id:9,h:'aster-and-row',n:'Aster & Row',loc:'Los Angeles, California',since:2018,pos:99.7,fb:3894,sold:19310,fol:9120,ship:'1 business day',d:[4.9,4.8,4.9,5.0],tag:'Women\'s studio and street activewear.'},
{id:10,h:'lumen-active',n:'Lumen Active',loc:'Seattle, Washington',since:2021,pos:99.6,fb:1590,sold:8460,fol:3840,ship:'2 business days',d:[4.9,4.8,4.8,4.9],tag:'Women\'s running and training layers.'}];
S.forEach(s=>s.pay={shop:1,klarna:1,afterpay:1,sezzle:1,affirm:1});
const PAYN={shop:'Shop Pay',klarna:'Klarna',afterpay:'Afterpay',sezzle:'Sezzle',affirm:'Affirm'};
const M={plans:{Starter:{fee:0,rate:8},Pro:{fee:39,rate:6},Premier:{fee:129,rate:4}},ad:5,feat:149,deal:25,member:7.99,aff:20,cash:2,auth:4.5,audit:19};
const GMV=[48200,31900,27400,52100,12800,16900,74300,22600,45800,14100],PLN=['Pro','Starter','Premier','Pro','Starter','Starter','Premier','Starter','Pro','Starter'];
S.forEach((s,i)=>Object.assign(s,{plan:PLN[i],status:'Active',feat:i===2||i===6,gmv:GMV[i],fx:{auc:1,offers:1,video:1,qa:1,alerts:1}}));
const leads=[{d:'harbor-goods',when:'Today',st:'New',src:'Import page'},{d:'peakline-outdoor',when:'Yesterday',st:'Contacted',src:'Home page form'},{d:'studio-nine-apparel',when:'Dec 3',st:'New',src:'Import page'},{d:'fernwood-home',when:'Dec 1',st:'Onboarded',src:'Referral'}];
const fees=s=>{const pl=M.plans[s.plan],promo=P.filter(p=>p.s===s.id&&p.promo&&!p.off).length,comm=s.gmv*pl.rate/100,ads=s.gmv*.09*Math.min(promo,4)*M.ad/100,place=s.feat?M.feat:0;return {comm,sub:pl.fee,ads,place,total:comm+pl.fee+ads+place,net:s.gmv-comm-pl.fee-ads-place}};
const RVW=[[5,'Exactly as pictured','Arrived two days early and matched the photos exactly. Stitching and finish are better than I expected at this price.'],[5,'Second one I have bought','Bought one last year and came back for another. Packaging was careful and the quality has held up with daily use.'],[4,'Good value, check the sizing note','Happy with it overall. The sizing note in the listing was accurate, so read it before you order.'],[5,'Seller was quick to help','Asked a question before buying and had an answer within the hour. Shipped the same day.'],[4,'Solid, minor box damage','Small scuff on the box but the product itself was perfect. Does what it says.'],[5,'Would buy from this store again','Smooth from order to delivery. Tracking updated the same day and it showed up when promised.'],[3,'Fine, but not what I hoped','It works and it is well made, but the colour is a little duller in person than in the photos.'],[5,'Better than the photos','Feels more premium in hand than it looks online. Already recommended it to a friend.']];
const NAMES=['Dana M.','Priya S.','Tom W.','Lucas B.','Renee K.','Omar H.','Claire D.','Marcus T.'];
const R=[
['Trail Daypack 28L with Bungee Lashing',1,0,'Backpacks',84,0,'mb02:blue,gray'],
['Commuter Laptop Backpack, Black',1,0,'Backpacks',96,120,'mb03-black'],
['Single-Strap Sling Pack',1,0,'Backpacks',58,0,'mb04-black'],
['Campus Backpack, Lilac and Black',1,0,'Backpacks',64,0,'wb03-purple'],
['Nylon Messenger Bag with Quick-Release Buckles',1,0,'Messenger bags',79,0,'mb05-black'],
['Waxed Canvas Field Messenger, Sample Run',1,0,'Messenger bags',70,0,'mb06-gray','auc'],
['Canvas Gym Duffel, Navy',2,0,'Duffels',68,0,'mb01-blue'],
['Wheeled Travel Duffel 60L',2,0,'Duffels',149,189,'ub02-black'],
['Overnight Duffel, Olive Canvas',2,0,'Duffels',112,140,'wb07-brown'],
['Yoga Tote with Mat Sleeve',2,0,'Totes',52,0,'wb01-black'],
['Track Tote, Lime',2,0,'Totes',74,0,'wb02-green'],
['Shoulder Hobo Bag, Rose',2,0,'Totes',48,62,'wb05-red'],
['Bike Messenger Bag, Sky and Charcoal, Pre-Owned',4,0,'Messenger bags',34,0,'wb04-blue','auc','Used'],
['Kids\' Daypack, Pink Argyle, Pre-Owned',4,0,'Backpacks',22,0,'wb06-red','buy','Used'],
['Digital Sport Watch, White Case',3,1,'Digital',89,0,'mg01-bk'],
['Digital Watch, Blackout',3,1,'Digital',74,95,'mg02-bk'],
['Outdoor Altimeter Watch',3,1,'Digital',165,0,'mg03-br'],
['Analog Sport Watch, Black Dial',3,1,'Analog',129,0,'mg04-bk'],
['Women\'s Digital Watch, Blush Strap',3,1,'Digital',68,0,'wg01-bk'],
['Women\'s Trainer Watch, Slate',3,1,'Digital',82,99,'wg03-gr'],
['Dual-Time Leather Cuff Watch, Pre-Owned',4,1,'Analog',118,0,'mg05-br','auc','Used'],
['LED Display Watch, Silver and Black, Refurbished',4,1,'Digital',46,0,'wg02-bk','auc','Refurbished'],
['Steel Bracelet Analog Watch 34 mm, Serviced',4,1,'Analog',135,0,'wg09-gr','auc','Used'],
['Anti-Burst Stability Ball 65 cm',5,2,'Yoga',32,0,'luma-stability-ball|luma-stability-ball-gray|luma-stability-ball-pink'],
['EVA Yoga Block',5,2,'Yoga',14,0,'luma-yoga-brick'],
['High-Density Foam Roller 36 in',5,2,'Yoga',28,36,'luma-foam-roller'],
['Cotton Yoga Strap 8 ft',5,2,'Yoga',12,0,'luma-yoga-strap'],
['Cotton Yoga Straps, Set of 3',5,2,'Yoga',29,0,'luma-yoga-strap-set'],
['Yoga Starter Kit: Ball, Block, Roller and Strap',5,2,'Yoga',79,98,'luma-yoga-kit-2|luma-stability-ball|luma-yoga-brick|luma-foam-roller'],
['Resistance Tube with Foam Handles',6,2,'Strength',19,0,'ug01-bk'],
['Light Toning Tube',6,2,'Strength',16,0,'ug02-bk'],
['Resistance Band Kit with Carry Bag, Open Box',6,2,'Strength',24,0,'ug03-bk','auc','Refurbished'],
['Push-Up Grips, Pair',6,2,'Strength',22,28,'ug05-gr'],
['Dual-Grip Medicine Ball 8 lb',6,2,'Strength',45,0,'ug07-bk'],
['Weighted Speed Rope',6,2,'Cardio',18,0,'ug04-bk'],
['Tritan Water Bottle 1 L with Carabiner',6,2,'Hydration',15,0,'ug06-lb'],
['Henley Hoodie with Chest Pocket',7,3,'Hoodies',62,0,'mh01:black,gray,orange'],
['Lightweight Pullover Hoodie',8,3,'Hoodies',54,68,'mh02:black,purple,red'],
['Full-Zip Training Hoodie',7,3,'Hoodies',72,0,'mh03:black,blue,green'],
['Packable Wind Shell',7,3,'Jackets',88,110,'mj01:orange,red,yellow'],
['Quarter-Zip Run Top',8,3,'Jackets',58,0,'mj02:green,orange,red'],
['Insulated Hybrid Jacket, Last-Season Sample',8,3,'Jackets',64,0,'mj03:black,green,red','auc'],
['Relaxed Fleece Pant',7,3,'Pants',56,0,'mp01:black,gray,purple'],
['Track Pant',8,3,'Pants',48,0,'mp02:blue,gray,red'],
['Woven Training Pant',7,3,'Pants',64,79,'mp03:black,blue,green,red'],
['Performance Crew Tee',7,3,'Tees',28,0,'ms01:black,blue,brown,yellow'],
['V-Neck Training Tee',8,3,'Tees',24,0,'ms02:black,blue,gray'],
['Seamless Training Tee',8,3,'Tees',32,40,'ms03:black,gray,green,orange'],
['7 in Run Short',7,3,'Shorts',36,0,'msh01:black,blue,red'],
['Lined Training Short',8,3,'Shorts',34,0,'msh02-black'],
['Woven Gym Short',8,3,'Shorts',30,38,'msh03:black,blue,green'],
['Mesh Training Tank',7,3,'Tanks',26,0,'mt01:gray,orange,red'],
['Sleeveless Training Top',8,3,'Tanks',24,0,'mt02:gray,red,white'],
['Pocket Tank',7,3,'Tanks',27,0,'mt03:blue,red,yellow'],
['Drape Neck Hoodie',9,4,'Hoodies',58,0,'wh01:green,orange,purple'],
['Raglan Long Sleeve Top',10,4,'Hoodies',46,58,'wh02:blue,green,orange'],
['Cowl Neck Tee',9,4,'Tees',38,0,'wh03:green,purple,red'],
['Ruched Front Jacket',9,4,'Jackets',84,0,'wj01:blue,red,yellow'],
['Funnel Neck Pullover',10,4,'Jackets',76,95,'wj02:black,blue,gray'],
['Half-Zip Run Jacket',10,4,'Jackets',68,0,'wj03:blue,orange,red'],
['High-Rise Legging',9,4,'Pants',64,0,'wp01:black,gray,white'],
['Heathered Legging',10,4,'Pants',52,65,'wp02:blue,purple,red'],
['Cargo Jogger',9,4,'Pants',72,0,'wp03:black,blue,purple'],
['Performance Tee',10,4,'Tees',30,0,'ws01:black,green,yellow'],
['V-Neck Training Tee',9,4,'Tees',28,0,'ws02:blue,green,red'],
['Ruched Side Tee',10,4,'Tees',34,42,'ws03:blue,green,red'],
['3 in Run Short',10,4,'Shorts',32,0,'wsh01:black,green,red'],
['Drawstring Lounge Short',9,4,'Shorts',36,0,'wsh02:gray,orange,yellow'],
['Printed Compression Short',10,4,'Shorts',38,48,'wsh03:blue,gray,orange'],
['Racerback Tank',9,4,'Tanks',26,0,'wt01:black,blue,orange'],
['Flowy Tank',10,4,'Tanks',28,0,'wt02:green,orange,yellow'],
['Ruched Tank',9,4,'Tanks',30,0,'wt03:orange,purple,red']];
const BID=['k***7','m***2','a***9','t***4','r***1','j***5','s***8','d***3'];
function mk(r,i){const [t,s,c,sub,price,was,ims,fmt='buy',cond='New']=r;
  const im=ims.includes(':')?ims.split(':')[1].split(',').map(x=>ims.split(':')[0]+'-'+x):ims.split('|');
  const p={id:i+1,t:(c===3?"Men's ":c===4?"Women's ":'')+t,s,c,sub,price,was,im,fmt,cond,ship:price>=75?0:6.95,offers:fmt==='buy'&&price>=30&&i%3!==0,
    watchers:2+(i*7)%38,sold:6+(i*29)%340,stock:2+(i*5)%30,sizes:c>=3?['S','M','L','XL']:null,vari:ims.includes(':')||(c===2&&im.length===3)};
  const nr=12+(i*37)%420;p.dist=[.66,.21,.07,.04,.02].map((f,k)=>Math.round(nr*(f+((i+k)%3-1)*.01)));
  p.revs=[0,1,2,3].map(k=>{const r=RVW[(i+k*3)%8];return {who:NAMES[(i+k)%8],stars:r[0],title:r[1],txt:r[2],when:(2+k*5+i%4)+' days ago',ver:true,h:(i*3+k*7)%23}});
  if(fmt==='auc'){p.bid=price;p.bids=4+(i*5)%13;p.bin=Math.round(price*1.7);p.hist=[0,1,2,3].map(k=>({who:BID[(i+k)%8],amt:price-k*(price<100?2:5),ago:(k+1)*11+' min ago'}))}
  return p}
const P=R.map(mk);
[[22,11],[13,52],[23,134],[6,331],[32,560],[21,1570],[42,3185]].forEach(([id,m])=>P[id-1].end=T0+m*60000+14000);
[2,18,40,61,9,30].forEach(id=>P[id-1].promo=true);
[29,37,40,24,61,1,8,18].forEach(id=>P[id-1].vid='vid/'+id+'.mp4');
const DEAL_END=T0+(5*3600+12*60+44)*1000;
const st=id=>S.find(s=>s.id===+id),sp=p=>st(p.s),pr=id=>P.find(p=>p.id===+id),live=()=>P.filter(p=>!p.off&&sp(p).status!=='Suspended');
const off=p=>p['offers']&&sp(p).fx.offers,rsum=p=>{const t=p.dist.reduce((a,b)=>a+b,0);return {t,avg:t?p.dist.reduce((a,b,k)=>a+b*(5-k),0)/t:0}};
const starsH=v=>{const n=Math.round(v);return `<span class="stars" aria-label="${(+v).toFixed(1)} out of 5">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`};
const rline=p=>{const r=rsum(p);return r.t?`<div class="sm"><span class="stars">★</span> ${r.avg.toFixed(1)} <span class="mut">(${num(r.t)})</span></div>`:''};
const cur=p=>p.fmt==='auc'?p.bid:p.price,inc=p=>p.bid<100?2:5,pct=p=>Math.round((1-p.price/p.was)*100);
const DIM={Backpacks:['48 x 30 x 18 cm','0.9 kg','Nylon'],Duffels:['56 x 28 x 28 cm','1.1 kg','Canvas'],'Messenger bags':['40 x 30 x 12 cm','0.8 kg','Nylon'],Totes:['42 x 34 x 14 cm','0.6 kg','Polyester'],Digital:['46 x 46 x 13 mm','58 g','Resin case, mineral crystal'],Analog:['42 x 42 x 11 mm','84 g','Stainless steel'],Yoga:['65 x 15 x 15 cm','0.5 kg','EVA foam'],Strength:['30 x 14 x 6 cm','0.4 kg','Natural latex'],Cardio:['28 x 12 x 5 cm','0.3 kg','Coated steel cable'],Hydration:['27 x 9 x 9 cm','0.2 kg','Tritan'],Hoodies:['34 x 28 x 5 cm folded','0.5 kg','Cotton blend'],Jackets:['32 x 26 x 4 cm folded','0.4 kg','Polyester'],Tees:['28 x 22 x 2 cm folded','0.2 kg','Polyester knit'],Tanks:['26 x 20 x 2 cm folded','0.15 kg','Polyester mesh'],Pants:['34 x 26 x 4 cm folded','0.4 kg','Polyester blend'],Shorts:['26 x 22 x 3 cm folded','0.2 kg','Polyester']};
const gtin=p=>{const d='0850'+String(1000000+p.id*7919).slice(0,7);let s=0;[...d].forEach((c,i)=>s+=+c*(i%2?1:3));return d+((10-s%10)%10)};
const mpn=p=>p.im[0].split('-')[0].toUpperCase()+'-'+(1000+p.id*37),itemNo=p=>'NL-'+(310000+p.id*137);
const serial=p=>p.c===1||p.cond!=='New'?'SN'+(p.id*982451).toString(36).toUpperCase():'';
const idx=p=>[p.t,sp(p).n,CAT[p.c],p.sub,gtin(p),mpn(p),itemNo(p),serial(p)].join(' ').toLowerCase();
const ini=n=>n.split(/[\s&]+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('');

const cart=[],watch=new Set([8,15,29]),follow=new Set([3]),viewed=[18,2,40,61],offers=[],saved=[{q:'digital watch',c:''}];
const orders=[{no:'NL-48120',date:'Nov 28',id:18,qty:1,total:129,status:'Delivered',fb:false},{no:'NL-47986',date:'Nov 19',id:30,qty:2,total:44.95,status:'Delivered',fb:true}];
const msgs=[{s:3,subj:'Strap size on the Analog Sport Watch',txt:'The strap fits wrists from 150 to 210 mm. Happy to add an extra link pin if you need it.',when:'2 days ago'}];
P[22].you=true;P[22].mine=P[22].bid;P[22].hist.unshift({who:'You',amt:P[22].bid,ago:'18 min ago'});P[22].hist.pop();
const TH={3:[{me:true,txt:'What wrist sizes does the strap on the Analog Sport Watch fit?',t:'2 days ago'},{me:false,txt:'It fits wrists from 150 to 210 mm. Happy to include an extra link pin if you need it, just say so at checkout.',t:'2 days ago'}]};
let CH={s:0,item:0,typing:false};

const alerts=new Set([8]),lists={'Wishlist':[15,29],'Gift ideas':[11]},notes=[],second=[{id:13,amt:36}];
let credit=6.4,plus=false,promo=null,creator=null,LVR=new Set();
S.forEach((s,i)=>Object.assign(s,{coupons:i===0?[{code:'PACK10',pct:10}]:i===6?[{code:'RUN15',pct:15}]:[],vol:i===4||i===5,aff:{on:1,rate:[8,6,10,12,8,10,8,6,12,10][i]},ann:i===6?'Free express shipping on orders over $120 this week':'',hero:i===6?40:0,fixes:3,revImp:false,revPush:false,exps:i===0?[{pid:2,b:'Commuter Laptop Backpack, 15 in Laptop Sleeve, Water-Resistant Nylon',ia:4120,ib:4096,ca:2.1,cb:2.9,st:'Running'}]:[]}));
const QAS=[[['Does a 15 inch laptop fit?','Yes, the main compartment takes a 15 inch laptop in a sleeve.'],['Is it water resistant?','The fabric sheds light rain. It is not submersible.']],[['Is it water resistant?','Rated to 50 m. Fine for swimming, not for diving.'],['What battery does it take?','A standard CR2032. A spare is included.']],[['Is this suitable for beginners?','Yes. It comes with a short guide to get started.'],['Does it have a warranty?','One year against defects.']],[['How does it fit?','True to size. If you are between sizes, go one up.'],['Can it go in the dryer?','Tumble dry low. Line drying keeps the colour longer.']],[['How does it fit?','True to size with a little stretch.'],['Is the fabric see-through?','No, it is fully opaque, including when stretched.']]];
P.forEach((p,i)=>{p.descLen=[140,520,90,360,610,200][i%6];p.noGtin=i%7===3;p.specOk=i%4!==1;p.boost=0;p.qa=QAS[p.c].map(x=>({q:x[0],a:x[1]}))});
P[20].reserve=150;P[22].reserve=160;
const OTHER={36:[[5,14.5,6.95],[2,16,0]],25:[[6,13,6.95]],35:[[5,19.5,6.95]],16:[[4,61,0,'Used']],30:[[5,18,6.95]]};
const BUNDLES=[{n:'Home yoga kit',ids:[24,36,10],off:8},{n:'Commuter set',ids:[2,18,46],off:8},{n:'Trail day kit',ids:[1,17,40],off:10}];
const CREATORS=[{h:'trailnotes',f:'48K',sales:214,earn:1840,st:'Active'},{h:'fitwithmara',f:'112K',sales:560,earn:5120,st:'Active'},{h:'everydaycarry.co',f:'9K',sales:0,earn:0,st:'Pending'}];
const level=s=>!s.fb?'New seller':s.pos>=99.7?'Top Rated Seller':s.pos>=99.4?'Above Standard':'Standard';
const lvTag=s=>s.fb&&s.pos>=99.7?' <span class="tag bl">Top Rated Seller</span>':'';
const auth=p=>p.c===1&&cur(p)>=100,affRate=p=>sp(p).aff.on?sp(p).aff.rate+(p.boost||0):0;
const affRev=()=>S.filter(s=>s.status==='Active'&&s.aff.on).reduce((a,s)=>a+s.gmv*.06*s.aff.rate/100*M.aff/100,0);

let DEST='US';const DN={US:'United States',CA:'Canada'};
const sc=s=>/British Columbia|Ontario|Québec|Quebec|Alberta|Manitoba|Nova Scotia/.test(s.loc)?'CA':'US';
const shipCfg=(s,i)=>Object.assign(s,{shipTo:{US:1,CA:i===4||i===9?0:1},dom:6.95,intl:12.95,freeOver:75,incl:i===2});
S.forEach(shipCfg);
function shipTo(p,d=DEST){const s=sp(p);if(!s.shipTo[d])return null;if(s.incl)return 0;return sc(s)===d?(cur(p)>=s.freeOver?0:s.dom):+(s.intl+[4,0,8,2,2][p.c]).toFixed(2)}
const shipProp=p=>Object.defineProperty(p,'ship',{configurable:true,get(){const v=shipTo(this);return v==null?0:v}});P.forEach(shipProp);

const LVC=[['Dana M.','Is the bezel steel or resin?'],['Meridian Time','Steel on this one. The white case model is resin.',1],['Omar H.','Just ordered the black dial.'],['Priya S.','Will there be a 36 mm version?'],['Meridian Time','Yes, it lands in February. Follow the store to get the alert.',1],['Lucas B.','Does the show price end tonight?'],['Meridian Time','It ends when the stream does.',1]];
const LVQ=['Does it come in other colours?','Just grabbed one, thanks.','How long is the show price on for?','Can you show the back of it?','Is shipping to Canada available?','Ordered two.','What is the warranty?'];
const SHOWS=[{id:1,sid:3,title:'The 2027 field watch line',ids:[18,15,17,20],pin:18,off:10,src:'vid/18.mp4',on:true,sample:true,viewers:1284,peak:1284,orders:37,sales:4310,chat:LVC.slice(0,3),hist:[{id:17,at:T0-5*60000},{id:15,at:T0-12*60000}]}];
const UPC=[['Tidewater Athletic','Spring run layers, first look','Tomorrow, 7:00 pm'],['Northfold Packs','How we repair a pack','Thursday, 1:00 pm'],['Core Studio Supply','Twenty-minute mobility class','Saturday, 10:00 am']];
let lvn=3,LVSEL=1,lvt=0;

S.forEach((s,i)=>Object.assign(s,{tick:{on:i===0||i===6||i===2?1:0,msgs:i===0?['Free repairs for life on every pack','New this week: Trail Daypack in gray','Ships from Portland within 1 business day']:i===6?['Spring run layers land Friday','Free returns on every order','Join the Saturday run club livestream']:i===2?['Two-year warranty on every watch','Shipping included on all orders']:[]},promos:i===0?[{t:'Pack and bag pairing',d:'Add the Nylon Messenger Bag to any backpack and take 10% off the bag.'}]:i===6?[{t:'Layer up',d:'Buy any hoodie with a wind shell and both ship together at no extra cost.'}]:[],ups:{id:i===0?5:i===6?46:i===2?16:0,off:10}}));


/* product page helpers, ported from the prototype */
const dfmt=d=>new Date(Date.now()+d*864e5).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const RV=['Arrived two days early and matched the photos exactly.','Second order from this seller. Careful packaging and the quality held up.','Good value. The sizing note in the listing was accurate.','Asked a question before buying and the seller answered within the hour.','Solid build. Small scuff on the box, the product itself was perfect.','Exactly as described. Would buy from this seller again.','Fast dispatch and tracking updated the same day.','Better than the photos. Smooth transaction.'];
const liveOf=p=>SHOWS.find(x=>x.on&&x.ids.includes(p.id));
const flashOn=sh=>sh.flash&&sh.flash>Date.now();
function feeRows(s,o){const pl=M.plans[s.plan],price=+o.price||0,rows=[['Northlane commission',`${pl.rate}% on the ${s.plan} plan`,price*pl.rate/100]];
  if(o.promo)rows.push(['Promoted listing',`${M.ad}% of the sale, only when it sells`,price*M.ad/100]);
  if(o.creator)rows.push(['Creator commission',`${s.aff.rate}% when a creator drives the sale`,price*s.aff.rate/100]);
  rows.push(['Payment processing',`Estimate, ${o.proc}% + $0.30`,price*o.proc/100+.3]);
  if(o.auth)rows.push(['Authenticity check','Per item',M.auth]);
  if(+o.ship)rows.push(['Shipping you pay','Your cost to ship the order',+o.ship]);
  if(+o.cost)rows.push(['Cost of the item','What it costs you',+o.cost]);
  const out=rows.reduce((a,r)=>a+r[2],0);return {rows,out,net:price-out,price}}
const pocket=p=>{const s=sp(p);return feeRows(s,{price:cur(p),promo:p.promo,creator:false,proc:2.9,auth:auth(p),ship:s.incl||cur(p)>=s.freeOver?s.dom:0,cost:0})};
const cases=[
{no:'C-20391',mine:true,pid:30,s:6,order:'NL-47986',amt:44.95,type:'Arrived damaged',want:'Refund',st:'Resolved, refunded',opened:'Nov 22',log:[{who:'You',txt:'One of the two resistance tubes arrived with a split handle.',t:'Nov 22'},{who:'store',txt:'Sorry about that. We do not have a replacement in the same batch, so we would rather refund the damaged one.',t:'Nov 22'},{who:'nl',txt:'We reviewed the photos and refunded $22.48 to your original payment method. You can keep the item.',t:'Nov 23'}]},
{no:'C-20418',mine:false,buyer:'Dana M.',pid:9,s:2,order:'NL-47711',amt:112,type:'Item not received',want:'Refund',st:'Awaiting seller',opened:'Dec 3',log:[{who:'buyer',txt:'Tracking has not moved in nine days.',t:'Dec 3'},{who:'nl',txt:'Case opened. Halden Carry Co. has 48 hours to respond.',t:'Dec 3'}]},
{no:'C-20422',mine:false,buyer:'Marcus T.',pid:41,s:8,order:'NL-47802',amt:58,type:'Item not as described',want:'Replacement',st:'Under review',opened:'Dec 4',log:[{who:'buyer',txt:'Ordered green, received orange.',t:'Dec 4'},{who:'store',txt:'Our mistake at packing. A green one ships today, no need to send the other back.',t:'Dec 4'}]}];
const POOL=[['Canvas Duffel, Navy','mb01-blue',68,0,'Duffels'],['Water Bottle 1 L','ug06-lb',15,2,'Hydration'],['Analog Sport Watch','mg04-bk',129,1,'Analog'],['Yoga Block','luma-yoga-brick',14,2,'Yoga'],['Track Tote, Lime','wb02-green',74,0,'Totes'],['Speed Rope','ug04-bk',18,2,'Cardio'],['Messenger Bag','mb05-black',79,0,'Messenger bags'],['Trainer Watch, Slate','wg03-gr',82,1,'Digital']];
export {T0,CAT,SUB,S,P,M,BUNDLES,SHOWS,OTHER,DEAL_END,DN,usd,num,st,sp,pr,live,cur,inc,pct,off,rsum,fees,shipTo,sc,gtin,mpn,itemNo,serial,idx,ini,level,auth,affRate,watch,follow,viewed,orders,offers,cart,DIM,PAYN,alerts,lists,BID,dfmt,RV,liveOf,flashOn,feeRows,pocket,TH,saved,cases,second,notes,POOL,leads,mk,shipCfg,shipProp,CREATORS,UPC,LVC,LVQ,NAMES,affRev};
