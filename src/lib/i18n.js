// Everything a guest sees can be shown in English, Hindi or Telugu. The host's own words are shown exactly as typed.
// Please have a native speaker read the Hindi and Telugu once before you rely on them.
export const LANGS = [
  { id: 'en', name: 'English', native: 'English', locale: 'en-IN' },
  { id: 'hi', name: 'Hindi', native: 'हिन्दी', locale: 'hi-IN' },
  { id: 'te', name: 'Telugu', native: 'తెలుగు', locale: 'te-IN' },
]

const S = {
  en: {
    greeting: 'Dear {name},', for: 'For {name}', tapEnv: 'Tap the envelope to open', directions: 'Directions', calendar: 'Add to calendar',
    willCome: 'Will you come?', replyBy: 'Please reply by {date}.', yourName: 'Your name', phoneOpt: 'Phone (optional)',
    yes: 'Yes, I will come', maybe: 'Maybe', no: "Sorry, I can't", adults: 'Adults', children: 'Children', covers: 'This invitation covers up to {n} people.',
    meal: 'Meal preference', mealChoose: 'Choose', note: 'A note for the hosts (optional)', send: 'Send my reply',
    thanks: 'Thank you! Your reply is saved', thanksNo: 'Thank you for letting us know', hopeYes: 'We cannot wait to see you.',
    hopeMaybe: 'We hope you can make it. You can update your reply any time.', sorry: 'You will be missed.', change: 'Change my reply',
    closedTitle: 'RSVPs are closed', closedBody: 'The host is no longer taking replies. Please contact them directly.',
    errStatus: 'Please choose yes, maybe or no.', errName: 'Please enter your name.', errCount: 'Tell us how many are coming.', errMax: 'This invitation covers up to {n} people.', errMeal: 'Please choose a meal option.',
    notFoundTitle: 'Invitation not found', notFoundBody: 'This link may be wrong, or the host has not published the invitation yet.', loading: 'Loading your invitation…',
    programme: 'Programme', gallery: 'Moments', countdown: '{n} days to go', countdownOne: 'Only 1 day to go', today: 'Today is the day!',
    playMusic: 'Play music', pauseMusic: 'Pause music', made: 'Made with Jashn', language: 'Language',
    onwards: '{time} onwards', dress: 'Dress code: {x}', headline: 'You are invited', signoff: 'With love,',
    meals: { Veg: 'Veg', 'Non-veg': 'Non-veg', Jain: 'Jain', Vegan: 'Vegan', 'No preference': 'No preference' },
  },
  hi: {
    greeting: 'प्रिय {name},', for: '{name} के लिए', tapEnv: 'खोलने के लिए लिफ़ाफ़े को छुएँ', directions: 'रास्ता देखें', calendar: 'कैलेंडर में जोड़ें',
    willCome: 'क्या आप आएँगे?', replyBy: 'कृपया {date} तक जवाब दें।', yourName: 'आपका नाम', phoneOpt: 'फ़ोन (वैकल्पिक)',
    yes: 'हाँ, हम आएँगे', maybe: 'शायद', no: 'क्षमा करें, नहीं आ पाएँगे', adults: 'वयस्क', children: 'बच्चे', covers: 'यह निमंत्रण अधिकतम {n} लोगों के लिए है।',
    meal: 'भोजन की पसंद', mealChoose: 'चुनें', note: 'मेज़बानों के लिए संदेश (वैकल्पिक)', send: 'मेरा जवाब भेजें',
    thanks: 'धन्यवाद! आपका जवाब सहेज लिया गया है', thanksNo: 'बताने के लिए धन्यवाद', hopeYes: 'हम आपसे मिलने के लिए उत्सुक हैं।',
    hopeMaybe: 'हमें आशा है आप आ सकेंगे। आप कभी भी अपना जवाब बदल सकते हैं।', sorry: 'आपकी कमी खलेगी।', change: 'जवाब बदलें',
    closedTitle: 'जवाब देना बंद हो चुका है', closedBody: 'मेज़बान अब जवाब स्वीकार नहीं कर रहे हैं। कृपया सीधे उनसे संपर्क करें।',
    errStatus: 'कृपया हाँ, शायद या ना चुनें।', errName: 'कृपया अपना नाम लिखें।', errCount: 'बताएँ कि कितने लोग आ रहे हैं।', errMax: 'यह निमंत्रण अधिकतम {n} लोगों के लिए है।', errMeal: 'कृपया भोजन की पसंद चुनें।',
    notFoundTitle: 'निमंत्रण नहीं मिला', notFoundBody: 'यह लिंक गलत हो सकता है, या मेज़बान ने निमंत्रण अभी प्रकाशित नहीं किया है।', loading: 'आपका निमंत्रण खुल रहा है…',
    programme: 'कार्यक्रम', gallery: 'यादगार पल', countdown: '{n} दिन शेष', countdownOne: 'सिर्फ़ 1 दिन शेष', today: 'आज वह दिन है!',
    playMusic: 'संगीत चलाएँ', pauseMusic: 'संगीत रोकें', made: 'Jashn से बनाया गया', language: 'भाषा',
    onwards: '{time} से', dress: 'ड्रेस कोड: {x}', headline: 'आप आमंत्रित हैं', signoff: 'प्रेम सहित,',
    meals: { Veg: 'शाकाहारी', 'Non-veg': 'मांसाहारी', Jain: 'जैन', Vegan: 'वीगन', 'No preference': 'कोई विशेष पसंद नहीं' },
  },
  te: {
    greeting: 'ప్రియమైన {name},', for: '{name} కోసం', tapEnv: 'తెరవడానికి కవరును తాకండి', directions: 'దారి చూడండి', calendar: 'క్యాలెండర్‌లో చేర్చండి',
    willCome: 'మీరు వస్తారా?', replyBy: 'దయచేసి {date} లోపు సమాధానం ఇవ్వండి.', yourName: 'మీ పేరు', phoneOpt: 'ఫోన్ (ఐచ్ఛికం)',
    yes: 'అవును, వస్తాము', maybe: 'బహుశా', no: 'క్షమించండి, రాలేము', adults: 'పెద్దలు', children: 'పిల్లలు', covers: 'ఈ ఆహ్వానం గరిష్టంగా {n} మందికి వర్తిస్తుంది.',
    meal: 'భోజన ప్రాధాన్యత', mealChoose: 'ఎంచుకోండి', note: 'ఆతిథ్యులకు సందేశం (ఐచ్ఛికం)', send: 'నా సమాధానం పంపండి',
    thanks: 'ధన్యవాదాలు! మీ సమాధానం భద్రపరచబడింది', thanksNo: 'తెలియజేసినందుకు ధన్యవాదాలు', hopeYes: 'మిమ్మల్ని కలుసుకోవడానికి ఎదురుచూస్తున్నాము.',
    hopeMaybe: 'మీరు రాగలరని ఆశిస్తున్నాము. మీ సమాధానాన్ని ఎప్పుడైనా మార్చవచ్చు.', sorry: 'మిమ్మల్ని మిస్ అవుతాము.', change: 'సమాధానం మార్చండి',
    closedTitle: 'సమాధానాలు ఇవ్వడం ముగిసింది', closedBody: 'ఆతిథ్యులు ఇకపై సమాధానాలు స్వీకరించడం లేదు. దయచేసి నేరుగా వారిని సంప్రదించండి.',
    errStatus: 'దయచేసి అవును, బహుశా లేదా కాదు ఎంచుకోండి.', errName: 'దయచేసి మీ పేరు నమోదు చేయండి.', errCount: 'ఎంతమంది వస్తున్నారో తెలియజేయండి.', errMax: 'ఈ ఆహ్వానం గరిష్టంగా {n} మందికి వర్తిస్తుంది.', errMeal: 'దయచేసి భోజన ప్రాధాన్యతను ఎంచుకోండి.',
    notFoundTitle: 'ఆహ్వానం కనుగొనబడలేదు', notFoundBody: 'ఈ లింక్ తప్పు కావచ్చు, లేదా ఆతిథ్యులు ఇంకా ఆహ్వానాన్ని ప్రచురించలేదు.', loading: 'మీ ఆహ్వానం తెరుచుకుంటోంది…',
    programme: 'కార్యక్రమం', gallery: 'మధుర క్షణాలు', countdown: '{n} రోజులు మిగిలాయి', countdownOne: 'ఇంకా 1 రోజు మాత్రమే', today: 'ఈ రోజే ఆ రోజు!',
    playMusic: 'సంగీతం ప్లే చేయండి', pauseMusic: 'సంగీతం ఆపండి', made: 'Jashn తో రూపొందించబడింది', language: 'భాష',
    onwards: '{time} నుండి', dress: 'డ్రెస్ కోడ్: {x}', headline: 'మీరు ఆహ్వానితులు', signoff: 'ప్రేమతో,',
    meals: { Veg: 'శాఖాహారం', 'Non-veg': 'మాంసాహారం', Jain: 'జైన్', Vegan: 'వీగన్', 'No preference': 'ప్రత్యేక ప్రాధాన్యత లేదు' },
  },
}

