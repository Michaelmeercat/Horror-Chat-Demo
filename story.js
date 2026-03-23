// ============================================================
// STORY ENGINE - Branching narrative (EXPANDED + INTERACTIVE)
// Group chat: Michael (player), Alex, Caedmon, Eli
// A stranger joins the chat and knows everything about them.
//
// YOUR CHOICES MATTER:
// - Sharing personal info → hacker uses it against you later
// - Protecting friends → unlocks good ending + friends trust you
// - Confronting hacker → different hacker responses, fight ending
// - Staying calm vs panicking → changes group dynamic
// - Telling eli to check cat vs call mom → changes Act 4 scene
// - Trying to leave → hacker blocks you, worse outcomes
//
// BRANCHING PATHS:
// Act 1 has 2 paths after gaming_talk (shared gf info or not)
// Act 3 branches based on confrontation level
// Act 4 has 2 paths for eli (check cat vs call mom)
// Act 4 has branch for michael (shared info or not)
// Act 5 has 3 endings based on accumulated choices
// ============================================================

const PHASES = {
    NORMAL: 'normal',
    UNEASY: 'uneasy',
    CREEPY: 'creepy',
    EVIL: 'evil',
    FINALE: 'finale'
};

// Story flags - these track what the player has done
const flags = {
    stayed_calm: false,
    suggested_police: false,
    protected_eli: false,
    protected_alex: false,
    protected_caedmon: false,
    confronted_hacker: false,
    kept_group_together: false,
    told_eli_check_cat: false,
    shared_personal_info: false,
    told_about_girlfriend: false,
    defended_friend: false,
    hacker_referenced_notepad: false,
    hacker_referenced_photos: false,
    tried_to_leave: false,
    blamed_caedmon: false,
    told_hacker_to_prove_it: false,
    eli_called_mom: false,
    alex_left_chat: false,
};

// Hacker's display name (can change during story)
let hackerDisplayName = 'guest_0';

