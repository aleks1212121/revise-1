import {answerVisualCard,answerVisualMedia} from './answer-visuals.js';
import {browserNavigation} from './browser-navigation.js';
import {filterLectures} from './lecture-search.js';
import {sourceSlideViewer} from './source-slides.js';
import {examWorkspace} from './exams.js';
import './exams.css';
import {roadmapWorkspace} from './roadmap.js';
import './roadmap.css';
let roadmapModule='',selectedExam='';
import {correctBundledProtocol} from './bundled-corrections.js';
import {weekLabel,weekGroups,weekOptions} from './teaching-weeks.js';
import {accountErrorMessage} from './auth-network.js';
import {personalChatGPT} from './personal-chatgpt.js';
import {noteKey} from './study-notes/card-text.js';
import {studyNote,withStudyNotes} from './study-notes.js';
import {explanationHTML,embeddedExplanationHTML,bindExplanation} from './ai-explain.js';
import {lectureGroups,practicalHeading} from './practical-lectures.js';
import {inboxNotifications} from './inbox-notifications.js';
import {trashWorkspace} from './trash.js';
import {emptyWorkspace,setWorkspaceEntry,lectureTrashed} from './workspace-state.js';
import {adminWorkspace} from './admin.js';
import {advanceSession,reconcileSession} from './session-retry.js';
import {quickSummaries} from './summaries.js';
import {recordAttempt} from './review-stats.js';
import {statisticsWorkspace} from './statistics.js';
import {focusSettings,focusLimit,focusSelection,focusHTML} from './study-focus.js';
import './study-focus.css';
import {installImageViewer} from './image-viewer.js';
import { readLecture, readPDF, normalizeDeck } from './lecture.js';
import { escapeHTML, renderCloze, clozeCards } from './cloze.js';
import { loadDeck, storeDeck, listLectures, getLecture, ensureLecture, setStorageScope, allLectures, rawLectures, applyCloud, importGuestLectures, getWorkspace, updateWorkspace, trashedLectures, migrateLectureModules } from './storage.js';
import {isDue,schedule,intervalLabel,nextReviewLabel,migrateSchedule,preserveSchedule} from './scheduler.js';
import {addStudyVisuals} from './visuals.js';
import {accountClient,accountSettings} from './accounts.js';
import {checkAccountSetup} from './account-checks.js';
import {CloudSync} from './cloud-sync.js';
import {stampChanges} from './sync-model.js';
import {touchRenderGate} from './touch-render.js';
import {recordStudy} from './activity.js';
import {friendsWorkspace} from './friends.js';
import {appearanceSettings} from './appearance.js';
import {showWelcome} from './welcome.js';
import {navigation,bindNavigation} from './navigation.js';
import {lectureProgress,reviewDueCount} from './lecture-progress.js';
import {voicePractice} from './voice.js';
import {MODULES,configureModules,moduleFor,moduleOptions,modulesWorkspace,moduleCode,canonicalModuleId,moduleRegistry} from './modules.js';
import './style.css';
import './themes.css';
import './navigation.css';
import './voice.css';
import './modules.css';
import './study-fit.css';
installImageViewer();
document.addEventListener('click',event=>{for(const panel of document.querySelectorAll('.answer-context[open],#study-focus[open]'))if(!panel.contains(event.target))panel.open=false});
document.addEventListener('keydown',event=>{if(event.key==='Escape')for(const panel of document.querySelectorAll('.answer-context[open],#voice-practice[open],#study-focus[open]'))panel.open=false});
let authEmail='',authPending='';
let authClient=null,accountUser=null,syncEngine=null,accountReady=false,accountError='',authNotice='',authWorking=false,recovering=false;
let syncState='local',syncLabel='Saved on this device',identityQueue=Promise.resolve();
const bundledLectures=[
 {"revision": 1, "id": "genetics-ethics", "label": "Genetics and Ethics"},
 {"revision": 1, "id": "he-staining-practical", "label": "H&E Staining and Brightfield Microscopy"},
 {"revision": 1, "id": "motor-physiology", "label": "Motor Physiology"},
 {"revision": 1, "id": "sensory-physiology", "label": "Sensory Physiology"},
 {"revision": 1, "id": "sensory-physiology-practical", "label": "Sensory Physiology Practical"},
 {"revision": 1, "id": "antimicrobial-chemotherapy", "label": "Principles of Antimicrobial Chemotherapy"},
 {"revision": 2, "id": "chromosomal-abnormalities-2", "label": "Chromosomal Abnormalities II"},
 {"revision": 2, "id": "pathobiology-epidemiology", "label": "Epidemiology I & II"},
 {"revision": 2, "id": "pathobiology-molecular-pathology", "label": "Molecular Pathology & Precision Medicine"},
 {"revision": 2, "id": "pathobiology-gene-therapy", "label": "Gene Therapy & Gene Editing"},
 {"revision": 2, "id": "principles-of-vaccination", "label": "Principles of Vaccination"},
{id:"inheritance-clarification",label:"Inheritance Clarification — Mendelian Ratios & Exceptions"},{id:"bacterial-infections",label:"Medically Important Bacterial Infections"},{id:"breast-cancer-lecture",label:"Breast Cancer Practical Lecture \u2014 Anatomy, Screening & Recognition"},{id:"cardiovascular-practical-handout",label:"Cardiovascular Practical \u2014 Current Handout & Results Analysis"},{id:"chromosomal-abnormalities-1",label:"Chromosomal Abnormalities I \u2014 Karyotypes & Numerical Disorders"},{id:"genetics-practical-1",label:"Genetics Practical 1 \u2014 DNA Extraction, Quality & PCR Controls"},{id:"genetics-practical-2",label:"Genetics Practical 2 \u2014 Gel Interpretation & Sanger Setup"},{id:"genetics-practical-overview",label:"Medical Genetics Practical \u2014 From Sample to Sequence"},{id:"glucose-metabolism",label:"Whole-body Glucose Metabolism \u2014 Insulin, Glucagon & Resistance"},{id:"human-genome-project",label:"The Human Genome Project \u2014 Mapping, Sequencing & Applications"},{id:"human-microbiome",label:"The Human Microbiome \u2014 Communities, Protection & Dysbiosis"},{id:"lab-safety",label:"Laboratory Safety \u2014 CoSHH, Containment & Risk"},{id:"lipid-metabolism",label:"Whole-body Lipid Metabolism \u2014 Lipoproteins, Storage & Lipolysis"},{id:"medical-genetics-introduction",label:"Introduction to Medical Genetics \u2014 Genes & Disease Classes"},{id:"modes-of-inheritance",label:"Modes of Inheritance \u2014 Pedigrees & Risk"},{id:"non-communicable-diseases",label:"Non-communicable Diseases \u2014 Risk, Prevention & Multimorbidity"},{id:"population-genetics-1",label:"Population Genetics I \u2014 Normal Variation, Haplotypes & Ancestry"},{id:"research-methods-introduction",label:"Research Methods & Skills \u2014 Evidence, Reflection & Communication"},{id:"scientific-method-design-thinking",label:"Scientific Method & Design Thinking \u2014 Testing Ideas and Solving Problems"},{id:"sterilisation",label:"Sterilisation \u2014 Methods, Validation & Choosing a Process"},{id:"substrate-metabolism",label:"Whole-body Substrate Metabolism \u2014 Fuel Balance & Homeostasis"},{id:'embryonic-development',label:'Embryonic Development'},{id:'endotoxins',label:'Endotoxins — LPS, Immune Activation & Coagulation'},{id:'inflammation-acute',label:'Inflammation I — Acute Inflammation & Repair'},{id:'inflammation-chronic',label:'Inflammation II — Chronic Inflammation & Disease'},{id:'female-reproductive-physiology',label:'Female Reproductive Physiology'},{id:'population-genetics-2',label:'Population Genetics II'},{id:'virulence-factors',label:'Virulence Factors of Micro-organisms'},{id:'medically-important-viruses',label:'Medically Important Viruses'},{id:'epidemiology-infection-spread',label:'Epidemiology and Infection Spread'},{id:'genetic-variation',label:'Genetic variation'},{id:'cell-injury',label:'Cellular Injury I & II'},{id:'cell-death',label:'Cell death'},{id:'viruses',label:'Viruses'},{id:'breast-cancer-revision',label:'Breast Cancer — Revision Notes'},{id:'breast-cancer-practical',label:'Breast Cancer — Practical Booklet'},{id:'microbiology-practical',label:'Microbiology Practical — Identifying Unknown Bacteria'},{id:'neoplasia',label:'Neoplasia — Classification, Invasion & Staging'},{id:'coronary-artery-disease',label:'Coronary Artery Disease & Anti-anginal Drugs'},{id:'heart-failure',label:'Heart Failure — Mechanisms & Drug Treatment'},{id:'anti-obesity-drugs',label:'Obesity & Anti-obesity Drugs'},{id:'cardiovascular-practical',label:'Cardiovascular Physiology Practical'}];
let workspace=emptyWorkspace(),trashLectures=[];
let selectedModule='';
let lectureQuery='';
let deck=null,lectures=[];
let notificationInboxRequested=new URLSearchParams(location.search).get('inbox')==='1';
let notificationDeckRequested=new URLSearchParams(location.search).get('decks')==='1';
let view='study',index=0,flipped=false,filter='due',visualHint=false,illustrationIndex=0,section='all',search='',queue=[],busy=false,message='',editing=null;
const esc=escapeHTML;
let pendingSave=Promise.resolve(),saveBaseline=null;
function setDeck(value,fromStorage=false){if(!value){deck=null;saveBaseline=null;return}saveBaseline=fromStorage?structuredClone(value):(deck?.lectureId===value.lectureId?structuredClone(deck):null);deck=fromStorage?value:withStudyNotes(value)}
const save=()=>{deck.lectureId=deck.lectureId||(deck.curated?'microorganisms':crypto.randomUUID());deck.updatedAt=Date.now();const snapshot=stampChanges(saveBaseline,deck);saveBaseline=structuredClone(snapshot);pendingSave=pendingSave.catch(()=>{}).then(async()=>{await storeDeck(snapshot,{preStamped:true});lectures=await listLectures();syncEngine?.request()}).catch(()=>{message='Could not save this deck in browser storage. Export a backup before leaving.';render()});return pendingSave};
function cardContent(c,reveal){return c.type==='cloze'?renderCloze(c.text||c.question,c.clozeNumber||1,reveal):esc(reveal?c.answer:c.question)}
function mediaURL(id){
 const src=answerVisualMedia(id)?.src||deck?.media?.[id];
 if(typeof src!=='string')return '';
 if(/^explanatory-visuals\/excerpt-[a-f0-9]{20}\.webp$/.test(src))return `${import.meta.env.BASE_URL}${src}`;
 if(/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(src))return src;
 if(/^((?:inheritance-clarification|bacterial-infections|breast-cancer-lecture|cardiovascular-practical-handout|chromosomal-abnormalities-1|genetics-practical-1|genetics-practical-2|genetics-practical-overview|glucose-metabolism|human-genome-project|human-microbiome|lab-safety|lipid-metabolism|medical-genetics-introduction|modes-of-inheritance|non-communicable-diseases|population-genetics-1|research-methods-introduction|scientific-method-design-thinking|sterilisation|substrate-metabolism|lecture|genetic-variation|cell-injury|cell-death|viruses|breast-cancer|microbiology-practical|neoplasia|coronary-artery-disease|heart-failure|anti-obesity-drugs|cardiovascular-practical|epidemiology-infection-spread|medically-important-viruses|virulence-factors|population-genetics-2|female-reproductive-physiology|inflammation-acute|inflammation-chronic|endotoxins|embryonic-development)\/[a-z0-9-]+\.(?:jpg|png|webp)|illustrations\/[a-z0-9-]+\.png)$/.test(src))return `${import.meta.env.BASE_URL}${src}`;
 return '';
}
function pictures(ids=[],links=true){return ids.map(id=>{const src=mediaURL(id);if(!src)return '';const img=`<img loading="lazy" src="${esc(src)}" alt="Image from the lecture slide" tabindex="0" title="Open image and zoom">`;return links?`<a href="${esc(src)}" target="_blank" rel="noopener" aria-label="Open slide image at full size">${img}</a>`:img}).join('')}
async function loadCurated(){
 const response=await fetch(`${import.meta.env.BASE_URL}lecture/deck.json`,{signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error('Could not load the lecture deck. Try refreshing.');
 return addStudyVisuals(migrateSchedule(await response.json()));
}
async function useCurated(){
 if(lectureTrashed(workspace,'microorganisms')){view='trash';message='Restore Microorganisms from Trash to study it again.';render();return}
 if(!deck?.curated){const existing=await getLecture('microorganisms');if(existing){await openLecture('microorganisms');return}}
 if(deck&&!confirm('Load the reviewed lecture deck? This replaces the current deck. Export a backup first if you want to keep it.'))return;
 try{setDeck(await loadCurated());view='study';filter='due';section='all';message='Loaded 178 lecture-based cards, including 7 visual cards. Each answer links to the original slide.';await save();resetQueue();render()}catch(e){message=e.message;render()}
}
async function exportDeck(){
 try{
 const backup=structuredClone(deck);
 for(const id of Object.keys(backup.media||{})){
  const src=mediaURL(id);if(!src||src.startsWith('data:'))continue;
  const response=await fetch(src);if(!response.ok)throw Error('A slide image could not be included in the backup. Try exporting again.');
  const blob=await response.blob();backup.media[id]=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)});
 }
 const url=URL.createObjectURL(new Blob([JSON.stringify(backup)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='chuds-flashcards.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch(e){message=e.message||'Could not export your deck.';render()}
}
const cards=()=>deck?.cards||[];
function cardSection(c){if(!deck?.curated)return c.topic||'General';return c.slide<=10?'foundations':c.slide<=37?'structures':c.slide<=50?'colonies':c.slide<=64?'taxonomy':'research'}
function matchesFilter(c){return (section==='all'||cardSection(c)===section)&&(filter==='all'||(filter==='due'?(focusSettings(deck).cram||c.sessionRetry||isDue(c)):filter==='visual'?c.showImagesFront:c.status===filter))}
function resetQueue(){if(focusSettings(deck).cram&&filter==='due')filter='all';queue=focusSelection(cards().filter(matchesFilter).sort((a,b)=>filter==='due'?(a.status==='new')-(b.status==='new')||((a.dueAt||0)-(b.dueAt||0)):0),focusSettings(deck)).cards.map(c=>c.id);index=0;flipped=false;visualHint=false;illustrationIndex=0}
function current(){return cards().find(c=>c.id===queue[index])}
const voice=voicePractice();
const readyNotifications=inboxNotifications({client:()=>authClient,user:()=>accountUser,enabled:()=>!!accountUser,render,kind:'ready'});
const appearance=appearanceSettings({render:()=>{if(view==='settings')render()}});
showWelcome();
const summaries=quickSummaries({decks:()=>allLectures(),waitSave:()=>pendingSave,openLecture});
const personalGenerator=personalChatGPT({user:()=>accountUser,render:()=>render(),importDeck:importChatGPTDeck});
const admin=adminWorkspace({client:()=>authClient,user:()=>accountUser,render:()=>render(),importDeck:importChatGPTDeck});
const statistics=statisticsWorkspace({client:()=>authClient,user:()=>accountUser,decks:()=>allLectures(),waitSave:()=>pendingSave,sync:()=>syncEngine?.sync(),render:()=>render()});
const friends=friendsWorkspace({client:()=>authClient,user:()=>accountUser,decks:()=>allLectures(),waitSave:()=>pendingSave,sync:()=>syncEngine?.sync(),render:()=>render()});
const sourceSlides=sourceSlideViewer({getDeck:()=>deck,render:()=>{if(view==='slides')render()},back:()=>{if(!browserNav.backTo('study')){view='study';render()}},esc});
const touchGate=touchRenderGate({document,enabled:()=>view==='study'&&matchMedia('(pointer: coarse)').matches,flush:()=>render()});
const browserNav=browserNavigation({window,capture:()=>({view,scope:accountUser?.id||'guest',lectureId:deck?.lectureId||'',moduleId:selectedModule,lectureQuery,roadmapModule,selectedExam,filter,section,search,queue,index,flipped,visualHint,illustrationIndex,source:sourceSlides.capture()}),restore:restoreNavigation,onError:()=>{message='Could not reopen that screen. Your study progress is still saved.';render()}});
// Capture genuine navigation as soon as the app is usable, even if auth is slow.
for(const type of ['click','keydown'])document.addEventListener(type,event=>{if(event.isTrusted&&event.target.closest?.('#app'))browserNav.begin()},true);
async function restoreNavigation(state,isCurrent){
 const owner=accountUser?.id||'guest';await touchGate.idle();await pendingSave;if(!isCurrent()||(accountUser?.id||'guest')!==owner)return;
 let next=null;if(['study','slides','library'].includes(state.view)&&state.lectureId&&!lectureTrashed(workspace,state.lectureId))next=await getLecture(state.lectureId);
 if(!isCurrent()||(accountUser?.id||'guest')!==owner)return;
 summaries.close();document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());editing=null;message='';
 if(next)setDeck(addStudyVisuals(migrateSchedule(next)),true);
 view=state.view==='admin'&&!admin.enabled()?'account':state.view;
 if(['study','slides','library'].includes(view)&&state.lectureId&&!next)view='lectures';
 selectedModule=canonicalModuleId(state.moduleId);if(selectedModule&&selectedModule!=='unassigned'&&!MODULES.some(m=>m.id===selectedModule))selectedModule='';
 selectedExam=state.selectedExam;lectureQuery=state.lectureQuery;roadmapModule=MODULES.some(m=>m.id===state.roadmapModule)?state.roadmapModule:'';
 if(next){filter=state.filter;section=state.section;search=state.search;
 const ids=new Set(cards().map(c=>c.id));const restored=(state.queue||[]).filter(id=>ids.has(id));if(next&&restored.length){queue=restored;index=Math.min(state.index,queue.length-1)}else resetQueue();flipped=state.flipped;visualHint=state.visualHint;illustrationIndex=state.illustrationIndex;}
 if(view==='slides')sourceSlides.restore(state.source);render();
 if(view==='friends')friends.open();if(view==='statistics')statistics.open();if(view==='admin'||view==='submissions')admin.open(view==='admin');
}
function render(){
 if(touchGate.defer())return;
 browserNav.beforeRender();
 const all=cards(),known=all.filter(c=>c.status==='known').length,c=answerVisualCard(current());
 document.querySelector('#app').innerHTML=`${navigation({view,lectures,deck,user:accountUser,syncLabel,esc,busy,adminMode:admin.enabled()})}
 <main class="${view==='study'&&deck?'study-mode':view==='friends'?'social-mode':view==='statistics'?'statistics-mode':view==='settings'?'settings-mode':['exams','slides','roadmap','lectures','modules','admin','submissions','trash'].includes(view)?'lecture-mode':''}" ${busy?'inert aria-busy="true"':''}><header><span>${['exams','roadmap','friends','settings','modules','statistics','admin','submissions','trash'].includes(view)?'MY WORKSPACE':'MY LECTURES'} <span class="slash">/</span> <strong>${esc(view==='slides'?'Source slides':view==='exams'?'Exams':view==='roadmap'?'Roadmap':view==='trash'?'Trash':view==='admin'?'Admin area':view==='submissions'?'Send slides':view==='friends'?'Friends & streaks':view==='statistics'?'Statistics':view==='settings'?'Settings':view==='modules'?'Modules':deck?.title||'My lectures')}</strong></span></header><section class="content"><div class="eyebrow"><span></span> ${deck?.curated?'LIFE SCIENCES · LS5008 / LS5030':'YOUR PERSONAL STUDY WORKSPACE'}</div><div class="title-row"><div><h1>${view==='trash'?'Restore your learning.':view==='admin'?'Your admin workspace.':view==='submissions'?'Share your lectures.':view==='friends'?'Your study circle.':view==='account'?'Your account.':deck?.curated?'Small organisms.<br> Big understanding.':view==='lectures'?'Your lectures.<br> Your learning.':esc(deck?.title||'Your personal study space')}</h1><p class="subtitle">A little recall today. A lot more confidence tomorrow.</p></div><div class="micro-art dog-art" aria-hidden="true"><img src="${import.meta.env.BASE_URL}chuds-logo.png" alt="" width="135" height="135"></div></div>
 ${deck&&!deck.curated&&deck.generation!=='ai'&&deck.generation!=='local'&&deck.generation!=='reviewed'&&deck.generation!=='chatgpt'?'<div class="notice">Your saved deck is still open. Open <strong>Microorganisms</strong> from More for the 178 focused cloze and visual cards in the reviewed example lecture.</div>':''}
 ${message?`<div role="status" class="notice">${esc(message)}</div>`:''}
 ${!['exams','slides','roadmap','lectures','modules','account','friends','settings','statistics','admin','submissions','trash'].includes(view)?`<div class="stats"><div><span class="stat-icon">▦</span><div><strong>${all.length}</strong><small>Flashcards</small></div></div><div><span class="stat-icon green">✓</span><div><strong>${known}</strong><small>Confident</small></div></div><div><span class="stat-icon orange">↻</span><div><strong>${all.filter(c=>c.sessionRetry||isDue(c)).length}</strong><small>Due now</small></div></div><div class="progress-stat"><div><small>YOUR PROGRESS</small><strong>${all.length?Math.round(known/all.length*100):0}%</strong></div><div class="progress"><i style="width:${all.length?known/all.length*100:0}%"></i></div></div></div>`:''}
 ${view==='exams'?examWorkspace(selectedExam,lectures,accountUser?(workspace.examRevision||{}):null):view==='roadmap'?roadmapWorkspace(lectures.map(l=>l.lectureId===deck?.lectureId?{...l,...lectureProgress(cards()),reviewDue:reviewDueCount(cards())}:l),esc,roadmapModule):view==='trash'?trashWorkspace(workspace,trashLectures):view==='admin'?admin.adminHTML():view==='submissions'?admin.submissionsHTML():view==='modules'?modulesWorkspace(lectures.map(l=>l.lectureId===deck?.lectureId?{...l,...lectureProgress(cards())}:l),esc,accountUser):view==='statistics'?statistics.html():view==='settings'?appearance.html()+readyNotifications.html():view==='friends'?friends.html():view==='account'?accountWorkspace():view==='lectures'?lectureWorkspace():!deck?`<section class="import-panel"><div class="upload-icon">↥</div>${trashLectures.length?'<p>Your lectures are in Trash. Restore one to continue studying.</p><button class="button subtle" data-view="trash">Open Trash</button>':''}<span class="eyebrow">YOUR LECTURE, READY TO LEARN</span><h2>Bring your notes to life.</h2><p>Open <strong>Revisiting microorganisms</strong> to create a personal<br class="desktop"> flashcard deck from your PowerPoint slides.</p><button class="button primary" id="upload">${busy?'Reading your lecture…':'Choose lecture file'} <span>↗</span></button><small>POWERPOINT (.PPTX) OR EXPORTED DECK (.JSON)</small><div class="local-note">♧ Your lecture stays on your device. No account needed.</div></section>`:view==='study'?`<div class="study-toolbar"><select id="study-filter" aria-label="Cards to study">${[['due','Due now'],['all','All cards'],['review','To revisit'],['new','Unstudied'],['visual','Visual cards']].map(([value,label])=>`<option value="${value}" ${filter===value?'selected':''} ${value==='due'&&focusSettings(deck).cram?'disabled':''}>${label}</option>`).join('')}</select><div class="study-options"><select id="section" aria-label="Lecture section">${(deck?.curated?[['all','All topics'],['foundations','Foundations & growth'],['structures','Cell structures'],['colonies','Colonies & biofilms'],['taxonomy','Taxonomy'],['research','Research figure']]:[['all','All topics'],...[...new Set(cards().map(c=>c.topic||'General'))].map(t=>[t,t])]).map(([value,label])=>`<option value="${esc(value)}" ${section===value?'selected':''}>${esc(label)}</option>`).join('')}</select><button class="text-button" id="shuffle">⇄ Shuffle</button>${focusHTML(deck,c,cards().filter(matchesFilter))}</div></div>
 ${c?`<div class="card-meta"><span>${c.sourceLabel?esc(c.sourceLabel):'SLIDE '+c.slide} <span>·</span> ${esc(c.topic)}</span><span>${index+1} / ${queue.length} · ${c.sessionRetry?'Learning retry':esc(nextReviewLabel(c))}</span></div><section class="study-layout ${(flipped||visualHint)&&c.illustrations?.length&&(!c.showImagesFront||visualHint)?'has-diagram':''}"><div class="study-left"><button class="flashcard ${flipped?'flipped':''}" id="flip"><span class="card-label">${c.type==='cloze'?(flipped?'MISSING TERM REVEALED':'FILL IN THE BLANK'):flipped?'THE ANSWER':'QUICK RECALL'}</span><h2>${cardContent(c,flipped)}</h2>${(flipped||c.showImagesFront)&&(!flipped||c.showImagesFront||!c.illustrations?.length)?`<div class="slide-pictures">${pictures(flipped?(c.answerImages||c.images):c.images,false)}</div>`:''}${flipped?`<span class="source-link">${c.sourceLabel?esc(c.sourceLabel):'Slide '+c.slide} · ${esc(c.topic)}</span>`:''}<span class="flip-hint">⤾ ${flipped?'Click to see question':'Click to reveal answer'} <kbd>Space</kbd></span></button><div class="study-extra">${c.illustrations?.length?`<button class="text-button" id="visual-hint">${flipped?'Study illustrations':visualHint?'Hide visual hint':'Show visual hint'}</button>`:''}<button class="text-button" id="source-slide">View source slide ↗</button>${c.showImagesFront?'<span>Visual recall · answer labels hidden</span>':''}${embeddedExplanationHTML(deck,c)}${explanationHTML(deck,c)}${voice.html({key:`${deck.lectureId}:${c.id}`,scope:accountUser?.id||'guest',revealed:flipped})}</div></div>${c.illustrations?.length&&(flipped||visualHint)&&(!c.showImagesFront||visualHint)?`<section class="study-diagrams"><div class="diagram-heading"><span>${flipped?'Answer support':'Visual hint · may reveal the answer'}</span>${c.illustrations.length>1?`<div class="diagram-tabs">${c.illustrations.map((id,i)=>`<button class="${illustrationIndex===i?'selected':''}" data-diagram="${i}" aria-label="Show ${esc((answerVisualMedia(id)||deck.mediaCredits?.[id])?.title||'illustration')}" aria-pressed="${illustrationIndex===i}">${i+1}</button>`).join('')}</div>`:''}</div>${c.illustrations.slice(illustrationIndex,illustrationIndex+1).map(id=>`<figure>${pictures([id])}<figcaption>${esc((answerVisualMedia(id)||deck.mediaCredits?.[id])?.title||'Study illustration')}<small>${esc((answerVisualMedia(id)||deck.mediaCredits?.[id])?.credit||'')} · click image to enlarge</small></figcaption></figure>`).join('')}</section>`:''}<div class="study-controls ${flipped?'answer-visible':''}"><button class="button primary phone-reveal" id="phone-reveal-answer" type="button">Reveal answer</button><div class="rating">${[['again','Again','review'],['hard','Hard','review'],['good','Good','confident'],['easy','Easy','confident']].map(([value,label,style],i)=>`<button class="button ${style}" id="${value}" ${!flipped?'disabled':''}><span>${label} <kbd>${i+1}</kbd><small>${value==='again'?'After 3 cards':value==='hard'?'After 5 cards':intervalLabel(c,value)}</small></span></button>`).join('')}</div><div class="card-navigation"><button id="prev" ${index===0?'disabled':''}>← Previous</button><span>Take your time. Understanding beats speed.</span><button id="next" ${index>=queue.length-1?'disabled':''}>Next →</button></div></div></section>`:`<div class="empty-state"><span>✳</span><h2>${filter==='due'?(focusSettings(deck).importance!=='all'||focusSettings(deck).difficulty!=='any'?'No more cards in this focus.':'You’re up to date.'):queue.length?'Session complete. Nice work.':'A clean slate.'}</h2><p>${filter==='due'?nextDueSummary():queue.length?'Your progress is saved. Cards will return when their review is due.':'There are no cards in this group.'}</p><button class="button primary" id="restart">${filter==='due'?'Practise all cards':'Study again'}</button></div>`}`:
 view==='library'?`<div class="library-toolbar"><input id="search" placeholder="Search questions, answers, or topics…" value="${esc(search)}"><button class="button subtle" id="add">＋ Add card</button><button class="button subtle" id="export">↓ Export</button></div><div class="library">${all.filter(c=>[c.question,c.answer,c.topic].join(' ').toLowerCase().includes(search.toLowerCase())).map(c=>`<article><div><span class="eyebrow">${c.sourceLabel?esc(c.sourceLabel):'SLIDE '+c.slide} · ${esc(c.topic)}</span><h3>${cardContent(c,false)}</h3><p>${esc(c.answer)}</p><small>${c.type==='cloze'?'Cloze · deletion '+(c.clozeNumber||1):'Question & answer'}${c.draft?' · Auto-generated draft':''} · ${esc(nextReviewLabel(c))}</small></div><button class="text-button" data-edit="${c.id}">Edit ↗</button></article>`).join('')||'<p>No matching cards.</p>'}</div>`:sourceSlides.html()}
 <footer><span>✳ Built around your lecture.</span><span>${deck?'Cloze & visual recall · Source slides included':'Read. Recall. Repeat.'}</span></footer></section></main><input type="file" id="file" accept=".pptx,.pdf,.json" hidden>
 ${editing?`<div class="modal-backdrop"><form id="edit-form" class="modal"><h2>${editing.id?'Edit flashcard':'New flashcard'}</h2><label>Topic<input name="topic" value="${esc(editing.topic)}" required></label><label>Card style<select name="type" id="card-type"><option value="basic" ${editing.type!=='cloze'?'selected':''}>Question & answer</option><option value="cloze" ${editing.type==='cloze'?'selected':''}>Anki-style cloze</option></select></label>
 ${editing.type==='cloze'?`<label>Cloze statement<textarea name="text" id="cloze-text" required>${esc(editing.text||editing.question)}</textarea></label><button type="button" class="button subtle" id="hide-selection">Hide selected text</button><p class="editor-help">Select a term, then hide it. Syntax: {{c1::answer::optional hint}}. Use c2 for a separate card; repeat c1 to hide terms together. Editing this note updates its linked cards.</p><div class="cloze-preview">${renderCloze(editing.text||editing.question,editing.clozeNumber||1)}</div>`:`<label>Question<textarea name="question" required>${esc(editing.question)}</textarea></label><label>Answer<textarea name="answer" required>${esc(editing.answer)}</textarea></label>`}
 <label>Source slide<input type="number" min="0" name="slide" value="${editing.slide||0}"></label><label class="checkbox-label"><input name="showImagesFront" type="checkbox" ${editing.showImagesFront?'checked':''}> Show slide pictures with the question (otherwise on reveal)</label>
 <div class="slide-pictures editor-images">${pictures((deck.slides||[]).find(s=>s.number===editing.slide)?.images||editing.images)}</div>
 <div><button type="button" class="button subtle" id="cancel">Cancel</button>${editing.id?'<button type="button" class="button review" id="delete">Delete</button>':''}<button class="button primary">Save card</button></div></form></div>`:''}`;
 bind();
 if(!busy)browserNav.commit();
}
function bind(){
 const brand=document.querySelector('.simple-sidebar .brand');if(brand)brand.onclick=e=>{e.preventDefault();view='study';render()};
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{if(busy)return;view=b.dataset.view;if(view==='exams')selectedExam='';if(view==='lectures'){selectedModule='';lectureQuery=''}if((view==='friends'||view==='roadmap')&&/^(Review saved|Relearning scheduled)/.test(message))message='';refreshDueQueue();render();if(view==='friends')friends.open();if(view==='statistics')statistics.open();if(view==='admin'||view==='submissions')admin.open(view==='admin')});
 for(const id of ['upload','import-top'])document.getElementById(id)?.addEventListener('click',()=>{if(!busy){view='lectures';render()}});
 bindLectures();
 document.getElementById('roadmap-module')?.addEventListener('change',e=>{roadmapModule=e.target.value;render()});
 document.getElementById('roadmap-expand')?.addEventListener('click',e=>{const expand=e.currentTarget.getAttribute('aria-expanded')!=='true';document.querySelectorAll('.roadmap-week').forEach(d=>d.open=expand);e.currentTarget.setAttribute('aria-expanded',String(expand));e.currentTarget.textContent=expand?'Collapse all weeks':'Expand all weeks'});
 bindCollections();
 document.querySelectorAll('[data-module]').forEach(b=>b.onclick=()=>{selectedModule=b.dataset.module;lectureQuery='';view='lectures';message='';render();window.scrollTo(0,0)});
 bindNavigation({openLecture});
 bindAccounts();
 friends.bind();
 admin.bind();personalGenerator.bind();if((notificationInboxRequested&&admin.enabled())||(notificationDeckRequested&&accountUser))queueMicrotask(openNotificationInbox);
 statistics.bind();
 summaries.bind();
 appearance.bind();if(view==='settings')readyNotifications.bind();
 voice.bind(view==='study'&&!!current());
 if(view==='study')bindExplanation(deck,current());
 document.getElementById('file').onchange=e=>importFile(e.target.files[0]);
 bindFocus();
 document.getElementById('study-filter')?.addEventListener('change',e=>{filter=e.target.value;resetQueue();render()});
 document.getElementById('section')?.addEventListener('change',e=>{section=e.target.value;resetQueue();render()});
 document.getElementById('flip')?.addEventListener('click',()=>{flipped=!flipped;render()});
 document.getElementById('phone-reveal-answer')?.addEventListener('click',()=>{flipped=true;render()});
 for(const rating of ['again','hard','good','easy'])document.getElementById(rating)?.addEventListener('click',()=>rate(rating));
 document.getElementById('visual-hint')?.addEventListener('click',()=>{visualHint=!visualHint;render();});
 for(const [id,step] of [['prev',-1],['next',1]])document.getElementById(id)?.addEventListener('click',()=>{index+=step;flipped=false;visualHint=false;illustrationIndex=0;render()});
 document.getElementById('restart')?.addEventListener('click',()=>{if(filter==='due')filter='all';resetQueue();render()});
 document.getElementById('shuffle')?.addEventListener('click',()=>{for(let i=queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]}index=0;flipped=false;visualHint=false;illustrationIndex=0;render()});
 document.getElementById('search')?.addEventListener('input',e=>{search=e.target.value;const pos=e.target.selectionStart;render();const input=document.getElementById('search');input.focus();input.setSelectionRange(pos,pos)});
 document.getElementById('export')?.addEventListener('click',exportDeck);
 document.getElementById('curated')?.addEventListener('click',useCurated);
 document.querySelectorAll('[data-diagram]').forEach(b=>b.onclick=()=>{illustrationIndex=Number(b.dataset.diagram);render()});
 document.getElementById('source-slide')?.addEventListener('click',()=>{view='slides';sourceSlides.open(current());render()});
 if(view==='slides')sourceSlides.bind();
 document.getElementById('add')?.addEventListener('click',()=>{editing={topic:'My notes',type:'cloze',text:'',question:'',answer:'',slide:0};render()});
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{editing={...cards().find(c=>c.id===b.dataset.edit)};render()});
 document.getElementById('cancel')?.addEventListener('click',()=>{editing=null;render()});
 document.getElementById('delete')?.addEventListener('click',()=>{deck.cards=cards().filter(c=>c.id!==editing.id);editing=null;save();resetQueue();render()});
 document.getElementById('card-type')?.addEventListener('change',e=>{captureEditor();editing.type=e.target.value;render()});
 document.getElementById('cloze-text')?.addEventListener('input',e=>{document.querySelector('.cloze-preview').innerHTML=renderCloze(e.target.value,editing.clozeNumber||1)});
 document.getElementById('hide-selection')?.addEventListener('click',()=>{const field=document.getElementById('cloze-text');const {selectionStart:start,selectionEnd:end}=field;if(start===end)return;const term=field.value.slice(start,end);if(/[{}]/.test(term))return;const number=editing.clozeNumber||1;field.setRangeText(`{{c${number}::${term}}}`,start,end,'end');field.dispatchEvent(new Event('input'));field.focus()});
 document.getElementById('edit-form')?.addEventListener('submit',e=>{e.preventDefault();captureEditor();const next={...editing,draft:false};if(!next.topic)return;
 const unchangedCards=new Set(cards());
 const previous=cards().find(card=>card.id===next.id);
 if(previous&&(previous.type!==next.type||previous.slide!==next.slide||(next.type==='cloze'?previous.text!==next.text:previous.question!==next.question||previous.answer!==next.answer))){
  next.originalExplanationKey=previous.originalExplanationKey||noteKey(previous);
  delete next.studyNote;
 }
 if(next.type==='cloze'){
  next.noteId=next.noteId||next.id||crypto.randomUUID();const generated=clozeCards(next);if(!generated.length){message='Add at least one cloze deletion, such as {{c1::cell wall}}.';render();return}
  if(next.id){const siblings=cards().filter(c=>c.type==='cloze'&&(c.noteId===next.noteId||c.id===next.id));const ids=new Set(siblings.map(c=>c.id));const updated=generated.map(c=>{const old=siblings.find(s=>s.clozeNumber===c.clozeNumber);return preserveSchedule(old?{...c,id:old.id,status:old.status}:c,old)});const insertion=cards().findIndex(c=>ids.has(c.id));deck.cards=cards().filter(c=>!ids.has(c.id));deck.cards.splice(insertion,0,...updated)}else deck.cards.push(...generated);
 }else{if(!next.question||!next.answer)return;if(next.id)deck.cards=cards().map(c=>c.id===next.id?next:c);else deck.cards.push({...next,id:crypto.randomUUID(),status:'new'})}
 deck.cards=deck.cards.map(card=>unchangedCards.has(card)?card:{...card,studyNote:studyNote(deck,card)});editing=null;save();resetQueue();render()});
}
function rate(rating){const c=current();if(!c||!flipped)return;recordAttempt(deck,c,rating);Object.assign(c,schedule(c,rating));recordStudy(deck,c);save();const next=advanceSession(queue,index,rating,filter==='due');queue=next.queue;index=next.index;if(index>=queue.length){const pending=[...new Set(queue.filter(id=>cards().some(card=>card.id===id&&card.sessionRetry)))];queue.push(...pending)}message=next.retry?(next.intervening?`Learning retry · this card returns after ${next.intervening} other card${next.intervening===1?'':'s'}.`:'Learning retry · no other cards remain, so try this one again.'):`Review saved · ${nextReviewLabel(c)}.`;flipped=false;visualHint=false;illustrationIndex=0;render()}

