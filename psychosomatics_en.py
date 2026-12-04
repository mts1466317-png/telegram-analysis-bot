# -*- coding: utf-8 -*-
"""English body-signals chapter. The Russian module stays the source for the Russian bot."""

from numerology_v2 import reduce_single

DISCLAIMER = (
    "This material is for general understanding. It helps you notice how stress, feelings, "
    "and the body are connected. It does not replace a visit to a doctor."
)

ZONES = {
    1: {
        "zone": "the heart and vessels, the chest, overall tone, and blood pressure",
        "signal": "The body signals with shifts in pressure, a heavy chest, overheating, and a sharp drop of strength after living on empty.",
        "practice": "Moderate cardio, walks in fresh air, breathing practice, and real pauses without a race.",
    },
    2: {
        "zone": "the stomach and digestion, fluid balance, sleep, and the lymph system",
        "signal": "Stress shows up at once in appetite, sleep, puffiness, and a knot in the stomach.",
        "practice": "Warm water, a stable sleep schedule, quiet evening rituals, swimming, and gentle physical contact.",
    },
    3: {
        "zone": "the nerves, breathing, shoulders, hands, and information overload",
        "signal": "Overload brings shallow breathing, fussiness, insomnia from a stream of thoughts, and a clamp in the shoulders.",
        "practice": "A digital pause before sleep, breathing with a longer exhale, a brisk walk, and loosening the neck and hands.",
    },
    4: {
        "zone": "the throat, neck, thyroid, skin, and overall hormonal balance",
        "signal": "Unsaid words and a life without pleasure show up as a scratchy throat, a clamp in the throat, skin reactions, and apathy.",
        "practice": "A warm neck massage, using the voice, beautiful rest, body comfort, and saying what you want out loud.",
    },
    5: {
        "zone": "muscle tone, the head (temples and jaw), inflammation, and immunity",
        "signal": "A held-back impulse and anger go into a clenched jaw, tension headaches, and sudden irritability.",
        "practice": "A strong physical release (sport, boxing, running, strength work), a contrast shower, and relaxing the jaw and forehead.",
    },
    6: {
        "zone": "the liver, metabolism, hips, lower back, and a bodily sense of overload from the scale of tasks",
        "signal": "When meaning is lost, or you try to hold everything, the body answers with heaviness, appetite swings, and a drop in tone.",
        "practice": "Long walks in nature, moderation with food, a change of setting, and a clear, inspiring goal again.",
    },
    7: {
        "zone": "the frame of the body: upper back, neck, shoulders, lower back, joints, and teeth",
        "signal": "The body remembers long tension and holds it as muscle clamps, stiffness, and a sense of weight.",
        "practice": "A regular unloading of the frame: stretching, swimming, calm gym work for the back, massage, and myofascial release.",
    },
    8: {
        "zone": "the autonomic nerves, circulation, the lower legs, and sharp swings of energy and sleep",
        "signal": "In routine and a feeling of being boxed in, the body reacts with inner restlessness, a broken sleep schedule, and sudden tiredness.",
        "practice": "Fresh air, unusual kinds of activity, a change of route, grounding, and alternating the load.",
    },
    9: {
        "zone": "the emotional background, immunity, the feet, deep sleep, and a high sensitivity to the environment",
        "signal": "The body soaks up other people's stress and answers with a foggy head, sleepiness, and tiredness that is hard to explain.",
        "practice": "Quiet, warm salt baths, contact with water and nature, music, and a firm boundary with a toxic circle.",
    },
    11: {
        "zone": "a fine nervous system, sleep, digestion, and an instant bodily reaction to the atmosphere around you",
        "signal": "Overload from contact and from things left unsaid quickly becomes anxious sleep, spasms, and emotional exhaustion.",
        "practice": "Regular pauses in quiet, good sleep, soft breathing, and a limit on information noise.",
    },
    22: {
        "zone": "the neck, shoulders, and hormonal and energy balance under a heavy load of responsibility",
        "signal": "A high bar and control of every detail bring chronic stiffness in the upper body and a loss of taste for rest.",
        "practice": "Delegating, body comfort, massage, beautiful rest, and permission not to be perfect.",
    },
    33: {
        "zone": "the heart, the chest, the nerves, and a general exhaustion from giving too much to other people",
        "signal": "When you give yourself away for too long without refilling, the body switches the energy off so the focus can return to you.",
        "practice": "Time alone, walks, creativity without a goal, and the rule: fill yourself first, then help the world.",
    },
}

