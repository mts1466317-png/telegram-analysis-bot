# -*- coding: utf-8 -*-
"""English brand essays. Russian source dicts stay untouched."""

from miniapp_en import TEXT_EN

BRAND = {
    1: {
        "positioning": "A leading, first-mover brand: it sets the tone, stands out with a bold authorial voice, and draws people who want to be first.",
        "monetization": "It earns best through a flagship product, the founder's personal name, a premium segment, and bright launches.",
        "risks": "A delivery that is too hard can push part of the audience away. Do not slide into a fight with competitors instead of making your own category.",
    },
    2: {
        "positioning": "A warm, trustworthy, caring brand: it creates a sense of safety, of one's own circle, and of gentle support for the client.",
        "monetization": "It works well through subscriptions, community, long-term loyalty, word of mouth, and partnerships.",
        "risks": "Too much modesty in marketing, and underpricing. The brand needs to state its value with confidence.",
    },
    3: {
        "positioning": "A lively, bright, communicative brand: it catches attention easily and spreads through content, stories, and a light delivery.",
        "monetization": "It is strong in media, education, digital services, information products, and funnels built on live content and social networks.",
        "risks": "Scattering across too many formats and losing one focus. Keep a clear product line.",
    },
    4: {
        "positioning": "A brand of taste, aesthetics, and high value: it draws people through beauty, comfort, a clean experience, and a sense of quality.",
        "monetization": "A high average purchase, a strong reputation, design, wellness, lifestyle, and products people enjoy giving and recommending.",
        "risks": "Getting stuck polishing the packaging forever, instead of reaching clients and testing sales.",
    },
    5: {
        "positioning": "An energetic brand of breakthrough and action: it charges people, promises a fast result you can feel, and breaks dull standards.",
        "monetization": "Intensives, challenges, active sales, fast launches, sport, technology, and services that solve a task quickly.",
        "risks": "The team and the audience burning out from constant heat. Alternate loud launches with a steady service.",
    },
    6: {
        "positioning": "A large, inspiring brand of meaning: it gathers people around a big idea, growth, and a high horizon.",
        "monetization": "Learning ecosystems, mentoring, consulting, an international scale, and products with a strong mission.",
        "risks": "Promises that are too wide, without a simple first door. The client needs a clear and easy first step.",
    },
    7: {
        "positioning": "An expert, structured, reliable brand: it earns deep trust through systems, depth, and proven quality.",
        "monetization": "Complex systems, analysis, deep readings, software, long contracts, and products meant to last for years.",
        "risks": "Language that is too dry and too complex. Translate deep expertise into simple human benefits.",
    },
    8: {
        "positioning": "An innovative brand of what comes next: it stands out by an unusual approach, by technology, and by feeling like fresh air in the market.",
        "monetization": "Software products, intelligent services, Telegram mini apps, creative platforms, and original business models.",
        "risks": "Running ahead of the market without a plain answer to 'why do I need this right now'. The benefit needs simple packaging.",
    },
    9: {
        "positioning": "A deep, fine, soulful brand: it touches hearts and works with meaning, psychology, creativity, and change.",
        "monetization": "Psychology, self-knowledge, art, charitable and humanitarian projects, and authorial services with a soul.",
        "risks": "A blurred commercial model. Write the prices, the value, and the line between free and paid with clarity.",
    },
    11: {
        "positioning": "A rare inspiring brand with a strong emotional pull: people come for sincerity, clarity, and the feeling of being understood.",
        "monetization": "Premium services of self-knowledge, closed clubs, personal readings, and ecosystems built on high trust.",
        "risks": "A high sensitivity to anything false. Insincere advertising drops trust at once. The brand's strength is authenticity.",
    },
    22: {
        "positioning": "An architect brand: it can become a new standard in its field, joining beauty, scale, and lasting use for thousands of people.",
        "monetization": "Large ecosystems, network and international projects, and flagship products with a long influence.",
        "risks": "Perfectionism overloading the start. Launch a strong foundation in stages, rather than waiting for a perfect year.",
    },
    33: {
        "positioning": "A bright mentoring brand: it carries high value, changes the quality of the audience's life, and naturally draws a loyal community.",
        "monetization": "Large learning and transformation platforms, books, and services of support and human development.",
        "risks": "Giving too much away for free at the cost of a stable business. Income is needed in order to scale the benefit.",
    },
}


def apply_brand_english(result: dict, brand_code: int, synergy_code: int | None = None) -> dict:
    card = BRAND.get(brand_code) or BRAND[1]
    result["positioning"] = card["positioning"]
    result["monetization"] = card["monetization"]
    result["risks"] = card["risks"]
    launch = result.get("launch")
    if isinstance(launch, dict) and launch.get("focus"):
        launch["focus"] = TEXT_EN.get(launch["focus"], launch["focus"])
    synergy = result.get("founder_synergy")
    if isinstance(synergy, dict) and synergy_code is not None:
        money = (BRAND.get(synergy_code) or BRAND[1])["monetization"]
        synergy["summary"] = (
            "Where the brand meets the founder's way of earning, the direction is this: "
            f"{money}"
        )
    return result