function bindFocus(){
 const reopen=(keep)=>{resetQueue();if(keep&&queue.includes(keep))index=queue.indexOf(keep);message='';render();document.getElementById('study-focus')?.setAttribute('open','');save()};
 for(const [id,key] of [['focus-importance','importance'],['focus-difficulty','difficulty'],['focus-cram','cram']])document.getElementById(id)?.addEventListener('change',event=>{deck.studyFocus={...focusSettings(deck),[key]:key==='cram'?event.target.checked:event.target.value};if(key==='cram'&&event.target.checked)filter='all';reopen()});
 for(const [id,key] of [['card-importance','importance'],['card-difficulty','difficulty']])document.getElementById(id)?.addEventListener('change',event=>{const c=current();if(!c)return;c[key]=event.target.value;reopen(c.id)});
 document.getElementById('focus-reset')?.addEventListener('click',()=>{deck.studyFocus={importance:'all',difficulty:'any',cram:false};filter='due';reopen()});
 document.getElementById('focus-close')?.addEventListener('click',()=>document.getElementById('study-focus').open=false);
}
function nextDueSummary(){const settings=focusSettings(deck);const future=focusSelection(cards().filter(c=>(section==='all'||cardSection(c)===section)&&Number.isFinite(c.dueAt)&&c.dueAt>Date.now()).sort((a,b)=>a.dueAt-b.dueAt),settings).cards;const focus=settings.importance!=='all'||settings.difficulty!=='any';return (focus?'Other cards may still be due. Reset Focus to review the full deck. ':'')+(future.length?`Next refresher in this selection: ${esc(nextReviewLabel(future[0]))}. Come back then, or practise all matching cards.`:'No cards are due in this selection.');}

