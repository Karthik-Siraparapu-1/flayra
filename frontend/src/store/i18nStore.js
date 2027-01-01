import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'flayra_lang';

export const LANGUAGES = [
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'hi', label: 'हि', native: 'हिन्दी (Hindi)' },
  { code: 'gu', label: 'ગુ', native: 'ગુજરાતી (Gujarati)' },
  { code: 'te', label: 'తె', native: 'తెలుగు (Telugu)' },
  { code: 'ta', label: 'த', native: 'தமிழ் (Tamil)' },
  { code: 'kn', label: 'ಕ', native: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', label: 'മ', native: 'മലയാളം (Malayalam)' },
  { code: 'mr', label: 'म', native: 'मराठी (Marathi)' },
  { code: 'bn', label: 'বা', native: 'বাংলা (Bengali)' },
  { code: 'pa', label: 'ਪੰ', native: 'ਪੰਜਾਬੀ (Punjabi)' },
  { code: 'es', label: 'ES', native: 'Español' },
  { code: 'fr', label: 'FR', native: 'Français' },
];

const TRANSLATIONS = {
  en: {
    eyebrow: 'Exclusively for .edu & .ac.in Campuses',
    heroLine1: 'Your entire campus,',
    heroAccent1: 'reimagined',
    heroAccent2: 'for real life.',
    heroSub:
      'Meet verified classmates on Pulse, share anonymous Echo Wall moments, drop Vibes, explore Orbit hangouts, and whisper in encrypted real-time chats — all inside one ultra-fast campus ecosystem.',
    createAccount: 'Create Account',
    haveAccount: 'I Have an Account',
    signIn: 'Sign In',
    joinCampus: 'Join Campus',
    downloadApk: 'Download APK',
    featuresEyebrow: 'ONE UNIFIED PLATFORM',
    featuresTitle: 'Everything your campus needs',
    stepsEyebrow: 'FAST ONBOARDING',
    stepsTitle: 'Up and running in under a minute',
    footerTitle: 'Ready to join your campus circle?',
    footerSub: 'Create your free account with your university email or sign back in anytime.',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
  },
  hi: {
    eyebrow: 'विशेष रूप से .edu और .ac.in कैंपस के लिए',
    heroLine1: 'आपका पूरा कैंपस,',
    heroAccent1: 'असली ज़िंदगी',
    heroAccent2: 'के लिए।',
    heroSub:
      'Pulse पर अपने सहपाठियों से मिलें, Echo Wall पर गुमनाम विचार साझा करें, Vibes पोस्ट करें, Orbit हैंगआउट खोजें और एन्क्रिप्टेड Whispers में चैट करें।',
    createAccount: 'खाता बनाएं',
    haveAccount: 'मेरा खाता है',
    signIn: 'साइन इन',
    joinCampus: 'कैंपस जुड़ें',
    downloadApk: 'APK डाउनलोड करें',
    featuresEyebrow: 'एक एकीकृत प्लेटफ़ॉर्म',
    featuresTitle: 'आपके कैंपस की हर ज़रूरत',
    stepsEyebrow: 'तेज़ शुरुआत',
    stepsTitle: 'एक मिनट से भी कम में तैयार',
    footerTitle: 'अपने कैंपस सर्कल से जुड़ने के लिए तैयार हैं?',
    footerSub: 'अपने यूनिवर्सिटी ईमेल से मुफ़्त खाता बनाएं या कभी भी साइन इन करें।',
    privacy: 'गोपनीयता नीति',
    terms: 'सेवा की शर्तें',
  },
  gu: {
    eyebrow: 'ફક્ત .edu અને .ac.in કેમ્પસ માટે',
    heroLine1: 'તમારું આખું કેમ્પસ,',
    heroAccent1: 'અસલી જીવન',
    heroAccent2: 'માટે.',
    heroSub:
      'Pulse પર સહપાઠીઓને મળો, Echo Wall પર અનામી વિચારો શેર કરો, Vibes પોસ્ટ કરો, Orbit હેંગઆઉટ્સ શોધો અને એન્ક્રિપ્ટેડ Whispers માં ચેટ કરો.',
    createAccount: 'એકાઉન્ટ બનાવો',
    haveAccount: 'મારું એકાઉન્ટ છે',
    signIn: 'સાઇન ઇન',
    joinCampus: 'કેમ્પસ જોડાઓ',
    downloadApk: 'APK ડાઉનલોડ કરો',
    featuresEyebrow: 'એક એકીકૃત પ્લેટફોર્મ',
    featuresTitle: 'તમારા કેમ્પસની દરેક જરૂરિયાત',
    stepsEyebrow: 'ઝડપી શરૂઆત',
    stepsTitle: 'એક મિનિટથી પણ ઓછા સમયમાં તૈયાર',
    footerTitle: 'તમારા કેમ્પસ સર્કલમાં જોડાવા તૈયાર છો?',
    footerSub: 'તમારા યુનિવર્સિટી ઇમેઇલથી મફત એકાઉન્ટ બનાવો અથવા ગમે ત્યારે સાઇન ઇન કરો.',
    privacy: 'ગોપનીયતા નીતિ',
    terms: 'સેવાની શરતો',
  },
  te: {
    eyebrow: 'కేవలం .edu & .ac.in క్యాంపస్‌ల కోసం మాత్రమే',
    heroLine1: 'మీ పూర్తి క్యాంపస్,',
    heroAccent1: 'నిజ జీవితం',
    heroAccent2: 'కోసం.',
    heroSub:
      'Pulse లో క్లాస్‌మేట్స్‌ను కలవండి, Echo Wall లో అనామకంగా పోస్ట్ చేయండి, Vibes పంచుకోండి, Orbit హ్యాంగ్అవుట్‌లు కనుగొనండి మరియు ఎన్‌క్రిప్టెడ్ Whispers లో చాట్ చేయండి.',
    createAccount: 'ఖాతా సృష్టించండి',
    haveAccount: 'నాకు ఖాతా ఉంది',
    signIn: 'సైన్ ఇన్',
    joinCampus: 'క్యాంపస్‌లో చేరండి',
    downloadApk: 'APK డౌన్‌లోడ్',
    featuresEyebrow: 'ఒకే ఏకీకృత వేదిక',
    featuresTitle: 'మీ క్యాంపస్‌కు కావలసినవన్నీ',
    stepsEyebrow: 'త్వరిత ప్రారంభం',
    stepsTitle: 'ఒక్క నిమిషంలోనే సిద్ధం',
    footerTitle: 'మీ క్యాంపస్ సర్కిల్‌లో చేరడానికి సిద్ధంగా ఉన్నారా?',
    footerSub: 'మీ యూనివర్శిటీ ఇమెయిల్‌తో ఉచిత ఖాతా సృష్టించండి లేదా ఎప్పుడైనా సైన్ ఇన్ చేయండి.',
    privacy: 'గోప్యతా విధానం',
    terms: 'సేవా నిబంధనలు',
  },
  ta: {
    eyebrow: '.edu மற்றும் .ac.in வளாகங்களுக்காக மட்டுமே',
    heroLine1: 'உங்கள் முழு வளாகமும்,',
    heroAccent1: 'நிஜ வாழ்க்கைக்காக',
    heroAccent2: 'புதிய வடிவில்.',
    createAccount: 'கணக்கை உருவாக்கு',
    haveAccount: 'எனக்கு கணக்கு உள்ளது',
    signIn: 'உள்நுழை',
    joinCampus: 'வளாகத்தில் சேர்',
    downloadApk: 'APK பதிவிறக்கு',
  },
  kn: {
    eyebrow: 'ಕೇವಲ .edu ಮತ್ತು .ac.in ಕ್ಯಾಂಪಸ್‌ಗಳಿಗಾಗಿ',
    heroLine1: 'ನಿಮ್ಮ ಇಡೀ ಕ್ಯಾಂಪಸ್,',
    heroAccent1: 'ನಿಜ ಜೀವನಕ್ಕಾಗಿ',
    heroAccent2: 'ಹೊಸ ರೂಪದಲ್ಲಿ.',
    createAccount: 'ಖಾತೆ ತೆರೆಯಿರಿ',
    haveAccount: 'ನನಗೆ ಖಾತೆ ಇದೆ',
    signIn: 'ಸೈನ್ ಇನ್',
    joinCampus: 'ಕ್ಯಾಂಪಸ್ ಸೇರಿ',
    downloadApk: 'APK ಡೌನ್‌ಲೋಡ್',
  },
  ml: {
    eyebrow: '.edu, .ac.in ക്യാമ്പസുകൾക്കായി മാത്രം',
    heroLine1: 'നിങ്ങളുടെ ക്യാമ്പസ്,',
    heroAccent1: 'പുതിയ',
    heroAccent2: 'രൂപത്തിൽ.',
    createAccount: 'അക്കൗണ്ട് സൃഷ്ടിക്കുക',
    haveAccount: 'അക്കൗണ്ട് ഉണ്ട്',
    signIn: 'സൈൻ ഇൻ',
    joinCampus: 'ക്യാമ്പസിൽ ചേരുക',
    downloadApk: 'APK ഡൗൺലോഡ്',
  },
  mr: {
    eyebrow: 'फक्त .edu आणि .ac.in कॅम्पससाठी',
    heroLine1: 'तुमचा संपूर्ण कॅम्पस,',
    heroAccent1: 'खऱ्या आयुष्यासाठी',
    heroAccent2: 'नव्याने.',
    createAccount: 'खाते तयार करा',
    haveAccount: 'माझे खाते आहे',
    signIn: 'साइन इन',
    joinCampus: 'कॅम्पसमध्ये सामील व्हा',
    downloadApk: 'APK डाउनलोड',
  },
  bn: {
    eyebrow: 'শুধুমাত্র .edu এবং .ac.in ক্যাম্পাসের জন্য',
    heroLine1: 'আপনার পুরো ক্যাম্পাস,',
    heroAccent1: 'বাস্তব জীবনের',
    heroAccent2: 'জন্য।',
    createAccount: 'অ্যাকাউন্ট খুলুন',
    haveAccount: 'আমার অ্যাকাউন্ট আছে',
    signIn: 'সাইন ইন',
    joinCampus: 'ক্যাম্পাসে যোগ দিন',
    downloadApk: 'APK ডাউনলোড',
  },
  pa: {
    eyebrow: 'ਸਿਰਫ਼ .edu ਅਤੇ .ac.in ਕੈਂਪਸ ਲਈ',
    heroLine1: 'ਤੁਹਾਡਾ ਪੂਰਾ ਕੈਂਪਸ,',
    heroAccent1: 'ਅਸਲੀ ਜ਼ਿੰਦਗੀ',
    heroAccent2: 'ਲਈ।',
    createAccount: 'ਖਾਤਾ ਬਣਾਓ',
    haveAccount: 'ਮੇਰਾ ਖਾਤਾ ਹੈ',
    signIn: 'ਸਾਈਨ ਇਨ',
    joinCampus: 'ਕੈਂਪਸ ਜੁਆਇਨ ਕਰੋ',
    downloadApk: 'APK ਡਾਊਨਲੋਡ',
  },
  es: {
    eyebrow: 'Exclusivo para campus .edu y .ac.in',
    heroLine1: 'Todo tu campus,',
    heroAccent1: 'reinventado',
    heroAccent2: 'para la vida real.',
    createAccount: 'Crear cuenta',
    haveAccount: 'Ya tengo cuenta',
    signIn: 'Iniciar sesión',
    joinCampus: 'Unirse al campus',
    downloadApk: 'Descargar APK',
    privacy: 'Política de privacidad',
    terms: 'Términos del servicio',
  },
  fr: {
    eyebrow: 'Exclusif aux campus .edu et .ac.in',
    heroLine1: 'Tout votre campus,',
    heroAccent1: 'réinventé',
    heroAccent2: 'pour la vraie vie.',
    createAccount: 'Créer un compte',
    haveAccount: 'J’ai un compte',
    signIn: 'Connexion',
    joinCampus: 'Rejoindre',
    downloadApk: 'Télécharger APK',
    privacy: 'Confidentialité',
    terms: 'Conditions',
  },
};

const useI18nStore = create((set, get) => ({
  lang: 'en',
  initLang: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved && TRANSLATIONS[saved]) {
        set({ lang: saved });
      }
    } catch {
      // ignore storage errors
    }
  },
  setLang: async (code) => {
    if (!TRANSLATIONS[code]) return;
    set({ lang: code });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, code);
    } catch {
      // ignore storage errors
    }
  },
  t: (key) => {
    const lang = get().lang;
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  },
}));

export const useT = () => {
  const lang = useI18nStore((s) => s.lang);
  const setLang = useI18nStore((s) => s.setLang);
  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  return { lang, setLang, t, languages: LANGUAGES };
};

export default useI18nStore;
