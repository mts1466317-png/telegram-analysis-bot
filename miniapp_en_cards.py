# -*- coding: utf-8 -*-
"""English chapter essays. Keys stay the Russian source text, so the Russian app is unchanged."""

import re

from content_v2_part_a import CONSCIOUSNESS, EXPRESSION
from content_v2_part_b import PERSONALITY, SOUL_URGE
from content_v2_part_c import FINANCE, PARTNERSHIP
from content_v2_part_d import KARMIC_DEBTS, MAIN_CHALLENGE

CONSCIOUSNESS_EN = {
    1: {
        "manifestation": "At the base of your character is a strong inner impulse, will, and the wish to be the author of your own life. You decide quickly and on your own, from a personal sense of where you are going. It matters to you to stand at the center of the work, influence the result, and see the direct trace of what you do.",
        "risks": "Too much pressure on yourself and other people, impatience with a slower pace, and the wish to control everything alone. When you are tired, leadership can turn into dictation, and confidence into stubbornness.",
        "recommendations": "Lead by example and clarity, not by pressure. Learn to hand work over, hear another person's position, and leave yourself room to rest without guilt.",
    },
    2: {
        "manifestation": "Your mind is finely tuned to people, atmosphere, and inner rhythms. Your best decisions come through feeling the situation, an intuitive response, and the emotional background, not through cold calculation. Safety, honesty, and the sense of your own people nearby matter to you.",
        "risks": "Hesitation before an important choice, dependence on other people's moods, and the habit of adjusting at the cost of your own wishes. Inner anxiety can hide behind too much care for others.",
        "recommendations": "Rely on your own rhythm and ask first: what do I want? Build soft but clear personal boundaries, and do not make life-changing decisions when you are emotionally drained.",
    },
    3: {
        "manifestation": "Your mind is quick, flexible, and alive. You catch the point at once, connect scattered facts, and find unusual moves through words and thought. You decide by comparing options, talking, exchanging ideas, and checking common sense. Movement, novelty, and intellectual interest are necessary for you.",
        "risks": "Staying on the surface, scattering yourself across dozens of tasks, and discussing options forever instead of taking one firm step. The mind can overheat from too much information and noise.",
        "recommendations": "Choose one or two main priorities and carry them to a finished result. Make regular quiet time away from information, so you can tell your own thoughts from the background around you.",
    },
    4: {
        "manifestation": "At the center of how you see things are measure, beauty, value, and harmony. You decide through inner taste and a sense of what is truly well made, of good quality, and lastingly pleasant. Reliable relationships, comfort, and a worthy, tangible result matter around you.",
        "risks": "Avoiding sharp corners and uncomfortable talks to keep the surface calm, doubting your own worth, and getting stuck in familiar comfort. The wish to please everyone can get in the way of choosing what you need.",
        "recommendations": "Rely on self-respect and an honest standard of quality. Do not be afraid to say no to what does not match your values. Real harmony starts with staying faithful to yourself.",
    },
    5: {
        "manifestation": "Your mind is the energy of action, courage, and a direct push. You do not like long hesitation: you understand a situation by moving, test ideas quickly in practice, and can light other people with your drive. Obstacles more often mobilize you than stop you.",
        "risks": "Impulsiveness, sharpness in words and actions, and burnout from a constant race and the habit of solving everything in a burst. When there is no worthy goal, the energy can go into irritation or needless arguments.",
        "recommendations": "Put your force into concrete ambitious tasks and into sport. Pause briefly before a sharp answer or step. That turns raw drive into precise, usable power.",
    },
    6: {
        "manifestation": "You look at the world widely, through meaning, scale, perspective, and an inner faith in growth. You decide from a sense of why. It matters to see a large horizon, to be useful, and to take part in what has weight. Generosity, optimism, and the wish to grow sit naturally in you.",
        "risks": "Expectations of people and projects that are too high, promises made on a wave of inspiration that are hard to keep in daily work, and a tendency to lecture or idealize reality.",
        "recommendations": "Join a large plan with simple steps you can check. Keep the inspiration and the generosity, and do not forget real resources, deadlines, and respect for another person's path.",
    },
    7: {
        "manifestation": "Underneath you is a solid inner core, structure, a deep analytical mind, and the wish to get to the real point. You decide not from emotion, but by checking facts, time, and your own experience. You hold a high standard for yourself and for any work you take on.",
        "risks": "Too much control, closedness, skepticism, and harsh self-criticism. Perfectionism can delay the start, and the habit of relying only on yourself can lead to inner coldness and fatigue.",
        "recommendations": "Use systems without rigidity, and give yourself the right to a mistake and a pause. Real maturity includes both discipline and trust in life.",
    },
    8: {
        "manifestation": "Your mind points toward the future. You think in unusual ways, feel change sharply, and can see a solution where other people see a dead end. Inner freedom, an independent view, and the chance to update outdated rules are critical for you.",
        "risks": "Rebellion for its own sake, a sharp break in relationships when you feel pressure, a drift away from ordinary life, and impatience with people who cannot match your pace.",
        "recommendations": "Ground your breakthrough ideas in a clear benefit for people. Use independence not to isolate yourself, but to build newer, more alive, and more honest systems.",
    },
    9: {
        "manifestation": "Your perception is deep, imaginative, and compassionate. You feel hidden layers of reality, people's motives, and the fine meanings behind words. Decisions are born through an intuitive insight and an inner sense of what is true, and that sense rarely fails you.",
        "risks": "Blurred boundaries, a pull toward illusions, a retreat from hard specifics, and a loss of energy from trying to save people who did not ask.",
        "recommendations": "Check intuitive feelings against concrete facts and actions. Protect personal boundaries, and turn your sensitivity into creativity, wisdom, and clear help without self-sacrifice.",
    },
    11: {
        "manifestation": "Your mind has a rare intuitive sensitivity and a fine emotional sense. You can read people's state, trends, and the hidden point of a situation long before they become obvious. Your best decisions come from inner quiet and a clear response.",
        "risks": "High nervous sensitivity, anxiety, overload from other people's emotions, and doubt in your own voice under the pressure of outside logic.",
        "recommendations": "Treat your sensitivity as a precise instrument, not a weakness. Recover regularly in quiet, protect your sleep, and check your insights with calm, practical steps.",
    },
    22: {
        "manifestation": "You join a fine sense of harmony and value with the ability to think at scale and build large, lasting forms. You decide with a long effect in mind. It matters to you to make something beautiful, reliable, and useful to many people.",
        "risks": "High inner tension from the scale of your own standards, fear of not reaching the ideal, and overload from feeling responsible for the quality of everything around you.",
        "recommendations": "Break large plans into clear stages and gather strong partners around you. Living quality is built gradually, without exhausting yourself.",
    },
    33: {
        "manifestation": "Your mind is oriented toward large meanings, inspiration, and mature mentoring. You see the potential for growth in events and people, you can gather others around a high idea, and you pass on knowledge in a way that actually changes a life.",
        "risks": "Disappointment when high ideals meet an imperfect world, emotional burnout from the role of teacher for everyone, and too much idealism.",
        "recommendations": "Share meaning from a full state, not from duty. Join a deep view of life with ordinary practice, and leave room for simple human joys.",
    },
}