function captureEditor(){
 const data=new FormData(document.getElementById('edit-form'));
 editing.topic=String(data.get('topic')||'').trim();editing.slide=Number(data.get('slide'))||0;editing.showImagesFront=data.has('showImagesFront');
 if(data.has('text'))editing.text=String(data.get('text')).trim();
 if(data.has('question'))editing.question=String(data.get('question')).trim();
 if(data.has('answer'))editing.answer=String(data.get('answer')).trim();
 editing.images=(deck.slides||[]).find(s=>s.number===editing.slide)?.images||editing.images||[];
}
async function importChatGPTDeck(next,owner){
 if((accountUser?.id||'guest')!==owner)throw Error('Your account changed. Import again in your own account.');
 if(busy)throw Error('Wait for the current task to finish.');
 busy=true;render();
 try{
  await pendingSave;if((accountUser?.id||'guest')!==owner)throw Error('Your account changed. Import again after signing in.');
  setDeck(addStudyVisuals(migrateSchedule(next)));filter='due';section='all';view='study';await save();if((accountUser?.id||'guest')!==owner)return;resetQueue();
  message=`Imported “${next.title}” with ${next.cards.length} ChatGPT draft cards${next.slides.length?' and original slide pictures':''}. Check the answers in the card library.`;
 }finally{busy=false;render()}
}
async function importFile(file){
 if(!file)return;await pendingSave;
 busy=true;message='';render();try{
 let next;
 if(file.name.toLowerCase().endsWith('.json'))next=normalizeDeck(JSON.parse(await file.text()));
 else if(file.name.toLowerCase().endsWith('.pptx')){
  next=await readLecture(file);next.generation='local';
  const images=Object.keys(next.media).length;
  message=`Created ${next.cards.length} draft cloze cards and saved ${images} slide pictures. Check them in the library. Unconverted text and image-only slides are preserved in Slide reference. These cards are automatic drafts, not a reviewed lecture deck.`;
 }else if(file.name.toLowerCase().endsWith('.pdf')){next=await readPDF(file);next.generation='local';}else throw Error('Choose a .pptx, .pdf or .json lecture.');
 next.lectureId=crypto.randomUUID();setDeck(addStudyVisuals(migrateSchedule(next)));filter='due';section='all';view=next.cards.length?'study':'slides';await save();resetQueue();
 }catch(e){message=e.message||'Could not read the file. Try another PowerPoint.'}finally{busy=false;render()}
}
 document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','SELECT','BUTTON','SUMMARY'].includes(document.activeElement.tagName)||editing||busy||document.querySelector('#study-explanation[open],.workspace-menu[open]'))return;if(view!=='study'||!current())return;if(e.code==='Space'){e.preventDefault();flipped=!flipped;render()}else if(['1','2','3','4'].includes(e.key))rate(['again','hard','good','easy'][Number(e.key)-1]);else if(e.key==='ArrowRight'&&index<queue.length-1){index++;flipped=false;visualHint=false;illustrationIndex=0;render()}else if(e.key==='ArrowLeft'&&index>0){index--;flipped=false;visualHint=false;illustrationIndex=0;render()}});
