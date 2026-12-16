// Ethiopian Calendar: bilingual UI, holidays, events, converter, search and offline support.
"use strict";

const months = [
  {am:"መስከረም",en:"Meskerem"},{am:"ጥቅምት",en:"Tikimt"},{am:"ኅዳር",en:"Hidar"},
  {am:"ታኅሣሥ",en:"Tahsas"},{am:"ጥር",en:"Tir"},{am:"የካቲት",en:"Yekatit"},
  {am:"መጋቢት",en:"Megabit"},{am:"ሚያዝያ",en:"Miyazya"},{am:"ግንቦት",en:"Ginbot"},
  {am:"ሰኔ",en:"Sene"},{am:"ሐምሌ",en:"Hamle"},{am:"ነሐሴ",en:"Nehase"},{am:"ጳጉሜ",en:"Pagume"}
];
const weekdays = ["እሑድ","ሰኞ","ማክሰኞ","ረቡዕ","ሐሙስ","ዓርብ","ቅዳሜ"];
const weekdayEn = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

// Fixed-date holidays. Lunar and movable religious holidays are not assigned fixed dates.
const holidays = {
  "1-1":{am:"እንቁጣጣሽ",en:"Ethiopian New Year",type:"National holiday"},
  "1-17":{am:"መስቀል",en:"Meskel – Finding of the True Cross",type:"Religious holiday"},
  "4-29":{am:"ገና",en:"Ethiopian Christmas (Genna)",type:"Religious holiday"},
  "5-11":{am:"ጥምቀት",en:"Timket – Ethiopian Epiphany",type:"Religious holiday"},
  "6-23":{am:"የአድዋ ድል",en:"Adwa Victory Day",type:"National holiday"},
  "8-27":{am:"የአርበኞች ድል ቀን",en:"Patriots' Victory Day",type:"National holiday"},
  "9-20":{am:"የደርግ ውድቀት",en:"Downfall of the Derg",type:"National observance"}
};
const translations = {
  en:{title:"Ethiopian Calendar",today:"TODAY",todayLegend:"Today",holidayLegend:"Holiday",eventLegend:"My event",goToday:"Go to Today",selectDate:"Select a date",selectHint:"Choose a day to see its details.",tools:"TOOLS",converterTitle:"Date converter",gregorianDateLabel:"Gregorian date",ethiopianDateLabel:"Ethiopian date",convertToEth:"Convert to Ethiopian",convertToGreg:"Convert to Gregorian",organize:"ORGANIZE",eventsTitle:"My events & reminders",eventName:"Event name",eventDate:"Ethiopian date",eventTime:"Reminder time (optional)",saveEvent:"Save event",enableNotifications:"Enable notifications",find:"FIND",searchTitle:"Search calendar",searchPlaceholder:"Search holidays, events or dates...",footer:"Bilingual calendar • Works offline after first visit",month:"Month",weekday:"Weekday",gregorian:"Gregorian date",type:"Type",noHoliday:"No fixed-date holiday is listed for this day.",noEvents:"No personal events saved yet.",delete:"Delete",emptySearch:"No matching holidays or events found.",saved:"Event saved.",invalidDate:"Please enter a valid Ethiopian date.",notificationsOn:"Notifications enabled.",notificationsOff:"Notifications are not available or permission was not granted.",noResults:"Enter a holiday, event or date to search."},
  am:{title:"የኢትዮጵያ ቀን መቁጠሪያ",today:"የዛሬ ቀን",todayLegend:"ዛሬ",holidayLegend:"በዓል",eventLegend:"የእኔ ዝግጅት",goToday:"ወደ ዛሬ ተመለስ",selectDate:"ቀን ይምረጡ",selectHint:"ዝርዝሩን ለማየት ቀን ይምረጡ።",tools:"መሳሪያዎች",converterTitle:"የቀን መቀየሪያ",gregorianDateLabel:"የግሪጎሪያን ቀን",ethiopianDateLabel:"የኢትዮጵያ ቀን",convertToEth:"ወደ ኢትዮጵያ ቀይር",convertToGreg:"ወደ ግሪጎሪያን ቀይር",organize:"ማደራጀት",eventsTitle:"የእኔ ዝግጅቶች እና ማስታወሻዎች",eventName:"የዝግጅቱ ስም",eventDate:"የኢትዮጵያ ቀን",eventTime:"የማስታወሻ ሰዓት (አማራጭ)",saveEvent:"ዝግጅት አስቀምጥ",enableNotifications:"ማሳወቂያዎችን አንቃ",find:"ፈልግ",searchTitle:"በቀን መቁጠሪያ ውስጥ ፈልግ",searchPlaceholder:"በዓል፣ ዝግጅት ወይም ቀን ፈልግ...",footer:"በሁለት ቋንቋ • ከመጀመሪያ ጉብኝት በኋላ ያለ ኢንተርኔት ይሰራል",month:"ወር",weekday:"የሳምንቱ ቀን",gregorian:"የግሪጎሪያን ቀን",type:"ዓይነት",noHoliday:"በዚህ ቀን ቋሚ ቀን ያለው በዓል አልተመዘገበም።",noEvents:"እስካሁን የግል ዝግጅት አልተቀመጠም።",delete:"ሰርዝ",emptySearch:"የተፈለገው በዓል ወይም ዝግጅት አልተገኘም።",saved:"ዝግጅቱ ተቀምጧል።",invalidDate:"ትክክለኛ የኢትዮጵያ ቀን ያስገቡ።",notificationsOn:"ማሳወቂያዎች ተነቅተዋል።",notificationsOff:"ማሳወቂያ አይደገፍም ወይም ፈቃድ አልተሰጠም።",noResults:"ለመፈለግ በዓል፣ ዝግጅት ወይም ቀን ያስገቡ።"}
};
let language = localStorage.getItem("ec-language") || "en";
let currentTheme = localStorage.getItem("ec-theme") || "light";
let events = loadEvents();
let selectedDate = null;
let now = new Date();
let todayEth = toEthiopianDate(now);
let currentYear = todayEth.year;
let currentMonth = todayEth.month;