EXPRESSION_EN = {
    1: {
        "manifestation": "Your natural talents open where initiative, an author's view, and the ability to start something from nothing are needed. You can take the main role, set the direction, and turn a personal idea into a project of your own.",
        "risks": "Trying to carry everything alone, unwillingness to accept help, and cooling quickly if you have to work for a long time in the shadow of someone else's leadership.",
        "recommendations": "Build a career and projects around personal responsibility and authorship, and gather a team for the operational routine.",
    },
    2: {
        "manifestation": "Your main tool is diplomacy, a fine feel for people, and the ability to build alliances people trust. You work well in partnership, feel the nuances, soften sharp corners, and create an atmosphere of reliability around the work.",
        "risks": "Undervaluing your own contribution, the habit of staying in a supporting role, and dependence on a partner's approval.",
        "recommendations": "Write down your share, your area of responsibility, and your value in any collaboration. Your softness is a strong management resource.",
    },
    3: {
        "manifestation": "Your talents are tied to words, communication, teaching, ideas, and the ability to explain something complex simply and vividly. You find a common language with different people, you can sell a meaning, connect contacts, and bring any project to life.",
        "risks": "Unfinished starts, jumping from one brilliant idea to another, and spending the talent on empty talk.",
        "recommendations": "Pack your ideas into concrete formats — texts, products, talks, services — and carry each launch to the end.",
    },
    4: {
        "manifestation": "You have natural taste, a sense of harmony, and the ability to make things that are truly beautiful, well made, and valuable. Your strength is aesthetics, attention to detail, the ability to build solid partnerships, and raising the standard of everything you touch.",
        "risks": "Pricing your work too low, fear of competition, and getting stuck polishing details forever instead of going out to people.",
        "recommendations": "Bet on quality, reputation, and a worthy price. Your talent earns best where taste and comfort are valued.",
    },
    5: {
        "manifestation": "Your tool is the energy of a breakthrough, courage, speed, and the ability to act when things are uncertain. You show up brilliantly in a crisis, a launch, sales, managing change, and anywhere a living pace is needed.",
        "risks": "Losing interest as soon as a project becomes calm routine, changing course on impulse, and overheating from a pace that is too high.",
        "recommendations": "Use your talent at the start and while something is growing, and hand the steady maintenance to systematic people or tools.",
    },
    6: {
        "manifestation": "Your natural abilities open at scale, in strategy, mentoring, and projects with a large idea. You can see the picture from above, inspire an audience, teach, and lift the work to a higher level of influence.",
        "risks": "A reach that is too wide, with no footing in the details, burnout from wanting to hold everything, and loss of interest in ordinary small things.",
        "recommendations": "Join a strategic view with a clear plan. Your scale works fully when a large idea has a simple way in for people.",
    },
    7: {
        "manifestation": "Your main talent is deep expertise, systems, analysis, and the ability to build reliable structures that last. You can take the most complex subject down to its base and make a solution that will work for years.",
        "risks": "Closing yourself in an expert's tower, not wanting to show the work until it is flawless, and a delivery that is too dry.",
        "recommendations": "Bring your expertise into the world in simple, clear language. Your depth and reliability are a rare and very needed resource.",
    },
    8: {
        "manifestation": "Your talents lie in innovation, unusual thinking, technology, and a bold update of familiar formats. You see trends earlier than others and can build original systems that change the rules.",
        "risks": "Getting ahead of the market without a clear package, quick boredom with template tasks, and resistance to any outside frame.",
        "recommendations": "Translate your original findings into language a user understands. Creative freedom bears the most when it joins a practical benefit.",
    },
    9: {
        "manifestation": "Your natural tools are depth, intuition, imaginative thinking, and the ability to see meaning behind the outer form. You can make products, texts, and ideas that touch people at a fine level, not only a useful function.",
        "risks": "Scattering into abstractions, losing focus without clear deadlines, and making everything too complex at the cost of clarity and practicality.",
        "recommendations": "Join intuition and imagery with structure: first catch the point and the inspiration, then turn them into a clear form and a concrete release.",
    },
    11: {
        "manifestation": "You have a rare talent as an inspirer and a fine carrier of meaning. Through empathy, intuition, and honesty you can feel a living request from an audience and make projects people trust at a deep level.",
        "risks": "Doubt in your own strength, emotional exhaustion from a large flow of contact, and trying to match someone else's rigid standards.",
        "recommendations": "Rely on what is genuine and protect your inner resource. Your best results are born where you are not playing someone else's role, but speaking from depth.",
    },
    22: {
        "manifestation": "Your talent is turning large, beautiful plans into something you can touch. You can join aesthetics, value, and systematic scale, making projects that set a new standard of quality in their field.",
        "risks": "Fear of the scale of your own ideas, overload from perfectionism, and trying to control every small thing yourself.",
        "recommendations": "Think like a builder: set the foundation, trust strong specialists, and bring the plan into being step by step.",
    },
    33: {
        "manifestation": "Your natural gift is passing on deep meaning, gathering people around a constructive idea, and helping them see a wider horizon. You are most fully realized through mentoring, teaching, creativity, and large human or educational projects.",
        "risks": "Feeling an excessive burden of responsibility for other people, burnout from constant giving, and disappointment if the world changes more slowly than you expected.",
        "recommendations": "Fill yourself first, then share the overflow. Your influence is strongest when it is calm, natural, and does not require self-sacrifice.",
    },
}