render();
async function refreshWorkspace(){workspace=await getWorkspace();configureModules(workspace,await rawLectures());selectedModule=canonicalModuleId(selectedModule);if(selectedModule&&selectedModule!=='unassigned'&&!MODULES.some(m=>m.id===selectedModule))selectedModule='';}
async function collectionAction(task,success){
 if(busy||authWorking)return;const owner=accountUser?.id||'';busy=true;render();
 try{
  pendingSave=pendingSave.catch(()=>{}).then(async()=>{if((accountUser?.id||'')!==owner)throw Error('Your account changed. Try again.');await task()});await pendingSave;
  if((accountUser?.id||'')!==owner)return;await refreshWorkspace();lectures=await listLectures();trashLectures=await trashedLectures();
  if(!deck||lectureTrashed(workspace,deck.lectureId)){const next=(await allLectures())[0];setDeck(next?addStudyVisuals(migrateSchedule(next)):null,!!next);resetQueue();if(deck)await save()}
  syncEngine?.request();message=success;
 }catch(e){message=e.message||'Could not update your collection.'}finally{busy=false;render()}
}
function bindCollections(){
 document.querySelectorAll('[data-revision-key]').forEach(input=>input.onchange=()=>{
  if(!accountUser)return;
  const key=input.dataset.revisionKey,done=input.checked;
  collectionAction(()=>updateWorkspace(state=>setWorkspaceEntry(state,'examRevision',key,{done})), '');
 });
 document.getElementById('create-module')?.addEventListener('submit',e=>{e.preventDefault();if(!accountUser){message='Sign in to create personal modules.';render();return}const form=e.target,name=form.elements.name.value.trim(),code=form.elements.code.value.trim();if(!name)return;if(MODULES.some(m=>m.name.toLowerCase()===name.toLowerCase()||(moduleCode({name,code})&&moduleCode(m)===moduleCode({name,code})))){message='A module with that name or code already exists. Use the existing module.';render();return}const id=`custom-${crypto.randomUUID()}`;collectionAction(()=>updateWorkspace(state=>setWorkspaceEntry(state,'modules',id,{id,name,code,deleted:false})),'Personal module created and saved to your account.')});
 for(const kind of ['lecture','module']){
  document.querySelectorAll(`[data-delete-${kind}]`).forEach(b=>b.onclick=()=>{const id=b.dataset[kind==='lecture'?'deleteLecture':'deleteModule'],item=kind==='lecture'?lectures.find(l=>l.lectureId===id):MODULES.find(m=>m.id===id);if(!item)return;const name=item.title||item.name;if(!confirm(`Are you sure you want to move “${name}” to Trash? ${kind==='module'?'Its lectures stay available under Unassigned.':'Your cards, pictures and review progress will be kept.'} You can restore it later.`))return;collectionAction(()=>updateWorkspace(state=>kind==='lecture'?setWorkspaceEntry(state,'lectures',id,{id,deleted:true}):(item.memberIds||[id]).reduce((next,member)=>setWorkspaceEntry(next,'modules',member,{...(state.modules?.[member]||MODULES.find(m=>m.id===member)||item),id:member,code:item.code,deleted:true}),state)),`“${name}” moved to Trash.`)});
  document.querySelectorAll(`[data-restore-${kind}]`).forEach(b=>b.onclick=()=>{const id=b.dataset[kind==='lecture'?'restoreLecture':'restoreModule'];collectionAction(()=>updateWorkspace(state=>kind==='lecture'?setWorkspaceEntry(state,'lectures',id,{id,deleted:false}):(moduleRegistry(state,true).modules.find(m=>m.id===id)?.memberIds||[id]).reduce((next,member)=>setWorkspaceEntry(next,'modules',member,{id:member,deleted:false}),state)),`${kind==='lecture'?'Lecture':'Module'} restored.`)});
 }
}
async function bootDecks(){
 await migrateLectureModules();
 await refreshWorkspace();
 if(!await getLecture('microorganisms'))await ensureLecture({...await loadCurated(),lectureId:'microorganisms'});
 try{
  const currentBeforeCorrections=await loadDeck();
  const failed=[];
  for(const lecture of bundledLectures){
   try{
    const existing=await getLecture(lecture.id);
    if(existing){const corrected=correctBundledProtocol(existing);if(corrected!==existing)await storeDeck(corrected)}
    if(!existing || (lecture.revision || 0) > (existing.bundleRevision || 0)){
     const response=await fetch(`${import.meta.env.BASE_URL}${lecture.id}/deck.json`,{signal:AbortSignal.timeout(15000)});
     if(!response.ok)throw Error('Could not load this lecture.');
     await ensureLecture(migrateSchedule(await response.json()));
    }
   }catch{failed.push(lecture.label)}
  }
  const value=currentBeforeCorrections?await getLecture(currentBeforeCorrections.lectureId):await loadDeck(),active=await allLectures();const chosen=value||active.find(d=>d.lectureId==='microorganisms')||active[0];setDeck(chosen?addStudyVisuals(migrateSchedule(chosen)):null,!!chosen);resetQueue();if(deck)await save();
  lectures=await listLectures();trashLectures=await trashedLectures();
  if(failed.length)message=`Your current deck is saved. Refresh to retry adding: ${failed.join(', ')}.`;
 }catch{message='Your current deck is saved. Refresh to retry loading the lecture collection.'}
 render();
}
bootDecks().then(()=>personalGenerator.restore()).then(initAccounts).then(()=>browserNav.start()).catch(()=>{message='Browser storage is unavailable. Export your deck to keep a copy.';render()});