export const langOf = (id) => (S[id] ? id : 'en')
export function makeT(lang) {
  const dict = S[langOf(lang)]
  return (key, vars = {}) => {
    const v = dict[key] ?? S.en[key] ?? key
    return typeof v === 'string' ? v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? '')) : v
  }
}
// The greeting and sign-off a design starts with in each language
export const DEFAULT_HEADLINES = Object.values(S).map((d) => d.headline)
export const DEFAULT_SIGNOFFS = Object.values(S).map((d) => d.signoff)
export const defaultHeadline = (lang) => S[langOf(lang)].headline
export const defaultSignoff = (lang) => S[langOf(lang)].signoff

// Dates and times in the guest's language (still India time)
const TZ = 'Asia/Kolkata'
const loc = (lang) => (LANGS.find((l) => l.id === lang) || LANGS[0]).locale
export const longDate = (t, lang) => new Date(t).toLocaleDateString(loc(lang), { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
export const shortDate = (t, lang) => new Date(t).toLocaleDateString(loc(lang), { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' })
export const timeOnly = (t, lang) => new Date(t).toLocaleTimeString(loc(lang), { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true })
export const dateTime = (t, lang) => `${new Intl.DateTimeFormat(loc(lang), { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(t))}, ${timeOnly(t, lang)}`

// whole days from today to the event, counted in India time
export function daysToGo(t) {
  const day = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d)
  const a = new Date(day(new Date()) + 'T00:00:00Z'), b = new Date(day(new Date(t)) + 'T00:00:00Z')
  return Math.round((b - a) / 86400000)
}
