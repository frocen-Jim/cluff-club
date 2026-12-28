/* Community feed uses the same Supabase session, posts, reactions and comments. */
(() => {
  'use strict';
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const imageUrl=v=>{try {const u=new URL(v);return u.protocol==='https:'?u.href:'';}catch{return '';}};
  const hashtags=v=>[...new Set((String(v??'').match(/#[\p{L}\p{M}\p{N}_]+/gu)||[]).map(x=>x.toLowerCase()))];
  const filterPosts=(posts,mode,query,uid,authors={})=>posts.filter(p=>(mode!=='photos'||p.photo_url)&&(mode!=='mine'||p.profile_id===uid)&&(!query||[p.caption,authors[p.profile_id]?.display_name].join(' ').toLowerCase().includes(query.toLowerCase())));
  const mergeFeed=(posts,videos)=>[...posts.map(p=>({type:'post',item:p})),...videos.filter(v=>v.kind==='video'&&v.status==='published').map(v=>({type:'video',item:v}))].sort((a,b)=>Date.parse(b.item.created_at)-Date.parse(a.item.created_at)||String(b.item.id).localeCompare(String(a.item.id)));
  const topicCounts=posts=>{const counts=new Map();for(const post of posts)for(const tag of hashtags(post.caption))counts.set(tag,(counts.get(tag)||0)+1);return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,8);};
  if(typeof module==='object'&&module.exports){module.exports={hashtags,filterPosts,topicCounts,esc,imageUrl,mergeFeed};return;}
  const copy={
    th:{title:'คอมมูนิตี้',sub:'แบ่งปันเรื่องราวและทำความรู้จักเพื่อนใหม่',back:'← กลับหน้าหลัก',join:'เข้าร่วมการสนทนา',guest:'เข้าสู่ระบบเพื่อโพสต์ แสดงความรู้สึก และแสดงความคิดเห็น',login:'เข้าสู่ระบบ',setup:'ตั้งค่าโปรไฟล์',setupHint:'เผยแพร่โปรไฟล์ของคุณก่อนเริ่มโพสต์',prompt:'วันนี้อยากแบ่งปันอะไรกับเพื่อน ๆ ?',photo:'＋ รูปภาพ',publish:'เผยแพร่โพสต์',public:'โพสต์นี้จะแสดงต่อสาธารณะในฟีดและโปรไฟล์ของคุณ',all:'ทั้งหมด',photos:'รูปภาพ',videos:'วิดีโอ',videoDetails:'ดูโพสต์และความคิดเห็น',videoUnavailable:'ยังไม่สามารถเล่นวิดีโอได้ ลองรีเฟรชฟีด',videoLoadError:'โหลดวิดีโอไม่สำเร็จ ลองรีเฟรชฟีด',mine:'ของฉัน',search:'ค้นหาโพสต์หรือ #แฮชแท็ก',newest:'ล่าสุด',topics:'หัวข้อที่พูดถึง',topicsEmpty:'แฮชแท็กจากโพสต์ล่าสุดจะปรากฏที่นี่',me:'สมาชิก CLUFF',myProfile:'ดูโปรไฟล์ของฉัน',discover:'ค้นหาเพื่อนใหม่',guidelines:'พื้นที่ของทุกคน',guidelinesBody:'พูดคุยอย่างให้เกียรติ ไม่เปิดเผยข้อมูลส่วนตัวของผู้อื่น และแบ่งปันเรื่องราวอย่างสร้างสรรค์',loading:'กำลังโหลดโพสต์…',empty:'ยังไม่มีโพสต์',emptyHint:'เริ่มต้นแชร์เรื่องราวแรกของคุณได้เลย',notFound:'ไม่พบโพสต์ที่ตรงกับตัวกรอง',retry:'ลองอีกครั้ง',error:'โหลดฟีดไม่สำเร็จ',migration:'หากระบบยังไม่รองรับโพสต์ข้อความ ให้รันไฟล์ cluff_community_feed_migration.sql ใน Supabase ก่อน',like:'แสดงความรู้สึก',comment:'ความคิดเห็น',share:'แชร์',edit:'แก้ไข',delete:'ลบ',cancel:'ยกเลิก',save:'บันทึก',send:'ส่ง',commentPrompt:'เขียนความคิดเห็น…',noComment:'ยังไม่มีความคิดเห็น',reactCount:'ความรู้สึก',commentCount:'ความคิดเห็น',more:'โหลดโพสต์เพิ่มเติม',remove:'นำรูปออก',member:'สมาชิก',posted:'เผยแพร่โพสต์แล้ว',saved:'บันทึกแล้ว',deleted:'ลบโพสต์แล้ว',confirm:'ต้องการลบโพสต์นี้หรือไม่?',confirmComment:'ต้องการลบความคิดเห็นนี้หรือไม่?',writeFirst:'เขียนข้อความหรือเลือกรูปก่อนเผยแพร่',copy:'คัดลอกลิงก์โพสต์แล้ว',copyFail:'ไม่สามารถคัดลอกลิงก์ได้',operation:'ทำรายการไม่สำเร็จ',postUnavailable:'โพสต์นี้ไม่พร้อมใช้งาน',refresh:'รีเฟรช'},
    en:{title:'Community',sub:'Share your stories and meet new people',back:'← Back to home',join:'Join the conversation',guest:'Sign in to post, react and leave comments',login:'Sign in',setup:'Set up profile',setupHint:'Publish your profile before posting',prompt:'What would you like to share today?',photo:'＋ Photo',publish:'Publish post',public:'This post will be public in the feed and on your profile',all:'All posts',photos:'Photos',videos:'Videos',videoDetails:'Post & comments',videoUnavailable:'Video unavailable. Try refreshing the feed.',videoLoadError:'Could not load videos. Try refreshing.',mine:'My posts',search:'Search posts or #hashtags',newest:'Latest',topics:'Topics in the feed',topicsEmpty:'Hashtags from recent posts will appear here',me:'CLUFF member',myProfile:'View my profile',discover:'Discover members',guidelines:'A space for everyone',guidelinesBody:'Be respectful, protect other people’s privacy and share constructively.',loading:'Loading posts…',empty:'No posts yet',emptyHint:'Share the first story with your community',notFound:'No posts match your filters',retry:'Try again',error:'Could not load the feed',migration:'If text posts are not supported yet, run cluff_community_feed_migration.sql in Supabase first',like:'React',comment:'Comments',share:'Share',edit:'Edit',delete:'Delete',cancel:'Cancel',save:'Save',send:'Send',commentPrompt:'Write a comment…',noComment:'No comments yet',reactCount:'reactions',commentCount:'comments',more:'Load more posts',remove:'Remove photo',member:'Member',posted:'Post published',saved:'Saved',deleted:'Post deleted',confirm:'Delete this post?',confirmComment:'Delete this comment?',writeFirst:'Write a message or choose a photo first',copy:'Post link copied',copyFail:'Could not copy the link',operation:'Could not complete the action',postUnavailable:'This post is unavailable',refresh:'Refresh'}
  };
  const emoji={like:'👍',love:'❤️',laugh:'😆',wow:'😮',sad:'😢',angry:'😡'};
  function mount({supabase,getUser,getLanguage,login,editProfile,viewProfile,notify,upload,validate,removeUpload,onPostChange}){
    const $=s=>document.querySelector(s), page=$('#cluffFeedPage'),home=$('#cluffHomePage');
    if(!page||!home)return {sync(){},language(){}};
    const form=$('#feedComposer'),textarea=$('#feedText'),fileInput=$('#feedPhotoFile'),preview=$('#feedPreview'),postList=$('#feedPosts'),search=$('#feedSearch');
    const t=k=>copy[getLanguage()==='en'?'en':'th'][k];
    let posts=[],videos=[],authors={},reactions=[],comments=[],offset=0,videoOffset=0,postHasMore=true,videoHasMore=true,loading=false,failed=false,videoFailed=false,mode='all',focusedId=null,requestId=0,previewUrl=null,opened=new Set(),editing=new Set(),drafts=new Map(),reactionChoices=new Map(),busy=new Set(),lastUserId=getUser()?.id||null,searchTimer=null;
    const PAGE_SIZE=20;
    const active=()=>!page.hidden;
    const user=()=>getUser();
    const ready=()=>Boolean(user()?.profile?.is_public);
    const avatar=(member,small=false)=>{const url=imageUrl(member?.photo_url);return '<span class="feed-avatar'+(small?' small':'')+'">'+(url?'<img loading="lazy" src="'+esc(url)+'" alt="">':esc((member?.display_name||'C').trim().slice(0,1).toUpperCase()||'C'))+'</span>';};
    const authorOf=id=>authors[id]||(user()?.id===id?user().profile:null)||{};
    const postDate=date=>{try{return new Date(date).toLocaleString(getLanguage()==='en'?'en-US':'th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});}catch{return '';}};
    const textWithTags=v=>String(v??'').split(/(#[\p{L}\p{M}\p{N}_]+)/gu).map((part,i)=>i%2?'<span class="feed-tag-inline">'+esc(part)+'</span>':esc(part)).join('');
    const updateLabels=()=>{
      page.querySelectorAll('[data-feed-label]').forEach(el=>el.textContent=t(el.dataset.feedLabel));
      textarea.placeholder=t('prompt');search.placeholder=t('search');search.setAttribute('aria-label',t('search'));textarea.setAttribute('aria-label',t('prompt'));
      $('#feedRemovePhoto').setAttribute('aria-label',t('remove'));
      $('#feedPhotoFile').setAttribute('aria-label',t('photo'));
      renderAccount();
    };
    function renderAccount(){
      const member=user()?.profile;
      $('#feedComposerAvatar').innerHTML=avatar(member);
      $('#feedSideAvatar').innerHTML=avatar(member);
      $('#feedSideName').textContent=member?.display_name||t('me');
      $('#feedSideProfile').hidden=!ready();
      $('#feedSideMyPosts').hidden=!ready();
      form.hidden=!ready();
      $('#feedGuest').hidden=ready();
      $('#feedGuestTitle').textContent=user()?t('setup'):t('join');
      $('#feedGuestHint').textContent=user()?t('setupHint'):t('guest');
      $('#feedGuestButton').textContent=user()?t('setup'):t('login');
      $('#feedMineFilter').hidden=!ready();
      if(!ready()&&mode==='mine'){mode='all';}
      updateCounter();
    }
    function updateCounter(){
      $('#feedCounter').textContent=textarea.value.length+'/2000';
      $('#feedPublish').disabled=!ready()||(!textarea.value.trim()&&!fileInput.files?.length)||busy.has('publish');
    }
    function clearPhoto(){if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;fileInput.value='';preview.hidden=true;$('#feedPreviewImage').removeAttribute('src');updateCounter();}
    function rememberDrafts(){for(const input of postList.querySelectorAll('.feed-comment-form input'))if(input.value.trim())drafts.set(input.closest('[data-feed-post]').dataset.feedPost,input.value);for(const input of postList.querySelectorAll('.feed-edit textarea'))if(!input.closest('.feed-edit').hidden)drafts.set('edit:'+input.closest('[data-feed-post]').dataset.feedPost,input.value);for(const select of postList.querySelectorAll('[data-feed-reaction]'))reactionChoices.set(select.closest('[data-feed-post]').dataset.feedPost,select.value);}
    function render(){
      rememberDrafts();
      page.querySelectorAll('[data-feed-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.feedFilter===mode)));
      const visible=mergeFeed(mode==='videos'?[]:filterPosts(posts,mode,search.value.trim(),user()?.id,authors),mode==='photos'||focusedId?[]:videos);
      if(!visible.length){
        const title=loading?t('loading'):(failed||videoFailed)?t('error'):focusedId?t('postUnavailable'):posts.length||videos.length||search.value.trim()||mode!=='all'?t('notFound'):t('empty');
        const hint=!loading&&!failed&&!videoFailed&&!focusedId&&!posts.length&&!videos.length&&mode==='all'&&!search.value.trim()?t('emptyHint'):'';
        postList.innerHTML='<div class="feed-box feed-message"><strong>'+esc(title)+'</strong>'+esc(hint)+((failed||videoFailed)?'<button class="feed-tool" data-feed-action="retry">'+esc(t('retry'))+'</button>':'')+'</div>';
      }else postList.innerHTML=visible.map(({type,item})=>type==='video'?videoCard(item):postCard(item)).join('');
      $('#feedLoadMore').hidden=(!postHasMore&&!videoHasMore)||focusedId!==null||failed||loading;
      $('#feedLoadMore').disabled=loading;
      $('#feedStatus').textContent=failed&&visible.length?t('error'):videoFailed&&visible.length?t('videoLoadError'):loading&&visible.length?t('loading'):'';
      const tags=topicCounts([...posts,...videos]);
      $('#feedTopics').innerHTML=tags.length?tags.map(([tag,count])=>'<button type="button" class="feed-topic" data-feed-action="topic" data-tag="'+esc(tag)+'"><span>'+esc(tag)+'</span><span>'+count+'</span></button>').join(''):'<p>'+esc(t('topicsEmpty'))+'</p>';
    }
    function postCard(p){
      const member=authorOf(p.profile_id), own=user()?.id===p.profile_id, rs=reactions.filter(r=>r.post_id===p.id),cs=comments.filter(c=>c.post_id===p.id),mine=rs.find(r=>r.user_id===user()?.id)?.reaction;
      const name=member.display_name||t('member'),photo=imageUrl(p.photo_url),choice=reactionChoices.get(p.id)||mine||'like',id=esc(p.id),isOpen=opened.has(p.id),isEditing=editing.has(p.id);
      const sum=[...new Set(rs.map(r=>r.reaction))].map(r=>emoji[r]||'').join(' ');
      const opts=Object.entries(emoji).map(([v,e])=>'<option value="'+v+'"'+(v===choice?' selected':'')+'>'+e+'</option>').join('');
      const commentRows=cs.map(c=>{const m=authorOf(c.user_id);return '<div class="feed-comment">'+avatar(m,true)+'<div class="feed-comment-bubble"><strong>'+esc(m.display_name||t('member'))+'</strong>'+esc(c.body)+'</div>'+(c.user_id===user()?.id?'<button type="button" class="feed-icon-button danger" data-feed-action="delete-comment" data-comment-id="'+esc(c.id)+'">'+esc(t('delete'))+'</button>':'')+'</div>';}).join('');
      const editHtml=own?'<form class="feed-edit" '+(isEditing?'':'hidden')+'><textarea maxlength="2000" aria-label="'+esc(t('edit'))+'">'+esc(drafts.get('edit:'+p.id)??p.caption)+'</textarea><div class="feed-edit-tools"><button type="button" class="feed-tool" data-feed-action="cancel-edit">'+esc(t('cancel'))+'</button><button class="feed-publish" type="submit">'+esc(t('save'))+'</button></div></form>':'';
      return '<article class="feed-box feed-card" id="feed-post-'+id+'" data-feed-post="'+id+'"><header class="feed-post-head">'+avatar(member)+'<div style="min-width:0"><button type="button" class="feed-author" data-feed-action="profile" data-profile-id="'+esc(p.profile_id)+'">'+esc(name)+'</button><small class="feed-post-meta">'+esc(postDate(p.created_at))+(member.area?' · '+esc(window.CluffLocations?.label(member.area,getLanguage())||member.area):'')+'</small></div>'+(own?'<div class="feed-owner"><button type="button" class="feed-icon-button" data-feed-action="edit">'+esc(t('edit'))+'</button><button type="button" class="feed-icon-button danger" data-feed-action="delete">'+esc(t('delete'))+'</button></div>':'')+'</header>'+(p.caption?'<p class="feed-post-text">'+textWithTags(p.caption)+'</p>':'')+(photo?'<img class="feed-post-photo" src="'+esc(photo)+'" alt="" loading="lazy">':'')+editHtml+'<footer class="feed-post-footer"><div class="feed-post-stats"><span>'+esc(sum)+' '+rs.length+' '+esc(t('reactCount'))+'</span><span>'+cs.length+' '+esc(t('commentCount'))+'</span></div><div class="feed-post-actions"><div class="feed-reaction-picker"><select data-feed-reaction aria-label="'+esc(t('like'))+'">'+opts+'</select><button class="feed-action" type="button" data-feed-action="react" aria-pressed="'+Boolean(mine)+'">'+(emoji[mine]||'♡')+' '+esc(t('like'))+'</button></div><button class="feed-action" type="button" data-feed-action="comments" aria-expanded="'+isOpen+'">💬 '+esc(t('comment'))+'</button><button class="feed-action" type="button" data-feed-action="share">↗ '+esc(t('share'))+'</button></div><div class="feed-comments" '+(isOpen?'':'hidden')+'>'+(commentRows||'<p class="feed-compose-status">'+esc(t('noComment'))+'</p>')+'<form class="feed-comment-form"><input maxlength="1000" value="'+esc(drafts.get(p.id)||'')+'" placeholder="'+esc(t('commentPrompt'))+'" aria-label="'+esc(t('commentPrompt'))+'" required><button class="feed-publish" type="submit">'+esc(t('send'))+'</button></form></div></footer></article>';
    }
    function videoCard(v){
      const member=v.author||{},id=esc(v.id),liked=!!v.liked;
      const url=imageUrl(v.signedUrl);
      return '<article class="feed-box feed-card feed-video-card" data-feed-video="'+id+'"><header class="feed-post-head">'+avatar(member)+'<div style="min-width:0"><button type="button" class="feed-author" data-feed-action="video-profile" data-profile-id="'+esc(v.profile_id)+'">'+esc(member.display_name||t('member'))+'</button><small class="feed-post-meta">'+esc(postDate(v.created_at))+' · '+esc(t('videos'))+'</small></div></header>'+(v.caption?'<p class="feed-post-text">'+textWithTags(v.caption)+'</p>':'')+(url?'<video class="feed-post-video" src="'+esc(url)+'" controls playsinline preload="none" aria-label="'+esc(t('videos'))+'"></video>':'<p class="feed-compose-status feed-video-unavailable">'+esc(t('videoUnavailable'))+'</p>')+'<footer class="feed-post-footer"><div class="feed-post-stats"><span>'+Number(v.likes||0)+' '+esc(t('reactCount'))+'</span><span>'+Number(v.comments||0)+' '+esc(t('commentCount'))+'</span></div><div class="feed-post-actions"><button type="button" class="feed-action" data-feed-action="video-like" aria-pressed="'+liked+'">'+(liked?'♥':'♡')+' '+esc(t('like'))+'</button><button type="button" class="feed-action" data-hub-open="video" data-video-id="'+id+'">💬 '+esc(t('videoDetails'))+'</button><button type="button" class="feed-action" data-feed-action="video-share">↗ '+esc(t('share'))+'</button></div></footer></article>';
    }
    async function paged(table,columns,ids,order){
      if(!ids.length)return [];
      const rows=[];
      for(let from=0;;from+=500){
        let q=supabase.from(table).select(columns).in('post_id',ids);
        for(const field of order)q=q.order(field,{ascending:true});
        const {data,error}=await q.range(from,from+499);if(error)throw error;
        rows.push(...(data||[]));if(!data||data.length<500)break;
      }
      return rows;
    }
    async function load(reset=true){
      if(!active())return;
      if(loading&&!reset)return;
      const token=++requestId;loading=true;failed=false;videoFailed=false;
      if(reset){offset=0;videoOffset=0;postHasMore=mode!=='videos';videoHasMore=!focusedId&&mode!=='photos';posts=[];videos=[];reactions=[];comments=[];authors={};}
      render();
      const searchText=search.value.trim();
      // Normal videos have a separate source and cursor. Missing beta migration must not break photo/text posts.
      const videoRequest=videoHasMore&&window.CluffHub?.feedPage
        ?window.CluffHub.feedPage({offset:videoOffset,limit:PAGE_SIZE,mode,query:searchText}).then(result=>({result}),error=>({error}))
        :Promise.resolve({result:{items:[],consumed:0,hasMore:false}});
      try{
        let newPosts=[];
        if(postHasMore){
          let query=supabase.from('profile_posts').select('id,profile_id,photo_url,caption,created_at').eq('is_public',true).order('created_at',{ascending:false}).order('id',{ascending:false});
          if(focusedId)query=query.eq('id',focusedId);
          else if(mode==='mine'&&user()?.id)query=query.eq('profile_id',user().id);
          else if(mode==='photos')query=query.not('photo_url','is',null);
          if(!focusedId&&searchText)query=query.ilike('caption','%'+searchText.replace(/[\\%_]/g,'\\$&')+'%');
          const {data,error}=await query.range(offset,offset+PAGE_SIZE-1);
          if(error)throw error;if(token!==requestId)return;
          newPosts=data||[];
          const ids=newPosts.map(p=>p.id);
          const [rs,cs]=await Promise.all([paged('profile_post_reactions','post_id,user_id,reaction',ids,['post_id','user_id']),paged('profile_post_comments','id,post_id,user_id,body,created_at',ids,['created_at','id'])]);
          if(token!==requestId)return;
          const memberIds=[...new Set([...newPosts.map(p=>p.profile_id),...cs.map(c=>c.user_id)])];
          const memberRows=[];
          for(let i=0;i<memberIds.length;i+=100){const {data,error}=await supabase.from('member_directory').select('id,display_name,photo_url,area').in('id',memberIds.slice(i,i+100));if(error)throw error;memberRows.push(...(data||[]));}
          if(token!==requestId)return;
          for(const m of memberRows)authors[m.id]=m;
          const publicPosts=newPosts.filter(p=>authors[p.profile_id]);
          posts=[...new Map([...posts,...publicPosts].map(p=>[p.id,p])).values()];
          reactions=[...new Map([...reactions,...rs].map(r=>[r.post_id+':'+r.user_id,r])).values()];
          comments=[...new Map([...comments,...cs].map(c=>[c.id,c])).values()];
          offset+=newPosts.length;postHasMore=!focusedId&&newPosts.length===PAGE_SIZE;
        }
      }catch(error){if(token===requestId){console.error('CLUFF feed',error);failed=true;}}
      const videoResult=await videoRequest;
      if(token!==requestId)return;
      if(videoResult.error){console.error('CLUFF video feed',videoResult.error);videoFailed=true;}
      else if(videoHasMore){const result=videoResult.result;videos=[...new Map([...videos,...result.items].map(v=>[v.id,v])).values()];videoOffset+=result.consumed;videoHasMore=result.hasMore;}
      loading=false;render();
    }
    async function refreshPost(id){
      const post=posts.find(p=>p.id===id);if(!post)return;
      const [rs,cs]=await Promise.all([paged('profile_post_reactions','post_id,user_id,reaction',[id],['post_id','user_id']),paged('profile_post_comments','id,post_id,user_id,body,created_at',[id],['created_at','id'])]);
      const missing=[...new Set(cs.map(c=>c.user_id).filter(uid=>!authors[uid]))];
      for(let i=0;i<missing.length;i+=100){const {data,error}=await supabase.from('member_directory').select('id,display_name,photo_url,area').in('id',missing.slice(i,i+100));if(error)throw error;for(const m of data||[])authors[m.id]=m;}
      reactions=[...reactions.filter(r=>r.post_id!==id),...rs];comments=[...comments.filter(c=>c.post_id!==id),...cs];render();onPostChange?.(post.profile_id);
    }
    function requireMember(){if(!user()){login();return false;}if(!ready()){editProfile();return false;}return true;}
    async function act(key,fn){
      if(busy.has(key))return;busy.add(key);
      try{await fn();}catch(error){console.error('CLUFF feed action',error);notify(t('operation')+(error?.code==='23502'||error?.code==='23514'?' · '+t('migration'):''));}
      finally{busy.delete(key);updateCounter();}
    }
    function route(){
      const hash=location.hash,match=hash.match(/^#feed(?:\/([0-9a-f-]{36}))?$/i),isFeed=Boolean(match)||/^#cluff-video\/[0-9a-f-]{36}$/i.test(hash);
      const was=active();home.hidden=isFeed;page.hidden=!isFeed;
      if(!isFeed){$('#feedNavLink')?.removeAttribute('aria-current');if(was){requestId++;loading=false;$('#feedNavLink')?.classList.remove('navactive');const target=document.getElementById(hash.slice(1));requestAnimationFrame(()=>target?.scrollIntoView({block:'start'}));}return;}
      focusedId=match?.[1]||null;mode='all';search.value='';opened.clear();editing.clear();
      document.querySelectorAll('.nav-row .navactive').forEach(el=>el.classList.remove('navactive'));
      $('#feedNavLink')?.classList.add('navactive');$('#feedNavLink')?.setAttribute('aria-current','page');updateLabels();window.scrollTo({top:0,behavior:'instant'});void load(true);
    }
    function sync(){const uid=user()?.id||null;if(uid!==lastUserId){lastUserId=uid;textarea.value='';clearPhoto();opened.clear();editing.clear();drafts.clear();reactionChoices.clear();postList.replaceChildren();mode='all';}updateLabels();if(active())void load(true);}
    function setMode(next){if(next==='mine'&&!requireMember())return;mode=next;search.value='';if(focusedId){location.hash='feed';return;}void load(true);}
    $('#feedGuestButton').addEventListener('click',()=>user()?editProfile():login());
    $('#feedSideProfile').addEventListener('click',()=>requireMember()&&viewProfile(user().id));
    $('#feedSideMyPosts').addEventListener('click',()=>setMode('mine'));
    $('#feedPhotoPick').addEventListener('click',()=>fileInput.click());
    $('#feedRemovePhoto').addEventListener('click',clearPhoto);
    textarea.addEventListener('input',updateCounter);
    fileInput.addEventListener('change',()=>{
      const file=fileInput.files?.[0];if(!file){clearPhoto();return;}
      try{validate(file);}catch(error){notify(error.message);clearPhoto();return;}
      if(previewUrl)URL.revokeObjectURL(previewUrl);
      previewUrl=URL.createObjectURL(file);$('#feedPreviewImage').src=previewUrl;preview.hidden=false;updateCounter();
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();if(!requireMember())return;
      const caption=textarea.value.trim(),file=fileInput.files?.[0],uid=user().id;
      if(!caption&&!file){notify(t('writeFirst'));return;}
      void act('publish',async()=>{
        updateCounter();let photo=null;
        try{if(file)photo=await upload(file,'post');const {error}=await supabase.from('profile_posts').insert({profile_id:uid,photo_url:photo,caption,is_public:true});if(error)throw error;}
        catch(error){if(photo)await removeUpload?.(photo);throw error;}
        textarea.value='';clearPhoto();mode='all';search.value='';notify(t('posted'));onPostChange?.(uid);
        if(focusedId)location.hash='feed';else await load(true);
      });
    });
    search.addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>void load(true),250);});
    $('#feedLoadMore').addEventListener('click',()=>void load(false));
    $('#feedRefresh').addEventListener('click',()=>void load(true));
    page.addEventListener('click',event=>{
      const btn=event.target.closest('[data-feed-filter],[data-feed-action]');if(!btn)return;
      if(btn.dataset.feedFilter){setMode(btn.dataset.feedFilter);return;}
      const action=btn.dataset.feedAction;
      if(action==='topic'){if(focusedId){location.hash='feed';return;}mode='all';search.value=btn.dataset.tag;void load(true);return;}
      if(action==='retry'){void load(true);return;}
      if(action==='video-profile'){viewProfile(btn.dataset.profileId);return;}
      if(action==='video-like'||action==='video-share'){
        const v=videos.find(item=>item.id===btn.closest('[data-feed-video]')?.dataset.feedVideo);if(!v)return;
        if(action==='video-share'){const url=new URL(location.href);url.hash='cluff-video/'+v.id;try{navigator.clipboard.writeText(url.href).then(()=>notify(t('copy')),()=>notify(t('copyFail')));}catch{window.prompt(t('share'),url.href);}return;}
        if(!requireMember())return;
        const uid=user().id;
        void act('video-like:'+v.id,async()=>{btn.disabled=true;try{const result=await window.CluffHub.feedLike(v.id,!v.liked);if(user()?.id===uid){Object.assign(v,result);btn.setAttribute('aria-pressed',String(v.liked));btn.textContent=(v.liked?'♥':'♡')+' '+t('like');const stats=btn.closest('[data-feed-video]')?.querySelector('.feed-post-stats');if(stats)stats.innerHTML='<span>'+v.likes+' '+esc(t('reactCount'))+'</span><span>'+v.comments+' '+esc(t('commentCount'))+'</span>';}}finally{btn.disabled=false;}});return;
      }
      const card=btn.closest('[data-feed-post]'),id=card?.dataset.feedPost,p=posts.find(p=>p.id===id);if(!p)return;
      if(action==='profile'){viewProfile(p.profile_id);return;}
      if(action==='comments'){opened.has(id)?opened.delete(id):opened.add(id);render();if(opened.has(id))document.querySelector('#feed-post-'+id+' .feed-comment-form input')?.focus();return;}
      if(action==='share'){const url=new URL(location.href);url.hash='feed/'+id;try{navigator.clipboard.writeText(url.href).then(()=>notify(t('copy')),()=>notify(t('copyFail')));}catch{window.prompt(t('share'),url.href);}return;}
      if(!requireMember())return;
      if(action==='edit'&&p.profile_id===user().id){editing.add(id);render();document.querySelector('#feed-post-'+id+' .feed-edit textarea')?.focus();return;}
      if(action==='cancel-edit'){editing.delete(id);drafts.delete('edit:'+id);card.querySelector('.feed-edit').hidden=true;render();return;}
      if(action==='react'){
        const reaction=card.querySelector('[data-feed-reaction]').value,uid=user().id;
        void act('reaction:'+id,async()=>{const own=reactions.find(r=>r.post_id===id&&r.user_id===uid);const result=own?.reaction===reaction?await supabase.from('profile_post_reactions').delete().eq('post_id',id).eq('user_id',uid):await supabase.from('profile_post_reactions').upsert({post_id:id,user_id:uid,reaction,updated_at:new Date().toISOString()},{onConflict:'post_id,user_id'});if(result.error)throw result.error;await refreshPost(id);});
      }
      if(action==='delete'&&p.profile_id===user().id&&window.confirm(t('confirm'))){
        void act('delete:'+id,async()=>{const {error}=await supabase.from('profile_posts').delete().eq('id',id).eq('profile_id',user().id);if(error)throw error;await removeUpload?.(p.photo_url);notify(t('deleted'));onPostChange?.(p.profile_id);await load(true);});
      }
      if(action==='delete-comment'&&comments.some(c=>c.id===btn.dataset.commentId&&c.user_id===user().id)&&window.confirm(t('confirmComment'))){
        void act('comment-delete:'+btn.dataset.commentId,async()=>{const {error}=await supabase.from('profile_post_comments').delete().eq('id',btn.dataset.commentId).eq('user_id',user().id);if(error)throw error;await refreshPost(id);});
      }
    });
    postList.addEventListener('submit',event=>{
      const edit=event.target.closest('.feed-edit'),comment=event.target.closest('.feed-comment-form');if(!edit&&!comment)return;event.preventDefault();
      if(!requireMember())return;
      const id=event.target.closest('[data-feed-post]').dataset.feedPost,p=posts.find(p=>p.id===id);if(!p)return;
      if(edit&&p.profile_id===user().id){const caption=edit.querySelector('textarea').value.trim();if(!caption&&!p.photo_url){notify(t('writeFirst'));return;}void act('edit:'+id,async()=>{const {error}=await supabase.from('profile_posts').update({caption,updated_at:new Date().toISOString()}).eq('id',id).eq('profile_id',user().id);if(error)throw error;p.caption=caption;editing.delete(id);edit.hidden=true;drafts.delete('edit:'+id);render();notify(t('saved'));onPostChange?.(p.profile_id);});}
      if(comment){const input=comment.querySelector('input'),body=input.value.trim(),uid=user().id;if(!body)return;void act('comment:'+id,async()=>{const {error}=await supabase.from('profile_post_comments').insert({post_id:id,user_id:uid,body});if(error)throw error;input.value='';drafts.delete(id);await refreshPost(id);});}
    });
    postList.addEventListener('play',event=>{if(event.target.tagName==='VIDEO')postList.querySelectorAll('video').forEach(v=>{if(v!==event.target)v.pause();});},true);
    window.addEventListener('hashchange',route);route();
    return {sync,language(){updateLabels();if(active())render();},refresh(){if(active())void load(true);}};
  }
  window.CluffFeed={mount};
})();