SOUL_URGE_EN = {
    1: {
        "manifestation": "Deep down you want recognition, freedom of choice, and the feeling that your life belongs only to you. What truly fills you is authorship: creating something of your own, influencing how events go, and seeing that your trace is noticed and valued.",
        "risks": "An inner hurt if you are undervalued, a painful need to prove your importance, or the fear of being like everyone else and dissolving into someone else's rules.",
        "recommendations": "Allow yourself healthy ambition and choose work where you can be the main figure. Rely on an inner sense of dignity, not on outside applause.",
    },
    2: {
        "manifestation": "Your soul looks for warmth, closeness, safety, and honest contact with your people. Real happiness for you is not in loud victories. It is in the feeling of home, trust, a calm rhythm, and emotional harmony.",
        "risks": "Fear of loneliness and rejection, readiness to endure uncomfortable conditions to keep the peace, and a store of unspoken hurts.",
        "recommendations": "Make a careful space around yourself and do not betray your own feelings for someone else's convenience. Choose a circle where you do not have to defend yourself or earn warmth.",
    },
    3: {
        "manifestation": "Inside you lives a hunger for live conversation, new impressions, knowledge, and an ease of being. The soul flowers when you freely exchange ideas, learn something new, travel, and can express yourself without dull limits.",
        "risks": "Quick inner boredom, and flight from deep feelings into endless bustle, talk, or a change of scenery.",
        "recommendations": "Fill life with intellectual interest and creative expression, and still leave time for quiet so you can hear your real wishes.",
    },
    4: {
        "manifestation": "Your soul reaches for beauty, comfort, mutual love, and a full life without rush and chaos. Aesthetics, pleasant sensations, loyal relationships, and the chance to surround yourself with worthy things and people feed you deeply.",
        "risks": "Attachment to outside approval, fear of changes that might disturb familiar comfort, or compromises with yourself for the sake of a pretty picture.",
        "recommendations": "Surround yourself with what genuinely pleases the eye and the heart, and do not postpone the pleasure of living. Choose quality in everything, from daily life to close bonds.",
    },
    5: {
        "manifestation": "Deep down you want drive, bold challenges, an honest win, and the feeling of living energy in your body and your work. It matters to feel that you are moving forward, crossing limits, and living at full power, not watching from the side.",
        "risks": "Inner irritation and a drop in energy when things stall, and a tendency to create an artificial conflict or stress just to feel the taste of life again.",
        "recommendations": "Give the soul a regular outlet through sport, bold goals, travel, and active making. Choose worthy peaks instead of fighting windmills.",
    },
    6: {
        "manifestation": "Your real wish is to live for a large meaning, to keep widening the horizon, and to feel part of something important and constructive. The soul fills when you grow, inspire other people, and see that your path brings a real benefit to the world.",
        "risks": "A feeling of inner emptiness if the large goal disappears, disappointment in people who do not share your ideals, and intolerance of pettiness.",
        "recommendations": "Keep an inspiring direction of growth in front of you, and share your generosity with people who are ready to receive it, without trying to remake the whole world.",
    },
    7: {
        "manifestation": "Deep down you want clarity, order, an inner footing, and real mastery. Understanding how the world is built, respect for your personal space, and confidence in tomorrow calm and fill you.",
        "risks": "Suppressing your own wishes under a layer of duty, fear of looking vulnerable, and the habit of postponing joy until everything is perfect.",
        "recommendations": "Allow yourself not only to work, but to enjoy the path you have already walked. Protect personal boundaries and quiet. Your strength recovers there.",
    },
    8: {
        "manifestation": "What your soul values most is inner freedom, authenticity, and the right to be yourself without someone else's templates. Novelty, unexpected discoveries, people of a similar spirit, and the feeling that many unusual roads are open ahead inspire you.",
        "risks": "Fear of attachment and obligations, the feeling of a cage in any conditions that are too predictable, and a sharp wish to drop everything and start again.",
        "recommendations": "Build life and relationships so that air and room to grow always remain. Real freedom is not in running away. It is in a conscious choice.",
    },
    9: {
        "manifestation": "Deep in your soul lives a pull toward fine harmony, creativity, compassion, and a deep meaning that is almost impossible to say. It matters to feel an invisible bond with the world and to touch art, nature, and honest human stories.",
        "risks": "Longing for a perfect world, disappointment in a rough reality, and withdrawal into dreams or into other people's feelings.",
        "recommendations": "Find earthly forms for your sensitivity, through creativity, music, help, and meaningful projects. Protect your mind from information noise and a toxic circle.",
    },
    11: {
        "manifestation": "At the core of your wishes is a fine, almost unerring contact with the world, a pull toward inspiration, and the wish to make a space of trust and meaning. It is vital that what you do is alive, honest, and truly answers people.",
        "risks": "High inner sensitivity, hidden anxiety, and a quick loss of energy if you have to do empty or false work.",
        "recommendations": "Trust your inner response when you choose projects and people. Protect quiet and emotional hygiene. Your most accurate insights come in calm.",
    },
    22: {
        "manifestation": "Your soul wants to leave a beautiful, solid, and significant trace. What fills you is not only personal comfort, but making large values: projects, spaces, or systems in which people live better and more calmly.",
        "risks": "Inner dissatisfaction if reality lags behind the scale of your dream, and a tendency to take on too heavy a load for the sake of an ideal.",
        "recommendations": "Enjoy each real step toward the large plan, and do not forget simple earthly pleasures today.",
    },
    33: {
        "manifestation": "Deep down you reach for a high love, wisdom, and service through inspiration and knowledge. Real fullness comes when you see that, because of your word, example, or project, other people open their eyes and find faith in themselves.",
        "risks": "Exhaustion from giving too much, trying to save everyone around you, and guilt if you cannot match your own high ideal.",
        "recommendations": "Remember that care for yourself is not selfishness. It is the source of your strength. Share the light calmly and naturally, and leave each person the right to their own pace.",
    },
}

