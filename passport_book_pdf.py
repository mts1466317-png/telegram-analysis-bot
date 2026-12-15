"""Render the Russian foundation passport as a book without fetching remote assets."""
from html import escape
from pathlib import Path
from xml.sax.saxutils import quoteattr

fields = (
    ("manifestation", "Как проявляется", "manifestation"),
    ("risks", "Риски", "risks"),
    ("recommendations", "Рекомендации", "recommendations"),
)
def chapter(ch, i):
    body = []
    for card in ch.get("cards", []):
        for key, label, cls in fields:
            if card.get(key):
                body.append(f'<section class="reading {cls}"><h2>{escape(label)}</h2><p>{escape(card[key])}</p></section>')
    return f'''<article class="chapter" id="chapter-{i}">
      <div class="chapter-nav"><span><a href="#contents">‹ Содержание</a></span><span>Глава {i:02}</span></div>
      <div class="chapter-title"><h1>{escape(ch["title"])}</h1>
      <p class="lead">{escape(ch["lead"])}</p></div>
      {('<p class="context">Авторский текст для самонаблюдения. Не оценка состояния здоровья и не медицинская рекомендация.</p>' if i==1 else '')}
      {''.join(body)}
    </article>'''

def build_passport_book_pdf(passport: dict, portrait: dict | None, fonts_dir: str | None = None) -> bytes:
    """Render canonical document data; does not recalculate, publish or store it."""
    from weasyprint import HTML

    chapters = passport.get("layers") or []
    if not passport.get("foundation_only") or len(chapters) != 9 or any(
        ch.get("id") != f"drevo_{i}" for i, ch in enumerate(chapters, 1)
    ):
        raise ValueError("Expected the nine canonical Russian foundation chapters")
    meta = passport.get("meta") or {}
    owner, dob = (str(meta.get(key) or "") for key in ("full_fio", "dob"))
    code = str(meta.get("personal_code") or "")
    portrait = portrait if portrait and portrait.get("text") else None
    root = Path(__file__).resolve().parent
    f = Path(fonts_dir).resolve() if fonts_dir else (root / "design" / "fonts").resolve()
    seal_path = root / "webapp" / "seal.png"
    assets = [f / filename for filename in ("manrope-400.ttf", "manrope-700.ttf", "playfair-400.ttf", "playfair-700.ttf")]
    assets.append(seal_path)
    if any(not path.is_file() for path in assets):
        raise ValueError("Local PDF design assets are missing")
    asset_paths = {path.resolve().as_uri(): path for path in assets}
    try:
        from weasyprint.urls import URLFetcher, URLFetcherResponse
    except ImportError:  # WeasyPrint before the URLFetcher class.
        def local_assets_only(url):
            path = asset_paths[url]
            mime = "image/png" if path.suffix == ".png" else "font/ttf"
            return {"string": path.read_bytes(), "mime_type": mime}
    else:
        class LocalAssets(URLFetcher):
            def fetch(self, url, headers=None):
                path = asset_paths[url]
                mime = "image/png" if path.suffix == ".png" else "font/ttf"
                return URLFetcherResponse(url, path.read_bytes(), {"Content-Type": mime})
        local_assets_only = LocalAssets(allowed_protocols=("file",), allow_redirects=False, fail_on_errors=True)

    title = "Паспорт души"
    seal = seal_path.resolve().as_uri()
    code_html = f'<div class="field tiny">Личный код<span>{escape(code)}</span></div>' if code else ""
    cover_caption = "Портрет и девять глав" if portrait else "Девять глав"
    cover_link = '<a href="#portrait">Открыть портрет ›</a>' if portrait else '<a href="#contents">Содержание ›</a>'
    portrait_page = toc_portrait = ""
    if portrait:
        portrait_html = "".join(f"<p>{escape(part)}</p>" for part in portrait["text"].split("\n\n"))
        portrait_page = f'''<article class="portrait" id="portrait">
  <div class="chapter-nav"><span>Начало</span><span><a href="#contents">Содержание ›</a></span></div>
  <div class="chapter-title"><span class="tiny">Персональный разбор</span><h1>{escape(portrait["title"])}</h1></div>
  <div class="portrait-copy">{portrait_html}</div>
</article>
'''
        toc_portrait = '''<li><a href="#portrait"><span class="toc-index">00</span><span class="toc-text"><b>Портрет</b></span><span class="destination" href="#portrait"></span></a></li>'''

    toc = "".join(f'''<li><a href="#chapter-{i}"><span class="toc-index">{i:02}</span><span class="toc-text"><b>{escape(ch['title'])}</b></span><span class="destination" href="#chapter-{i}"></span></a></li>''' for i,ch in enumerate(chapters,1))
    html = f'''<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>{title}</title><style>
    @font-face{{font-family:Manrope;src:url({(f/'manrope-400.ttf').as_uri()});font-weight:400}}
    @font-face{{font-family:Manrope;src:url({(f/'manrope-700.ttf').as_uri()});font-weight:700}}
    @font-face{{font-family:Playfair;src:url({(f/'playfair-400.ttf').as_uri()});font-weight:400}}
    @font-face{{font-family:Playfair;src:url({(f/'playfair-700.ttf').as_uri()});font-weight:700}}
    @page{{size:176mm 250mm; margin:13mm 17mm 15mm; background:#f9f6ee;
     @bottom-left{{content:"ПАСПОРТ ДУШИ"; color:#53617a;font:bold 7pt Manrope;letter-spacing:1.2pt;}}
     @bottom-right{{content:counter(page,decimal-leading-zero);color:#526080;font:700 8.5pt Manrope;}}
    }}
    @page cover{{margin:0; background:#121331; @bottom-left{{content:none}} @bottom-right{{content:none}}}}
    *{{box-sizing:border-box}}html,body{{margin:0; color:#24283d; font:10.7pt/1.48 Manrope}}
    p,h1,h2{{margin:0}}h1{{font:700 28pt/1.14 Playfair;letter-spacing:-.5pt}}
    a{{color:inherit;text-decoration:none}}
    .tiny{{font-size:7.3pt;line-height:1.4;font-weight:700;letter-spacing:1.7pt;text-transform:uppercase;}}
    .cover{{page:cover; height:250mm; width:176mm; color:#f7e8c5; padding:16mm 18mm; position:relative; overflow:hidden;
     background:radial-gradient(ellipse at 96% 0%,#42335d 0%,transparent 54%),linear-gradient(146deg,#11152e,#141532 66%,#211830);}}
    .orbit{{position:absolute; width:119mm;height:119mm; border:.24mm solid rgba(226,194,134,.15);border-radius:50%;top:-35mm;right:-30mm;}}
    .orbit.second{{width:102mm;height:102mm;top:-26.5mm;right:-21.5mm;}}
    .orbit.third{{width:137mm;height:137mm;top:-44mm;right:-39mm;}}
    .cover-bar{{display:flex;justify-content:space-between;align-items:center;position:relative;color:#e5c78f;padding-bottom:5mm;border-bottom:.2mm solid #9a775d;}}
    .cover-body{{position:relative;margin-top:24mm;}}
    .cover-body img{{width:47mm;height:47mm;display:block;margin-bottom:6mm;}}
    .cover h1{{font-size:54pt;letter-spacing:-1.2pt;max-width:125mm;line-height:.98;color:#fff0cb;}}
    .pass-card{{margin-top:10mm;width:140mm;border:.25mm solid #967857;border-radius:4mm;
     background:linear-gradient(115deg,#282543,#1d2746 58%,#3a304c);padding:5mm 5.5mm;position:relative;}}
    .pass-card .tiny{{color:#eacb94;letter-spacing:1pt;font-size:6.8pt;}}
    .pass-card .owner{{font:400 18pt/1.25 Playfair;color:#fff3d9;margin:2mm 0 4mm;overflow-wrap:break-word;}}
    .pass-card .data{{display:flex;justify-content:space-between;border-top:.2mm solid #736279;padding-top:3mm;}}
    .pass-card .field span{{display:block;margin-top:1mm;font-size:10pt;font-weight:700;letter-spacing:.3pt;color:#f4e4c4;}}
    .cover-footer{{position:absolute;bottom:13mm;left:18mm;right:18mm;display:flex;justify-content:space-between;color:#d4b780;}}
    .cover-footer a{{font-weight:700}}
    .contents,.chapter,.portrait{{break-before:page;}}
    .contents .eyebrow,.chapter .tiny{{color:#6e542b;}}
    .contents h1{{margin:4mm 0;}}
    .contents .intro{{color:#52617a; max-width:95mm;}}
    .contents ul{{list-style:none;padding:0;margin:7mm 0 6mm;}}
    .contents li{{border-top:.24mm solid #c7c8c0;}}
    .contents li:last-child{{border-bottom:.24mm solid #c7c8c0;}}
    .contents li a{{display:flex;align-items:center;gap:4mm;padding:2.4mm 0;}}
    .toc-index{{color:#775b31;font-weight:700;font-size:9pt;min-width:9mm;}}
    .toc-text{{flex:1;}}
    .toc-text b{{display:block;font:700 16pt/1.2 Playfair;color:#232a45;}}
    .toc-text small{{display:block;margin-top:.45mm;font-size:8.4pt;color:#506078;}}
    .destination::after{{content:target-counter(attr(href),page,decimal-leading-zero);}}
    .destination{{color:#675132;font-weight:700;}}
    .legend{{background:#ecefea;padding:3.5mm 4.5mm;border-radius:3mm;}}
    .legend h2{{font:700 14pt/1.2 Playfair;margin-bottom:2.5mm;}}
    .legend p{{font-size:8.7pt;margin-top:1.7mm;}}
    .legend strong{{color:#232944;}}
    .chapter-nav{{display:flex;justify-content:space-between;align-items:center;color:#55617c;font-size:8.15pt;padding-bottom:3.5mm;border-bottom:.24mm solid #d4c6a7;}}
    .chapter-nav a{{font-weight:700;color:#626082;}}
    .chapter-title{{padding-top:4.7mm;margin-bottom:4.5mm;}}
    .chapter-title h1{{color:#242943;margin:1mm 0 1.7mm;font-size:26pt;}}
    .chapter-title .lead{{font-size:10.1pt;color:#465775;}}
    .context{{font-size:7.6pt;color:#465775;padding-left:2.5mm;border-left:.65mm solid #a98b56;margin:-2.7mm 0 3.5mm;}}
    .reading{{border-radius:2mm;padding:3mm 4mm;margin:0 0 2.7mm;border-left:.65mm solid #ad9056;background:#f2ecdd;}}
    .reading.risks{{background:#f3e8e4;border-color:#a67364;}}
    .reading.recommendations{{background:#e5ebe7;border-color:#68867d;}}
    .reading h2{{color:#654e29;font:700 7.65pt/1.4 Manrope;letter-spacing:1.05pt;text-transform:uppercase;margin:0 0 1.5mm;break-after:avoid;}}
    .reading.risks h2{{color:#734e4a;}}
    .reading.recommendations h2{{color:#355b56;}}
    .reading p{{white-space:pre-line;orphans:2;widows:2;}}
    .portrait-copy{{font-size:11.2pt;line-height:1.58;}}
    .portrait-copy p{{margin:0 0 4mm;}}
    .portrait-copy p:first-child{{border-left:.65mm solid #ad9056;padding-left:4mm;}}
    </style></head><body>
    <div class="cover"><div class="orbit"></div><div class="orbit second"></div><div class="orbit third"></div>
      <div class="cover-bar tiny"><span>Небесная канцелярия</span></div>
      <div class="cover-body"><img src={quoteattr(seal)} alt=""><h1>Паспорт души</h1></div>
      <div class="pass-card"><span class="tiny">Владелец</span><div class="owner">{escape(owner)}</div>
        <div class="data"><div class="field tiny">Дата рождения<span>{escape(dob)}</span></div>{code_html}</div>
      </div>
      <div class="cover-footer tiny"><span>{cover_caption}</span><span>{cover_link}</span></div>
    </div>
    {portrait_page}
    <main class="contents" id="contents">
      <span class="tiny eyebrow">Карта чтения</span><h1>Содержание</h1>
      <p class="intro">Нажми на название, чтобы сразу открыть нужную главу.</p>
      <ul>{toc_portrait}{toc}</ul>
      <aside class="legend"><h2>Как читать паспорт</h2>
      <p><strong>Как проявляется</strong> — описание качества.</p>
      <p><strong>Риски</strong> — на что автор предлагает обратить внимание.</p>
      <p><strong>Рекомендации</strong> — заключительная часть главы.</p></aside>
    </main>
    {''.join(chapter(ch,i) for i,ch in enumerate(chapters,1))}
    </body></html>'''
    return HTML(string=html, url_fetcher=local_assets_only).write_pdf()
