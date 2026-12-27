"""From repository root run python -m promo.example."""
import json
from pathlib import Path
import content_v2, numerology_v2, miniapp_api_v2, soul_codes, portrait_narrative
from content_v2_part_d import TIME_FOCUS
args = ('Малеев','Егор','Олегович',16,7,2000)
calc = numerology_v2.calculate_passport(*args)
passport = content_v2.build_narrative_passport(calc)
payload = miniapp_api_v2.build_miniapp_payload(passport, is_paid=True)
for key,apply in [('life_task',miniapp_api_v2.apply_miniapp_life_task),('egregor',miniapp_api_v2.apply_miniapp_egregor),('spiritual_task',miniapp_api_v2.apply_miniapp_spiritual_task)]:
    apply(payload,calc[key])
chapters = payload['tabs']['passport']['sections']
codes = soul_codes.calculate_codes(*args)
def excerpt(text):
    return text.split('\n')[0][:390].rsplit('. ',1)[0].rstrip('.')+'.' if '. ' in text[:390] else text[:390]
def chapter(i):
    section=chapters[i-1]
    text=next((c['manifestation'] for c in section['cards'] if c.get('manifestation')),section['lead'])
    return [section['title'],excerpt(text) if i!=1 else 'В этой главе можно понаблюдать за тем, как тело реагирует на нагрузку. В какой момент дня тебе чаще всего хочется сделать паузу?']
data = dict(code=codes['code'],number=codes['personal_number'],meaning=codes['personal_title'],
    portrait=portrait_narrative.build_portrait(calc['full_fio'],codes['date'])['sections'][0]['text'],
    chapters=[chapter(i) for i in (1,2,3,6,4,8,9,5,7)],
    positions=[{k:p[k] for k in ('age','age_range','task_title','task_brief','digit')} for p in codes['positions']],
    stages=[s['title'] for s in soul_codes.STAGES],
    rhythms={k:{t:v[t] for t in ['day','month','year']} for k,v in TIME_FOCUS.items()})
Path(__file__).with_name('src').joinpath('example.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