PERSONALITY_EN = {
    1: {
        "manifestation": "From the first meeting you give the impression of a strong, confident, and independent person. Dignity, a direct gaze, and the inner energy of a leader whose opinion people want to hear are felt in how you present yourself.",
        "risks": "To people who do not know you, you can seem too categorical, unreachable, or eager to take all the space around you.",
        "recommendations": "Add a living interest in the other person to the first conversation. Your strength joined with genuine attention makes a disarming impression.",
    },
    2: {
        "manifestation": "People immediately read softness, tact, calm, and a welcoming warmth in you. Near you they relax quickly, feel safe, and move easily into a trusting conversation.",
        "risks": "Your delicacy and politeness can sometimes be mistaken for yielding, or for the absence of a firm position.",
        "recommendations": "Name your conditions and boundaries calmly and clearly from the start. A soft tone with a firm meaning earns deep respect.",
    },
    3: {
        "manifestation": "You give the impression of a light, charming, lively, and witty conversationalist. It is simple and interesting with you: you pick up a subject quickly, you can ease the room, and you leave a feeling of freshness and movement.",
        "risks": "Behind the outer ease and humor, people do not always notice your real depth and the seriousness of your intentions at once.",
        "recommendations": "Support the bright first impression with concrete details and a calm pause. Then charm joins weight immediately.",
    },
    4: {
        "manifestation": "On the outside you are read as a person with taste, a sense of measure, quiet charm, and inner harmony. People are intuitively drawn to your aesthetics, your care for how you appear, and your ability to make a pleasant, comfortable atmosphere.",
        "risks": "People around you may expect constant softness and agreement, and be surprised when you show firmness.",
        "recommendations": "Keep a natural sense of style and dignity, and do not try to match other people's expectations at the cost of your comfort.",
    },
    5: {
        "manifestation": "The first impression of you is energy, decisiveness, directness, and readiness to act. You look like a person who does not spend time on empty words, can take a hit, and can move any task.",
        "risks": "In an unfamiliar company your direct tone and high pace can be read as sharpness or too much pressure.",
        "recommendations": "Slow the pace a little at the start of an acquaintance. Then your natural power is read as confidence, not pressure.",
    },
    6: {
        "manifestation": "You give the impression of an open, generous, large-scale, and inspiring person. Authority, optimism, and a wide view are felt in how you present yourself. People naturally come to you for advice and support.",
        "risks": "Sometimes your confidence and habit of generalizing can seem to others like a light lecture, or a distance from above.",
        "recommendations": "Talk as an equal and listen as carefully as you know how to inspire. That makes your presence truly attractive.",
    },
    7: {
        "manifestation": "People immediately read you as a collected, serious, reliable, and structured person. You inspire trust and a sense of professionalism even before you explain your position in detail.",
        "risks": "People around you can see you as stricter, more reserved, or more closed than you actually are.",
        "recommendations": "Deliberately add warmth, a smile, and openness to how you communicate. That removes the distance at once and strengthens personal attraction.",
    },
    8: {
        "manifestation": "You are remembered at once. Originality, independence, a fresh view, and a light unpredictability are felt in you. People see a person of the future who does not fit a dull frame and thinks wider than the usual.",
        "risks": "To very conservative people your unusualness can seem like distance, or a challenge to their rules.",
        "recommendations": "Do not hide your individuality, and translate unusual thoughts into language the other person understands.",
    },
    9: {
        "manifestation": "Your outer image is wrapped in softness, depth, and a fine, almost magnetic calm. People feel that you see more than you say, and they intuitively trust you with their real thoughts and feelings.",
        "risks": "Because of the outer softness and mystery, people can project their expectations onto you, or treat you as someone to lean on.",
        "recommendations": "Join natural delicacy with clarity in words and agreements, so you stay understandable and protected.",
    },
    11: {
        "manifestation": "In your presence people feel a special sensitivity, depth, and inspiring honesty. You give the impression of a person with a fine inner world, next to whom one wants to speak for real, without a mask.",
        "risks": "An open gaze and sensitivity can attract people who try to lean on you emotionally.",
        "recommendations": "Keep an inner center and calm boundaries. Your strength is a quiet, confident presence.",
    },
    22: {
        "manifestation": "You give the impression of a substantial, large-scale, and at the same time harmonious person. People read in you a rare mix of taste, reliability, and the ability to carry out truly large plans.",
        "risks": "A high bar and a serious image can make it feel hard to come to you with a simple question.",
        "recommendations": "Stay alive and approachable in conversation. Simplicity only underlines your scale.",
    },
    33: {
        "manifestation": "A sense of wisdom, warmth, and a calm inner light comes from you. From the first minutes people feel a mentor and a person with a large heart, next to whom hope and clarity appear.",
        "risks": "People around you may expect flawlessness and a constant readiness to help, forgetting your own needs.",
        "recommendations": "Allow yourself to be an ordinary living person, with your own emotions and tiredness. Honesty is what makes your influence deep.",
    },
}

