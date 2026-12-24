'use strict';
const $ = selector => document.querySelector(selector);
const menu = $('.toggle');
function setMenu(open) {
  $('#nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  menu.querySelector('use').setAttribute('href',open?'#close':'#menu');
}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')){setMenu(false);menu.focus()}
});

const slides = [
  ['home-light','Your day at a glance','See who called, catch up on texts and dial your favorite contacts from the home screen.'],
  ['incoming','Answer from your desk','Pick up on your computer, silence the ringing or decline with a quick text.'],
  ['call','Talk hands-free','Use your computer’s microphone and speakers. Mute, put a call on hold or open the keypad while you talk.'],
  ['calls','Calls and reminders','Missed calls stay on your list until you call back. Set a reminder and Deskring clears it once you’ve spoken.'],
  ['keypad','Dial a number','Use the keypad to dial a new number through your phone, or call someone from your contacts.'],
  ['messages','Text messages','Read and send SMS with your keyboard. Messages you open on your desktop are marked as read on your phone.'],
  ['notifications','Android notifications','Pair KDE Connect on Android over your local network to see, dismiss and reply to supported notifications.'],
  ['home-dark','Light and dark modes','Choose your preferred appearance during setup. Lock Deskring with a passcode to hide your messages and contacts while you’re away.']
];
let position=0, selected=3;
const dialog=$('#tour'), slide=$('#slide'), stage=$('.stage');
function showSlide(n){
  position=n;
  const [file,title,description]=slides[n];
  stage.classList.remove('zoom');
  slide.classList.toggle('portrait',file==='call'||file==='incoming');
  slide.src=file+'.png';
  slide.alt=title+' in Deskring';
  $('#slide-title').textContent=title;
  $('#slide-copy').textContent=description;
  $('#count').textContent=(n+1)+' / '+slides.length;
  $('#prev').disabled=n===0;
  $('#next').textContent=n===slides.length-1?'Done':'Next';
}
function openTour(index){
  showSlide(index);
  dialog.showModal();
  dialog.scrollTop=0;
}
$('#start').onclick=()=>openTour(0);
$('.showcase').onclick=e=>openTour(e.target.matches('.incoming')?1:0);
$('#enlarge').onclick=()=>openTour(selected);
$('#next').onclick=()=>position===slides.length-1?dialog.close():showSlide(position+1);
$('#prev').onclick=()=>showSlide(Math.max(0,position-1));
$('#exit').onclick=()=>dialog.close();
dialog.onkeydown=e=>{
  if(e.key==='ArrowRight'&&position<slides.length-1)showSlide(position+1);
  if(e.key==='ArrowLeft'&&position>0)showSlide(position-1);
};
dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
};
slide.onclick=e=>{
  const x=e.offsetX/slide.width,y=e.offsetY/slide.height;
  if(stage.classList.toggle('zoom')){
    stage.scrollLeft=slide.width*x-stage.clientWidth/2;
    stage.scrollTop=slide.height*y-stage.clientHeight/2;
  }
};
const panels=[3,5,6,7];
function chooseFeature(index){
  selected=index;
  document.querySelectorAll('.feature').forEach((item,i)=>{
    const active=panels[i]===index;
    item.querySelector('button').setAttribute('aria-expanded',String(active));
    item.querySelector('button').setAttribute('aria-disabled',String(active));
    item.querySelector('p').hidden=!active;
  });
  $('#screen').src=slides[index][0]+'.png';
  $('#screen').alt=slides[index][1]+' in Deskring';
}
for(const index of panels){
  const item=document.createElement('div'),button=document.createElement('button'),copy=document.createElement('p');
  item.className='feature';
  button.textContent=slides[index][1];
  copy.id='about-'+index;
  button.setAttribute('aria-controls',copy.id);
  copy.textContent=index===3?'Take calls through your computer’s mic and speakers. Set reminders for missed calls and Deskring clears them once you’ve spoken.':slides[index][2];
  button.onclick=()=>chooseFeature(index);
  item.append(button,copy);
  $('#options').append(item);
}
chooseFeature(selected);