function refreshDueQueue(){
 if(!deck||view!=='study'||filter!=='due'||editing||busy||focusLimit(focusSettings(deck))||focusSettings(deck).cram)return;
 const remaining=new Set(queue.slice(index));
 const added=focusSelection(cards().filter(c=>matchesFilter(c)&&!remaining.has(c.id)),focusSettings(deck)).cards.map(c=>c.id);
 if(added.length){queue.push(...added);render()}
}
setInterval(refreshDueQueue,30_000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDueQueue()});

function groupedLectureList(group){const itemsHTML=items=>items.map(l=>{const p=l.lectureId===deck?.lectureId?lectureProgress(cards()):l;return `<article class="lecture-item ${l.lectureId===deck?.lectureId?'current':''}"><div class="lecture-details"><h4>${esc(l.title)} <span class="lecture-week">${esc(weekLabel(l))}</span></h4><div class="lecture-progress-label"><span>${p.studied||0} / ${l.count} cards studied</span><strong>${p.percent||0}%</strong></div><div class="progress lecture-progress" role="progressbar" aria-label="${esc(l.title)} study coverage" aria-valuemin="0" aria-valuemax="${l.count||1}" aria-valuenow="${p.studied||0}" aria-valuetext="${p.studied||0} of ${l.count} cards studied"><i style="width:${p.percent||0}%"></i></div><label class="lecture-module-label">Module<select data-lecture-module="${esc(l.lectureId)}" aria-label="Module for ${esc(l.title)}">${moduleOptions(moduleFor(l),esc)}</select></label><label class="lecture-module-label">Teaching week<select data-lecture-week="${esc(l.lectureId)}" aria-label="Teaching week for ${esc(l.title)}">${weekOptions(l)}</select></label><small>${p.confident||0} confident · ${p.due||0} due now${!p.studied?' · Not started':''}</small></div><div class="lecture-actions"><button type="button" class="text-button" data-delete-lecture="${esc(l.lectureId)}">Move to Trash</button><button type="button" class="button subtle" data-summary-lecture="${esc(l.lectureId)}">Quick summary</button><button type="button" class="button subtle" data-open-lecture="${esc(l.lectureId)}" ${busy?'disabled':''}>${p.studied?'Continue':'Study'} →</button></div></article>`}).join('');return !group.length?'<p>No lectures here yet. Add one below or move an existing lecture into this module.</p>':weekGroups(group).map(w=>{const groups=lectureGroups(w.lectures);return `<section class="teaching-week-group" data-teaching-week="${w.week||'unset'}"><h3>${esc(w.label)}${w.week?' <small>Teaching Block 1</small>':''}</h3>${groups.lectures.length?`<div class="lecture-list">${itemsHTML(groups.lectures)}</div>`:''}${groups.practical.length?`<section class="practical-collection" aria-label="Practical revision"><span class="practical-bubble">Practical revision</span><h4>${esc(practicalHeading(groups.practical))}</h4><div class="lecture-list">${itemsHTML(groups.practical)}</div></section>`:''}</section>`}).join('')}