// ============================================================
// STORY NODES
// ============================================================
const storyNodes = {

    // =====================================
    // ACT 1: THE SQUAD
    // =====================================

    intro: {
        phase: PHASES.NORMAL,
        messages: [
            { sender: 'system', text: 'You signed into ChatterBox Messenger.' },
            { sender: 'system', text: 'Group Chat: "the boys" — 3 members online', delay: 1500 },
        ],
        next: 'michael_returns',
        autoAdvanceDelay: 2500,
    },

    michael_returns: {
        phase: PHASES.NORMAL,
        messages: [
            { sender: 'alex', text: "wait", delay: 1800 },
            { sender: 'alex', text: "is that michael", delay: 1200 },
            { sender: 'caedmon', text: "BRO", delay: 800 },
            { sender: 'caedmon', text: "HE LIVES", delay: 800 },
            { sender: 'eli', text: "MICHAEL omg hi 😭", delay: 1500 },
            { sender: 'caedmon', text: "bro really said lemme ignore the boys for a month straight", delay: 2000 },
            { sender: 'alex', text: "let me guess. with the girlfriend again", delay: 1800 },
            { sender: 'eli', text: "leave him alone he's in love 😂", delay: 1500 },
            { sender: 'caedmon', text: "love is temporary the boys are forever", delay: 1500 },
            { sender: 'alex', text: "that's the smartest thing you've ever said caedmon", delay: 1800 },
        ],
        choices: [
            // Choice 1: Shares personal info about girlfriend → hacker uses this later
            { text: "okay I'm sorry 😂 she's been wanting to hang out every day I couldn't say no", next: 'roast_session_gf', setFlag: 'told_about_girlfriend' },
            // Choice 2: Roasts caedmon → fun but no flag
            { text: "caedmon you couldn't get a girl if your life depended on it", next: 'roast_session' },
            // Choice 3: Wholesome → builds group trust
            { text: "I missed yall fr. this gc is the only thing keeping me sane", next: 'roast_session', setFlag: 'kept_group_together' },
        ],
    },

    // BRANCH: Player mentioned girlfriend → friends tease about it more (hacker uses this later)
    roast_session_gf: {
        phase: PHASES.NORMAL,
        messages: [
            { sender: 'caedmon', text: "every day?? EVERY DAY??", delay: 1500 },
            { sender: 'caedmon', text: "bro is down catastrophically", delay: 1500 },
            { sender: 'alex', text: "whats her name again", delay: 1500 },
            { sender: 'eli', text: "don't interrogate him 😂", delay: 1500 },
            { sender: 'caedmon', text: "no no let him cook. whats her name michael. we need to know who stole our boy", delay: 2500 },
            { sender: 'alex', text: "caedmon you are down horrendous rn", delay: 1800 },
            { sender: 'caedmon', text: "I AM JUST CURIOUS", delay: 1000 },
            { sender: 'caedmon', text: "well alex got a 98 on his calc test btw", delay: 2000 },
            { sender: 'alex', text: "99*", delay: 1000 },
            { sender: 'caedmon', text: "SEE he's still correcting people about it", delay: 1800 },
            { sender: 'eli', text: "😭😭", delay: 1000 },
            { sender: 'caedmon', text: "alex you are 17 years old hanging out with 15 year olds on chatterbox on a friday night", delay: 2500 },
            { sender: 'alex', text: "at least I can reach the top shelf", delay: 1500 },
            { sender: 'caedmon', text: "I AM 5'4", delay: 800 },
            { sender: 'eli', text: "you are 5'2 caedmon", delay: 1500 },
            { sender: 'caedmon', text: "ELI I TRUSTED YOU", delay: 1000 },
            { sender: 'alex', text: "shouldn't you be reporting to netanyahu rn", delay: 1800 },
            { sender: 'caedmon', text: "I DO NOT WORK FOR THE IDF", delay: 1200 },
            { sender: 'eli', text: "that's exactly what an IDF agent would say", delay: 1500 },
            { sender: 'caedmon', text: "I HATE ALL OF YOU", delay: 1000 },
        ],
        choices: [
            { text: "caedmon really out here serving benjamin netanyahu and denying it 💀", next: 'eli_lebron' },
            { text: "yo leave my boy caedmon alone he's been through enough 😂", next: 'eli_lebron', setFlag: 'defended_friend' },
            { text: "I forgot how funny this gc is bro I should get on more", next: 'eli_lebron' },
        ],
    },

    // BRANCH: Player didn't mention girlfriend
    roast_session: {
        phase: PHASES.NORMAL,
        messages: [
            { sender: 'caedmon', text: "you missed nothing bro", delay: 1500 },
            { sender: 'caedmon', text: "well alex got a 98 on his calc test and wouldn't shut up about it for 3 days", delay: 2200 },
            { sender: 'alex', text: "it was a 99 actually", delay: 1200 },
            { sender: 'caedmon', text: "SEE", delay: 800 },
            { sender: 'eli', text: "😭😭", delay: 1000 },
            { sender: 'caedmon', text: "alex you are 17 years old hanging out with 15 year olds on chatterbox on a friday night", delay: 2500 },
            { sender: 'caedmon', text: "you are not the flex you think you are", delay: 1800 },
            { sender: 'alex', text: "at least I can reach the top shelf", delay: 1500 },
            { sender: 'caedmon', text: "I AM 5'4", delay: 800 },
            { sender: 'eli', text: "you are 5'2 caedmon", delay: 1500 },
            { sender: 'caedmon', text: "ELI I TRUSTED YOU", delay: 1000 },
            { sender: 'alex', text: "shouldn't you be reporting to netanyahu rn", delay: 1800 },
            { sender: 'caedmon', text: "I DO NOT WORK FOR THE IDF", delay: 1200 },
            { sender: 'eli', text: "that's exactly what an IDF agent would say", delay: 1500 },
            { sender: 'caedmon', text: "I HATE ALL OF YOU", delay: 1000 },
        ],
        choices: [
            { text: "caedmon really out here serving benjamin netanyahu and denying it 💀", next: 'eli_lebron' },
            { text: "yo leave my boy caedmon alone he's been through enough 😂", next: 'eli_lebron', setFlag: 'defended_friend' },
            { text: "I forgot how funny this gc is bro I should get on more", next: 'eli_lebron' },
        ],
    },

    eli_lebron: {
        phase: PHASES.NORMAL,
        messages: [
            { sender: 'eli', text: "LMAO ok hold on lebron just jumped on my keyboard", delay: 2200 },
            { sender: 'eli', text: "she literally walked across my laptop", delay: 1800 },
            { sender: 'caedmon', text: "eli your cat is named lebron", delay: 1500 },
            { sender: 'caedmon', text: "that is the funniest thing about you", delay: 1500 },
            { sender: 'eli', text: "she IS a king bro idc", delay: 1500 },
            { sender: 'alex', text: "she's literally an orange and white cat", delay: 1800 },
            { sender: 'eli', text: "she has the mentality of a champion", delay: 1500 },
            { sender: 'caedmon', text: "bro she eats bugs off the floor", delay: 1800 },
            { sender: 'eli', text: "PROTEIN", delay: 800 },
            { sender: 'eli', text: "she's sitting by my window rn looking all majestic", delay: 2000 },
            { sender: 'eli', text: "hold on lemme take a pic", delay: 1500 },
            { sender: 'alex', text: "we do not need another lebron pic eli 😂", delay: 1800 },
            { sender: 'eli', text: "too late. sent it to the gc last week. scroll up", delay: 2000 },
            { sender: 'caedmon', text: "we know what your cat looks like eli", delay: 1500 },
        ],
        choices: [
            // Choice matters: sharing personal details the hacker can reference
            { text: "lebron is unironically the best thing about this gc", next: 'gaming_talk' },
            // This choice gets referenced later when hacker threatens lebron
            { text: "eli if anything ever happened to lebron I think you would actually lose it", next: 'gaming_talk', setFlag: 'shared_personal_info' },
            { text: "bro I haven't met lebron yet when am I coming to visit", next: 'gaming_talk' },
        ],
    },

    gaming_talk: {
        phase: PHASES.NORMAL,
        messages: [
            { sender: 'caedmon', text: "yo michael you still play fortnite or did your girl make you delete it", delay: 2200 },
            { sender: 'alex', text: "💀", delay: 800 },
            { sender: 'eli', text: "caedmon 😭", delay: 1000 },
            { sender: 'caedmon', text: "im being serious bro last time we played you said she was getting mad", delay: 2200 },
            { sender: 'alex', text: "thats actually crazy if she made you stop gaming", delay: 2000 },
            { sender: 'eli', text: "nah michael wouldn't do that", delay: 1500 },
            { sender: 'eli', text: "...right?", delay: 1200 },
            { sender: 'caedmon', text: "if a girl ever told me to stop gaming I would simply become single again", delay: 2500 },
            { sender: 'alex', text: "caedmon you ARE single", delay: 1200 },
            { sender: 'caedmon', text: "BY CHOICE", delay: 800 },
            { sender: 'eli', text: "sure buddy", delay: 1000 },
        ],
        choices: [
            // MORE personal info shared = worse later
            { text: "nah she's cool with it. we actually game together sometimes at her place on weekends", next: 'birthday_plans', setFlag: 'shared_personal_info' },
            { text: "nah I still play I've just been busy. we need to run squads again fr", next: 'birthday_plans', setFlag: 'kept_group_together' },
            { text: "caedmon the only thing you run is your mouth bro", next: 'birthday_plans' },
        ],
    },

    birthday_plans: {
        phase: PHASES.NORMAL,
        messages: [
            { sender: 'eli', text: "ok but real talk", delay: 1800 },
            { sender: 'eli', text: "alex's birthday is coming up", delay: 1500 },
            { sender: 'eli', text: "april 5th right?", delay: 1200 },
            { sender: 'alex', text: "yep", delay: 1000 },
            { sender: 'alex', text: "the big 18", delay: 1200 },
            { sender: 'caedmon', text: "bro is about to be a legal adult and still hangs out with us", delay: 2000 },
            { sender: 'alex', text: "you guys are literally my only friends", delay: 1800 },
            { sender: 'caedmon', text: "thats actually sad alex", delay: 1200 },
            { sender: 'eli', text: "caedmon 😭", delay: 1000 },
            { sender: 'alex', text: "I didn't mean it like— whatever", delay: 1500 },
            { sender: 'eli', text: "we should do something for it tho fr! like all hop on and game or something", delay: 2200 },
            { sender: 'alex', text: "evelyn keeps asking when you guys are coming over btw", delay: 2000 },
            { sender: 'alex', text: "she thinks caedmon is funny for some reason", delay: 1800 },
            { sender: 'caedmon', text: "because I AM funny", delay: 1000 },
            { sender: 'caedmon', text: "how old is she now like 8?", delay: 1500 },
            { sender: 'alex', text: "she's 10 and she would destroy you in an argument", delay: 2000 },
            { sender: 'eli', text: "she literally cooked you last time on FaceTime caedmon", delay: 2000 },
            { sender: 'caedmon', text: "SHE DID NOT COOK ME", delay: 1000 },
            { sender: 'alex', text: "she called you a sentient fire hydrant and you had no comeback", delay: 2500 },
            { sender: 'caedmon', text: "...", delay: 1500 },
            { sender: 'caedmon', text: "I was being nice because she's 10", delay: 1800 },
        ],
        choices: [
            { text: "we're definitely doing something for your birthday alex. 18 is huge bro", next: 'late_night_vibes' },
            // Defending friends matters — builds trust
            { text: "evelyn is genuinely funnier than all of us combined ngl", next: 'late_night_vibes', setFlag: 'defended_friend' },
            // Sharing info — hacker references this
            { text: "yo I just realized me and caedmon have known each other for like 5 years now. since I moved to VA in 5th grade", next: 'late_night_vibes', setFlag: 'shared_personal_info' },
        ],
    },

    late_night_vibes: {
        phase: PHASES.NORMAL,
        messages: [
            { sender: 'alex', text: "yo what time is it for everyone", delay: 1800 },
            { sender: 'caedmon', text: "11:47", delay: 1200 },
            { sender: 'eli', text: "same. 11:47", delay: 1200 },
            { sender: 'alex', text: "we're in the same time zone caedmon 💀", delay: 1800 },
            { sender: 'caedmon', text: "oh right", delay: 1000 },
            { sender: 'caedmon', text: "my adhd said answer anyway", delay: 1500 },
            { sender: 'eli', text: "my mom thinks im asleep btw. if i randomly stop typing she walked in", delay: 2200 },
            { sender: 'caedmon', text: "same my parents think im asleep lmao", delay: 1800 },
            { sender: 'alex', text: "im basically nocturnal at this point", delay: 1800 },
            { sender: 'eli', text: "that's not healthy alex", delay: 1200 },
            { sender: 'alex', text: "neither is naming your cat lebron but here we are", delay: 2000 },
            { sender: 'eli', text: "HEY", delay: 800 },
            { sender: 'caedmon', text: "you know what I just realized. we've had this gc for 2 years and we've never had a stranger join", delay: 2800 },
            { sender: 'caedmon', text: "like its always just been us 4", delay: 1800 },
            { sender: 'alex', text: "thats because I set it to private when I made it", delay: 2000 },
            { sender: 'eli', text: "the boys are sacred", delay: 1200 },
        ],
        choices: [
            { text: "honestly this gc is the best thing in my life rn no cap. I love yall fr", next: 'stranger_joins', setFlag: 'kept_group_together' },
            // Sharing personal schedule info
            { text: "it's almost midnight and I have school tomorrow but this gc is more important 😂", next: 'stranger_joins', setFlag: 'shared_personal_info' },
            { text: "bro I'm not even tired. late night gc hits different", next: 'stranger_joins' },
        ],
    },

    // =====================================
    // ACT 2: THE STRANGER
    // =====================================

    stranger_joins: {
        phase: PHASES.NORMAL,
        messages: [
            { sender: 'caedmon', text: "fr tho this is nice", delay: 1800 },
            { sender: 'caedmon', text: "just vibing with the boys on a friday ni—", delay: 2000 },
            { sender: 'system', text: 'guest_0 has joined the chat.', delay: 2000 },
            { sender: 'caedmon', text: "uh", delay: 1500 },
            { sender: 'caedmon', text: "what", delay: 1000 },
        ],
        onEnter: () => {
            if (typeof Game !== 'undefined') {
                Game.showHackerMember();
            }
        },
        next: 'stranger_speaks',
        autoAdvanceDelay: 3000,
    },

    stranger_speaks: {
        phase: PHASES.UNEASY,
        effects: ['subtleGlitch', 'anxiety', 'dread'],
        messages: [
            { sender: 'alex', text: "uh", delay: 1500 },
            { sender: 'alex', text: "did one of you invite someone", delay: 1800 },
            { sender: 'eli', text: "not me", delay: 1200 },
            { sender: 'caedmon', text: "nah", delay: 800 },
            { sender: 'caedmon', text: "yo whoever you are get out of our gc", delay: 1800 },
            { sender: 'eli', text: "how did they even get in here? alex said it was private", delay: 2200 },
            { sender: 'alex', text: "it IS private. you literally need an invite link", delay: 2000 },
            { sender: 'hacker', text: "hello.", delay: 3000 },
            { sender: 'caedmon', text: "lmao what", delay: 1200 },
            { sender: 'hacker', text: "don't mind me.", delay: 2500 },
            { sender: 'hacker', text: "just listening.", delay: 2000 },
            { sender: 'caedmon', text: "bro what 💀", delay: 1500 },
            { sender: 'caedmon', text: "get out weirdo", delay: 1200 },
        ],
        choices: [
            // Confronting → hacker responds more aggressively
            { text: "yo who are you?? nobody invited you", next: 'hacker_names_aggressive', setFlag: 'confronted_hacker' },
            // Calm → hacker is more subtle
            { text: "guys just ignore them it's probably a bot or something", next: 'hacker_names', setFlag: 'stayed_calm' },
            // Trying to leave → hacker blocks it
            { text: "let's all just leave and make a new gc", next: 'hacker_cant_leave', setFlag: 'tried_to_leave' },
        ],
    },

    // BRANCH: Player tried to leave → hacker won't let them
    hacker_cant_leave: {
        phase: PHASES.UNEASY,
        effects: ['screenFlicker', 'subtleGlitch', 'whisper'],
        messages: [
            { sender: 'alex', text: "yeah good idea. everyone leave", delay: 1500 },
            { sender: 'caedmon', text: "bet. im out", delay: 1200 },
            { sender: 'caedmon', text: "uh", delay: 2000 },
            { sender: 'caedmon', text: "the leave button isn't working", delay: 2000 },
            { sender: 'alex', text: "what", delay: 1000 },
            { sender: 'eli', text: "mine isn't working either", delay: 1800 },
            { sender: 'alex', text: "same here. what the hell", delay: 1800 },
            { sender: 'hacker', text: "leaving so soon?", delay: 2500 },
            { sender: 'hacker', text: "we just started.", delay: 2000 },
            { sender: 'caedmon', text: "BRO WHAT", delay: 1200 },
            { sender: 'caedmon', text: "DID THEY JUST LOCK US IN THE CHAT??", delay: 1800 },
            { sender: 'eli', text: "thats not possible... right?", delay: 1800 },
            { sender: 'hacker', text: "lots of things aren't possible.", delay: 2500 },
            { sender: 'hacker', text: "and yet.", delay: 2000 },
            { sender: 'hacker', text: "here i am.", delay: 2000 },
            { sender: 'alex', text: "ok this is actually creepy", delay: 1500 },
            { sender: 'hacker', text: "let me introduce myself properly.", delay: 2500 },
            { sender: 'hacker', text: "alex.", delay: 2000 },
            { sender: 'hacker', text: "eli.", delay: 1500 },
            { sender: 'hacker', text: "caedmon.", delay: 1500 },
            { sender: 'hacker', text: "michael.", delay: 1500 },
            { sender: 'alex', text: "how do you know our names", delay: 1800 },
            { sender: 'hacker', text: "i know a lot more than your names.", delay: 2500 },
        ],
        choices: [
            { text: "our names are literally displayed in the chat. try harder.", next: 'hacker_pushback', setFlag: 'stayed_calm' },
            { text: "okay this isn't funny. how are you keeping us in here.", next: 'hacker_pushback', setFlag: 'confronted_hacker' },
            { text: "guys I'm actually getting scared", next: 'hacker_pushback' },
        ],
    },

    // BRANCH: Player confronted → hacker is more aggressive
    hacker_names_aggressive: {
        phase: PHASES.UNEASY,
        effects: ['screenFlicker'],
        messages: [
            { sender: 'hacker', text: "nobody invited me?", delay: 2500 },
            { sender: 'hacker', text: "i don't need an invitation.", delay: 2000 },
            { sender: 'hacker', text: "alex.", delay: 2000 },
            { sender: 'hacker', text: "eli.", delay: 1500 },
            { sender: 'hacker', text: "caedmon.", delay: 1500 },
            { sender: 'hacker', text: "michael.", delay: 1500 },
            { sender: 'hacker', text: "see? i already know you.", delay: 2000 },
            { sender: 'alex', text: "ok what the fuck", delay: 2000 },
            { sender: 'caedmon', text: "how do you know our names", delay: 1800 },
            { sender: 'hacker', text: "i know a lot more than your names.", delay: 2500 },
            { sender: 'hacker', text: "but since michael wants to be brave...", delay: 2500 },
            { sender: 'hacker', text: "let's start with you.", delay: 2000 },
            { sender: 'hacker', text: "virginia, right?", delay: 2500 },
            { sender: 'eli', text: "guys this is creeping me out", delay: 2000 },
            { sender: 'alex', text: "it's someone from school messing with us. who is this, tyler?", delay: 2500 },
            { sender: 'hacker', text: "i don't go to any of your schools.", delay: 2500 },
        ],
        choices: [
            { text: "okay this isn't funny anymore. who the hell are you.", next: 'hacker_pushback', setFlag: 'confronted_hacker' },
            { text: "our names are in the chat bro you're not special", next: 'hacker_pushback', setFlag: 'stayed_calm' },
            { text: "guys should we just leave and make a new gc??", next: 'hacker_pushback', setFlag: 'tried_to_leave' },
        ],
    },

    // BRANCH: Player stayed calm
    hacker_names: {
        phase: PHASES.UNEASY,
        effects: ['screenFlicker'],
        messages: [
            { sender: 'hacker', text: "not a bot.", delay: 2500 },
            { sender: 'hacker', text: "alex.", delay: 2000 },
            { sender: 'hacker', text: "eli.", delay: 1500 },
            { sender: 'hacker', text: "caedmon.", delay: 1500 },
            { sender: 'hacker', text: "michael.", delay: 1500 },
            { sender: 'alex', text: "ok what the fuck", delay: 2000 },
            { sender: 'caedmon', text: "how do you know our names", delay: 1800 },
            { sender: 'hacker', text: "i know a lot more than your names.", delay: 2500 },
            { sender: 'eli', text: "guys this is creeping me out", delay: 2000 },
            { sender: 'alex', text: "it's literally just someone from school messing with us. who is this, tyler? jake?", delay: 2500 },
            { sender: 'hacker', text: "i don't go to your school.", delay: 2500 },
            { sender: 'hacker', text: "any of your schools.", delay: 2000 },
        ],
        choices: [
            { text: "okay this isn't funny anymore. who the hell are you.", next: 'hacker_pushback', setFlag: 'confronted_hacker' },
            { text: "our names are literally in the chat bro you're not special", next: 'hacker_pushback', setFlag: 'stayed_calm' },
            { text: "guys should we just leave and make a new gc??", next: 'hacker_pushback', setFlag: 'tried_to_leave' },
        ],
    },

    hacker_pushback: {
        phase: PHASES.UNEASY,
        effects: ['subtleGlitch'],
        messages: [
            { sender: 'caedmon', text: "bro just kick them. alex you're the admin right", delay: 2200 },
            { sender: 'alex', text: "im trying", delay: 1500 },
            { sender: 'alex', text: "the kick button isn't working", delay: 1800 },
            { sender: 'alex', text: "what the hell", delay: 1200 },
            { sender: 'caedmon', text: "what do you mean it's not working", delay: 1800 },
            { sender: 'alex', text: "I mean I click it and nothing happens", delay: 2000 },
            { sender: 'hacker', text: "that's not going to work.", delay: 2500 },
            { sender: 'eli', text: "ok that's actually scary", delay: 1500 },
            { sender: 'caedmon', text: "how is that possible. you literally hacked the gc??", delay: 2200 },
            { sender: 'hacker', text: "hacked is such an ugly word.", delay: 2500 },
            { sender: 'hacker', text: "i prefer... let myself in.", delay: 2500 },
        ],
        choices: [
            // Dare them to prove it → they escalate harder
            { text: "prove it then. if you know so much, prove you're not just some random troll.", next: 'hacker_locations_hard', setFlag: 'told_hacker_to_prove_it' },
            // Stay calm
            { text: "guys seriously nobody respond. just don't engage.", next: 'hacker_locations', setFlag: 'stayed_calm' },
            // Blame caedmon for leaking → group tension
            { text: "caedmon did you send the gc link to someone as a joke", next: 'hacker_locations_blame', setFlag: 'blamed_caedmon' },
        ],
    },

    // BRANCH: Player dared hacker to prove it → hacker goes harder
    hacker_locations_hard: {
        phase: PHASES.CREEPY,
        transition: {
            blackScreenText: "You asked for it.",
        },
        effects: ['screenShake', 'invertFlash', 'subliminal_face', 'heartbeat', 'anxiety'],
        messages: [
            { sender: 'hacker', text: "you want proof?", delay: 2500 },
            { sender: 'hacker', text: "fine.", delay: 2000 },
            { sender: 'hacker', text: "alex. 17. lawrenceville, georgia. birthday april 5th. takes AP calc. has a 10-year-old sister named evelyn.", delay: 4500 },
            { sender: 'alex', text: "WHAT THE FUCK", delay: 1200 },
            { sender: 'hacker', text: "eli. 15. athens, georgia. has an orange and white cat named lebron. mom works night shifts at the hospital. home alone right now.", delay: 5000 },
            { sender: 'eli', text: "how do you know my mom works at", delay: 1800 },
            { sender: 'eli', text: "how do you know im home alone", delay: 1500 },
            { sender: 'hacker', text: "caedmon. 15. charlotte, north carolina. 5'2. adhd. takes adderall. mom's name is karen.", delay: 4500 },
            { sender: 'caedmon', text: "DUDE WHAT", delay: 1200 },
            { sender: 'caedmon', text: "HOW", delay: 800 },
            { sender: 'hacker', text: "michael. 15. virginia.", delay: 2000 },
            { sender: 'hacker', text: "enough proof?", delay: 2500 },
            { sender: 'alex', text: "oh my god", delay: 1500 },
            { sender: 'eli', text: "im literally shaking right now", delay: 2000 },
            { sender: 'caedmon', text: "how does this person know all of this", delay: 2000 },
        ],
        choices: [
            { text: "okay I'm sorry I asked. everyone screenshot this and tell your parents NOW.", next: 'hacker_photos', setFlag: 'suggested_police' },
            { text: "half of that is public info. you're just a stalker with too much free time.", next: 'hacker_photos', setFlag: 'confronted_hacker' },
            { text: "eli are you okay? don't be scared we're gonna figure this out", next: 'hacker_photos', setFlag: 'protected_eli' },
        ],
    },

    // BRANCH: Player blamed caedmon → group tension + caedmon is hurt
    hacker_locations_blame: {
        phase: PHASES.CREEPY,
        transition: {
            blackScreenText: "They know where you are.",
        },
        effects: ['screenShake'],
        messages: [
            { sender: 'caedmon', text: "WHAT", delay: 1000 },
            { sender: 'caedmon', text: "BRO I DIDNT SEND ANYTHING", delay: 1500 },
            { sender: 'caedmon', text: "why would you even accuse me of that", delay: 1800 },
            { sender: 'alex', text: "michael thats kinda messed up", delay: 1500 },
            { sender: 'eli', text: "guys dont fight rn please", delay: 1500 },
            { sender: 'hacker', text: "interesting.", delay: 2500 },
            { sender: 'hacker', text: "already blaming each other.", delay: 2500 },
            { sender: 'hacker', text: "that was fast.", delay: 2000 },
            { sender: 'hacker', text: "nobody leaked anything. i found you on my own.", delay: 3000 },
            { sender: 'hacker', text: "alex. 17. georgia.", delay: 2000 },
            { sender: 'hacker', text: "birthday is april 5th.", delay: 2000 },
            { sender: 'hacker', text: "eli. 15. also georgia.", delay: 2000 },
            { sender: 'hacker', text: "caedmon. 15. north carolina.", delay: 2000 },
            { sender: 'hacker', text: "michael. 15. virginia.", delay: 2000 },
            { sender: 'alex', text: "WHAT THE FUCK", delay: 1500 },
            { sender: 'caedmon', text: "yo how do they know where we live", delay: 2000 },
            { sender: 'caedmon', text: "and for the record michael I would never do that to this gc", delay: 2200 },
            { sender: 'eli', text: "im actually scared right now", delay: 1800 },
        ],
        choices: [
            { text: "caedmon I'm sorry bro I didn't mean it. everyone tell your parents right now.", next: 'hacker_photos', setFlag: 'suggested_police' },
            { text: "okay I messed up. caedmon I'm sorry. but we need to focus on this creep.", next: 'hacker_photos', setFlag: 'defended_friend' },
            { text: "how do you know all of this. answer me right now.", next: 'hacker_photos', setFlag: 'confronted_hacker' },
        ],
    },

    // BRANCH: Player stayed calm → normal reveal
    hacker_locations: {
        phase: PHASES.CREEPY,
        transition: {
            blackScreenText: "They know where you are.",
        },
        effects: ['screenShake'],
        messages: [
            { sender: 'hacker', text: "the silent treatment?", delay: 2500 },
            { sender: 'hacker', text: "fine. i'll talk then.", delay: 2000 },
            { sender: 'hacker', text: "alex. 17. georgia.", delay: 2000 },
            { sender: 'hacker', text: "birthday is april 5th.", delay: 2000 },
            { sender: 'hacker', text: "eli. 15. also georgia.", delay: 2000 },
            { sender: 'hacker', text: "caedmon. 15. north carolina.", delay: 2000 },
            { sender: 'hacker', text: "michael. 15. virginia.", delay: 2000 },
            { sender: 'alex', text: "what the fuck", delay: 1500 },
            { sender: 'alex', text: "WHAT THE FUCK", delay: 1200 },
            { sender: 'caedmon', text: "yo how do they know where we live", delay: 2000 },
            { sender: 'eli', text: "oh my god", delay: 1500 },
            { sender: 'eli', text: "im actually scared right now", delay: 1800 },
            { sender: 'caedmon', text: "nah this is just someone who knows us. someone is messing with us", delay: 2200 },
            { sender: 'hacker', text: "am i?", delay: 2500 },
        ],
        choices: [
            { text: "everyone needs to calm down. they probably just saw our profiles or something", next: 'hacker_photos', setFlag: 'stayed_calm' },
            { text: "we should tell our parents. this is actually messed up", next: 'hacker_photos', setFlag: 'suggested_police' },
            { text: "how do you know all of this. answer me right now.", next: 'hacker_photos', setFlag: 'confronted_hacker' },
        ],
    },

    // =====================================
    // ACT 3: IT GETS PERSONAL
    // =====================================

    hacker_photos: {
        phase: PHASES.CREEPY,
        effects: ['subtleGlitch', 'screenFlicker', 'anxiety_intense', 'whisper'],
        messages: [
            { sender: 'hacker', text: "let me show you something.", delay: 2500 },
            { sender: 'hacker', text: "", image: 'assets/sent-alex.png', delay: 2000 },
            { sender: 'alex', text: "THAT'S ME", delay: 1500 },
            { sender: 'alex', text: "WHERE DID YOU GET THAT PICTURE", delay: 1500 },
            { sender: 'hacker', text: "", image: 'assets/sent-eli.png', delay: 2500 },
            { sender: 'eli', text: "thats me", delay: 1500 },
            { sender: 'eli', text: "how do you have that", delay: 1500 },
            { sender: 'eli', text: "how do you have a picture of me", delay: 1800 },
            { sender: 'hacker', text: "", image: 'assets/sent-caedmon.png', delay: 2500 },
            { sender: 'caedmon', text: "YO", delay: 1000 },
            { sender: 'caedmon', text: "WHAT THE ACTUAL FUCK", delay: 1200 },
            { sender: 'hacker', text: "", image: 'assets/sent-michael.png', delay: 2500 },
            { sender: 'hacker', text: "i have a lot more where those came from.", delay: 3000 },
            { sender: 'alex', text: "this is seriously messed up", delay: 2000 },
            { sender: 'alex', text: "I'm about to call the police", delay: 1500 },
            { sender: 'hacker', text: "and tell them what? someone sent pictures in a group chat?", delay: 2500 },
        ],
        choices: [
            { text: "alex is right. everyone screenshot this and tell your parents. NOW.", next: 'hacker_personal', setFlag: 'suggested_police' },
            { text: "how did you get those. those aren't public. HOW.", next: 'hacker_personal', setFlag: 'confronted_hacker' },
            { text: "guys don't panic. that's what they want. just stay calm", next: 'hacker_personal', setFlag: 'stayed_calm' },
        ],
    },

    hacker_personal: {
        phase: PHASES.CREEPY,
        effects: ['invertFlash'],
        // Dynamic messages based on what player shared earlier
        onEnter: () => {
            // Flag for use in hacker_desktop
            flags.hacker_referenced_notepad = true;
        },
        messages: [
            { sender: 'hacker', text: "you want to know the best part?", delay: 2500 },
            { sender: 'hacker', text: "i didn't hack anything.", delay: 2500 },
            { sender: 'hacker', text: "you put all of this out there yourselves.", delay: 3000 },
            { sender: 'hacker', text: "every photo. every location. every detail.", delay: 2500 },
            { sender: 'hacker', text: "you just didn't think anyone was paying attention.", delay: 3000 },
            { sender: 'caedmon', text: "bro i literally have my accounts on private", delay: 2000 },
            { sender: 'hacker', text: "private doesn't mean invisible, caedmon.", delay: 2500 },
            { sender: 'hacker', text: "you posted a video 3 weeks ago. the street sign behind you says everything i need.", delay: 3500 },
            { sender: 'caedmon', text: "...", delay: 2000 },
            { sender: 'caedmon', text: "nah. nah nah nah.", delay: 1500 },
            { sender: 'alex', text: "everyone stop talking to them. don't give them anything", delay: 2200 },
            { sender: 'eli', text: "guys im really scared", delay: 1800 },
            { sender: 'eli', text: "like actually scared", delay: 1500 },
        ],
        // Choices branch based on what the player did before
        choiceBuilder: () => {
            const choices = [];
            choices.push({
                text: "eli it's gonna be okay. they're just trying to freak us out. we're all here.",
                next: 'hacker_caedmon',
                setFlag: 'protected_eli'
            });

            // If player shared info about girlfriend, hacker can reference it
            if (flags.told_about_girlfriend) {
                choices.push({
                    text: "that's it I'm telling my mom AND my girlfriend's parents. we all need to be safe",
                    next: 'hacker_caedmon_gf',
                    setFlag: 'suggested_police'
                });
            } else {
                choices.push({
                    text: "that's it I'm telling my mom right now",
                    next: 'hacker_caedmon',
                    setFlag: 'suggested_police'
                });
            }

            choices.push({
                text: "you think you're scary? you're just some loser behind a screen",
                next: 'hacker_caedmon',
                setFlag: 'confronted_hacker'
            });

            return choices;
        },
    },

    // BRANCH: Player mentioned girlfriend to hacker → hacker uses it
    hacker_caedmon_gf: {
        phase: PHASES.CREEPY,
        effects: ['screenFlicker', 'subtleGlitch'],
        messages: [
            { sender: 'hacker', text: "your girlfriend?", delay: 2500 },
            { sender: 'hacker', text: "you mentioned her earlier.", delay: 2000 },
            { sender: 'hacker', text: "you game at her place on weekends, right?", delay: 2500 },
            { sender: 'hacker', text: "that's sweet.", delay: 2000 },
            { sender: 'alex', text: "how do they know that", delay: 1500 },
            { sender: 'caedmon', text: "BECAUSE HE LITERALLY SAID IT IN THIS CHAT", delay: 1800 },
            { sender: 'caedmon', text: "michael you told them yourself bro", delay: 1800 },
            { sender: 'hacker', text: "exactly.", delay: 2000 },
            { sender: 'hacker', text: "people just... tell me things.", delay: 2500 },
            { sender: 'hacker', text: "speaking of things people tell me...", delay: 2500 },
            { sender: 'hacker', text: "caedmon.", delay: 2000 },
            { sender: 'caedmon', text: "don't talk to me", delay: 1500 },
            { sender: 'hacker', text: "diagnosed with adhd at 11. takes adderall. 20mg.", delay: 3000 },
            { sender: 'caedmon', text: "what", delay: 1200 },
            { sender: 'caedmon', text: "how the fuck do you know that", delay: 1800 },
            { sender: 'hacker', text: "your mom posted about it on facebook. 'so proud of my son for getting the help he needs.'", delay: 4000 },
            { sender: 'caedmon', text: "she wouldn't", delay: 1500 },
            { sender: 'hacker', text: "she did. july 2024. still up.", delay: 2500 },
            { sender: 'caedmon', text: "thats actually personal why would she post that", delay: 2200 },
            { sender: 'eli', text: "there's nothing wrong with taking medication caedmon", delay: 2000 },
            { sender: 'hacker', text: "see how easy this is? your parents share everything. your friends share everything. YOU share everything.", delay: 4000 },
            { sender: 'hacker', text: "michael just told me about his girlfriend without me even asking.", delay: 3000 },
        ],
        choices: [
            { text: "caedmon don't let them get to you. and I'm sorry, I shouldn't have mentioned my girlfriend in here", next: 'hacker_desktop', setFlag: 'protected_caedmon' },
            { text: "you really went through someone's MOM'S facebook? that's actually pathetic", next: 'hacker_desktop', setFlag: 'confronted_hacker' },
            { text: "I didn't share anything useful. you're just twisting things.", next: 'hacker_desktop', setFlag: 'stayed_calm' },
        ],
    },

    // Normal caedmon targeting (no girlfriend reference)
    hacker_caedmon: {
        phase: PHASES.CREEPY,
        effects: ['screenFlicker', 'subtleGlitch'],
        messages: [
            { sender: 'hacker', text: "caedmon.", delay: 3000 },
            { sender: 'caedmon', text: "don't talk to me", delay: 1500 },
            { sender: 'hacker', text: "5'2.", delay: 2000 },
            { sender: 'caedmon', text: "ok and? the boys already roast me for that", delay: 2000 },
            { sender: 'hacker', text: "diagnosed with adhd at 11. takes adderall. 20mg.", delay: 3000 },
            { sender: 'caedmon', text: "what", delay: 1200 },
            { sender: 'caedmon', text: "how the fuck do you know that", delay: 1800 },
            { sender: 'hacker', text: "your mom posted about it on facebook. 'so proud of my son for getting the help he needs.' with a heart emoji.", delay: 4000 },
            { sender: 'caedmon', text: "she wouldn't", delay: 1500 },
            { sender: 'hacker', text: "she did. july 2024. still up.", delay: 2500 },
            { sender: 'caedmon', text: "nah bro nah", delay: 1500 },
            { sender: 'caedmon', text: "thats actually personal why would she post that", delay: 2200 },
            { sender: 'alex', text: "caedmon don't listen to them", delay: 1500 },
            { sender: 'eli', text: "there's nothing wrong with taking medication caedmon", delay: 2000 },
            { sender: 'hacker', text: "of course there isn't. but it's interesting what parents share without asking, isn't it?", delay: 3500 },
            { sender: 'caedmon', text: "i didn't even know she posted that", delay: 2000 },
        ],
        choices: [
            { text: "caedmon don't let them get to you. there's nothing wrong with any of that and we don't care", next: 'hacker_desktop', setFlag: 'protected_caedmon' },
            { text: "you really went through someone's MOM'S facebook to find dirt? that's pathetic", next: 'hacker_desktop', setFlag: 'confronted_hacker' },
            { text: "guys we really need to stop engaging. every time we react they get what they want", next: 'hacker_desktop', setFlag: 'stayed_calm' },
        ],
    },

    hacker_desktop: {
        phase: PHASES.CREEPY,
        effects: ['screenShake', 'invertFlash', 'webcam_indicator', 'slowscare_webcam'],
        onEnter: () => {
            flags.hacker_referenced_notepad = true;
            flags.hacker_referenced_photos = true;
        },
        messages: [
            { sender: 'hacker', text: "michael.", delay: 3000 },
            { sender: 'hacker', text: "nice computer by the way.", delay: 2500 },
            { sender: 'alex', text: "what does that mean", delay: 1500 },
            { sender: 'hacker', text: "check your notepad.", delay: 2500 },
            { sender: 'hacker', text: "the one you keep on your desktop.", delay: 2500 },
            { sender: 'hacker', text: "notes.txt, right? the one with all your passwords in it?", delay: 3000 },
            { sender: 'caedmon', text: "BRO THEY CAN SEE YOUR COMPUTER??", delay: 1800 },
            { sender: 'eli', text: "oh my god oh my god", delay: 1500 },
            { sender: 'alex', text: "michael close everything RIGHT NOW", delay: 1800 },
            { sender: 'hacker', text: "relax. i'm not interested in your roblox password.", delay: 3000 },
            { sender: 'hacker', text: "but you should really stop keeping passwords in a text file.", delay: 2500 },
            { sender: 'hacker', text: "also, cute photo collection. who took the group photo at the poker game?", delay: 3500 },
            { sender: 'eli', text: "they can see your PHOTOS??", delay: 1800 },
            { sender: 'caedmon', text: "MICHAEL SHUT YOUR COMPUTER OFF", delay: 1500 },
        ],
        choices: [
            { text: "I don't care what you can see. you're not scaring me.", next: 'lebron_threat', setFlag: 'confronted_hacker' },
            { text: "guys I think they might actually be in my computer. should I shut it off?", next: 'lebron_threat_shutoff' },
            { text: "we need to call the police. this is illegal. they're accessing my computer.", next: 'lebron_threat', setFlag: 'suggested_police' },
        ],
    },

    // BRANCH: Player considered shutting off computer → hacker says don't
    lebron_threat_shutoff: {
        phase: PHASES.EVIL,
        transition: {
            blackScreenText: "They're closer than you think.",
            hackerConsoleLines: [
                { text: "C:\\> shutdown.exe intercepted", delay: 400, class: 'error' },
                { text: "C:\\> nice try.", delay: 400, class: 'error' },
                { text: "C:\\> geolocation lock acquired", delay: 400, class: 'success' },
                { text: "C:\\> target: eli", delay: 400, class: 'error' },
                { text: "C:\\> status: home alone", delay: 300, class: 'error' },
            ],
        },
        effects: ['heavyGlitch', 'screenShake', 'jumpscare_hallway', 'heartbeat', 'anxiety_intense'],
        messages: [
            { sender: 'alex', text: "YES shut it off michael!", delay: 1500 },
            { sender: 'hacker', text: "i wouldn't do that.", delay: 2500 },
            { sender: 'hacker', text: "if you shut off your computer, you lose the chat.", delay: 2500 },
            { sender: 'hacker', text: "and trust me. you're going to want to be in this chat for what comes next.", delay: 3500 },
            { sender: 'caedmon', text: "what does that mean", delay: 1500 },
            { sender: 'eli', text: "what comes next??", delay: 1500 },
            { sender: 'hacker', text: "eli.", delay: 2500 },
            { sender: 'hacker', text: "how's lebron?", delay: 2500 },
            { sender: 'eli', text: "what", delay: 1200 },
            { sender: 'eli', text: "how do you know my cats name", delay: 1800 },
            { sender: 'hacker', text: "orange and white, right?", delay: 2500 },
            { sender: 'hacker', text: "she likes to sit by your bedroom window.", delay: 2500 },
            { sender: 'eli', text: "WHAT THE FUCK", delay: 1200 },
            { sender: 'eli', text: "HOW DO YOU KNOW THAT", delay: 1200 },
            { sender: 'alex', text: "this person has been to eli's house??", delay: 2000 },
            { sender: 'caedmon', text: "ELI LOCK YOUR DOORS RIGHT NOW", delay: 1800 },
            { sender: 'hacker', text: "relax.", delay: 2000 },
            { sender: 'hacker', text: "i wasn't inside.", delay: 2000 },
            { sender: 'hacker', text: "well. not today.", delay: 2500 },
            { sender: 'eli', text: "NOT TODAY????", delay: 1200 },
            { sender: 'alex', text: "eli go find your parents RIGHT NOW", delay: 1800 },
            { sender: 'eli', text: "my mom isn't home she's at work", delay: 2000 },
            { sender: 'eli', text: "im home alone", delay: 1500 },
            { sender: 'hacker', text: "i know.", delay: 2500 },
        ],
        choices: [
            // These choices ACTUALLY branch the story
            { text: "ELI go check on Lebron right now. make sure she's okay.", next: 'eli_checks_cat', setFlag: 'told_eli_check_cat' },
            { text: "eli DON'T move. call your mom. stay in your room and lock the door.", next: 'eli_calls_mom', setFlag: 'protected_eli' },
            { text: "I'm calling 911 right now. this is a real threat.", next: 'eli_calls_mom', setFlag: 'suggested_police' },
        ],
    },

    // Normal lebron threat (didn't consider shutting off)
    lebron_threat: {
        phase: PHASES.EVIL,
        transition: {
            blackScreenText: "They're closer than you think.",
            hackerConsoleLines: [
                { text: "C:\\> geolocation lock acquired", delay: 400, class: 'success' },
                { text: "C:\\> target: eli", delay: 400, class: 'error' },
                { text: "C:\\> status: home", delay: 300, class: 'error' },
                { text: "C:\\> alone: yes", delay: 500, class: 'error' },
            ],
        },
        effects: ['heavyGlitch', 'screenShake', 'slowscare_watching', 'heartbeat', 'anxiety_intense'],
        messages: [
            { sender: 'hacker', text: "enough about michael.", delay: 2500 },
            { sender: 'hacker', text: "eli.", delay: 3000 },
            { sender: 'eli', text: "what", delay: 1500 },
            { sender: 'hacker', text: "how's lebron?", delay: 2500 },
            { sender: 'eli', text: "what", delay: 1200 },
            { sender: 'eli', text: "how do you know my cats name", delay: 1800 },
            { sender: 'hacker', text: "orange and white, right?", delay: 2500 },
            { sender: 'hacker', text: "she likes to sit by your bedroom window.", delay: 2500 },
            { sender: 'eli', text: "WHAT THE FUCK", delay: 1200 },
            { sender: 'eli', text: "HOW DO YOU KNOW THAT", delay: 1200 },
            { sender: 'alex', text: "this person has been to eli's house??", delay: 2000 },
            { sender: 'caedmon', text: "ELI LOCK YOUR DOORS RIGHT NOW", delay: 1800 },
            { sender: 'hacker', text: "relax.", delay: 2000 },
            { sender: 'hacker', text: "i wasn't inside.", delay: 2000 },
            { sender: 'hacker', text: "well. not today.", delay: 2500 },
            { sender: 'eli', text: "not today??", delay: 1500 },
            { sender: 'eli', text: "NOT TODAY????", delay: 1200 },
            { sender: 'alex', text: "eli go find your parents RIGHT NOW", delay: 1800 },
            { sender: 'eli', text: "my mom isn't home she's at work", delay: 2000 },
            { sender: 'eli', text: "im home alone", delay: 1500 },
            { sender: 'hacker', text: "i know.", delay: 2500 },
        ],
        choices: [
            // KEY BRANCHING: These lead to DIFFERENT scenes
            { text: "ELI go check on Lebron right now. make sure she's okay.", next: 'eli_checks_cat', setFlag: 'told_eli_check_cat' },
            { text: "eli DON'T move. call your mom RIGHT NOW. stay in your room.", next: 'eli_calls_mom', setFlag: 'protected_eli' },
            { text: "I'm calling 911 right now I don't care anymore this is an actual emergency", next: 'eli_calls_mom', setFlag: 'suggested_police' },
        ],
    },

    // BRANCH A: Eli checks on cat → scarier, finds cat missing, more alone time
    eli_checks_cat: {
        phase: PHASES.EVIL,
        effects: ['staticNoise'],
        messages: [
            { sender: 'eli', text: "ok im going to look for her", delay: 2000 },
            { sender: 'eli', text: "hold on", delay: 1500 },
            { sender: 'system', text: 'Eli is now Away.', delay: 2000 },
            { sender: 'alex', text: "i dont like this", delay: 2000 },
            { sender: 'alex', text: "he's walking around his house alone", delay: 2000 },
            { sender: 'caedmon', text: "while someone who knows where he lives is in our chat", delay: 2200 },
            { sender: 'hacker', text: "he'll be fine.", delay: 2500 },
            { sender: 'hacker', text: "probably.", delay: 2000 },
            { sender: 'alex', text: "SHUT UP", delay: 1200 },
            { sender: 'caedmon', text: "this isn't real right", delay: 2000 },
            { sender: 'caedmon', text: "like this cant actually be real", delay: 1800 },
            { sender: 'hacker', text: "you keep saying that.", delay: 2500 },
            { sender: 'hacker', text: "as if repeating it will make it true.", delay: 2500 },
            // Long silence before eli comes back — builds tension
            { sender: 'alex', text: "eli???", delay: 5000 },
            { sender: 'alex', text: "its been 2 minutes", delay: 3000 },
            { sender: 'caedmon', text: "eli please respond", delay: 2000 },
            { sender: 'eli', text: "guys", delay: 3000 },
            { sender: 'eli', text: "i cant find lebron", delay: 2000 },
            { sender: 'alex', text: "what", delay: 1200 },
            { sender: 'eli', text: "shes not in my room", delay: 1800 },
            { sender: 'eli', text: "shes not in the living room", delay: 1800 },
            { sender: 'eli', text: "shes not anywhere", delay: 1800 },
            { sender: 'eli', text: "i checked every room", delay: 1500 },
            { sender: 'eli', text: "she never leaves my room. ever.", delay: 2000 },
            { sender: 'eli', text: "oh my god", delay: 2000 },
            { sender: 'caedmon', text: "she probably just went outside or something", delay: 2200 },
            { sender: 'eli', text: "SHE'S AN INDOOR CAT CAEDMON", delay: 1500 },
            { sender: 'eli', text: "SHE DOESNT GO OUTSIDE", delay: 1200 },
            { sender: 'hacker', text: "hmm.", delay: 3000 },
            { sender: 'hacker', text: "that is strange.", delay: 2000 },
            { sender: 'alex', text: "DID YOU DO SOMETHING TO HIS CAT", delay: 1500 },
            { sender: 'hacker', text: "me?", delay: 2000 },
            { sender: 'hacker', text: "i'm just sitting here.", delay: 2000 },
            { sender: 'hacker', text: "typing.", delay: 2000 },
            { sender: 'eli', text: "where is she", delay: 2000 },
            { sender: 'eli', text: "please", delay: 1500 },
            { sender: 'eli', text: "please just tell me where my cat is", delay: 2000 },
            { sender: 'hacker', text: "have you checked the closet?", delay: 3000 },
            { sender: 'hacker', text: "the one in the hallway.", delay: 2500 },
            { sender: 'hacker', text: "the door is closed. isn't it?", delay: 2500 },
            { sender: 'eli', text: "i never close that door", delay: 1800 },
            { sender: 'hacker', text: "exactly.", delay: 2500 },
            { sender: 'eli', text: "oh my god", delay: 1500 },
            { sender: 'eli', text: "im going to check", delay: 1500 },
            { sender: 'alex', text: "ELI DON'T", delay: 1000 },
            { sender: 'system', text: 'Eli is now Away.', delay: 2000 },
        ],
        onEnter: () => {
            Effects.setContactMood('eli', 'Away...');
            const dot = document.getElementById('eli-dot');
            if (dot) dot.className = 'member-status-dot away';
        },
        next: 'eli_found_cat',
        autoAdvanceDelay: 5000,
    },

    eli_found_cat: {
        phase: PHASES.EVIL,
        effects: ['jumpscare_closet', 'screenShake', 'invertFlash'],
        messages: [
            { sender: 'alex', text: "eli??", delay: 4000 },
            { sender: 'caedmon', text: "ELI", delay: 2000 },
            { sender: 'caedmon', text: "RESPOND", delay: 1500 },
            { sender: 'hacker', text: "...", delay: 3000 },
            { sender: 'eli', text: "she was in the closet", delay: 3000 },
            { sender: 'eli', text: "the door was closed", delay: 1800 },
            { sender: 'eli', text: "i never close that door", delay: 1800 },
            { sender: 'eli', text: "someone closed it", delay: 1800 },
            { sender: 'eli', text: "shes shaking", delay: 1500 },
            { sender: 'eli', text: "lebron is shaking so bad", delay: 1800 },
            { sender: 'eli', text: "who was in my house", delay: 2000 },
            { sender: 'eli', text: "WHO WAS IN MY HOUSE", delay: 1500 },
            { sender: 'hacker', text: "like i said.", delay: 2500 },
            { sender: 'hacker', text: "not today.", delay: 2000 },
            { sender: 'alex', text: "ELI CALL YOUR MOM RIGHT NOW", delay: 1500 },
            { sender: 'eli', text: "im calling her", delay: 1500 },
            { sender: 'eli', text: "im calling her right now", delay: 1500 },
            { sender: 'eli', text: "im shaking so bad i can barely dial", delay: 2000 },
            { sender: 'system', text: 'Eli is now Away.', delay: 1500 },
        ],
        choices: [
            { text: "eli stay on the phone with your mom. lock your bedroom door. don't hang up.", next: 'hacker_michael', setFlag: 'protected_eli' },
            { text: "that's it. everyone is calling the police. right now. all of us.", next: 'hacker_michael', setFlag: 'suggested_police' },
            { text: "you're a sick person. you broke into a 15 year old's house. you're going to jail.", next: 'hacker_michael', setFlag: 'confronted_hacker' },
        ],
    },

    // BRANCH B: Eli calls mom → safer, but still scary
    eli_calls_mom: {
        phase: PHASES.EVIL,
        effects: ['staticNoise'],
        messages: [
            { sender: 'eli', text: "ok im calling my mom", delay: 2000 },
            { sender: 'eli', text: "im not leaving my room", delay: 1500 },
            { sender: 'eli', text: "im locking the door", delay: 1500 },
            { sender: 'system', text: 'Eli is now Away.', delay: 2000 },
            { sender: 'alex', text: "good. stay there eli.", delay: 1500 },
            { sender: 'caedmon', text: "if anything happens to eli i swear to god", delay: 2500 },
            { sender: 'hacker', text: "touching.", delay: 2500 },
            { sender: 'hacker', text: "you know what's funny?", delay: 2000 },
            { sender: 'hacker', text: "eli's cat is right there.", delay: 2500 },
            { sender: 'hacker', text: "in the hallway closet.", delay: 2000 },
            { sender: 'hacker', text: "the door is closed. which is odd, because eli never closes it.", delay: 3500 },
            { sender: 'alex', text: "how would you know that", delay: 1800 },
            { sender: 'hacker', text: "i notice things.", delay: 2000 },
            { sender: 'caedmon', text: "nah you were IN HIS HOUSE", delay: 1500 },
            { sender: 'hacker', text: "was i?", delay: 2000 },
            // Eli comes back
            { sender: 'eli', text: "my mom is on the phone", delay: 3000 },
            { sender: 'eli', text: "she says she's leaving work right now", delay: 2000 },
            { sender: 'eli', text: "she said dont leave my room", delay: 1800 },
            { sender: 'eli', text: "but i can hear lebron meowing from the hallway", delay: 2200 },
            { sender: 'eli', text: "she sounds scared", delay: 1500 },
            { sender: 'alex', text: "DO NOT open that door eli. wait for your mom.", delay: 2000 },
            { sender: 'eli', text: "ok", delay: 1200 },
            { sender: 'eli', text: "ok im staying", delay: 1200 },
            { sender: 'hacker', text: "good choice.", delay: 2500 },
        ],
        onEnter: () => {
            flags.eli_called_mom = true;
            Effects.setContactMood('eli', 'Away...');
            const dot = document.getElementById('eli-dot');
            if (dot) dot.className = 'member-status-dot away';
        },
        choices: [
            { text: "eli you're doing the right thing. your mom is coming. just stay put.", next: 'hacker_michael', setFlag: 'protected_eli' },
            { text: "everyone else needs to tell their parents too. right now.", next: 'hacker_michael', setFlag: 'suggested_police' },
            { text: "you think you're so powerful? the cops are gonna trace this chat and find you.", next: 'hacker_michael', setFlag: 'confronted_hacker' },
        ],
    },

    // Michael gets targeted (converges both paths)
    hacker_michael: {
        phase: PHASES.EVIL,
        effects: ['invertFlash', 'subtleGlitch'],
        messages: [
            { sender: 'hacker', text: "while eli is... occupied.", delay: 2500 },
            { sender: 'hacker', text: "michael.", delay: 2000 },
            { sender: 'hacker', text: "we haven't really talked about you, have we?", delay: 2500 },
            { sender: 'alex', text: "leave michael alone", delay: 1500 },
            { sender: 'hacker', text: "i know about the notepad on your desktop. the passwords. the photos.", delay: 3000 },
            { sender: 'hacker', text: "i know you've been away from this chat for a month.", delay: 2500 },
            { sender: 'hacker', text: "i know why.", delay: 2000 },
            { sender: 'caedmon', text: "because of his girlfriend. we already know that", delay: 2200 },
            { sender: 'hacker', text: "is that what he told you?", delay: 2500 },
            { sender: 'alex', text: "what are you implying", delay: 1500 },
            { sender: 'hacker', text: "nothing.", delay: 2000 },
            { sender: 'hacker', text: "just that people have all kinds of reasons for disappearing.", delay: 3000 },
            { sender: 'hacker', text: "and not all of them are romantic.", delay: 2500 },
            { sender: 'caedmon', text: "bro are you trying to turn us against each other", delay: 2000 },
            { sender: 'hacker', text: "i don't need to turn you against each other.", delay: 2500 },
            { sender: 'hacker', text: "people do that on their own.", delay: 2500 },
        ],
        choices: [
            { text: "you don't have anything on me. you're bluffing and everyone here knows it", next: 'evelyn_threat', setFlag: 'confronted_hacker' },
            { text: "guys they're making stuff up. don't fall for it. we stick together.", next: 'evelyn_threat', setFlag: 'kept_group_together' },
            { text: "I don't care what you say about me. just leave my friends alone.", next: 'evelyn_threat', setFlag: 'defended_friend' },
        ],
    },

    // =====================================
    // ACT 4 CONTINUED: EVELYN
    // =====================================

    evelyn_threat: {
        phase: PHASES.EVIL,
        effects: ['heavyGlitch', 'invertFlash', 'subliminal_watching', 'eye_watcher'],
        messages: [
            { sender: 'hacker', text: "now then.", delay: 2000 },
            { sender: 'hacker', text: "alex.", delay: 2000 },
            { sender: 'alex', text: "don't talk to me", delay: 1500 },
            { sender: 'hacker', text: "how's evelyn?", delay: 2500 },
            { sender: 'alex', text: "DON'T", delay: 800 },
            { sender: 'alex', text: "DON'T SAY HER NAME", delay: 1000 },
            { sender: 'hacker', text: "she's 10 right? cute kid.", delay: 2500 },
            { sender: 'hacker', text: "she gets home from school at what, 3:30?", delay: 2500 },
            { sender: 'hacker', text: "walks the same route every day.", delay: 2500 },
            { sender: 'alex', text: "IF YOU GO NEAR MY SISTER", delay: 1500 },
            { sender: 'alex', text: "I SWEAR TO GOD IF YOU GO ANYWHERE NEAR HER", delay: 1800 },
            { sender: 'hacker', text: "calm down alex.", delay: 2000 },
            { sender: 'hacker', text: "i'm just making conversation.", delay: 2500 },
            { sender: 'caedmon', text: "alex go check on evelyn", delay: 1500 },
            { sender: 'caedmon', text: "right now", delay: 1000 },
            { sender: 'alex', text: "she's in her room i can hear her talking to herself", delay: 2000 },
            { sender: 'alex', text: "she's fine", delay: 1500 },
            { sender: 'alex', text: "for now she's fine", delay: 1500 },
            { sender: 'hacker', text: "for now.", delay: 2500 },
        ],
        choices: [
            // These choices ACTUALLY change the next scene
            { text: "alex go be with evelyn. stay with her. we'll handle this.", next: 'alex_leaves', setFlag: 'protected_alex' },
            { text: "everyone screenshot everything and call the police. this person just threatened a CHILD.", next: 'group_fracture', setFlag: 'suggested_police' },
            { text: "what do you WANT from us. why are you doing this.", next: 'group_fracture', setFlag: 'confronted_hacker' },
        ],
    },

    // BRANCH: Player told alex to go → alex leaves, group gets smaller
    alex_leaves: {
        phase: PHASES.EVIL,
        effects: ['screenFlicker'],
        messages: [
            { sender: 'alex', text: "you're right", delay: 1500 },
            { sender: 'alex', text: "im going to evelyn's room", delay: 1800 },
            { sender: 'alex', text: "im taking my phone. im calling the police from there", delay: 2200 },
            { sender: 'alex', text: "michael, caedmon. don't leave this chat.", delay: 2000 },
            { sender: 'alex', text: "if they say anything else screenshot it", delay: 1800 },
            { sender: 'system', text: 'Alex is now Away.', delay: 2000 },
            { sender: 'caedmon', text: "so now it's just us", delay: 2000 },
            { sender: 'caedmon', text: "great", delay: 1200 },
            { sender: 'hacker', text: "cozy.", delay: 2500 },
            { sender: 'caedmon', text: "michael", delay: 1500 },
            { sender: 'caedmon', text: "im not gonna lie im really scared rn", delay: 2000 },
            { sender: 'caedmon', text: "this person knows my address. my medication. my mom's facebook.", delay: 2500 },
            { sender: 'caedmon', text: "what if they come to my house too", delay: 2000 },
            { sender: 'hacker', text: "what if i'm already there?", delay: 3000 },
            { sender: 'caedmon', text: "WHAT", delay: 1000 },
            { sender: 'hacker', text: "kidding.", delay: 2000 },
            { sender: 'hacker', text: "maybe.", delay: 2000 },
        ],
        onEnter: () => {
            flags.alex_left_chat = true;
            Effects.setContactMood('alex', 'Protecting Evelyn');
            const dot = document.getElementById('alex-dot');
            if (dot) dot.className = 'member-status-dot away';
        },
        choices: [
            { text: "caedmon listen to me. tell your parents right now. go wake them up.", next: 'final_warning', setFlag: 'protected_caedmon' },
            { text: "caedmon don't let them get to you. they're trying to isolate us. that's the whole game.", next: 'final_warning', setFlag: 'stayed_calm' },
            { text: "you're not at his house. you're a keyboard warrior. stop pretending.", next: 'final_warning', setFlag: 'confronted_hacker' },
        ],
    },

    // Group fracture (when alex stays)
    group_fracture: {
        phase: PHASES.EVIL,
        effects: ['staticNoise', 'screenFlicker'],
        messages: [
            { sender: 'caedmon', text: "guys", delay: 2000 },
            { sender: 'caedmon', text: "i wanna leave", delay: 1800 },
            { sender: 'caedmon', text: "like im actually about to close my laptop right now", delay: 2200 },
            { sender: 'alex', text: "caedmon don't", delay: 1200 },
            { sender: 'caedmon', text: "why not?? what are we even doing here", delay: 2000 },
            { sender: 'caedmon', text: "this person knows where we live. they have our photos. they know about elis cat. they threatened a 10 year old", delay: 3500 },
            { sender: 'caedmon', text: "what are WE gonna do about it from a group chat", delay: 2500 },
            { sender: 'alex', text: "if we split up that's exactly what they want", delay: 2000 },
            { sender: 'hacker', text: "actually, i don't care what you do.", delay: 2500 },
            { sender: 'hacker', text: "leave. stay. it doesn't matter.", delay: 2500 },
            { sender: 'hacker', text: "i'll still be here.", delay: 2000 },
            { sender: 'caedmon', text: "see?? they don't even care. lets just go", delay: 2200 },
            { sender: 'eli', text: "guys", delay: 2000 },
            { sender: 'eli', text: "my mom is on her way home", delay: 2000 },
            { sender: 'eli', text: "please don't leave the chat", delay: 1800 },
            { sender: 'eli', text: "i dont want to be alone in this", delay: 2000 },
        ],
        choices: [
            { text: "nobody is leaving. we started this together we're finishing it together. caedmon STAY.", next: 'final_warning', setFlag: 'kept_group_together' },
            { text: "caedmon I get it but eli needs us right now. just stay for eli.", next: 'final_warning', setFlag: 'protected_eli' },
            // This choice leads to worse ending
            { text: "honestly caedmon is right. maybe we should all just log off and call the police separately", next: 'final_warning', setFlag: 'tried_to_leave' },
        ],
    },

    // =====================================
    // ACT 5: FINAL STAND
    // =====================================

    final_warning: {
        phase: PHASES.EVIL,
        effects: ['heavyGlitch', 'screenShake', 'cursor_corrupt', 'subliminal_face'],
        messages: [
            { sender: 'caedmon', text: "fine. im staying.", delay: 2000 },
            { sender: 'caedmon', text: "but only because eli asked", delay: 1500 },
            { sender: 'hacker', text: "how sweet.", delay: 2500 },
            { sender: 'hacker', text: "you know what I find interesting?", delay: 2500 },
            { sender: 'hacker', text: "you four have spent 2 years in this chat.", delay: 2500 },
            { sender: 'hacker', text: "sharing everything. your names. your ages. your locations. your families. your pets. your schools.", delay: 4500 },
            { sender: 'hacker', text: "you handed me everything i needed on a silver platter.", delay: 3000 },
            { sender: 'hacker', text: "and the best part?", delay: 2000 },
            { sender: 'hacker', text: "you never even thought about who might be listening.", delay: 3000 },
            { sender: 'alex', text: "we were talking to each other. in a PRIVATE chat.", delay: 2200 },
            { sender: 'hacker', text: "nothing on the internet is private.", delay: 2500 },
            { sender: 'hacker', text: "you should know that by now.", delay: 2000 },
            { sender: 'caedmon', text: "just tell us what you want", delay: 1800 },
            { sender: 'hacker', text: "i already got what i wanted.", delay: 2500 },
            { sender: 'hacker', text: "i wanted to see if you'd break.", delay: 2500 },
            { sender: 'hacker', text: "some groups do. some don't.", delay: 2000 },
            { sender: 'hacker', text: "you're not the first. you won't be the last.", delay: 3000 },
            { sender: 'caedmon', text: "THE FIRST?? you've done this before??", delay: 2000 },
            { sender: 'hacker', text: "one last thing before i go.", delay: 2500 },
        ],
        next: 'final_stand',
        autoAdvanceDelay: 3500,
    },

    final_stand: {
        phase: PHASES.EVIL,
        effects: ['staticNoise', 'jumpscare_glitchface'],
        messages: [
            { sender: 'hacker', text: "i want to see how this ends.", delay: 3000 },
            { sender: 'hacker', text: "do you stick together?", delay: 2500 },
            { sender: 'hacker', text: "or do you fall apart?", delay: 2500 },
            { sender: 'hacker', text: "because in my experience...", delay: 2500 },
            { sender: 'hacker', text: "people always fall apart.", delay: 3000 },
            { sender: 'caedmon', text: "you don't know us", delay: 1800 },
            { sender: 'hacker', text: "i know everything about you.", delay: 2500 },
            { sender: 'hacker', text: "and you'll never know anything about me.", delay: 2500 },
            { sender: 'hacker', text: "every time you post a photo. every time you share your location. every time you leave your window open.", delay: 4000 },
            { sender: 'hacker', text: "you'll think of this conversation.", delay: 3000 },
            { sender: 'hacker', text: "so. what's it going to be?", delay: 3000 },
        ],
        // KEY CHOICE - determines ending based on ALL accumulated flags
        choiceBuilder: () => {
            const choices = [];

            // Calculate trust score from ALL protective/smart choices
            const trustScore = (flags.stayed_calm ? 1 : 0) + (flags.suggested_police ? 1 : 0) +
                             (flags.protected_eli ? 1 : 0) + (flags.protected_alex ? 1 : 0) +
                             (flags.protected_caedmon ? 1 : 0) + (flags.kept_group_together ? 1 : 0) +
                             (flags.defended_friend ? 1 : 0);

            // Penalty for bad choices
            const penalty = (flags.blamed_caedmon ? 1 : 0) + (flags.tried_to_leave ? 1 : 0);
            const finalScore = trustScore - penalty;

            // Good ending: requires high trust + not too many bad choices
            if (finalScore >= 4) {
                choices.push({
                    text: "whatever you say next, it doesn't matter. you don't get to break us apart. we're calling the cops and we're staying in this chat TOGETHER.",
                    next: 'ending_together',
                    setFlag: 'kept_group_together'
                });
            }

            // Fight ending: always available
            choices.push({
                text: "you don't scare us. you're nothing. come find us in real life. see what happens.",
                next: 'ending_fight',
                setFlag: 'confronted_hacker'
            });

            // Bad ending: always available
            choices.push({
                text: "guys I think we should all just get offline right now. everyone log off. it's over.",
                next: 'ending_alone'
            });

            return choices;
        },
    },

    // =====================================
    // ENDINGS
    // =====================================

    // --- GOOD ENDING: Together (requires trust score ≥ 4) ---
    ending_together: {
        phase: PHASES.EVIL,
        effects: ['screenShake'],
        onEnter: () => {
            Effects.playSound('horror');
            Effects.stopAnxiety();
            Effects.stopHeartbeat();
            Effects.stopRedshift();
            Effects.hideWebcamIndicator();
            Effects.stopEyeWatcher();
            if (typeof Game !== 'undefined') {
                Game.hideHackerMember();
            }
        },
        messages: [
            { sender: 'hacker', text: "interesting.", delay: 3000 },
            { sender: 'hacker', text: "most people run.", delay: 2500 },
            { sender: 'hacker', text: "most people turn on each other.", delay: 2500 },
            { sender: 'hacker', text: "you didn't.", delay: 2000 },
            { sender: 'hacker', text: "that's... rare.", delay: 2500 },
            { sender: 'eli', text: "guys", delay: 2000 },
            { sender: 'eli', text: "my mom just got home", delay: 2000 },
            { sender: 'eli', text: "lebron is okay. she was in the closet. she's shaking but she's okay.", delay: 3000 },
            { sender: 'eli', text: "my mom is calling the police right now", delay: 2000 },
            { sender: 'alex', text: "thank god", delay: 1500 },
            { sender: 'caedmon', text: "i've never been so relieved in my life", delay: 2000 },
            { sender: 'hacker', text: "you did better than the last group.", delay: 2500 },
            { sender: 'caedmon', text: "the LAST group??", delay: 1500 },
            { sender: 'hacker', text: "they fell apart in 20 minutes.", delay: 2500 },
            { sender: 'hacker', text: "you held on.", delay: 2000 },
            { sender: 'hacker', text: "interesting.", delay: 2000 },
            { sender: 'hacker', text: "see you around.", delay: 2500 },
            { sender: 'system', text: 'guest_0 has left the chat.', delay: 2000 },
            { sender: 'alex', text: "...", delay: 3000 },
            { sender: 'caedmon', text: "is it over?", delay: 2000 },
            { sender: 'alex', text: "i think so", delay: 1500 },
            { sender: 'alex', text: "my parents are calling the police too", delay: 2000 },
            { sender: 'caedmon', text: "same. im waking them up right now.", delay: 1800 },
            { sender: 'alex', text: "nobody goes anywhere alone for a while ok?", delay: 2200 },
            { sender: 'caedmon', text: "agreed", delay: 1200 },
            { sender: 'eli', text: "agreed", delay: 1200 },
            { sender: 'alex', text: "we stick together. that's the only way through this.", delay: 2500 },
            { sender: 'caedmon', text: "the boys don't break", delay: 1800 },
            { sender: 'eli', text: "the boys don't break ❤️", delay: 1500 },
        ],
        choices: null,
        next: 'finale',
        autoAdvanceDelay: 4000,
    },

    // --- NEUTRAL ENDING: Fight ---
    ending_fight: {
        phase: PHASES.EVIL,
        effects: ['heavyGlitch', 'screenShake', 'invertFlash', 'jumpscare_face'],
        messages: [
            { sender: 'hacker', text: "brave.", delay: 3000 },
            { sender: 'hacker', text: "stupid. but brave.", delay: 2500 },
            { sender: 'hacker', text: "you want to know who i am?", delay: 2500 },
            { sender: 'hacker', text: "i'm nobody.", delay: 2000 },
            { sender: 'hacker', text: "and that's the scariest part.", delay: 2500 },
            { sender: 'hacker', text: "because nobody can be anybody.", delay: 2500 },
            { sender: 'hacker', text: "i was in eli's house. i closed that closet door.", delay: 3000 },
            { sender: 'hacker', text: "i could have done anything. but i just... moved a cat.", delay: 3000 },
            { sender: 'hacker', text: "think about that.", delay: 2500 },
            { sender: 'eli', text: "oh my god", delay: 2000 },
            { sender: 'hacker', text: "goodbye.", delay: 2500 },
            { sender: 'system', text: 'guest_0 has left the chat.', delay: 2000 },
            { sender: 'alex', text: "...", delay: 3000 },
            { sender: 'alex', text: "they're gone", delay: 2000 },
            { sender: 'caedmon', text: "just like that??", delay: 1800 },
            { sender: 'eli', text: "my mom just got home. she found lebron in the closet.", delay: 2500 },
            { sender: 'eli', text: "the door was shut from the outside.", delay: 2000 },
            { sender: 'alex', text: "calling the police. right now.", delay: 1800 },
            { sender: 'caedmon', text: "im deleting every social media account i have", delay: 2000 },
            { sender: 'alex', text: "we all should.", delay: 1500 },
            { sender: 'alex', text: "and we need to be more careful. all of us.", delay: 2200 },
            { sender: 'caedmon', text: "agreed", delay: 1200 },
        ],
        choices: null,
        onEnter: () => {
            Effects.playSound('horror');
            Effects.stopAnxiety();
            Effects.stopHeartbeat();
            Effects.stopEyeWatcher();
            Effects.hideWebcamIndicator();
            if (typeof Game !== 'undefined') {
                Game.hideHackerMember();
            }
        },
        next: 'finale_fight',
        autoAdvanceDelay: 4000,
    },

    // --- BAD ENDING: Alone ---
    ending_alone: {
        phase: PHASES.EVIL,
        effects: ['jumpscare_webcam', 'heavyGlitch', 'screenShake'],
        messages: [
            { sender: 'hacker', text: "smart choice.", delay: 3000 },
            { sender: 'hacker', text: "run.", delay: 2000 },
            { sender: 'caedmon', text: "im out", delay: 1200 },
            { sender: 'caedmon', text: "im done", delay: 1000 },
            { sender: 'system', text: 'Caedmon has gone offline.', delay: 2000 },
            { sender: 'hacker', text: "one down.", delay: 2500 },
            { sender: 'eli', text: "guys please dont leave", delay: 1800 },
            { sender: 'eli', text: "my mom isnt home yet please", delay: 2000 },
            { sender: 'hacker', text: "the closet door, eli.", delay: 2500 },
            { sender: 'hacker', text: "the one in the hallway.", delay: 2000 },
            { sender: 'hacker', text: "i closed it today. lebron is in there.", delay: 2500 },
            { sender: 'hacker', text: "she's fine. for now.", delay: 2500 },
            { sender: 'eli', text: "WHAT", delay: 1200 },
            { sender: 'alex', text: "ELI GET OUT OF THE HOUSE", delay: 1500 },
            { sender: 'hacker', text: "bye.", delay: 2500 },
            { sender: 'system', text: 'guest_0 has left the chat.', delay: 2000 },
            { sender: 'alex', text: "eli??", delay: 3000 },
            { sender: 'alex', text: "ELI", delay: 2000 },
            { sender: 'system', text: 'Eli has gone offline.', delay: 2000 },
            { sender: 'alex', text: "michael", delay: 2500 },
            { sender: 'alex', text: "are you still there", delay: 2000 },
            { sender: 'alex', text: "please be there", delay: 2000 },
            { sender: 'alex', text: "...", delay: 3000 },
            { sender: 'alex', text: "im gonna go check on evelyn", delay: 2000 },
            { sender: 'alex', text: "lock your doors tonight", delay: 2000 },
            { sender: 'system', text: 'Alex has gone offline.', delay: 2000 },
        ],
        choices: null,
        onEnter: () => {
            Effects.playSound('horror');
            Effects.stopAnxiety();
            Effects.stopHeartbeat();
            Effects.stopEyeWatcher();
            Effects.hideWebcamIndicator();
            if (typeof Game !== 'undefined') {
                Game.hideHackerMember();
            }
        },
        next: 'finale_alone',
        autoAdvanceDelay: 4000,
    },

    // =====================================
    // FINALES
    // =====================================

    finale: {
        phase: PHASES.FINALE,
        transition: {
            blackScreenText: "The police never found anything.\n\nNo IP address. No fingerprints. No trace.\n\nJust screenshots of a conversation\nthat shouldn't have been possible.\n\nBut the boys stayed together.",
            blackScreenDuration: 10000,
        },
        messages: [
            { sender: 'system', text: 'The boys stayed together.', delay: 3000 },
            { sender: 'system', text: 'Eli found Lebron in the closet. She was shaking but unharmed.', delay: 3000 },
            { sender: 'system', text: 'Alex slept in Evelyn\'s room that night.', delay: 3000 },
            { sender: 'system', text: 'Caedmon deleted his social media. Then redownloaded it a week later.', delay: 3500 },
            { sender: 'system', text: 'Nobody ever figured out who guest_0 was.', delay: 3000 },
            { sender: 'system', text: 'But none of them ever left a window open again.', delay: 3000 },
            { sender: 'system', text: 'And the group chat? Still active. Every single day.', delay: 3500 },
        ],
        next: 'credits',
        autoAdvanceDelay: 5000,
    },

    finale_fight: {
        phase: PHASES.FINALE,
        transition: {
            blackScreenText: "The police investigated for two weeks.\n\nNo IP address. No digital footprint. Nothing.\n\nThe case went cold.\n\nBut something changed that night.",
            blackScreenDuration: 10000,
        },
        messages: [
            { sender: 'system', text: 'Everyone told their parents that night.', delay: 3000 },
            { sender: 'system', text: 'Eli\'s mom filed a police report. So did Alex\'s parents.', delay: 3000 },
            { sender: 'system', text: 'Caedmon deleted every social media account he had.', delay: 3000 },
            { sender: 'system', text: 'The investigation found nothing. guest_0 didn\'t exist.', delay: 3500 },
            { sender: 'system', text: 'Lebron was okay. But she stopped sitting by the window.', delay: 3000 },
            { sender: 'system', text: 'Alex walked Evelyn to school every day after that.', delay: 3000 },
            { sender: 'system', text: 'The boys kept the group chat. But they were more careful now.', delay: 3500 },
            { sender: 'system', text: 'They never found out who was watching.', delay: 3000 },
        ],
        next: 'credits',
        autoAdvanceDelay: 5000,
    },

    finale_alone: {
        phase: PHASES.FINALE,
        transition: {
            blackScreenText: "Everyone went offline.\n\nNobody talked in the group chat for three days.\n\nWhen they finally came back,\nnobody mentioned what happened.\n\nBut nothing felt the same.",
            blackScreenDuration: 10000,
        },
        messages: [
            { sender: 'system', text: 'Eli\'s mom called the police. They found nothing.', delay: 3000 },
            { sender: 'system', text: 'Lebron was found in the closet. The door had been shut from the outside.', delay: 3500 },
            { sender: 'system', text: 'Alex stopped leaving Evelyn alone in the house.', delay: 3000 },
            { sender: 'system', text: 'Caedmon deleted all his social media. He didn\'t come back to the chat for a month.', delay: 3500 },
            { sender: 'system', text: 'When the group chat started again, it was different. Quieter.', delay: 3000 },
            { sender: 'system', text: 'The inside jokes stopped. The late-night conversations stopped.', delay: 3000 },
            { sender: 'system', text: 'The boys didn\'t break. But they bent.', delay: 3000 },
            { sender: 'system', text: 'And guest_0 was never found.', delay: 3000 },
        ],
        next: 'credits',
        autoAdvanceDelay: 5000,
    },

    credits: {
        phase: PHASES.FINALE,
        transition: {
            blackScreenText: "This was a game.\n\nBut online predators are real.\n\nBe careful what you share. Be careful who you trust.\nYour digital footprint is permanent.\n\nIf you feel unsafe online:\n988 Suicide & Crisis Lifeline: Call or text 988\nCyberTipline: CyberTipline.org\nReport to: ic3.gov\n\nLook out for each other.",
            blackScreenDuration: 15000,
        },
        messages: [
            { sender: 'system', text: 'Game Over.', delay: 2000 },
            { sender: 'system', text: 'Thank you for playing.', delay: 2000 },
        ],
        isEnd: true,
    },
};