FINANCE_EN = {
    1: {
        "manifestation": "Your money comes through personal authorship, leadership, a bright presence, and readiness to take responsibility for the result. The flow widens when you do not hide behind someone else, and instead develop your own name, project, or a key management role.",
        "risks": "An income ceiling in roles where you have no right to decide, and impulsive spending for status and to prove your importance.",
        "recommendations": "Earn from your personal name and initiative. Build income so it depends directly on your influence and the value you create, not on a fixed salary.",
    },
    2: {
        "manifestation": "The money flow opens through trust, care for people, strong partnerships, and feeling what clients actually need. Money comes softly and steadily when you work in a comfortable, decent environment and build long relationships.",
        "risks": "Emotional swings around money, anxiety about tomorrow, and the habit of lowering the price from fear of offending someone or losing a client.",
        "recommendations": "Build a financial safety cushion. It calms the inner state at once and opens growth. Work with people who respect your boundaries and value your involvement.",
    },
    3: {
        "manifestation": "Money comes to you through words, connections, information, teaching, marketing, negotiations, and quick intellectual decisions. Your flow likes movement, a variety of sources, and the ability to turn ideas into clear, wanted formats.",
        "risks": "Scattering the budget on small impulsive purchases, chaos in the accounts, and losing money because projects stay unfinished.",
        "recommendations": "Put simple order into the finances and focus on the two or three most profitable channels. Your contacts and your ability to say the meaning clearly are the main money asset.",
    },
    4: {
        "manifestation": "Your money is directly tied to beauty, taste, quality, comfort, and the ability to make tangible value. The flow strengthens through reputation, the look of the product, a high standard of service, and honest alliances that benefit both sides.",
        "risks": "Underpricing, discomfort in naming a worthy price for your work, working for sympathy, or choosing the familiar minimum instead of growth.",
        "recommendations": "Raise the fee together with the quality. Invest in the package, the style, and your own pleasure in life. Your money likes respect for yourself.",
    },
    5: {
        "manifestation": "The money flow switches on through decisive action, courage, speed, competition, and launching new directions. You can earn on breakthroughs, active sales, hard tasks, and anywhere living energy and a fast result are needed.",
        "risks": "Earning in bursts, burnout from a constant race for money, and risky investments made on emotion without a cold check.",
        "recommendations": "Join your drive with basic financial discipline: move part of what a burst earns straight into a calm reserve or systematic assets.",
    },
    6: {
        "manifestation": "Large money comes to you through scale, expertise, mentoring, strategy, and projects with a big, understandable mission. Your flow grows when you think widely, teach, gather an audience, and do not pinch yourself over small things.",
        "risks": "Spending wider than current means on a wave of optimism, underestimating small expenses, and waiting for a big win instead of systematic growth.",
        "recommendations": "Scale what has already proved its benefit. Join generosity and a large reach with sober financial planning.",
    },
    7: {
        "manifestation": "Your financial foundation is built through a system, deep expertise, discipline, and work over a long time. Money comes reliably and steadily when you make lasting products, automate processes, and rely on strategies that have been tested.",
        "risks": "Fear of not having enough, saving too hard on yourself, the feeling that money comes only through heavy labor, and slowness with new chances.",
        "recommendations": "Build assets that work for you over time, and allow yourself to spend money on joy and recovery, not only on what you must.",
    },
    8: {
        "manifestation": "Money comes to you by unusual paths: technology, innovation, original business models, trends, and freedom of format. Your income grows sharply when you step outside templates and offer the market a fresh, current solution.",
        "risks": "Unstable income from sharp changes of course, unwillingness to do dull financial bookkeeping, and resistance to rules that have been tested.",
        "recommendations": "Join new ideas with a simple, clear way of earning. Automate the accounts so freedom does not turn into chaos.",
    },
    9: {
        "manifestation": "Your money flow opens through creativity, depth, intuition, psychology, art, and an honest benefit for people. Money comes naturally when you do not chase it directly, and instead put your soul into meaningful work.",
        "risks": "Fog in money agreements, difficulty taking a worthy fee for fine or creative work, and money leaking into rescue.",
        "recommendations": "Write the terms, prices, and boundaries of the work clearly. Money is an honest exchange for the depth you give.",
    },
    11: {
        "manifestation": "Your income is directly tied to your inner state, strong partnerships, trust, and the ability to feel what people actually need. Large money comes through alliances, care for the user, and a “living”, honest product.",
        "risks": "Emotional swings around income, underpricing, burnout from trying to save every client, or working inside a cold, soulless system.",
        "recommendations": "Earn from depth and empathy through a systematic product: services, subscriptions, reviews. Protect your inner resource. A calm, clear state directly scales your income.",
    },
    22: {
        "manifestation": "You have the potential to build a large, beautiful, and stable financial foundation. Money comes through large projects, a high standard of quality, strong partnerships, and systems that benefit thousands of people.",
        "risks": "Inner tension from a bar that is too high, postponing earning until things look perfect, and overload from personal responsibility.",
        "recommendations": "Launch projects in stages, rely on a team, and value your work by the scale of the value you create, not by the hours spent.",
    },
    33: {
        "manifestation": "Your money flow is directly tied to influence, inspiration, education, and passing on deep meaning. Money comes in abundance when you scale your experience through courses, books, ecosystems, and projects that change the quality of people's lives.",
        "risks": "The feeling that what is spiritual and useful should be free, and burnout from giving help at your own expense.",
        "recommendations": "Treat income as fuel for your scale. The more stable your finances, the more people you can help.",
    },
}

