(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const today = () => new Date().toLocaleDateString('en-CA');
  const dateObj = s => new Date(`${s}T12:00:00`);
  const fmt = s => dateObj(s).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'});
  const shortDay = s => dateObj(s).toLocaleDateString('en-AU',{weekday:'short'});
  const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const blank = () => ({profile:{name:'',calorieGoal:1800,waterGoal:2000,weightStart:'',weightGoal:''},logs:[],meds:[],recipes:[],shopping:[],weights:[],measurements:[]});
  let data;
  try { data = {...blank(),...JSON.parse(localStorage.getItem('bloomData')||'{}')}; data.profile={...blank().profile,...(data.profile||{})}; } catch { data=blank(); }
  let page='home', selectedDate=today(), modal=null, menuOpen=false, progressTab='Weekly', editFoodIndex=null, defaultMeal='Breakfast';
  const save=()=>localStorage.setItem('bloomData',JSON.stringify(data));
  const dayLogs=(type,d=selectedDate)=>data.logs.filter(x=>x.type===type&&x.date===d);
  const total=(type,key,d=selectedDate)=>dayLogs(type,d).reduce((n,x)=>n+(Number(x[key])||0),0);
  const weekDates=()=>Array.from({length:7},(_,i)=>{const d=dateObj(selectedDate);d.setDate(d.getDate()-((d.getDay()+6)%7)+i);return d.toLocaleDateString('en-CA')});
  const toast=msg=>{document.querySelector('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),1900)};
  const flowerMark=`<svg class="flower-mark" viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor"><ellipse cx="32" cy="12" rx="7" ry="13"/><ellipse cx="32" cy="52" rx="7" ry="13"/><ellipse cx="12" cy="32" rx="13" ry="7"/><ellipse cx="52" cy="32" rx="13" ry="7"/><ellipse cx="18" cy="18" rx="7" ry="12" transform="rotate(-45 18 18)"/><ellipse cx="46" cy="18" rx="7" ry="12" transform="rotate(45 46 18)"/><ellipse cx="18" cy="46" rx="7" ry="12" transform="rotate(45 18 46)"/><ellipse cx="46" cy="46" rx="7" ry="12" transform="rotate(-45 46 46)"/></g><circle cx="32" cy="32" r="5" fill="#fff8fb"/></svg>`;
  const icon=(name)=>({home:`<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/></svg>`,day:`<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M7 2v4m10-4v4M3 9h18M8 13h3m-3 4h3m3-4h3"/></svg>`,food:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/></svg>`,water:`<svg viewBox="0 0 24 24"><path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/></svg>`,movement:`<svg viewBox="0 0 24 24"><path d="M4 17 10 11l4 4 6-8M14 7h6v6"/></svg>`,care:`<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="9"/></svg>`,body:`<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M5 21c.5-4 3-6 7-6s6.5 2 7 6"/></svg>`,progress:`<svg viewBox="0 0 24 24"><path d="M4 19V5m0 14h17"/><path d="m7 15 4-4 3 2 5-6"/></svg>`,profile:`<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>`}[name]||'');
  const header=()=>`<header class="topbar"><div class="brand"><span class="brand-flower">${flowerMark}</span> bloom</div><button class="menu-button" data-action="menu" aria-label="Open navigation"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></header>`;
  const addButton=()=>`<button class="floating-add" data-action="${page==='movement'?'addmovement':'quickadd'}" aria-label="${page==='movement'?'Log activity':'Add an entry'}">＋</button>`;
  const menu=()=>menuOpen?`<div class="menu-backdrop" data-action="closemenu"><nav class="menu-panel"><div class="menu-heading">Explore Bloom <button class="close" data-action="closemenu">×</button></div><div class="menu-items">${[['home','home','Home'],['day','day','My Day'],['movement','movement','Activity'],['journey','progress','My Journey']].map(([p,i,t])=>`<button class="menu-item ${page===p?'active':''}" data-page="${p}"><span class="nav-icon">${icon(i)}</span>${t}<span class="nav-arrow">›</span></button>`).join('')}</div></nav></div>`:'';
  const section=(title,action,label)=>`<div class="section-title"><span>${title}</span>${action?`<button class="pill" data-action="${action}">${label||'＋ Add'}</button>`:''}</div>`;
  const stat=(value,label)=>`<div class="stat"><strong>${value}</strong><span>${label}</span></div>`;
  const entries=(type,limit=3)=>{const arr=data.logs.map((x,i)=>({x,i})).filter(({x})=>x.type===type).sort((a,b)=>b.x.date.localeCompare(a.x.date)||b.i-a.i).slice(0,limit);return arr.length?arr.map(({x,i})=>`<div class="recent-food-entry"><div class="recent-food-info"><strong>${escapeHTML(x.name||'Food')}</strong><small>${escapeHTML(x.serving||'')}${x.meal?' · '+escapeHTML(x.meal):''}</small><span>${fmt(x.date)} · ${Number(x.calories)||0} kcal</span></div><button class="recent-add-button" data-action="repeatfood" data-index="${i}">＋ Add again</button></div>`).join(''):'<div class="empty">Your entries will appear here.</div>'};
  function home(){
    const eaten=total('food','calories',today());
    const burned=total('movement','calories',today());
    const goal=Number(data.profile.calorieGoal)||1800;
    const pct=Math.max(0,Math.min(100,Math.round(eaten/goal*100)));
    const remaining=Math.max(0,goal-eaten);
    const chart=`conic-gradient(#e66b9f 0% ${pct}%, #f2dce7 ${pct}% 100%)`;
    return `${header()}<main class="page home-page">
      <div class="eyebrow">A little space for you</div>
      <h1 class="home-greeting">Hello Nicole</h1>
      <p class="soft-copy home-copy">Your day, at a glance.</p>
      <section class="home-calorie-card">
        <div class="home-calorie-head"><div><span class="home-chart-kicker">YOUR DAILY INTAKE</span><h2>Calories today</h2></div><button class="text-link" data-page="day">My Day <span>›</span></button></div>
        <div class="meal-donut-wrap"><div class="meal-donut" style="--meal-chart:${chart}"><div class="meal-donut-center"><strong>${eaten.toLocaleString()}</strong><span>kcal consumed</span></div></div></div>
        <div class="home-calorie-summary home-calorie-summary-three"><div><strong>${goal.toLocaleString()}</strong><span>Daily<br>target</span></div><div><strong>${remaining.toLocaleString()}</strong><span>Calories<br>${eaten>goal?'over target':'remaining'}</span></div><div><strong>${burned.toLocaleString()}</strong><span>Calories<br>burned</span></div></div>
        <p class="home-chart-note">Food intake and exercise are tracked separately. Calories burned do not increase your food allowance.</p>
      </section>
    </main>`
  }
  function calendar(){return `<div class="calendar">${weekDates().map(d=>`<button class="daypick ${d===selectedDate?'active':''}" data-date="${d}">${shortDay(d)}<b>${dateObj(d).getDate()}</b></button>`).join('')}</div>`}
  function dailyOverview(){return `<div class="card"><div class="row"><h3>Daily overview</h3><span class="small muted">A snapshot, not a score</span></div><div class="stats">${stat(total('food','calories').toLocaleString(),'kcal logged')}${stat((total('water','amount')/1000).toFixed(1)+'L','water')}</div></div>`}
  function dayPage(){return `${header()}<main class="page"><div class="eyebrow">Your daily space</div><h1 class="page-title">My day</h1><div class="day-date-control"><button class="secondary" data-action="prevday" aria-label="Previous day">‹</button><label class="day-date-picker"><span>VIEW OR PLAN</span><input type="date" data-selected-date value="${selectedDate}" aria-label="Choose day to view or plan meals"></label><button class="secondary" data-action="nextday" aria-label="Next day">›</button><button class="secondary" data-action="today">Today</button></div>${calendar()}${dailyOverview()}${section("Today's entries")}<div class="tracker-list">${[['journey','progress','Food, movement & body']].map(([t,i,n])=>`<button class="tracker-link" data-page="${t}"><span class="tracker-icon">${icon(i)}</span><span><strong>${n}</strong><small>${dayLogs('food').length+dayLogs('movement').length} entries logged today</small></span><span class="arrow">›</span></button>`).join('')}</div></main>`}
  const pageHead=(eyebrow,title,sub='')=>`<div class="eyebrow">${eyebrow}</div><h1 class="page-title">${title}</h1>${sub?`<p class="page-subtitle">${sub}</p>`:''}`;
  function foodPage(){
    const eaten=total('food','calories');
    const goal=Number(data.profile.calorieGoal)||1800;
    const pct=Math.min(100,Math.round(eaten/goal*100));
    const water=total('water','amount');
    const waterGoal=Number(data.profile.waterGoal)||2000;
    const waterPct=Math.min(100,Math.round(water/waterGoal*100));
    const meals=['Breakfast','Lunch','Dinner','Snack'];
    const mealValues=meals.map(m=>dayLogs('food').filter(x=>(x.meal||'Snack')===m).reduce((n,x)=>n+(+x.calories||0),0));
    const mealColors=['#d978a8','#b8a8d9','#f0a77f','#91b6a3'];
    let angle=0;
    const segments=mealValues.map((v,i)=>{const start=angle;angle+=eaten? v/eaten*100:0;return `${mealColors[i]} ${start}% ${angle}%`;});
    const pie=`conic-gradient(${segments.length&&eaten?segments.join(', '):'#f2e9ed 0% 100%'})`;
    const mealRows=meals.map((m,i)=>`<div class="meal-legend-row"><span><i style="background:${mealColors[i]}"></i>${m}</span><strong>${mealValues[i].toLocaleString()} kcal</strong></div>`).join('');
    const diaryItems=data.logs.map((x,i)=>({x,i})).filter(({x})=>x.type==='food'&&x.date===selectedDate);
    const mealCards=meals.map((meal,mi)=>{
      const items=diaryItems.filter(({x})=>(x.meal||'Snack')===meal);
      const mealTotal=items.reduce((sum,{x})=>sum+(Number(x.calories)||0),0);
      const foodRows=items.length?items.map(({x,i})=>`<div class="food-entry"><div class="food-entry-info"><strong>${escapeHTML(x.name||'Food')}</strong><small class="muted">${escapeHTML(x.serving||'')}</small><span class="food-entry-kcal">${Number(x.calories)||0} kcal</span></div><div class="food-entry-actions"><button class="secondary" data-action="editfood" data-index="${i}">Edit</button><button class="secondary" data-action="deletefood" data-index="${i}">Remove</button></div></div>`).join(''):'<p class="meal-empty">Nothing logged here yet.</p>';
      return `<section class="meal-card"><div class="meal-card-head"><div><span class="meal-card-dot" style="background:${mealColors[mi]}"></span><h3>${meal==='Snack'?'Snacks':meal}</h3><small>${items.length} ${items.length===1?'item':'items'}</small></div><div class="meal-card-total">${mealTotal.toLocaleString()} <small>kcal</small></div></div>${foodRows}<button class="meal-add" data-action="addfoodmeal" data-meal="${meal}">＋ Add ${meal==='Snack'?'snack':meal.toLowerCase()}</button></section>`;
    }).join('');
    return `${header()}<main class="page">${pageHead('Nourish yourself','My Day',fmt(selectedDate))}<div class="day-date-control"><button class="secondary" data-action="prevday" aria-label="Previous day">‹</button><label class="day-date-picker"><span>VIEW OR PLAN</span><input type="date" data-selected-date value="${selectedDate}" aria-label="Choose day to view or plan meals"></label><button class="secondary" data-action="nextday" aria-label="Next day">›</button><button class="secondary" data-action="today">Today</button></div>
      <div class="card nutrition-card">
        <div class="row"><h3>Calories by meal</h3><span class="small muted">${eaten.toLocaleString()} kcal total</span></div>
        <div class="meal-breakdown"><div class="meal-pie" style="background:${pie}"><div><strong>${eaten.toLocaleString()}</strong><span>kcal logged</span></div></div><div class="meal-legend">${mealRows}</div></div>
        <div class="stats">${stat(total('food','protein')+'g','protein')}${stat(total('food','carbs')+'g','carbs')}${stat(total('food','fat')+'g','fat')}</div>
      </div>
      ${section('Your meals','addfood','＋ Log food')}<div class="meal-timeline">${mealCards}</div>
      <div class="card hydration-card">
        <div class="hydration-heading"><div><span class="mini-label">A LITTLE HYDRATION</span><h3>Water</h3><p>${(water/1000).toFixed(1)} L of ${(waterGoal/1000).toFixed(1)} L today</p></div><div class="water-drop">${icon('water')}</div></div>
        <div class="bar hydration-bar"><i style="width:${waterPct}%"></i></div>
        <div class="hydration-actions"><button class="water-add" data-water="250">+ 250 ml</button><button class="water-add" data-water="500">+ 500 ml</button><button class="water-add" data-action="addwater">Custom</button></div>
      </div>
      ${section('Recent history')}<div class="card">${entries('food')}</div>
    </main>`;
  }
  function movementPage(){
    const todayMoves=dayLogs('movement');
    const burned=total('movement','calories');
    const mins=total('movement','duration');
    const eaten=total('food','calories');
    const net=eaten-burned;
    const week=weekDates();
    const weekMins=week.reduce((n,d)=>n+total('movement','duration',d),0);
    const weekBurned=week.reduce((n,d)=>n+total('movement','calories',d),0);
    const maxDayBurned=Math.max(1,...week.map(d=>total('movement','calories',d)));
    const bars=week.map(d=>{
      const v=total('movement','calories',d);
      const height=v?Math.max(5,Math.round(v/maxDayBurned*100)):3;
      return `<div class="activity-week-day"><strong>${v? v.toLocaleString() : '—'}</strong><i style="height:${height}%"></i><span>${shortDay(d)}</span></div>`;
    }).join('');
    const activityIcon=(name)=>{
      const n=String(name||'').toLowerCase();
      if(n.includes('walk')||n.includes('hike'))return '↗';
      if(n.includes('swim'))return '≈';
      if(n.includes('cycle')||n.includes('bike'))return '◉';
      if(n.includes('run')||n.includes('jog'))return '⌁';
      if(n.includes('yoga')||n.includes('pilates')||n.includes('stretch'))return '✿';
      if(n.includes('gym')||n.includes('strength')||n.includes('weight'))return '＋';
      return '✧';
    };
    const rows=todayMoves.map(x=>`<article class="activity-entry">
      <div class="activity-entry-icon" aria-hidden="true">${activityIcon(x.activity)}</div>
      <div class="activity-entry-main"><strong>${escapeHTML(x.activity||'Activity')}</strong><span>${x.duration?escapeHTML(x.duration)+' min':''}${x.duration&&x.notes?' · ':''}${escapeHTML(x.notes||'')}</span></div>
      <div class="activity-entry-calories"><strong>${(Number(x.calories)||0).toLocaleString()}</strong><span>kcal burned</span></div>
    </article>`).join('');
    return `${header()}<main class="page activity-page">
      ${pageHead('Move in a way that feels good','Activity','Every bit of movement counts.')}
      <div class="day-date-control"><button class="secondary" data-action="prevday" aria-label="Previous day">‹</button><label class="day-date-picker"><span>VIEW DAY</span><input type="date" data-selected-date value="${selectedDate}" aria-label="Choose activity date"></label><button class="secondary" data-action="nextday" aria-label="Next day">›</button><button class="secondary" data-action="today">Today</button></div>
      <section class="activity-summary-card">
        <div class="activity-summary-heading"><div><span class="activity-kicker">YOUR MOVEMENT</span><h2>${selectedDate===today()?"Today's activity":"Daily activity"}</h2></div><span class="activity-flower">✿</span></div>
        <div class="activity-summary-stats">
          <div class="activity-summary-stat"><span class="activity-stat-icon">✧</span><strong>${burned.toLocaleString()}</strong><small>estimated kcal burned</small></div>
          <div class="activity-summary-stat"><span class="activity-stat-icon">◷</span><strong>${mins}</strong><small>active minutes</small></div>
        </div>
        <div class="activity-summary-foot">${todayMoves.length} ${todayMoves.length===1?'activity':'activities'} logged</div>
      </section>
      <button class="activity-add-button" data-action="addmovement"><span class="activity-add-plus">＋</span><span><strong>Log an activity</strong><small>Add movement and estimated calories burned</small></span><span class="activity-add-arrow">›</span></button>
      <div class="section-title"><span>Activities on this day</span></div>
      <section class="activity-list-card">${rows||'<div class="activity-empty"><span>✿</span><strong>Your movement will appear here</strong><small>Log an activity whenever you feel ready.</small></div>'}</section>
      <div class="section-title"><span>Your weekly movement</span></div>
      <section class="activity-week-card">
        <div class="activity-week-summary"><div><strong>${weekBurned.toLocaleString()}</strong><span>estimated kcal burned this week</span></div><div><strong>${weekMins}</strong><span>active minutes</span></div></div>
        <div class="activity-week-chart">${bars}</div>
        <p class="activity-week-note">Calories shown are estimates from the activities you log.</p>
      </section>
      <section class="activity-calorie-note"><span class="activity-note-icon">♡</span><div><strong>Exercise is separate from your food allowance</strong><p>Calories burned are shown for your information. They do not increase the calories available for you to eat.</p></div></section>
      <div class="activity-calorie-picture"><div class="section-title"><span>Daily calorie picture</span></div>
        <div class="activity-calorie-row"><span>Food consumed</span><strong>${eaten.toLocaleString()} kcal</strong></div>
        <div class="activity-calorie-row"><span>Exercise calories burned</span><strong class="activity-burn-value">−${burned.toLocaleString()} kcal</strong></div>
        <div class="activity-net-row"><span>Net calories</span><strong>${net.toLocaleString()} kcal</strong></div>
      </div>
    </main>`;
  }
  function bodyPage(){const last=data.weights.at(-1);return `${header()}<main class="page">${pageHead('Your body, your pace','My body','Track changes without pressure or judgement.')}<div class="card"><h3>Weight journey</h3><div class="stats">${stat(last?last.weight+' kg':'—','latest weight')}${stat(data.profile.weightGoal?data.profile.weightGoal+' kg':'—','goal weight')}${stat(data.weights.length,'weigh-ins')}</div><button class="primary full" data-action="addweight" style="margin-top:14px">＋ Add weigh-in</button>${data.weights.slice().reverse().map(w=>`<div class="entry"><span>${fmt(w.date)}</span><strong>${w.weight} kg</strong></div>`).join('')}</div><div class="card"><div class="row"><h3>Measurements</h3><button class="pill" data-action="addmeasurement">＋ Add</button></div>${data.measurements.length?data.measurements.slice().reverse().map(m=>`<div class="entry"><span>${fmt(m.date)}<br><small class="muted">Waist ${m.waist||'—'} · Hips ${m.hips||'—'} · Bust ${m.bust||'—'} cm</small></span></div>`).join(''):'<div class="empty">Your measurements will appear here.</div>'}</div></main>`}

  function progressPage(){const dates=progressTab==='Today'?[selectedDate]:progressTab==='Weekly'?weekDates():[...new Set(data.logs.map(x=>x.date))];const logs=data.logs.filter(x=>dates.includes(x.date));const kcal=logs.filter(x=>x.type==='food').reduce((n,x)=>n+(+x.calories||0),0),water=logs.filter(x=>x.type==='water').reduce((n,x)=>n+(+x.amount||0),0),moves=logs.filter(x=>x.type==='movement');return `${header()}<main class="page">${pageHead('Look how far you have come','My progress','Your records, at your own pace.')}<div class="tabs">${['Today','Weekly','Overall'].map(t=>`<button class="tab ${progressTab===t?'active':''}" data-stat="${t}">${t}</button>`).join('')}</div><div class="card"><h3>${progressTab} at a glance</h3><div class="stats">${stat(kcal.toLocaleString(),'food kcal logged')}${stat((water/1000).toFixed(1)+'L','water logged')}${stat(moves.length,'movement sessions')}</div></div><div class="card"><h3>Food & nutrition</h3><p class="soft-copy">${logs.filter(x=>x.type==='food').length} food entries · ${kcal.toLocaleString()} kcal recorded</p><div class="bar"><i style="width:${Math.min(100,kcal/Math.max(1,(+data.profile.calorieGoal||1800)*Math.max(1,dates.length))*100)}%"></i></div></div><div class="card"><h3>Water</h3><p class="soft-copy">${(water/1000).toFixed(1)} litres recorded</p><div class="bar"><i style="width:${Math.min(100,water/Math.max(1,(+data.profile.waterGoal||2000)*Math.max(1,dates.length))*100)}%"></i></div></div><div class="card"><h3>Movement</h3><p class="soft-copy">${moves.reduce((n,x)=>n+(+x.duration||0),0)} minutes across ${moves.length} sessions</p></div><div class="card"><h3>Weight journey</h3>${data.weights.length?data.weights.slice().reverse().slice(0,8).map(w=>`<div class="entry"><span>${fmt(w.date)}</span><strong>${w.weight} kg</strong></div>`).join(''):'<div class="empty">Add weigh-ins in My Body to see your journey.</div>'}</div></main>`}
  function journeyPage(){
    const weights=data.weights.slice().sort((a,b)=>a.date.localeCompare(b.date));
    const latest=weights.at(-1);
    const start=Number(data.profile.weightStart)||Number(weights[0]?.weight)||0;
    const target=Number(data.profile.weightGoal)||0;
    const currentWeight=Number(latest?.weight)||0;
    const totalToGo=Math.abs(start-target);
    const moved=start>target?start-currentWeight:start<target?currentWeight-start:0;
    const weightPct=totalToGo>0?Math.max(0,Math.min(100,moved/totalToGo*100)):0;
    const remaining=target&&currentWeight?Math.abs(currentWeight-target):null;
    const ready=!!(start&&target&&currentWeight&&totalToGo>0);
    const weightProgress=ready?`<div class="journey-progress"><div class="journey-progress-head"><span>Starting <strong>${start.toFixed(1)} kg</strong></span><span>Goal <strong>${target.toFixed(1)} kg</strong></span></div><div class="journey-track"><i style="width:${weightPct}%"></i></div><div class="journey-progress-foot"><strong>${weightPct.toFixed(0)}% of the way to your goal</strong><span>${remaining.toFixed(1)} kg to go</span></div></div>`:`<div class="journey-setup"><p>${!start||!target?'Add your starting and goal weight to see your progress.':'Add your first weigh-in to see your progress.'}</p><p class="muted">Your progress is calculated from your recorded weights.</p></div>`;
    const measurementRows=data.measurements.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(m=>{
      const parts=[['Waist',m.waist],['Hips',m.hips],['Bust',m.bust],['Thighs',m.thighs],['Upper arm',m.upperArm]].filter(x=>x[1]!==''&&x[1]!==undefined&&x[1]!==null).map(x=>`${x[0]} ${escapeHTML(x[1])} cm`);
      return `<div class="entry"><span><strong>${fmt(m.date)}</strong><br><small class="muted">${parts.join(' · ')||'No measurements entered'}</small></span></div>`;
    }).join('');
    return `${header()}<main class="page journey-page">${pageHead('Your journey, your pace','My journey','A simple place to keep track of your weight and body measurements.')}
      <div class="journey-weight-card"><div class="journey-weight-top"><div><span class="mini-label">YOUR CURRENT WEIGHT</span><div class="journey-current">${currentWeight?currentWeight.toFixed(1)+' <small>kg</small>':'—'}</div><p>${latest?'Latest weigh-in · '+fmt(latest.date):'Add a weigh-in to get started'}</p></div><div class="journey-flower">${flowerMark}</div></div>${weightProgress}<button class="journey-weight-button" data-action="addweight">＋ Record current weight</button></div>
      <section class="journey-section"><div class="journey-section-head"><div><span class="mini-label">YOUR GOALS</span><h2>Weight details</h2></div></div><div class="card journey-card"><div class="journey-goals journey-goals-first"><div class="field"><label>Starting weight (kg)</label><input id="journey-start" type="number" min="1" step="0.1" value="${escapeHTML(data.profile.weightStart||'')}" placeholder="e.g. 125"></div><div class="field"><label>Goal weight (kg)</label><input id="journey-goal" type="number" min="1" step="0.1" value="${escapeHTML(data.profile.weightGoal||'')}" placeholder="e.g. 80"></div><button class="secondary full" data-action="saveweightgoals">Save weight details</button></div>
      <div class="journey-history"><div class="row"><h3>Weight history</h3><button class="text-link" data-action="addweight">＋ Add weigh-in</button></div>${weights.length?weights.slice().reverse().slice(0,12).map(w=>`<div class="entry"><span>${fmt(w.date)}</span><strong>${Number(w.weight).toFixed(1)} kg</strong></div>`).join(''):'<div class="empty">Your weigh-ins will appear here as you record them.</div>'}</div></div></section>
      <section class="journey-section"><div class="journey-section-head"><div><span class="mini-label">BEYOND THE SCALES</span><h2>Body measurements</h2></div><button class="pill" data-action="addmeasurement">＋ Add measurements</button></div><div class="card journey-card">${measurementRows||'<div class="empty">Keep optional measurements here to notice other changes over time.</div>'}</div></section>
    </main>`;
  }
    function profilePage(){return `${header()}<main class="page">${pageHead('A few details about you','Profile & settings')}<div class="card"><h3>Your profile</h3><form id="profile-form"><div class="field"><label>Name</label><input name="name" value="${escapeHTML(data.profile.name)}" placeholder="What should Bloom call you?"></div><div class="grid2"><div class="field"><label>Daily calorie target (kcal)</label><input name="calorieGoal" type="number" min="0" value="${data.profile.calorieGoal}"></div><div class="field"><label>Daily water goal (ml)</label><input name="waterGoal" type="number" min="0" value="${data.profile.waterGoal}"></div><div class="field"><label>Starting weight (kg)</label><input name="weightStart" type="number" step="0.1" value="${escapeHTML(data.profile.weightStart)}"></div><div class="field"><label>Goal weight (kg)</label><input name="weightGoal" type="number" step="0.1" value="${escapeHTML(data.profile.weightGoal)}"></div></div><button class="primary full">Save preferences</button></form></div><div class="card"><h3>Your data</h3><p class="notice">Your entries are saved in this browser on this device. Bloom does not currently have cloud backup or account sync.</p><div class="row" style="flex-wrap:wrap"><button class="secondary" data-action="export">Download my data</button><label class="secondary" style="display:inline-block">Import data<input id="import-file" type="file" accept="application/json" hidden></label><button class="secondary" data-action="reset">Reset Bloom</button></div></div><div class="card"><h3>About Bloom</h3><p class="notice">Your journey. Your pace.<br>Bloom is a personal tracking tool, not a medical service.</p></div></main>`}
  function modalFields(){const existing=modal==='food'&&editFoodIndex!==null?data.logs[editFoodIndex]:null;const f=(label,name,type='text',placeholder='')=>`<div class="field"><label>${label}</label><input name="${name}" type="${type}" placeholder="${placeholder}" value="${escapeHTML(existing?.[name]??'')}" ${['name','amount','weight'].includes(name)?'required':''}></div>`;let body='';const titles={food:existing?'Edit food entry':'Log food',water:'Add water',movement:'Log movement',weight:'Add weigh-in',measurement:'Add measurements',recipe:'Save a recipe',shopping:'Add shopping item'};
    if(modal==='food')body=`${f('Food','name','text','e.g. Greek yoghurt')}${f('Serving size','serving','text','e.g. 150 g')}<div class="grid2">${f('Calories','calories','number')}${f('Protein (g)','protein','number')}${f('Carbs (g)','carbs','number')}${f('Fat (g)','fat','number')}</div><div class="field"><label>Meal</label><select name="meal"><option ${ (existing?.meal||defaultMeal)==='Breakfast'?'selected':''}>Breakfast</option><option ${ (existing?.meal||defaultMeal)==='Lunch'?'selected':''}>Lunch</option><option ${ (existing?.meal||defaultMeal)==='Dinner'?'selected':''}>Dinner</option><option ${(existing?.meal||defaultMeal)==='Snack'?'selected':''}>Snack</option></select></div>`;
    if(modal==='water')body=`${f('Amount (ml)','amount','number','250')}${f('Note (optional)','note','text','Glass, bottle…')}`;
    if(modal==='movement')body=`<div class="field"><label>Activity</label><select name="activity"><option>Walking</option><option>Running</option><option>Gym</option><option>Pilates</option><option>Yoga</option><option>Swimming</option><option>Cycling</option><option>Other</option></select></div>${f('Duration (minutes)','duration','number')}<div class="field"><label>Estimated calories burned</label><input name="calories" type="number" min="0" required></div>${f('Notes (optional)','notes')}`;
    if(modal==='weight')body=f('Weight (kg)','weight','number');
    if(modal==='measurement')body=`<div class="grid2">${['waist','hips','bust','thighs','upperArm'].map(k=>f((k==='upperArm'?'Upper arm':k[0].toUpperCase()+k.slice(1))+' (cm)',k,'number')).join('')}</div>`;
    if(modal==='recipe')body=`${f('Recipe name','name')}${f('Servings','servings','number','4')}${f('Calories per serving','calories','number')}${f('Ingredients','ingredients','text','List ingredients and quantities')}${f('Instructions','instructions','text','How to make it')}`;
    if(modal==='shopping')body=`${f('Item','name')}${f('Quantity','qty','text','e.g. 2 bottles')}`;
    return `<div class="modal-backdrop" data-action="dismiss"><section class="modal"><div class="modal-head"><div class="eyebrow">Bloom · Your personal space</div><button class="close" data-action="close">×</button></div><h2>${titles[modal]}</h2><form id="entry-form">${body}<div class="row" style="margin-top:18px"><button type="button" class="secondary" data-action="close">Cancel</button><button class="primary">Save entry</button></div></form></section></div>`;
  }
  function render(){let content=({home,day:foodPage,journey:journeyPage,food:foodPage,movement:movementPage,body:journeyPage,progress:journeyPage,profile:profilePage}[page]||home)();$('#app').innerHTML=content+addButton()+menu()+(modal?modalFields():'');const datePicker=$('[data-selected-date]');if(datePicker)datePicker.addEventListener('change',e=>{if(e.target.value){selectedDate=e.target.value;render();}});const form=$('#entry-form');if(form)form.addEventListener('submit',e=>{e.preventDefault();const o=Object.fromEntries(new FormData(form));if(modal==='recipe')data.recipes.push(o);else if(modal==='shopping')data.shopping.push({...o,done:false});else if(modal==='weight')data.weights.push({...o,date:selectedDate});else if(modal==='measurement')data.measurements.push({...o,date:selectedDate});else if(modal==='food'&&editFoodIndex!==null){data.logs[editFoodIndex]={...data.logs[editFoodIndex],...o,type:'food'};}else data.logs.push({type:modal,date:selectedDate,...o});save();modal=null;editFoodIndex=null;render();toast('Saved to Bloom');});const pf=$('#profile-form');if(pf)pf.addEventListener('submit',e=>{e.preventDefault();const o=Object.fromEntries(new FormData(pf));data.profile={...data.profile,...o};save();toast('Preferences saved');});const importInput=$('#import-file');if(importInput)importInput.addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{const imported=JSON.parse(await file.text());if(!imported.profile||!Array.isArray(imported.logs))throw new Error('Invalid Bloom file');data={...blank(),...imported};save();render();toast('Bloom data imported');}catch{toast('That file could not be imported');}});}
  document.addEventListener('click',e=>{if(e.target.closest('.menu-panel')&&!e.target.closest('[data-page]')&&!e.target.closest('[data-action=closemenu]'))return;if(e.target.closest('.modal')&&!e.target.closest('[data-action=close]')&&!e.target.closest('button[type=submit]'))return;const nav=e.target.closest('[data-page]');if(nav){page=nav.dataset.page;menuOpen=false;modal=null;render();return;}const date=e.target.closest('[data-date]');if(date){selectedDate=date.dataset.date;render();return;}const action=e.target.closest('[data-action]')?.dataset.action;if(action){if(action==='menu'){menuOpen=true;}else if(action==='closemenu'){menuOpen=false;}else if(action==='quickadd'){editFoodIndex=null;defaultMeal='Breakfast';modal='food';}else if(action==='addfood'){editFoodIndex=null;defaultMeal='Breakfast';modal='food';}else if(action==='addfoodmeal'){editFoodIndex=null;defaultMeal=e.target.closest('[data-meal]').dataset.meal;modal='food';}else if(action==='editfood'){editFoodIndex=Number(e.target.closest('[data-index]').dataset.index);defaultMeal=data.logs[editFoodIndex]?.meal||'Breakfast';modal='food';}else if(action==='repeatfood'){const original=data.logs[Number(e.target.closest('[data-index]').dataset.index)];if(original){const copy={...original,date:selectedDate};delete copy.id;data.logs.push(copy);save();render();toast('Added to '+fmt(selectedDate));return;}}else if(action==='deletefood'){const i=Number(e.target.closest('[data-index]').dataset.index);if(confirm('Remove this food entry?')){data.logs.splice(i,1);save();render();toast('Food entry removed');return;}else return;}else if(action==='addwater'){modal='water';}else if(action==='addmovement'){modal='movement';}else if(action==='addweight'){modal='weight';}else if(action==='addmeasurement'){modal='measurement';}else if(action==='saveweightgoals'){const start=$('#journey-start')?.value||'',goal=$('#journey-goal')?.value||'';data.profile.weightStart=start;data.profile.weightGoal=goal;save();render();toast('Weight goals saved');return;}else if(action==='addrecipe'){modal='recipe';}else if(action==='addshopping'){modal='shopping';}else if(action==='close'||action==='dismiss'){modal=null;}else if(action==='prevday'){const d=dateObj(selectedDate);d.setDate(d.getDate()-1);selectedDate=d.toLocaleDateString('en-CA');}else if(action==='nextday'){const d=dateObj(selectedDate);d.setDate(d.getDate()+1);selectedDate=d.toLocaleDateString('en-CA');}else if(action==='today'){selectedDate=today();}else if(action==='export'){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='bloom-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}else if(action==='reset'){if(confirm('This will permanently erase Bloom data stored in this browser. Continue?')){localStorage.removeItem('bloomData');data=blank();page='home';render();toast('Bloom has been reset');return;}}render();return;}
    const water=e.target.closest('[data-water]');if(water){data.logs.push({type:'water',date:selectedDate,amount:Number(water.dataset.water),note:'Water'});save();render();toast('Water added');return;}const stat=e.target.closest('[data-stat]');if(stat){progressTab=stat.dataset.stat;render();return;}const shop=e.target.closest('[data-shop]');if(shop){data.shopping[Number(shop.dataset.shop)].done=shop.checked;save();return;}const recipe=e.target.closest('[data-recipe]');if(recipe){const r=data.recipes[Number(recipe.dataset.recipe)];alert(`${r.name}\n\nIngredients:\n${r.ingredients||'Not added'}\n\nInstructions:\n${r.instructions||'Not added'}`);return;}});
  if('serviceWorker' in navigator && location.protocol.startsWith('http')) window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
  render();
})();