function lectureSearchGroup(){return selectedModule?lectures.filter(l=>selectedModule==='unassigned'?!moduleFor(l):moduleFor(l)===selectedModule):lectures}
function lectureSearchResults(group){const matches=filterLectures(group,lectureQuery);return matches.length||!lectureQuery.trim()?groupedLectureList(matches):'<p class="lecture-search-empty">No matching lectures. Try a different title, module code or topic.</p>'}
function updateLectureSearch(){const group=lectureSearchGroup(),count=filterLectures(group,lectureQuery).length;document.getElementById('lecture-search-results').innerHTML=lectureSearchResults(group);document.getElementById('lecture-search-count').textContent=lectureQuery.trim()?`${count} matching lecture${count===1?'':'s'}${selectedModule?' in this module':''}`:'Search by title, module code or topic.';document.getElementById('lecture-search-clear').disabled=!lectureQuery;bindLectures();bindCollections();summaries.bind();browserNav.commit()}
function lectureWorkspace(){const group=selectedModule?lectures.filter(l=>selectedModule==='unassigned'?!moduleFor(l):moduleFor(l)===selectedModule):lectures;const module=MODULES.find(m=>m.id===selectedModule);return `<section class="lecture-workspace"><div class="workspace-heading"><div><span class="eyebrow">YOUR LECTURE COLLECTION</span><h2>${module?esc(module.name)+` (${module.code})`:selectedModule==='unassigned'?'Unassigned lectures':'Your lectures. Your progress.'}</h2><p>See what you’ve studied, what’s due, and what to tackle next.</p></div><span class="lecture-count">${group.length} lecture${group.length===1?'':'s'}</span></div><div class="lecture-search-toolbar"><label for="lecture-search">Find a lecture${selectedModule?' in this module':''}</label><div class="lecture-search-input"><input type="search" id="lecture-search" placeholder="Search lectures, modules or topics…" value="${esc(lectureQuery)}" autocomplete="off" aria-controls="lecture-search-results" aria-describedby="lecture-search-count"><button type="button" class="button subtle" id="lecture-search-clear" ${!lectureQuery?'disabled':''}>Clear</button></div><small id="lecture-search-count" role="status" aria-live="polite">${lectureQuery.trim()?`${filterLectures(group,lectureQuery).length} matching lectures`:'Search by title, module code or topic.'}</small></div><section class="workspace-panel lecture-collection"><h3>Your lectures</h3><button class="button subtle" data-view="trash">Open Trash</button>${selectedModule?`<button type="button" class="button subtle module-summary-button" data-summary-module="${esc(selectedModule)}">Quick module summary</button>`:''}${selectedModule?'<button class="text-button" id="all-modules">← All modules</button>':''}<p class="collection-help">Ordered by teaching week. Practical ranges depend on your group and appear under their first week. Coverage counts cards reviewed at least once; due cards still need a refresher.</p><div id="lecture-search-results">${lectureSearchResults(group)}</div></section><div class="lecture-upload-below"><p class="submission-link"><button type="button" class="button subtle" data-view="submissions">Send slides to admin →</button><small>Not sure how to make a deck yourself? Send your slides to admin and we’ll prepare and upload them as soon as possible.</small></p>${personalGenerator.html()}</div></section>`}
function bindLectures(){
 const back=document.getElementById('all-modules');if(back)back.onclick=()=>{view='modules';render()};
 const input=document.getElementById('lecture-search');if(input)input.oninput=()=>{lectureQuery=input.value;updateLectureSearch()};
 const clear=document.getElementById('lecture-search-clear');if(clear)clear.onclick=()=>{lectureQuery='';input.value='';updateLectureSearch();input.focus()};
 document.querySelectorAll('[data-lecture-week]').forEach(el=>el.onchange=()=>assignWeek(el.dataset.lectureWeek,el.value));
 document.querySelectorAll('[data-lecture-module]').forEach(el=>el.onchange=()=>assignModule(el.dataset.lectureModule,el.value));
 document.querySelectorAll('[data-open-lecture]').forEach(b=>b.onclick=()=>openLecture(b.dataset.openLecture));
}