const deb={file:'deskring_VERSION_all.deb',command:'sudo apt install',match:/^deskring_(?!.*ubuntu24\.04)[0-9][\w.+~-]*_all\.deb$/};
const rpm={file:'deskring-VERSION-1.noarch.rpm',command:'sudo dnf install',match:/^deskring-[0-9][\w.+~-]*\.noarch\.rpm$/};
const distros={
  ubuntu:deb, debian:deb,
  older:{...deb,file:'deskring_VERSION.ubuntu24.04_all.deb',match:/^deskring_[0-9][\w.+~-]*\.ubuntu24\.04_all\.deb$/,
    note:'On Ubuntu 24.04, Deskring switches system-wide Bluetooth calls to oFono. Bluetooth headset microphones may stop working. Removing Deskring and restarting reverses this change.',
    after:'Restart your computer after installation, then open Deskring.'},
  fedora:rpm,
  suse:{...rpm,command:'sudo zypper install --allow-unsigned-rpm',note:'Use only the official package. This command permits an unsigned RPM. To receive Android notifications, allow KDE Connect through your firewall.'},
  arch:{file:'deskring-VERSION-1-any.pkg.tar.zst',match:/^deskring-[0-9][\w.+~-]*-any\.pkg\.tar\.zst$/,command:'sudo pacman -U',after:'Enable Bluetooth if needed with sudo systemctl enable --now bluetooth, then open Deskring.'}
};
let release=null;
const repo='https://github.com/petrandr/deskring';
function refreshInstall(){
  const cfg=distros[$('#distro').value];
  const asset=release?.assets.find(a=>cfg.match.test(a.name)&&a.browser_download_url?.startsWith(repo+'/releases/download/')&&a.browser_download_url.endsWith('/'+a.name));
  const filename=asset?asset.name:cfg.file;
  $('#notice').hidden=!cfg.note;
  $('#notice').textContent=cfg.note||'';
  $('#filename').textContent=(asset?'Package: ':'Expected package: ')+filename;
  $('#download').hidden=!release;
  $('#download').href=asset?.browser_download_url||repo+'/releases/latest';
  $('#download').textContent=asset?'Download .'+filename.split(/(?:_all|noarch|any)\./).pop():'Browse release files';
  $('#instruction').textContent=asset?'Run this in your download folder.':(release?'No matching file was found in the latest release. Check the release files first. ':'')+'Replace VERSION with the version in the downloaded filename and run this from its folder.';
  $('#command').textContent=cfg.command+' ./'+filename;
  $('#copycmd').hidden=!asset;
  $('#copymsg').textContent='';
  $('#post').textContent=cfg.after||'Open Deskring from your applications menu.';
}
$('#copycmd').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('#command').textContent);
    $('#copymsg').textContent='Command copied.';
  }catch{
    const range=document.createRange();range.selectNodeContents($('#command'));
    window.getSelection().removeAllRanges();window.getSelection().addRange(range);
    $('#copymsg').textContent='Command selected. Use your device’s copy action.';
  }
};
$('#distro').onchange=refreshInstall;
refreshInstall();
// Only a public, stable GitHub release can activate downloads. No account or API key is used.
async function checkRelease(){
  try{
    const response=await fetch('https://api.github.com/repos/petrandr/deskring/releases/latest',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)});
    if(response.status===404)return;
    if(!response.ok)throw Error('Release unavailable');
    const data=await response.json();
    if(data.prerelease||data.draft||!Array.isArray(data.assets)||!data.html_url?.startsWith(repo+'/releases/tag/'))return;
    release=data;
    $('#availability').textContent='Available for Linux';
    $('#releaseinfo').textContent='Choose your distribution to get the latest Linux release and installation instructions.';
    $('#source').hidden=false;
    refreshInstall();
  } catch {
    $('#availability').textContent='For Linux';
    $('#releaseinfo').textContent='The first Linux release is planned for GitHub. We couldn’t verify download availability right now. You can still preview the installation steps.';
  }
}
checkRelease();
