/* Province directory: stable stored Thai values, localized labels and aliases.
 * Thailand: 76 provinces and Bangkok. Laos: 17 provinces and Vientiane Capital.
 * Reference: Thailand NSO Statistical Yearbook 2026 (administrative map);
 * Lao Statistics Bureau, 2025 Population and Housing Census, Table 2.3.
 */
(() => {
  'use strict';
  const thai = [
    ['กรุงเทพฯ','Bangkok','กรุงเทพมหานคร','กรุงเทพ'],
    ['กระบี่','Krabi'],['กาญจนบุรี','Kanchanaburi'],['กาฬสินธุ์','Kalasin'],['กำแพงเพชร','Kamphaeng Phet'],
    ['ขอนแก่น','Khon Kaen'],['จันทบุรี','Chanthaburi'],['ฉะเชิงเทรา','Chachoengsao'],['ชลบุรี','Chon Buri','Chonburi'],
    ['ชัยนาท','Chai Nat','Chainat'],['ชัยภูมิ','Chaiyaphum'],['ชุมพร','Chumphon'],['เชียงราย','Chiang Rai'],['เชียงใหม่','Chiang Mai'],
    ['ตรัง','Trang'],['ตราด','Trat'],['ตาก','Tak'],
    ['นครนายก','Nakhon Nayok'],['นครปฐม','Nakhon Pathom'],['นครพนม','Nakhon Phanom'],['นครราชสีมา','Nakhon Ratchasima','โคราช','Korat'],
    ['นครศรีธรรมราช','Nakhon Si Thammarat'],['นครสวรรค์','Nakhon Sawan'],['นนทบุรี','Nonthaburi'],['นราธิวาส','Narathiwat'],['น่าน','Nan'],
    ['บึงกาฬ','Bueng Kan'],['บุรีรัมย์','Buri Ram','Buriram'],['ปทุมธานี','Pathum Thani'],['ประจวบคีรีขันธ์','Prachuap Khiri Khan'],['ปราจีนบุรี','Prachin Buri','Prachinburi'],['ปัตตานี','Pattani'],
    ['พระนครศรีอยุธยา','Phra Nakhon Si Ayutthaya','อยุธยา','Ayutthaya'],['พะเยา','Phayao'],['พังงา','Phang Nga'],['พัทลุง','Phatthalung'],['พิจิตร','Phichit'],['พิษณุโลก','Phitsanulok'],['เพชรบุรี','Phetchaburi'],['เพชรบูรณ์','Phetchabun'],['แพร่','Phrae'],['ภูเก็ต','Phuket'],
    ['มหาสารคาม','Maha Sarakham'],['มุกดาหาร','Mukdahan'],['แม่ฮ่องสอน','Mae Hong Son'],
    ['ยโสธร','Yasothon'],['ยะลา','Yala'],['ร้อยเอ็ด','Roi Et'],['ระนอง','Ranong'],['ระยอง','Rayong'],['ราชบุรี','Ratchaburi'],
    ['ลพบุรี','Lop Buri','Lopburi'],['ลำปาง','Lampang'],['ลำพูน','Lamphun'],['เลย','Loei'],['ศรีสะเกษ','Si Sa Ket','Sisaket'],['สกลนคร','Sakon Nakhon'],
    ['สงขลา','Songkhla'],['สตูล','Satun'],['สมุทรปราการ','Samut Prakan'],['สมุทรสงคราม','Samut Songkhram'],['สมุทรสาคร','Samut Sakhon'],['สระแก้ว','Sa Kaeo'],['สระบุรี','Saraburi'],['สิงห์บุรี','Sing Buri'],['สุโขทัย','Sukhothai'],['สุพรรณบุรี','Suphan Buri'],['สุราษฎร์ธานี','Surat Thani'],['สุรินทร์','Surin'],
    ['หนองคาย','Nong Khai'],['หนองบัวลำภู','Nong Bua Lam Phu'],['อ่างทอง','Ang Thong'],['อำนาจเจริญ','Amnat Charoen'],['อุดรธานี','Udon Thani'],['อุตรดิตถ์','Uttaradit'],['อุทัยธานี','Uthai Thani'],['อุบลราชธานี','Ubon Ratchathani']
  ].map(([value,en,...aliases])=>({value,th:value==='กรุงเทพฯ'?'กรุงเทพมหานคร':value,en,aliases,country:'TH'}));
  const lao = [
    ['นครหลวงเวียงจันทน์','Vientiane Capital','ນະຄອນຫຼວງວຽງຈັນ','เวียงจันทน์','Vientiane'],
    ['แขวงผ้งสาลี','Phongsaly','ຜົ້ງສາລີ','ผ้งสาลี','พงสาลี','Phongsali'],
    ['แขวงหลวงน้ำทา','Luang Namtha','ຫຼວງນ້ຳທາ','หลวงน้ำทา','Luangnamtha'],
    ['แขวงอุดมไซ','Oudomxay','ອຸດົມໄຊ','อุดมไซ','Oudomxai'],
    ['แขวงบ่อแก้ว','Bokeo','ບໍ່ແກ້ວ','บ่อแก้ว'],
    ['แขวงหลวงพระบาง','Luang Prabang','ຫຼວງພະບາງ','หลวงพระบาง','Luangprabang'],
    ['แขวงหัวพัน','Houaphanh','ຫົວພັນ','หัวพัน','Huaphanh'],
    ['แขวงไซยะบุรี','Xayabury','ໄຊຍະບູລີ','ไซยะบุรี','ไชยบุรี','Xaignabouli','Sayaboury'],
    ['แขวงเชียงขวาง','Xieng Khouang','ຊຽງຂວາງ','เชียงขวาง','Xiangkhouang'],
    ['แขวงเวียงจันทน์','Vientiane Province','ແຂວງວຽງຈັນ','Vientiane province'],
    ['แขวงบอลิคำไซ','Bolikhamxay','ບໍລິຄຳໄຊ','บอลิคำไซ','บริคำไซ','Borikhamxay'],
    ['แขวงคำม่วน','Khammouane','ຄຳມ່ວນ','คำม่วน','Khammouan'],
    ['แขวงสะหวันนะเขต','Savannakhet','ສະຫວັນນະເຂດ','สะหวันนะเขต'],
    ['แขวงสาละวัน','Salavan','ສາລະວັນ','สาละวัน','Saravane'],
    ['แขวงเซกอง','Sekong','ເຊກອງ','เซกอง','Xekong'],
    ['แขวงจำปาสัก','Champasak','ຈຳປາສັກ','จำปาสัก','Champasack'],
    ['แขวงอัตตะปือ','Attapeu','ອັດຕະປື','อัตตะปือ','Attapu'],
    ['แขวงไซสมบูน','Xaysomboun','ໄຊສົມບູນ','ไซสมบูน','Xaisomboun']
  ].map(([value,en,native,...aliases])=>({value,th:value,en,native,aliases:[native,...aliases],country:'LA'}));
  const OTHER='อื่น ๆ';
  const provinces=[...thai,...lao];
  const key=value=>String(value??'').normalize('NFKC').toLocaleLowerCase().replace(/[\s.,\-_'ฯ·/]/g,'');
  const geo=typeof module==='object'&&module.exports?require('./cluff_thai_geography.js'):window.CluffThaiGeography;
  const lookup=new Map();
  for(const item of provinces){item.level='province';for(const alias of [item.value,item.th,item.en,...item.aliases]) lookup.set(key(alias),item);}
  const byCode=new Map(),districts=[],subdistricts=[],children=new Map();
  function addChild(item,parent){
    item.parent=parent;
    if(!children.has(parent.value))children.set(parent.value,[]);
    children.get(parent.value).push(item);
    byCode.set(item.code,item);
    lookup.set(key(item.value),item);
    lookup.set(key(item.code),item);
  }
  if(geo){
    for(const [code,th,en] of geo.provinces){
      const p=lookup.get(key(th))||lookup.get(key(en));
      if(p){p.code=code;byCode.set(code,p);}
    }
    for(const [code,name,en] of geo.districts){
      const parent=byCode.get(Math.floor(code/100));
      if(!parent)continue;
      const prefix=parent.code===10?'เขต':'อำเภอ';
      const item={code,value:prefix+name+', '+parent.value,th:prefix+name,en,short:name,country:'TH',level:'district',aliases:[name,'อ.'+name],province:parent};
      addChild(item,parent);districts.push(item);
    }
    for(const [code,name,en,postcodes] of geo.subdistricts){
      const parent=byCode.get(Math.floor(code/100));
      if(!parent)continue;
      const prefix=parent.province.code===10?'แขวง':'ตำบล';
      const item={code,value:prefix+name+', '+parent.value,th:prefix+name,en,short:name,country:'TH',level:'subdistrict',aliases:[name,'ต.'+name],postcodes,province:parent.province};
      addChild(item,parent);subdistricts.push(item);
    }
  }
  // Only recognize ambiguous legacy bare names when there is one possible location.
  const legacy=new Map();
  for(const item of [...districts,...subdistricts]){
    for(const alias of new Set([item.th,item.en,...item.aliases].map(key))){
      if(!legacy.has(alias))legacy.set(alias,item);
      else if(legacy.get(alias)!==item)legacy.set(alias,null);
    }
  }
  for(const [alias,item] of legacy)if(item&&!lookup.has(alias))lookup.set(alias,item);
  const areas=[...provinces,...districts,...subdistricts];
  const otherKeys=new Set([key(OTHER),key('อื่นๆ'),key('Other')]);
  const find=value=>lookup.get(key(value));
  const canonical=value=>{const raw=String(value??'').trim();return find(raw)?.value||(otherKeys.has(key(raw))?OTHER:raw);};
  const ancestry=item=>{const path=[];for(let n=item;n;n=n.parent)path.push(n);return path;};
  const label=(value,lang='th')=>{const entry=find(value);return entry?ancestry(entry).map(n=>n[lang==='en'?'en':'th']).join(' · ') : canonical(value)===OTHER?(lang==='en'?'Other areas':OTHER):String(value??'').trim();};
  const searchText=value=>{const entry=find(value);return entry?ancestry(entry).flatMap(n=>[n.th,n.en,...n.aliases,...(n.postcodes||[])]).join(' '):String(value??'');};
  const matches=(value,filter)=>{if(!filter)return true;const current=canonical(value),target=canonical(filter);if(target===OTHER)return !!current&&!find(current);return current===target||ancestry(find(current)).some(n=>n.value===target);};
  function memberCounts(profiles){const counts=new Map();for(const p of profiles){const raw=canonical(p.area);if(!raw)continue;const chain=ancestry(find(raw));for(const value of chain.length?chain.map(n=>n.value):[OTHER])counts.set(value,(counts.get(value)||0)+1);}return counts;}
  for(const item of areas){
    item.nameKeys=[item.th,item.en,...item.aliases].map(key);
    item.searchKeys=[...ancestry(item).flatMap(n=>[n.th,n.en,...n.aliases,...(n.postcodes||[])]).map(key),key(item.value),key(label(item.value,'th')),key(label(item.value,'en'))];
  }
  function searchLocations(query,lang='th',country='all'){
    const q=key(query);
    if(!q)return [];
    const tokens=String(query).trim().split(/\s+/).map(key).filter(Boolean);
    const rank=item=>{
      if(item.nameKeys.includes(q))return 0;
      if(item.nameKeys.some(v=>v.startsWith(q)))return 1;
      if(item.nameKeys.some(v=>v.includes(q)))return 2;
      if(item.searchKeys.some(v=>v.includes(q)))return 3;
      if(tokens.length>1&&tokens.every(t=>item.searchKeys.some(v=>v.includes(t))))return 4;
      return -1;
    };
    const level={province:0,district:1,subdistrict:2};
    return areas.filter(n=>country==='all'||n.country===country).map(n=>[n,rank(n)]).filter(([,r])=>r>=0)
      .sort(([a,ar],[b,br])=>ar-br||level[a.level]-level[b.level]||a[lang].localeCompare(b[lang],lang)).map(([n])=>n);
  }
  if(typeof module==='object'&&module.exports){module.exports={areas,thai,lao,districts,subdistricts,canonical,label,searchText,matches,memberCounts,searchLocations,OTHER};return;}

  const $=s=>document.querySelector(s);
  const areaSelect=$('#area'),profileSelect=$('#profileArea'),menu=$('.cluff-location-menu'),grid=$('#cluffLocationGrid'),input=$('#cluffLocationSearch');
  if(!areaSelect||!profileSelect||!menu||!grid||!input)return;
  const profileProvince=document.createElement('select'),profileDistrict=document.createElement('select'),profileSubdistrict=document.createElement('select');
  profileProvince.id='profileProvince';profileDistrict.id='profileDistrict';profileSubdistrict.id='profileSubdistrict';
  profileSelect.hidden=true;profileSelect.style.display='none';
  profileSelect.after(profileProvince,profileDistrict,profileSubdistrict);
  document.querySelector('label[for="profileArea"]')?.setAttribute('for','profileProvince');
  const compactMode=new URLSearchParams(location.search).get('locations')!=='wide';
  document.documentElement.dataset.locationMode=compactMode?'compact':'wide';
  let language=$('#languageSelect')?.value==='en'?'en':'th';
  let country='all';
  let profiles=null;
  let resultLimit=60;
  const copy={
    th:{title:'เลือกพื้นที่',hint:'ค้นหาสมาชิกตามพื้นที่',search:'ค้นหา เช่น บางนา, ภูเก็ต…',all:'ทั้งหมด',allArea:'ทุกพื้นที่',th:'ประเทศไทย',la:'สปป. ลาว',other:'พื้นที่อื่น ๆ',choose:'เลือกจังหวัดหรือแขวง',district:'เลือกเขต/อำเภอ (ไม่บังคับ)',subdistrict:'เลือกแขวง/ตำบล (ไม่บังคับ)',empty:'ไม่พบพื้นที่ที่ตรงกับคำค้นหา',count:'จำนวนสมาชิกจากโปรไฟล์ที่เผยแพร่',pending:'กำลังรอข้อมูลสมาชิก',reset:'ทุกพื้นที่'},
    en:{title:'Explore locations',hint:'Find members by location',search:'Search e.g. Bang Na, Phuket…',all:'All',allArea:'All locations',th:'Thailand',la:'Laos',other:'Other areas',choose:'Choose a province',district:'District (optional)',subdistrict:'Subdistrict (optional)',empty:'No matching locations',count:'Counts from published member profiles',pending:'Waiting for member data',reset:'All locations'}
  };
  function sorted(list){return [...list].sort((a,b)=>a[language].localeCompare(b[language],language));}
  function option(value,text){const el=document.createElement('option');el.value=value;el.textContent=text;return el;}
  function ensureValue(select,value){const actual=canonical(value);if(actual&&![...select.options].some(el=>el.value===actual))select.append(option(actual,label(actual,language)));select.value=actual;}
  function populateSelect(select,isProfile){
    const old=canonical(select.value);
    const text=copy[language];
    select.replaceChildren(option('',isProfile?text.choose:text.allArea));
    for(const [title,list] of [[text.th,thai],[text.la,lao]]){
      const group=document.createElement('optgroup');group.label=title;
      for(const item of sorted(list))group.append(option(item.value,item[language]));
      select.append(group);
    }
    select.append(option(OTHER,text.other));
    ensureValue(select,old);
  }
  function selectProfile(value){
    const actual=canonical(value),chain=ancestry(find(actual)),text=copy[language];
    const province=chain.find(n=>n.level==='province'),district=chain.find(n=>n.level==='district'),subdistrict=chain.find(n=>n.level==='subdistrict');
    profileSelect.replaceChildren(option(actual,label(actual,language)));profileSelect.value=actual;
    ensureValue(profileProvince,province?.value||actual);
    const districtsForProvince=children.get(province?.value)||[],subsForDistrict=children.get(district?.value)||[];
    for(const [select,items,selected,placeholder] of [[profileDistrict,districtsForProvince,district,text.district],[profileSubdistrict,subsForDistrict,subdistrict,text.subdistrict]]){
      select.replaceChildren(option('',placeholder));
      for(const item of sorted(items))select.append(option(item.value,item[language]));
      select.value=selected?.value||'';
      select.hidden=!items.length;select.style.display=items.length?'':'none';select.disabled=!items.length;
      select.setAttribute('aria-label',placeholder);
    }
  }
  profileProvince.addEventListener('change',()=>selectProfile(profileProvince.value));
  profileDistrict.addEventListener('change',()=>selectProfile(profileDistrict.value||profileProvince.value));
  profileSubdistrict.addEventListener('change',()=>selectProfile(profileSubdistrict.value||profileDistrict.value||profileProvince.value));
  function chooseArea(value){
    ensureValue(areaSelect,value);
    areaSelect.dispatchEvent(new Event('change',{bubbles:true}));
    document.querySelectorAll('.nav-row .navactive').forEach(el=>el.classList.remove('navactive'));
    menu.classList.add('navactive');menu.open=false;
    if(document.getElementById('cluffHomePage')?.hidden)location.hash='profiles';
    else document.getElementById('profiles')?.scrollIntoView({behavior:'smooth',block:'start'});
    menu.querySelector('summary')?.focus({preventScroll:true});
    renderPanel();
  }
  function makeRow(item,counts){
    const button=document.createElement('button');button.type='button';button.className='location-option';button.dataset.locationValue=item.value;
    button.setAttribute('aria-pressed',String(canonical(areaSelect.value)===item.value));
    const name=document.createElement('span');name.className='location-name';
    const main=document.createElement('span');main.textContent=item[language];name.append(main);
    if(item.country){const secondary=document.createElement('small');secondary.textContent=item.parent?label(item.parent.value,language):item.country==='TH'?copy[language].th:copy[language].la;name.append(secondary);}
    const number=document.createElement('span');number.className='location-count';number.textContent=profiles===null?'—':String(counts.get(item.value)||0);
    button.append(name,number);return button;
  }
  function renderPanel(){
    const text=copy[language], query=key(input.value), counts=memberCounts(profiles||[]);
    grid.replaceChildren();
    if(compactMode){
      const other={value:OTHER,th:copy.th.other,en:copy.en.other,aliases:['Other','อื่น ๆ']};
      const all=[...areas,other];
      let results;
      if(query){
        results=searchLocations(input.value,language);
        if(otherKeys.has(query)||key(text.other).includes(query))results.push(other);
      }else{
        const chosen=canonical(areaSelect.value);
        results=sorted(all.filter(item=>item.value===chosen||(counts.get(item.value)||0)>0)).sort((a,b)=>(a.value===chosen?-1:0)-(b.value===chosen?-1:0)||(counts.get(b.value)||0)-(counts.get(a.value)||0));
      }
      const visible=results.slice(0,query?resultLimit:5);
      if(visible.length){
        if(!query){const caption=document.createElement('h3');caption.className='location-list-title';caption.textContent=results.some(item=>(counts.get(item.value)||0)>0)?(language==='th'?'พื้นที่ที่มีสมาชิก':'Locations with members'):(language==='th'?'พื้นที่ที่เลือก':'Selected location');grid.append(caption);}
        const rows=document.createElement('div');rows.className='location-options';for(const item of visible)rows.append(makeRow(item,counts));grid.append(rows);
        if(query&&results.length>visible.length){const more=document.createElement('button');more.type='button';more.className='location-reset location-more';more.dataset.locationMore='';more.textContent=language==='th'?'แสดงพื้นที่เพิ่มเติม':'Show more locations';grid.append(more);}
      }else{const message=document.createElement('p');message.className='location-empty';message.textContent=query?text.empty:language==='th'?'พิมพ์ชื่อจังหวัด เขต อำเภอ แขวง หรือตำบล':'Type a province, district or subdistrict';grid.append(message);}
      $('#cluffLocationStatus').textContent=query&&results.length>visible.length?(language==='th'?`แสดง ${visible.length} จาก ${results.length} พื้นที่ · พิมพ์เพิ่มเพื่อค้นหา`:`Showing ${visible.length} of ${results.length} locations · refine your search`):profiles===null?text.pending:visible.length?text.count:'';
      return;
    }
    const searched=query?searchLocations(input.value,language,country):null;
    const groups=country==='TH'?[[text.th,thai,'TH']]:country==='LA'?[[text.la,lao,'LA']]:[[text.th,thai,'TH'],[text.la,lao,'LA']];
    let found=0;
    for(const [title,list,code] of groups){
      const results=searched?searched.filter(n=>n.country===code).slice(0,120):sorted(list);
      if(!results.length)continue;found+=results.length;
      const section=document.createElement('section');section.className='location-country';
      const heading=document.createElement('h3');heading.textContent=title;
      const rows=document.createElement('div');rows.className='location-options';for(const item of results) rows.append(makeRow(item,counts));
      section.append(heading,rows);grid.append(section);
    }
    if(country==='all'&&(!query||key(text.other).includes(query)||otherKeys.has(query))){
      const section=document.createElement('section');section.className='location-country';
      const rows=document.createElement('div');rows.className='location-options';rows.append(makeRow({value:OTHER,th:copy.th.other,en:copy.en.other},counts));section.append(rows);grid.append(section);found++;
    }
    if(!found){const message=document.createElement('p');message.className='location-empty';message.textContent=text.empty;grid.append(message);}
    $('#cluffLocationStatus').textContent=searched&&searched.length>found?(language==='th'? `แสดง ${found} จาก ${searched.length} พื้นที่ · พิมพ์เพิ่มเพื่อค้นหา`:`Showing ${found} of ${searched.length} locations · refine your search`):profiles===null?text.pending:text.count;
    for(const tab of menu.querySelectorAll('[data-location-country]'))tab.setAttribute('aria-pressed',String(tab.dataset.locationCountry===country));
  }
  function setLanguage(lang){
    language=lang==='en'?'en':'th';const text=copy[language];
    for(const el of menu.querySelectorAll('[data-location-label]'))el.textContent=text[el.dataset.locationLabel];
    input.placeholder=text.search;input.setAttribute('aria-label',text.search);
    menu.querySelector('.cluff-location-panel')?.setAttribute('aria-label',text.title);
    menu.querySelector('.location-tabs')?.setAttribute('aria-label',language==='en'?'Country':'ประเทศ');
    populateSelect(areaSelect,false);populateSelect(profileProvince,true);selectProfile(profileSelect.value);renderPanel();
  }
  function setProfiles(records){profiles=Array.isArray(records)?records:null;renderPanel();}
  menu.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    event.stopPropagation();
    if(button.hasAttribute('data-location-more')){const scroll=grid.scrollTop;resultLimit+=60;renderPanel();grid.scrollTop=scroll;}
    else if(button.dataset.locationCountry){country=button.dataset.locationCountry;renderPanel();}
    else if(button.hasAttribute('data-location-value'))chooseArea(button.dataset.locationValue);
    else if(button.hasAttribute('data-location-reset'))chooseArea('');
  });
  input.addEventListener('input',()=>{resultLimit=60;grid.scrollTop=0;renderPanel();});
  areaSelect.addEventListener('change',renderPanel);
  menu.addEventListener('toggle',()=>{if(menu.open){if(compactMode)input.value='';resultLimit=60;renderPanel();if(compactMode&&window.matchMedia('(pointer:fine)').matches)requestAnimationFrame(()=>input.focus({preventScroll:true}));}});
  window.CluffLocations={areas,canonical,label,searchText,matches,setLanguage,setProfiles,selectProfile};
  setLanguage(language);
})();