function t(key){return (translations[language] && translations[language][key]) || translations.en[key] || key;}
function isGregorianLeapYear(y){return y%400===0 || (y%4===0 && y%100!==0);}
function isEthLeapYear(y){return y%4===3;}
function ethiopianNewYear(y){const gy=y+7;return new Date(Date.UTC(gy,8,isGregorianLeapYear(gy+1)?12:11));}
function toEthiopianDate(date){
  const d=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()));
  let year=d.getUTCFullYear()-7, start=ethiopianNewYear(year);
  if(d<start){year--;start=ethiopianNewYear(year);}
  const diff=Math.floor((d-start)/86400000);
  return {year,month:Math.floor(diff/30)+1,day:diff%30+1};
}
function toGregorianDate(year,month,day){
  const start=ethiopianNewYear(year);
  return new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth(),start.getUTCDate()+(month-1)*30+day-1));
}
function daysInMonth(y,m){return m===13?(isEthLeapYear(y)?6:5):30;}
function dateKey(y,m,d){return `${y}-${m}-${d}`;}
function formatEth(y,m,d,am=false){return `${d} ${am?months[m-1].am:months[m-1].en} ${y}`;}
function dateToLocalDate(date){return new Date(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate());}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function loadEvents(){try{return JSON.parse(localStorage.getItem("ec-events")||"[]");}catch{return [];}}
function saveEvents(){localStorage.setItem("ec-events",JSON.stringify(events));}
function applyLanguage(){
  document.documentElement.lang=language;
  document.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=t(el.dataset.i18n);});
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{el.placeholder=t(el.dataset.i18nPlaceholder);});
  document.getElementById("languageSelect").value=language;
  document.getElementById("weekdays").innerHTML=(language==="am"?weekdays:weekdayEn).map(x=>`<div>${x}</div>`).join("");
  document.title=t("title");
}
function applyTheme(){document.body.classList.toggle("dark",currentTheme==="dark");document.getElementById("themeBtn").textContent=currentTheme==="dark"?"☀️":"🌙";document.getElementById("themeBtn").title=currentTheme==="dark"?"Switch to light mode":"Switch to dark mode";}
function fillMonthSelect(id){document.getElementById(id).innerHTML=months.map((m,i)=>`<option value="${i+1}">${language==="am"?m.am:m.en}</option>`).join("");}
function refreshMonthSelects(){fillMonthSelect("ethMonth");fillMonthSelect("eventMonth");}
function displayToday(){
  document.getElementById("todayDate").textContent=formatEth(todayEth.year,todayEth.month,todayEth.day,language==="am");
  document.getElementById("gregorianDate").textContent=`${language==="am"?"ግሪጎሪያን":"Gregorian"}: ${now.toLocaleDateString(language==="am"?"am-ET":"en-GB")}`;
}
function eventsOn(y,m,d){return events.filter(e=>e.year===y&&e.month===m&&e.day===d);}
function displayDetails(y,m,d){
  const box=document.getElementById("holidayDetails"), g=toGregorianDate(y,m,d), h=holidays[`${m}-${d}`], dayIndex=g.getUTCDay(), ev=eventsOn(y,m,d);
  let html=`<h3>${formatEth(y,m,d,language==="am")}</h3><p>${t("month")}: ${language==="am"?months[m-1].am:months[m-1].en}</p><p>${t("weekday")}: ${language==="am"?weekdays[dayIndex]:weekdayEn[dayIndex]}</p><p>${t("gregorian")}: ${g.toLocaleDateString(language==="am"?"am-ET":"en-GB",{timeZone:"UTC"})}</p>`;
  if(h)html+=`<div class="holiday-tag">🎉 ${language==="am"?h.am:h.en}</div><p>${t("type")}: ${h.type}</p>`;
  else html+=`<p>${t("noHoliday")}</p>`;
  if(ev.length)html+=`<hr style="margin:12px 0;border:0;border-top:1px solid var(--border)"><h3>${t("eventsTitle")}</h3>${ev.map(e=>`<p>📌 <strong>${escapeHTML(e.title)}</strong>${e.time?` · ${e.time}`:""}</p>`).join("")}`;
  box.innerHTML=html;
}
function displayCalendar(){
  const m=months[currentMonth-1];
  document.getElementById("monthName").textContent=`${language==="am"?m.am:m.en} ${currentYear}`;
  document.getElementById("monthEnglish").textContent=language==="am"?m.en:m.am;
  const grid=document.getElementById("calendarDays");grid.innerHTML="";
  const first=toGregorianDate(currentYear,currentMonth,1).getUTCDay();
  for(let i=0;i<first;i++){const blank=document.createElement("div");blank.className="empty";grid.appendChild(blank);}
  for(let d=1;d<=daysInMonth(currentYear,currentMonth);d++){
    const b=document.createElement("button");b.type="button";b.textContent=d;
    const h=holidays[`${currentMonth}-${d}`], ev=eventsOn(currentYear,currentMonth,d);
    if(currentYear===todayEth.year&&currentMonth===todayEth.month&&d===todayEth.day)b.classList.add("today");
    if(h)b.classList.add("holiday");if(ev.length)b.classList.add("event-day");
    if(selectedDate&&selectedDate.year===currentYear&&selectedDate.month===currentMonth&&selectedDate.day===d)b.classList.add("selected");
    if(h||ev.length){const dot=document.createElement("span");dot.className="day-dots";dot.textContent=`${h?"●":""}${ev.length?"●":""}`;b.appendChild(dot);}
    b.setAttribute("aria-label",`${formatEth(currentYear,currentMonth,d)}${h?", "+h.en:""}${ev.length?", personal event":""}`);
    b.addEventListener("click",()=>{selectedDate={year:currentYear,month:currentMonth,day:d};displayCalendar();displayDetails(currentYear,currentMonth,d);});
    grid.appendChild(b);
  }
}
function changeMonth(amount){
  currentMonth+=amount;if(currentMonth<1){currentMonth=13;currentYear--;}if(currentMonth>13){currentMonth=1;currentYear++;}
  selectedDate=null;displayCalendar();document.getElementById("holidayDetails").innerHTML=`<h3>${t("selectDate")}</h3><p>${t("selectHint")}</p>`;
}
function showMonthForDate(y,m,d){currentYear=y;currentMonth=m;selectedDate={year:y,month:m,day:d};displayCalendar();displayDetails(y,m,d);}
function renderEvents(){
  const list=document.getElementById("eventList");
  if(!events.length){list.innerHTML=`<p class="muted">${t("noEvents")}</p>`;return;}
  events.sort((a,b)=>toGregorianDate(a.year,a.month,a.day)-toGregorianDate(b.year,b.month,b.day));
  list.innerHTML=events.map(e=>`<div class="event-item"><div><strong>${escapeHTML(e.title)}</strong><small>${formatEth(e.year,e.month,e.day,language==="am")}${e.time?` · ${e.time}`:""}</small></div><button class="delete-btn" type="button" data-id="${e.id}">${t("delete")}</button></div>`).join("");
  list.querySelectorAll("[data-id]").forEach(btn=>btn.addEventListener("click",()=>{events=events.filter(e=>e.id!==btn.dataset.id);saveEvents();renderEvents();displayCalendar();}));
}
function convertToEth(){
  const value=document.getElementById("gregInput").value;if(!value)return;
  const [y,m,d]=value.split("-").map(Number), eth=toEthiopianDate(new Date(y,m-1,d));
  document.getElementById("conversionResult").textContent=`${d}/${m}/${y} → ${formatEth(eth.year,eth.month,eth.day,language==="am")}`;
  document.getElementById("ethDay").value=eth.day;document.getElementById("ethMonth").value=eth.month;document.getElementById("ethYear").value=eth.year;
}
function convertToGreg(){
  const d=Number(document.getElementById("ethDay").value),m=Number(document.getElementById("ethMonth").value),y=Number(document.getElementById("ethYear").value);
  if(!Number.isInteger(y)||y<1||!Number.isInteger(m)||m<1||m>13||!Number.isInteger(d)||d<1||d>daysInMonth(y,m)){document.getElementById("conversionResult").textContent=t("invalidDate");return;}
  const g=toGregorianDate(y,m,d);document.getElementById("conversionResult").textContent=`${formatEth(y,m,d,language==="am")} → ${g.toLocaleDateString(language==="am"?"am-ET":"en-GB",{timeZone:"UTC"})}`;
}
function searchCalendar(){
  const q=document.getElementById("searchInput").value.trim().toLowerCase(), out=document.getElementById("searchResults");
  if(!q){out.innerHTML=`<p class="muted">${t("noResults")}</p>`;return;}
  const results=[];
  Object.entries(holidays).forEach(([key,h])=>{if(`${h.en} ${h.am} ${h.type} ${key}`.toLowerCase().includes(q)){const [m,d]=key.split("-").map(Number);results.push({title:language==="am"?h.am:h.en,sub:`${formatEth(currentYear,m,d,language==="am")} · ${h.type}`,month:m,day:d,year:currentYear,kind:"holiday"});}});
  events.forEach(e=>{if(`${e.title} ${e.year} ${e.month} ${e.day}`.toLowerCase().includes(q))results.push({title:e.title,sub:formatEth(e.year,e.month,e.day,language==="am"),month:e.month,day:e.day,year:e.year,kind:"event"});});
  const dateMatch=q.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{3,4})$/);
  if(dateMatch){const d=+dateMatch[1],m=+dateMatch[2],y=+dateMatch[3];if(m>=1&&m<=13&&d>=1&&d<=daysInMonth(y,m))results.push({title:formatEth(y,m,d,language==="am"),sub:"Open date",month:m,day:d,year:y,kind:"date"});}
  out.innerHTML=results.length?results.map((r,i)=>`<button class="search-item" type="button" data-index="${i}"><span><strong>${escapeHTML(r.title)}</strong><small>${escapeHTML(r.sub)}</small></span><span>${r.kind==="holiday"?"🎉":r.kind==="event"?"📌":"📅"}</span></button>`).join(""):`<p class="muted">${t("emptySearch")}</p>`;
  out.querySelectorAll("[data-index]").forEach(btn=>btn.addEventListener("click",()=>{const r=results[Number(btn.dataset.index)];showMonthForDate(r.year,r.month,r.day);}));
}
function scheduleNotifications(){
  if(!("Notification" in window)||Notification.permission!=="granted")return;
  const nowMs=Date.now();
  events.forEach(e=>{
    if(!e.time)return;
    const g=toGregorianDate(e.year,e.month,e.day), local=new Date(g.getUTCFullYear(),g.getUTCMonth(),g.getUTCDate());
    const [hh,mm]=e.time.split(":").map(Number);local.setHours(hh,mm,0,0);
    const delay=local.getTime()-nowMs;
    if(delay>0&&delay<2140000000&&!sessionStorage.getItem(`ec-notified-${e.id}`)){
      setTimeout(()=>{if(Notification.permission==="granted"){new Notification("Ethiopian Calendar",{body:`${e.title} — ${formatEth(e.year,e.month,e.day)}`});sessionStorage.setItem(`ec-notified-${e.id}`,"1");}},delay);
    }
  });
}
document.getElementById("prevBtn").addEventListener("click",()=>changeMonth(-1));
document.getElementById("nextBtn").addEventListener("click",()=>changeMonth(1));
document.getElementById("todayBtn").addEventListener("click",()=>showMonthForDate(todayEth.year,todayEth.month,todayEth.day));
document.getElementById("languageSelect").addEventListener("change",e=>{language=e.target.value;localStorage.setItem("ec-language",language);applyLanguage();refreshMonthSelects();displayToday();displayCalendar();renderEvents();if(selectedDate)displayDetails(selectedDate.year,selectedDate.month,selectedDate.day);});
document.getElementById("themeBtn").addEventListener("click",()=>{currentTheme=currentTheme==="dark"?"light":"dark";localStorage.setItem("ec-theme",currentTheme);applyTheme();});
document.getElementById("toEthBtn").addEventListener("click",convertToEth);
document.getElementById("toGregBtn").addEventListener("click",convertToGreg);
document.getElementById("eventForm").addEventListener("submit",e=>{
  e.preventDefault();const title=document.getElementById("eventTitle").value.trim(),day=Number(document.getElementById("eventDay").value),month=Number(document.getElementById("eventMonth").value),year=Number(document.getElementById("eventYear").value),time=document.getElementById("eventTime").value;
  if(!title||!Number.isInteger(year)||year<1||day<1||day>daysInMonth(year,month)){alert(t("invalidDate"));return;}
  events.push({id:`${Date.now()}-${Math.random().toString(16).slice(2)}`,title,day,month,year,time});saveEvents();e.target.reset();renderEvents();displayCalendar();alert(t("saved"));scheduleNotifications();
});
document.getElementById("enableNotifications").addEventListener("click",async()=>{
  const status=document.getElementById("notificationStatus");
  if(!("Notification" in window)){status.textContent=t("notificationsOff");return;}
  const permission=await Notification.requestPermission();status.textContent=permission==="granted"?t("notificationsOn"):t("notificationsOff");if(permission==="granted")scheduleNotifications();
});
document.getElementById("searchInput").addEventListener("input",searchCalendar);

function init(){
  applyLanguage();refreshMonthSelects();applyTheme();displayToday();displayCalendar();renderEvents();
  document.getElementById("gregInput").value=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
  document.getElementById("ethDay").value=todayEth.day;document.getElementById("ethMonth").value=todayEth.month;document.getElementById("ethYear").value=todayEth.year;
  document.getElementById("eventDay").value=todayEth.day;document.getElementById("eventMonth").value=todayEth.month;document.getElementById("eventYear").value=todayEth.year;
  document.getElementById("holidayDetails").innerHTML=`<h3>${t("selectDate")}</h3><p>${t("selectHint")}</p>`;
  scheduleNotifications();
  if("serviceWorker" in navigator && location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(err=>console.warn("Offline support registration failed:",err));
}
init();