TRIGGERS = {
    0: "Attention scattered, with no single clear focus, so energy leaks into empty hesitation.",
    1: "Doubting your right to decide for yourself, or trying to fit someone else's authority.",
    2: "An unsaid hurt, a fear of spoiling the relationship, and a habit of swallowing discomfort in silence.",
    3: "Held-back self-expression: many thoughts and feelings inside, and no way out for them.",
    4: "Agreeing to an uncomfortable compromise, undervaluing your own work, and postponing care for yourself.",
    5: "A held-back action and a postponed step, when you restrain a direct impulse or tolerate a crossed boundary.",
    6: "A gap between high expectations and reality, and trying to explain tiredness instead of resting.",
    7: "A fear of losing control, closing off, and a habit of holding all the tension inside without asking for help.",
    8: "Resisting a change that is already due, and trying to keep an old way of living that has become too tight.",
}


def _gap(soul_urge: int, personality: int) -> str:
    gap = abs(reduce_single(soul_urge) - reduce_single(personality))
    if gap == 0:
        return (
            "Your inner world and the face you show are in a rare agreement. You do not spend much strength on a mask. "
            "Body signals come mostly from a real outside overload, not from an inner conflict."
        )
    if gap <= 3:
        return (
            "There is a noticeable difference between your hidden wishes and the role you show. "
            "While you have energy, this gives flexibility. When you work for a long time against what you want, the body starts to store a hidden tiredness."
        )
    return (
        "There is a strong contrast between what you feel deep down and the composed armor you hold outside. "
        "The body spends a lot of resource holding that image, so you need places where the mask can come off completely."
    )


def _stress(matrix: dict) -> dict:
    will = matrix.get(1, 0)
    energy = matrix.get(2, 0)
    body = matrix.get(4, 0)
    if will >= 3 and energy <= 1:
        return {
            "title": "High tone held up by willpower",
            "text": (
                "Your willpower is clearly ahead of your basic physical energy. You can carry things on character "
                "even when the battery is already at zero. That is where muscle clamps and sudden exhaustion come from."
            ),
            "question": "What am I still carrying on willpower, when it is time to delegate, simplify, or simply sleep?",
        }
    if energy <= 1 and body == 0:
        return {
            "title": "A protective switch-off",
            "text": (
                "Under chronic overload your body does not tolerate it for long. It quietly but firmly lays you down "
                "through a sharp drop of energy, sleepiness, or a cold, so the nerves can rest."
            ),
            "question": "Where did I ignore tiredness this week, and what pause can I give myself right now?",
        }
    if energy >= 2 and body >= 1:
        return {
            "title": "Energy building up with nowhere to go",
            "text": (
                "You have a strong natural store of energy and bodily stamina. If that strength does not find a regular way out "
                "in movement and in work, it stalls and turns into inner restlessness or irritation."
            ),
            "question": "Where will I put my live energy today, so the body feels a pleasant release?",
        }
    return {
        "title": "A wave-like rhythm of energy",
        "text": (
            "How you feel depends directly on the balance of load and recovery. You work well at your own pace, "
            "and you lose tone quickly in chaos and in other people's emergencies."
        ),
        "question": "What pace is comfortable for me today, without matching someone else's hurry?",
    }


def english_report(calc: dict) -> dict:
    body = ZONES.get(calc["physical"], ZONES[1])
    stress = _stress(calc["matrix"])
    trigger = TRIGGERS.get(calc["main_challenge"], TRIGGERS[0])
    return {
        "layer_title": "8. Body signals and a stress map",
        "title": "Body signals and a stress map",
        "disclaimer": DISCLAIMER,
        "cards": [
            {
                "title": f"1. The main body pattern — {stress['title']}",
                "manifestation": f"{_gap(calc['soul_urge'], calc['personality'])} {stress['text']}",
                "risks": "Ignoring the early body signals lets the tension turn into chronic tiredness or clamps.",
                "recommendations": f"The honest question when you are tired: “{stress['question']}”",
            },
            {
                "title": "2. Where the body signals first",
                "manifestation": f"Your key area of attention is {body['zone']}. {body['signal']}",
                "risks": "The habit of pushing through discomfort on the run only strengthens the body's answer.",
                "recommendations": body["practice"],
            },
            {
                "title": "3. The feeling that tightens the body",
                "manifestation": f"Body tension most often starts from one trigger: {trigger}",
                "risks": "Trying to explain a feeling away, or to push it down, leaves it locked in the body.",
                "recommendations": "Notice the trigger in the moment, name the feeling honestly to yourself, and turn it at once into a short physical action or a conversation.",
            },
        ],
    }