PARTNERSHIP_EN = {
    1: {
        "manifestation": "In a relationship, honest admiration, respect for your individuality, and the feeling of a bright, living union of two strong people matter to you. You can be a generous, reliable, and inspiring partner, next to whom a person wants to grow.",
        "risks": "A fight for leadership inside the pair, self-centeredness, or a loss of interest if the partner dissolves completely into you.",
        "recommendations": "Choose a person equal in strength of spirit and leave room for both of you to be bright. In a mature union, people win together, not over each other.",
    },
    2: {
        "manifestation": "For you, closeness is a quiet harbor, tenderness, deep trust, and the feeling of being understood from half a word. You can make a remarkably warm, caring space in which a partner feels truly loved and protected.",
        "risks": "Merging, taking offense without a direct conversation, fear of conflict, and expecting the partner to guess your feelings.",
        "recommendations": "Speak about your wishes and boundaries directly and softly. Keep your own footing, so care comes from abundance, not from fear of loss.",
    },
    3: {
        "manifestation": "Your union rests on a living dialogue, a sense of humor, shared interests, and ease of conversation. It is critical that it is interesting to talk about everything with a partner, to open new places, and not get stuck in boredom.",
        "risks": "Staying on the surface in hard moments, leaving a serious emotional talk for a joke, or interest fading quickly in sameness.",
        "recommendations": "Add depth and presence to the relationship, and do not be afraid of quiet and honest talks about feelings.",
    },
    4: {
        "manifestation": "In a relationship you value beauty, loyalty, sensuality, mutual care, and a calm harmony in daily life. You can love deeply and beautifully, make a home feel warm, and build a solid, worthy union for many years.",
        "risks": "Staying silent about dissatisfaction for the sake of an outer peace, too much attachment to a familiar way of life, or expectations of romance that are too high.",
        "recommendations": "Discuss important questions in time. Real harmony is built on honesty, not on the absence of disagreement.",
    },
    5: {
        "manifestation": "Your relationships are full of passion, honesty, living energy, and movement. You need a partner with whom there is a spark, an honest talk without hints, shared goals, and a feeling of moving forward.",
        "risks": "A quick temper, sharp words in a quarrel, the wish to push your rightness through, or boredom as soon as the emotional heat drops.",
        "recommendations": "Direct the passion into shared adventures and common goals. In a conflict, remember that the person opposite is your ally, not your rival.",
    },
    6: {
        "manifestation": "For you, a relationship is a union of people joined by shared values, meanings, and the wish to grow. You are generous with support and faith in a partner, and you can inspire a close person toward large steps.",
        "risks": "Idealizing the partner at the start, disappointment in ordinary small things, or an involuntary position of the older and wiser one.",
        "recommendations": "Love the real living person, not an ideal image, and treat simple daily signs of attention with care.",
    },
    7: {
        "manifestation": "In love you value depth, loyalty, reliability, and mature responsibility. You do not spend yourself on passing ties. If you choose a person, you are ready to build a solid foundation with them, tested by time.",
        "risks": "Emotional reserve, fear of opening up and showing vulnerability, and being too demanding of yourself and the partner.",
        "recommendations": "Allow yourself to show tenderness and warmth openly, not only through deeds and care for the future.",
    },
    8: {
        "manifestation": "In a relationship, freedom, honesty, a living interest, and the feeling of a union of equals are critical for you. Closeness rests on shared ideas, growth, friendship, and respect for personal space, not on rigid rules and control.",
        "risks": "Pulling away sharply when you feel pressure or routine, and fear of losing autonomy inside a deep attachment.",
        "recommendations": "Build the union through honest agreements, keep personal boundaries and shared points of novelty, and do not confuse freedom with emotional coldness.",
    },
    9: {
        "manifestation": "You look for a deep soul bond, a fine understanding without words, tenderness, and a kinship of spirit. In love you are capable of remarkable acceptance, sensitivity, and compassion, making an almost magical atmosphere around the pair.",
        "risks": "Illusions, choosing a partner you want to save or fix, blurred personal boundaries, and a store of quiet fatigue.",
        "recommendations": "Look at the partner clearly and soberly from the start, protect your own boundaries, and choose mutual care instead of sacrifice.",
    },
    11: {
        "manifestation": "Your union is a space of deep emotional resonance, intuitive understanding, and honest closeness without masks. Next to your person you flower, and you can make a relationship that feeds and inspires both of you.",
        "risks": "A sharp reaction to any falseness or coldness, and a tendency to take the partner's mood too close to the heart.",
        "recommendations": "Choose an emotionally mature, honest partner, and check in with words regularly so you do not invent extra meaning in the quiet.",
    },
    22: {
        "manifestation": "You can build a truly beautiful, solid, and large-scale union: not only romance, but a strong partnership for life and for large shared work. Aesthetics, mutual respect, reliability, and a shared view of the future matter to you.",
        "risks": "High expectations of the partner, the wish to organize everything perfectly, and forgetting the spontaneous lightness of feeling.",
        "recommendations": "Leave room in the relationship for play, tenderness, and imperfection. Those are what make a solid union truly alive.",
    },
    33: {
        "manifestation": "In a relationship you carry a large heart, wisdom, warmth, and the ability to support a close person without conditions. Your ideal is a union filled with light, meaning, mutual respect, and a constructive influence on the world around you.",
        "risks": "Dissolving into the partner's needs, and the position of rescuer or teacher instead of an equal, living closeness.",
        "recommendations": "Allow yourself not only to give, but to receive care, staying an equal, living, and vulnerable person in the pair.",
    },
}

