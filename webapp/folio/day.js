// Daily leaf for the Russian folio. All readings come from the existing API.
window.dayLeaf = (() => {
  let draft = '';
  function calendar(value) {
    const parts = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value);
    if (!parts) return '<strong class="almanac-fallback">'+escapeHtml(value)+'</strong>';
    const [,day,month,year] = parts;
    const date = new Date(Date.UTC(+year,+month-1,+day));
    const weekday = date.toLocaleDateString('ru-RU',{weekday:'long',timeZone:'UTC'});
    const monthName = date.toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'}).split(' ')[1];
    return `<time datetime="${year}-${month}-${day}" aria-label="${value}">
      <span>${weekday}</span><strong>${day}</strong><em>${monthName} ${year}</em>
    </time>`;
  }

  // Full disk: NASA Scientific Visualization Studio / Ernie Wright.
  // https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a005000/a005048/phase_full-1571_print.jpg
  // The projected terminator is an ellipse, mirrored for a waxing moon.
  function moon(cycle) {
    const k = Math.cos(2*Math.PI*cycle);
    const rx = Math.max(.001,50*Math.abs(k));
    const shadow = `M50 0A50 50 0 0 1 50 100A${rx} 50 0 0 ${k>0?1:0} 50 0Z`;
    return `<div class="lunar-dial">
      <div class="lunar-disc" aria-hidden="true" style="--halo:${(.13+(1-k)*.18).toFixed(2)}">
        <svg viewBox="0 0 100 100"><path fill="#08132a" opacity=".91" transform="${cycle<.5?'translate(100 0) scale(-1 1)':''}" d="${shadow}"/></svg>
      </div>
      <span>${escapeHtml(moonPhaseName(cycle))}</span>
    </div>`;
  }

  function observe() {
    if (reading.foundation_only && !reading.free_reading) return '';
    return `<details class="day-note"${draft?' open':''}>
      <summary><svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" stroke-width="1.6" fill="none" aria-hidden="true"><path d="M4 20l1-5L17 3q1-1 2 0l2 2q1 1 0 2L9 19zM15 5l4 4M3 22h17"/></svg>Оставить наблюдение</summary>
      <form class="day-form">
        <label>Что ты заметил сегодня?
          <textarea rows="3" maxlength="600" minlength="2" required placeholder="Запиши мысль, которую хочется сохранить…">${escapeHtml(draft)}</textarea>
        </label>
        <small>Запись сохранится в «Летописи» на этом устройстве.</small>
        <button type="submit" class="btn-primary">Записать в летопись</button>
      </form>
    </details><div class="day-receipt" role="status"></div>`;
  }

  function render(today, cards, stage, cycle) {
    const daily = cards.filter(row=>TODAY_ORDER[row.horizon]===1);
    const other = cards.filter(row=>TODAY_ORDER[row.horizon]!==1);
    const card = row=>`<article class="story-card almanac-card">
      <p class="pair-k">${escapeHtml(row.horizon||'')}</p>
      <h3>${escapeHtml(row.period||'')}</h3>
      <p>${escapeHtml(row.focus||'')}</p>
    </article>`;
    const day = daily.map(row=>`<div class="day-focus">
      <div class="day-caption">${escapeHtml(row.horizon||'')}${row.period && row.period!==today.date?' · '+escapeHtml(row.period):''}</div>
      <p>${escapeHtml(row.focus||'')}</p></div>`).join('');
    return `<section class="almanac">
      <div class="almanac-title">${escapeHtml(L.kicker)}</div>
      <div class="almanac-sky">${calendar(today.date||'')}${moon(cycle)}</div>
    </section>
    <section class="day-reading"><h2 class="pair-title">${escapeHtml(today.headline||'')}</h2>
      ${day}${observe()}</section>
    ${stage}${other.map(card).join('')}${window.folio?.hasBells?"":morningNotesRow()}`;
  }

  function bind(){
    const form=tabPanel.querySelector('.day-form');
    if(!form)return;
    const field=form.querySelector('textarea');
    const status=tabPanel.querySelector('.day-receipt');
    field.addEventListener('input',()=>{
      field.setCustomValidity('');
      draft=field.value;
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const text=field.value.trim();
      if(text.length<2){
        field.setCustomValidity('Напиши хотя бы два символа.');
        field.reportValidity();
        return;
      }
      try {
        addChronicleEntry('thought',text,reading.tabs.today.date);
      } catch {
        status.textContent='Не удалось сохранить на устройстве. Текст остался в поле.';
        return;
      }
      draft=field.value='';
      form.closest('details').open=false;
      status.innerHTML='Записано в летопись. <button type="button">Открыть запись →</button>';
      status.querySelector('button').onclick=()=>{
        selectPrimaryTab('chronicle');
        document.querySelector('#entry-list .paper')?.scrollIntoView({block:'center'});
      };
    });
  }
  return {render,bind};
})();