async function assignWeek(id,value){
 if(busy)return;await pendingSave;try{const week=Number(value)||null;const lecture=await getLecture(id);if(!lecture)throw Error('Lecture not found.');const updated={...lecture,week,weekEnd:week};if(deck?.lectureId===id){deck.week=week;deck.weekEnd=week;await save()}else{await storeDeck(updated);lectures=await listLectures();syncEngine?.request()}message='Teaching week saved.';render()}catch(error){message=error.message||'Could not update teaching week.';render()}
}
async function assignModule(id,moduleId){
 if(busy)return;await pendingSave;try{const value=await getLecture(id);if(!value)throw Error('Lecture not found.');const updated={...value,moduleId};
 if(deck?.lectureId===id){deck.moduleId=moduleId;await save()}else{await storeDeck(updated);lectures=await listLectures();syncEngine?.request()}
 message='Lecture module updated.';render();
 }catch(error){message=error.message||'Could not change the lecture module.';render()}
}
async function openLecture(id){
 if(busy)return;await pendingSave;try{if(lectureTrashed(workspace,id))throw Error('This lecture is in Trash. Restore it before studying.');const next=await getLecture(id);if(!next)throw Error('This lecture was not found in browser storage.');setDeck(addStudyVisuals(migrateSchedule(next)),true);filter='due';section='all';search='';view='study';message='';resetQueue();await save();render();window.scrollTo(0,0)}catch(error){message=error.message;render()}
}
function connectionCheck(){return `<div class="account-connection"><button type="button" class="text-button" id="check-account" ${authWorking?'disabled':''}>Check connection</button><small>Checks account services without changing your cards.</small></div>`}
function accountWorkspace(){
 const notice=authNotice||accountError;
 if(!accountReady)return '<section class="workspace-panel account-panel"><h2>Your account</h2><p>Loading account settings…</p></section>';
 if(!authClient)return `<section class="workspace-panel account-panel"><h2>Study across your devices</h2><p>Account sign-in will be available once the cloud service is connected. You can keep studying as a guest.</p><button class="button subtle" id="use-guest">Study as guest</button>${notice?`<p role="status">${esc(notice)}</p>`:''}<p><a href="https://github.com/aleks1212121/revise-1/blob/main/supabase/SETUP.md" target="_blank" rel="noopener">Account setup guide</a></p></section>`;
 if(recovering)return `<form id="password-update" class="workspace-panel account-panel"><h2>Choose a new password</h2><label>New password<input id="new-password" type="password" minlength="8" autocomplete="new-password" required></label><button class="button primary" ${authWorking?'disabled':''}>Update password</button>${notice?`<p role="status">${esc(notice)}</p>`:''}</form>`;
 if(accountUser)return `<section class="workspace-panel account-panel"><h2>Your study account</h2><p>Signed in as <strong>${esc(accountUser.email)}</strong></p><p id="sync-status" role="status" class="sync-status ${esc(syncState)}">${esc(syncLabel)}</p><p>Your lecture decks, edits and review dates sync across devices. Changes made while offline are kept on this device until it can sync.</p><div class="account-actions"><button class="button primary" id="sync-now" ${authWorking?'disabled':''}>Sync now</button><button class="button subtle" id="use-guest" ${authWorking?'disabled':''}>Switch to guest</button><button class="button subtle" id="sign-out" ${authWorking?'disabled':''}>Sign out</button></div><hr><h3>Keep your existing progress</h3><p>If you studied as a guest in this browser, import those decks and reviews into your account. The guest copy stays here.</p><button class="button subtle" id="import-guest" ${authWorking?'disabled':''}>Import this browser’s guest progress</button>${notice?`<p role="status">${esc(notice)}</p>`:''}${connectionCheck()}</section>${admin.profileHTML()}`;
 return `<form id="account-auth" class="workspace-panel account-panel"><h2>Continue studying anywhere</h2><p>Sign in on each device to use your private study account. Guest progress stays separate until you import it.</p><p class="guest-note">The app admin can see registered account emails, sign-in dates, and a read-only view of synced lectures and progress to verify uploads.</p><label>Email<input id="account-email" type="email" autocomplete="email" value="${esc(authEmail)}" required></label><label>Password<input id="account-password" type="password" minlength="8" autocomplete="current-password" required></label><div class="account-actions"><button class="button primary" name="action" value="signin" ${authWorking?'disabled':''}>${authPending==='signin'?'Signing in…':'Sign in'}</button><button class="button subtle" name="action" value="signup" ${authWorking?'disabled':''}>${authPending==='signup'?'Creating account…':'Create account'}</button></div><button class="button subtle" type="button" id="use-guest">Study as guest</button><p class="guest-note">No account needed. Guest progress is saved in this browser and does not sync to other devices.</p><button class="text-button" type="button" id="password-reset" ${authWorking?'disabled':''}>Forgot password?</button>${notice?`<p role="status">${esc(notice)}</p>`:''}${connectionCheck()}</form>`;
}
function bindAccounts(){
 document.getElementById('use-guest')?.addEventListener('click',()=>accountAction(async()=>{if(accountUser){await pendingSave;await syncEngine?.sync();const {error}=await authClient.auth.signOut({scope:'local'});if(error)throw error;await queueIdentity(null,'SIGNED_OUT')}view='study';authNotice='';message='Guest mode · progress is saved only in this browser.'}));
 document.getElementById('check-account')?.addEventListener('click',()=>accountAction(async()=>{const owner=accountUser?.id;const result=await checkAccountSetup(authClient,accountSettings(authClient),owner);if(owner===accountUser?.id)authNotice=result}));
 document.getElementById('account-auth')?.addEventListener('submit',async e=>{
  e.preventDefault();if(authWorking||busy)return;
  const email=document.getElementById('account-email').value.trim(),password=document.getElementById('account-password').value,signup=e.submitter?.value==='signup';
  authEmail=email;authPending=signup?'signup':'signin';authWorking=true;authNotice=signup?'Creating your account…':'Signing in…';render();
  try{const {data,error}=signup?await authClient.auth.signUp({email,password,options:{emailRedirectTo:location.origin+import.meta.env.BASE_URL}}):await authClient.auth.signInWithPassword({email,password});if(error)throw error;authNotice=signup&&!data.session?'Check your email to confirm your account, then sign in.':''}catch(error){authNotice=accountErrorMessage(error)}finally{authPending='';authWorking=false;render()}
 });
 document.getElementById('password-reset')?.addEventListener('click',async()=>{
  const email=document.getElementById('account-email').value.trim();if(!email){authNotice='Enter your email first.';render();return}
  await accountAction(async()=>{const {error}=await authClient.auth.resetPasswordForEmail(email,{redirectTo:location.origin+import.meta.env.BASE_URL});if(error)throw error;authNotice='If this email has an account, a password reset link will arrive shortly.'});
 });
 document.getElementById('password-update')?.addEventListener('submit',async e=>{e.preventDefault();const password=document.getElementById('new-password').value;await accountAction(async()=>{const {error}=await authClient.auth.updateUser({password});if(error)throw error;recovering=false;authNotice='Password updated.'})});
 document.getElementById('sync-now')?.addEventListener('click',()=>syncEngine?.sync());
 document.getElementById('sign-out')?.addEventListener('click',()=>accountAction(async()=>{await pendingSave;await syncEngine?.sync();const {error}=await authClient.auth.signOut({scope:'local'});if(error)throw error;authNotice=''}));
 document.getElementById('import-guest')?.addEventListener('click',()=>accountAction(async()=>{await pendingSave;await importGuestLectures();await syncEngine?.sync();await refreshCloudDeck();authNotice='Guest progress imported into this account. The guest copy is preserved.'}));
}
async function accountAction(action){if(authWorking||busy)return;authWorking=true;authNotice='';render();try{await action()}catch(error){authNotice=error.message||'This action could not be completed.'}finally{authWorking=false;render()}}
async function refreshCloudDeck(){
 await touchGate.idle();await pendingSave;await refreshWorkspace();const saved=await loadDeck();if(saved&&saved.lectureId===deck?.lectureId){const id=current()?.id,wasFlipped=flipped;setDeck(addStudyVisuals(migrateSchedule(saved)),true);const next=reconcileSession(queue,index,cards().filter(c=>c.sessionRetry||matchesFilter(c)).map(c=>c.id));queue=next.queue;index=next.index;flipped=current()?.id===id&&wasFlipped;visualHint=false;illustrationIndex=0}
 if(!saved||saved.lectureId!==deck?.lectureId){setDeck(saved?addStudyVisuals(migrateSchedule(saved)):null,!!saved);resetQueue()}lectures=await listLectures();trashLectures=await trashedLectures();if(!editing&&!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName))render();
}
function queueIdentity(session,event){identityQueue=identityQueue.catch(()=>{}).then(()=>changeIdentity(session,event));return identityQueue}
async function openNotificationInbox(){
 if(notificationDeckRequested&&accountUser){notificationDeckRequested=false;const owner=accountUser.id;await syncEngine?.sync();if(accountUser?.id!==owner)return;view='lectures';render();const url=new URL(location.href);url.searchParams.delete('decks');history.replaceState(history.state,'',url);return}
 if(!notificationInboxRequested||!admin.enabled())return;
 notificationInboxRequested=false;view='admin';render();await admin.open(true);
 const url=new URL(location.href);url.searchParams.delete('inbox');history.replaceState(history.state,'',url);
}
navigator.serviceWorker?.addEventListener('message',event=>{if(event.data?.type==='chuds-open-inbox'){if(event.data.destination==='lectures')notificationDeckRequested=true;else notificationInboxRequested=true;openNotificationInbox()}});
async function changeIdentity(session,event){
 if(event==='PASSWORD_RECOVERY'){recovering=true;view='account'}
 const next=session?.user||null;
 if((next?.id||'')===(accountUser?.id||'')){accountUser=next;if(recovering)render();return}
 busy=true;render();await pendingSave;syncEngine?.stop();syncEngine=null;
 accountUser=next;roadmapModule='';workspace=emptyWorkspace();configureModules();personalGenerator.reset();trashLectures=[];selectedModule='';lectureQuery='';admin.reset();readyNotifications.reset();if(view==='admin')view='account';friends.reset();statistics.reset();summaries.close();setStorageScope(next?.id||'');deck=null;saveBaseline=null;syncState='local';syncLabel=next?'Preparing sync…':'Saved on this device';editing=null;filter='due';section='all';search='';message='';
 try{
  const restoreRemote=next&&!await loadDeck();let restore=!!restoreRemote;
  await bootDecks();await personalGenerator.restore();
  if(next){busy=false;render();const owner=next.id;syncEngine=new CloudSync({client:authClient,userId:owner,storage:{allLectures:rawLectures,applyCloud},onStatus:(state,label)=>{if(accountUser?.id!==owner)return;syncState=state;syncLabel=state==='error'?`Not synced: ${label} Changes remain saved on this device.`:label;const field=document.getElementById('sync-status');if(field){field.textContent=syncLabel;field.className=`sync-status ${state}`}else if(!editing)render()},onChange:async rows=>{if(accountUser?.id!==owner)return;if(restore&&rows?.length){await refreshWorkspace();const latest=(await allLectures()).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0))[0];const saved=latest&&await getLecture(latest.lectureId);if(saved){setDeck(addStudyVisuals(migrateSchedule(saved)),true);await save()}}restore=false;await refreshCloudDeck()}});await syncEngine.sync()}
 }catch(error){authNotice=error.message||'Could not open this account’s study data.'}finally{busy=false;render();await admin.connect();await openNotificationInbox();if(view==='friends')friends.open();if(view==='statistics')statistics.open();if(view==='submissions')admin.open(false)}
}
async function initAccounts(){
 try{authClient=await accountClient();accountReady=true;if(!authClient){render();return}
  authClient.auth.onAuthStateChange((event,session)=>{setTimeout(()=>queueIdentity(session,event).catch(error=>{authNotice=error.message;busy=false;render()}),0)});
  const {data,error}=await authClient.auth.getSession();if(error)throw error;await queueIdentity(data.session,'INITIAL_SESSION');render();
 }catch(error){accountReady=true;accountError=error.message||'Accounts are unavailable.';render()}
}
window.addEventListener('online',()=>syncEngine?.sync());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncEngine?.sync()});
setInterval(()=>{if(!document.hidden)syncEngine?.sync()},60_000);