KARMIC_DEBTS_EN = {
    13: {
        "manifestation": "Your path holds a lesson of honest, systematic making. Life teaches you not to look for a short way around, but to build a solid result step by step. When you put discipline and attention into the details, the most reliable doors open.",
        "risks": "The temptation to drop the work halfway, to lose patience in the routine, or to shift responsibility onto circumstances.",
        "recommendations": "Carry the key projects to the finish, respect gradual growth, and treat order as a support, not a limit.",
    },
    14: {
        "manifestation": "Your deep lesson is tied to freedom and measure. Life checks whether you can use your talents, changes, and chances consciously, without losing your inner center.",
        "risks": "Extremes, sharp swings of mood and decisions, and flight from obligations into a constant change of impressions.",
        "recommendations": "Develop an inner measure and loyalty to the course you chose. Real freedom is born from self-possession, not from chaos.",
    },
    16: {
        "manifestation": "Your fate holds a code of honest renewal. From time to time life tests everything artificial: false supports, outdated roles, and constructions of ego, in order to lead you to genuine wisdom and inner freedom.",
        "risks": "Clinging to old plans, a painful reaction to criticism, and trying to hold control where it is time to let go and rebuild.",
        "recommendations": "Read any change not as a loss, but as a cleaning of the foundation. Honesty with yourself, and readiness to update the strategy, make you hard to shake.",
    },
    19: {
        "manifestation": "Your deep lesson is to join personal strength and independence with honest respect for other people. Life leads you toward mature leadership, where a win is not taken at someone else's expense, but made through creation and mutual benefit.",
        "risks": "Stubbornness, unwillingness to accept help and advice, and a feeling of loneliness at the top.",
        "recommendations": "Open yourself to an equal partnership. The ability to ask for and receive support is a sign of real strength.",
    },
    0: {
        "manifestation": "Your path goes without heavy, repeating knots from the past. You have a clean page and a high degree of freedom in choosing your own story.",
        "risks": "The feeling that everything comes easily enough can relax you and lower the motivation for deep, systematic work on yourself.",
        "recommendations": "Set worthy goals on purpose, and use your freedom to make projects that truly matter.",
    },
}

MAIN_CHALLENGE_EN = {
    0: {
        "manifestation": "Your main challenge is freedom of choice. Different paths are open in front of you, and the main task is to decide consciously where to direct your strength.",
        "risks": "Wavering and scattering energy because there are too many options.",
        "recommendations": "Choose the main focus yourself and test it with real steps.",
    },
    1: {
        "manifestation": "Your main challenge is to learn to rely on yourself, to state your position calmly, and not to wait for someone else's permission to act.",
        "risks": "Doubt in your own importance, or, the other way, a sharp need to prove you are right.",
        "recommendations": "Practice calm confidence: decide yourself first, then discuss the details.",
    },
    2: {
        "manifestation": "Your main challenge is to build a healthy balance between sensitivity to people and loyalty to your own boundaries.",
        "risks": "High vulnerability, dependence on someone else's mood, and unspoken hurts.",
        "recommendations": "Learn to speak about your feelings directly, and do not take other people's emotions as being about you.",
    },
    3: {
        "manifestation": "Your main challenge is to get past inner stiffness and learn to express your ideas in the world freely, clearly, and brightly.",
        "risks": "Self-criticism, fear of judgment, or scattering your strength on empty bustle.",
        "recommendations": "Share your thoughts and creative work regularly, without waiting for the perfect moment.",
    },
    4: {
        "manifestation": "Your main challenge is to learn to value your work, to build a harmonious order, and not to agree to less for the sake of outer calm.",
        "risks": "Undervaluing your own worth, fear of change, and getting stuck in an uncomfortable compromise.",
        "recommendations": "Rely on self-respect, quality, and honest agreements in every area of life.",
    },
    5: {
        "manifestation": "Your main challenge is to learn to turn deep analysis into a decisive, timely action, and to defend personal boundaries calmly.",
        "risks": "Getting stuck at the preparation stage, waiting for the perfect moment, or flashes of impatience when something is in the way.",
        "recommendations": "Act in short sprints, release working versions quickly, and protect boundaries calmly but firmly.",
    },
    6: {
        "manifestation": "Your main challenge is to join high ideals with reality, without falling into disappointment and without trying to fix everyone around you.",
        "risks": "Expectations of yourself and close people that are too high, and fatigue from the role of the correct and wise one.",
        "recommendations": "Accept the imperfection of life and people with warmth, and focus on what is really in your hands.",
    },
    7: {
        "manifestation": "Your main challenge is to get past inner closedness and distrust, and to learn to join the depth of analysis with a living contact with the world.",
        "risks": "Withdrawal into isolation, skepticism, and being too strict with yourself.",
        "recommendations": "Open to people step by step, and remember that vulnerability is part of real strength.",
    },
    8: {
        "manifestation": "Your main challenge is to make friends with change and scale, without fearing to update outdated rules and to step to a new level of freedom.",
        "risks": "Resistance to the new, or a chaotic rebellion with no footing in a result.",
        "recommendations": "Use change as a place to grow, and try unusual solutions with courage.",
    },
}


def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").strip())


def _bodies() -> dict:
    pairs = (
        (CONSCIOUSNESS, CONSCIOUSNESS_EN),
        (EXPRESSION, EXPRESSION_EN),
        (SOUL_URGE, SOUL_URGE_EN),
        (PERSONALITY, PERSONALITY_EN),
        (FINANCE, FINANCE_EN),
        (PARTNERSHIP, PARTNERSHIP_EN),
        (KARMIC_DEBTS, KARMIC_DEBTS_EN),
        (MAIN_CHALLENGE, MAIN_CHALLENGE_EN),
    )
    out = {}
    for source, translated in pairs:
        for key, item in source.items():
            for field, text in item.items():
                if isinstance(text, str) and text.strip():
                    out[_norm(text)] = translated[key][field]
    return out


CARD_BODIES = _bodies()
