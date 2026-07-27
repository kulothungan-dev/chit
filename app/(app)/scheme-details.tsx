/**
 * AGS Thangamaligai — Screen: Scheme Details
 *
 * Route: /(app)/scheme-details
 * Renders details of the selected scheme (Flexi Gold or Fixed Term),
 * and allows accepting the terms and conditions to proceed to enrollment/investment.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppHeader, PrimaryButton, Card } from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { useTranslation } from '@/utils/i18n';
import { useUIStore } from '@/stores/uiStore';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

const GOLDEN_SEED_BENEFITS = [
  "1.இத்திட்டத்தின் கீழ் ஒரு சிறிய தொகையை மாதந்தோறும் சேர்த்து தங்க நகைகள் பெறலாம். நீங்கள் ஒரு தொகையை மாதாந்திர தவணையாக தேர்வு செய்யலாம். ரூ.500,1000,2000,3000,5000,10000,20000,30000,50000/-    இத்திட்டத்தில் வாடிக்கையாளர் அனைவரும் கட்டும் தவணையை தங்க எடையாக வரவு வைக்கப்படும்.",
  "2.இத் தங்க விதை அறுவடை திட்டத்தின் கீழ், மாதாந்திர தவணைத் தொகை அன்றைய மார்க்கெட் விலையில் தங்க எடையாக வரவு வைக்கபடும்.",
  "3.பணம் செலுத்தும் நேரத்தில் தங்கத்தின் அன்றைய மார்க்கெட் விலையை பொறுத்து ஒவ்வொரு தவணைக்கும் தங்கத்தின் எடை மாறுபடலாம்.",
  "4.ஒவ்வொரு தவணைக்கும் இடையே உள்ள மாதாந்திர தவணை இடைவெளி 30 நாட்கள் இருக்க வேண்டும்.",
  "5.இத்திட்டத்தில் இணைந்த தேதியிலிருந்து 11 மாத தவணை முடிந்த பிறகுதான் முதிர்ச்சியடையும்.",
  "6.வாடிக்கையாளர் தனது 11வது தவணையை முடித்த 30 நாட்களுக்குப் பிறகுதான் தங்க நகைகள் வாங்க முடியும்.",
  "7.முதிர்ச்சியடைந்தவுடன், வாடிக்கையாளர் தங்க நகைகளை சேதாரம், செய்கூலி போன்ற மதிப்பு கூட்டப்பட்ட கட்டணங்களில் 50% தள்ளுபடியுடன் சேகரித்த தங்க எடைக்கு நிகரான மதிப்பிற்கு தங்க நகைகள் பெறலாம். (உதாரணமாக, தேர்ந்தெடுக்கப்பட்ட தங்க நகைகளுக்கான சேதாரம் 22% ஆக இருந்தால், வாடிக்கையாளர்கள் 11%  மற்றும் தயாரிப்புக் கட்டணங்களின்  வித்தியாசத்தை செலுத்த வேண்டும் மற்றும் மொத்த தங்க எடைக்கு GST செலுத்த வேண்டும்).",
  "8.சேகரித்த எடைக்கு மேல் வாங்கும் நகைகளுக்கு வாடிக்கையாளர், நகைகளுக்கான மதிப்பையும் சேதாரம் ,செய்கூலி மற்றும் GST வரி போன்ற மதிப்பு கூட்டப்பட்ட கட்டணங்களையும் செலுத்த வேண்டும்.",
  "9.முதல் கட்டணத்தின் போது தவணைத் தொகை நிர்ணயிக்கப்பட்டு பின்னர் மாற்ற முடியாது.வாடிக்கையாளர்கள் தேர்ந்தெடுத்த தொகையை 11 மாதங்களுக்கு செலுத்த வேண்டும்.",
  "10.வாடிக்கையாளர்கள் முதிர்வு தேதிக்கு முன் விலக விரும்பினால், வாங்கும் தேதியில் மட்டுமே மார்க்கெட் விலை நிர்ணயிக்கப்படும் மற்றும் வாடிக்கையாளர்களுக்கு திட்ட பலன்கள் வழங்கப்படாது மேலும் பணமாக திரும்ப பெற இயலாது.",
  "11.வாடிக்கையாளர்கள் அரசாங்க விதிமுறைகளின்படி GST 3% வரி செலுத்த வேண்டும். எதிர்காலத்தில் அரசாங்க வரிவிதிப்பு ஏதேனும் மாற்றங்கள் ஏற்பட்டால் அதை  வாடிக்கையாளர்கள்  செலுத்தவேண்டும்.",
  "12.11 மாத தவணைகளின் மதிப்பு ரூபாய் 2,00,000 மேல் இருக்கும் பட்சத்தில் வாடிக்கையாளர்கள் தங்கள் PAN எண்ணை சமர்ப்பிக்க வேண்டும்.",
  "13.இந்த திட்டத்தின் கீழ் வாடிக்கையாளர் தங்க நாணயத்தை வாங்க முடியாது.",
  "14.பதிவு செய்யும் போது யாருடைய பெயரை பதிவு செய்கிறாரோ அவர் மட்டுமே திட்டத்தை முடிக்க முடியும். திட்டத்தில் பதிவுசெய்த நபர் முடக்கப்பட்டிருந்தால் அல்லது காலாவதியாகிவிட்டால், நாமினி உரிய சான்றிதழ்களுடன் தொடர்புடைய அடையாளச் சான்றுகளைச் சமர்ப்பித்து திட்டத்தைப் பெற்றுக்கொள்ளலாம்.",
  "15.இத்திட்டத்தில் சேகரித்த எடையை தங்க நகைகளாக மட்டுமே பெற்றுக்கொள்ள முடியும் மேலும் திட்டத் தொகை எந்த சூழ்நிலையிலும் பணமாக வலங்கபடாது. இத்திட்டத்தின் கீழ் ரெடிமேட் நகைகளை மட்டுமே வாங்க முடியும்.",
  "17.வைரம், அன்கட்வைரம், ஆண்டிக், ரூபி எமரால்டு, ஆண்டிக் போன்ற சிறப்புப் பொருட்களுக்கு வாடிக்கையாளர் மற்ற மதிப்பு கூட்டப்பட்ட கட்டணங்களை (சேதாரம், செய்கூலி மற்றும் கல் கட்டணம்) செலுத்த வேண்டும்.",
  "18.KYC விவரங்களைச் சமர்ப்பிப்பதன் மூலம் வாடிக்கையாளர் ஒரு நாமினியை நியமிக்கலாம். பரிந்துரைக்கப்பட்டவர் 18 வயது பூர்த்தி செய்யவில்லை என்றால், விண்ணப்பப் படிவத்தில் பாதுகாவலரின் பெயர் மற்றும் உறவைத் தெளிவாகக் குறிப்பிட வேண்டும் மற்றும் கையெழுத்தை பதிவு செய்யவேண்டும்.",
  "19.இத்திட்டம் முதிர்வு நேரத்தில் OTP மூலம் வாடிக்கையாளர் மொபைல் எண் மற்றும் கையொப்பங்கள் சரிபார்க்கப்படும்.",
  "20.இத்திட்டத்தை வாடிக்கையாளர்கள் வேறு எந்த நபருக்கும் (அல்லது) உறவினர்களுக்கும் மாற்ற முடியாது.",
  "21.முகவரி அல்லது தொலைபேசி எண்ணில் மாற்றம் ஏற்பட்டால் வாடிக்கையாளர் உடனடியாக நிறுவனத்திற்கு தெரிவிக்க வேண்டும்.",
  "22.திட்டம் முதிர்வடைந்த நாளில் இருந்து 35 நாட்களுக்குள் நகை வாங்கவில்லை எனில், வாடிக்கையாளர் கட்டிய தொகையை பணமாக மட்டுமே வரவு வைக்கப்படும்.",
  "23.வாடிக்கையாளருக்கு பாஸ் புத்தகம் இழப்பு ஏற்பட்டால், உடனடியாக நிறுவனத்திற்குத் தெரிவித்து, அதற்குரிய KYC விவரங்களுடன் புதிய பாஸ்புத்தகத்தை பெற்றுகொள்ளவும்.",
  "24.இந்த தங்க விதை அறுவடை திட்டத்தை வேறு திட்டங்கள், திருவிழா சலுகைகள் மற்றும் தள்ளுபடிகள் ஆகியவற்றுடன் இணைக்க முடியாது.",
  "25.தங்கத்தின் மார்க்கெட் விலை ஏற்ற இறக்கங்களுக்கு நிறுவனம் பொறுப்பாகாது.",
  "26.எந்த நேரத்திலும் விதிமுறைகள் மற்றும் நிபந்தனைகளை மாற்றம் செய்ய நிறுவனத்திற்கு உரிமை உண்டு. சர்ச்சைகள் ஏதேனும் இருந்தால் தேவகோட்டை நீதிமன்றத்தின் அதிகார வரம்புக்கு உட்பட்டது."
];

const GOLDEN_MONEY_BENEFITS = [
  "1.இத்திட்டத்தின் கீழ் ஒரு சிறிய தொகையை மாதந்தோறும் சேர்த்து தங்க நகைகள் பெறலாம். நீங்கள் ஒரு தொகையை மாதாந்திர தவணையாக தேர்வு செய்துகொள்ளவும். ரூ.500,1000,2000,3000,5000,10000,20000,30000,50000/-இத் திட்டத்தில் வாடிக்கையாளர் அனைவரும் கட்டும் தவணையை தொகையாக வரவு வைக்கப்படும்.",
  "2.இத்தங்கப் பண அறுவடை திட்டத்தின் கீழ் நீங்கள் தேர்வு செய்யும் மாதாந்திர தவணையை ஒரு தொகையாக மட்டுமே வைக்கப்படும்.",
  "3.ஒவ்வொரு தவணைக்கும் இடையே உள்ள மாதாந்திர தவணை இடைவெளி 30 நாட்கள் இருக்க வேண்டும்.",
  "4.இத்திட்டத்தின் இணைந்த தேதியிலிருந்து 11 மாத தவணை முடிந்த பிறகுதான் முதிர்ச்சியடையும்.",
  "5.11வது தவணை முடிந்த பிறகு 30 நாட்களுக்குப் பிறகுதான் வாடிக்கையாளர்கள் தங்க நகைகள் வாங்க முடியும்.",
  "6.இத்திட்டம் முதிர்ச்சியடைந்தவுடன், வாடிக்கையாளர்கள் கட்டிய தொகைக்கு நிகரான தங்க நகைகளை 100% சேதாரம், செய்கூலி இல்லாமல் (போனஸ் இல்லாமல்) தங்க நகைகள் அன்றைய மார்க்கெட் விலைக்கு பெற்றுக்கொள்ளலாம் மற்றும் GST வரி செலுத்தவேண்டும்.\n\n(அல்லது)\n\nவாடிக்கையாளர்கள் தாங்கள் கட்டிய பணத்திற்கு 1 மாத போனஸ் சேர்த்து தங்க நகைகளாக அன்றைய விலைக்கு பெற்றுகொள்ளலாம் மற்றும் அதற்கு சேதாரம், செய்கூலி மற்றும் GST வரி செலுத்தவேண்டும்.",
  "7.இத்திட்டத்தில் கட்டிய தொகைக்கு நிகரான எடைக்கு மேல் நகை தேர்வு செய்யும் பட்சத்தில் அதற்குரிய சேதாரம், செய்கூலி மற்றும் GST வரி செலுத்தவேண்டும்.",
  "8.முதல் கட்டணத்தின் போது தவணைத் தொகை நிர்ணயிக்கப்பட்டு பின்னர் மாற்ற முடியாது.வாடிக்கையாளர்கள் தேர்ந்தெடுத்த தொகையை 11 மாதங்களுக்கு செலுத்த வேண்டும்.",
  "9.வாடிக்கையாளர்கள் முதிர்வு தேதிக்கு முன் விலக விரும்பினால், வாங்கும் தேதியில் மட்டுமே மார்க்கெட் விலை நிர்ணயிக்கப்படும் மற்றும் வாடிக்கையாளர்களுக்கு திட்ட பலன்கள் வழங்கப்படாது. மேலும் பணமாக திரும்ப பெற இயலாது.",
  "10.வாடிக்கையாளர்கள் அரசாங்க விதிமுறைகளின்படி GST 3% வரி செலுத்த வேண்டும். எதிர்காலத்தில் அரசாங்க வரிவிதிப்பு ஏதேனும் மாற்றங்கள் ஏற்பட்டால் அதை  வாடிக்கையாளர்கள்  செலுத்தவேண்டும்.",
  "11.11 மாத தவணைகளின் மதிப்பு ரூபாய் 2,00,000 மேல் இருக்கும் பட்சத்தில் வாடிக்கையாளர்கள் தங்கள் PAN எண்ணை சமர்ப்பிக்க வேண்டும்.",
  "12.இத்திட்டத்தில் வாடிக்கையாளர்கள் தாங்கள் கட்டும் தொகைக்கு தங்க நாணயம் பெற்றுக்கொள்ளலாம், இதற்கு போனஸ் வழங்கபடாது.",
  "13.பதிவு செய்யும் போது யாருடைய பெயரை பதிவு செய்கிறாரோ அவர் மட்டுமே திட்டத்தை முடிக்க முடியும். திட்டத்தில் பதிவுசெய்த நபர் முடக்கப்பட்டிருந்தால் அல்லது காலாவதியாகிவிட்டால், நாமினி உரிய சான்றிதழ்களுடன் தொடர்புடைய அடையாளச் சான்றுகளைச் சமர்ப்பித்து திட்டத்தைப் பெற்றுக்கொள்ளலாம்.",
  "14.இத்திட்டத் தொகையை தங்கம் அல்லது வெள்ளி நகைகளாக மட்டுமே பெற்றுக்கொள்ள முடியும் மேலும் திட்டத் தொகை எந்த சூழ்நிலையிலும் பணமாக வழங்கபடாது. இத்திட்டத்தின் கீழ் ரெடிமேட் நகைகளை மட்டுமே வாங்க முடியும்.",
  "15.வைரம், அன்கட்வைரம், ஆண்டிக், ரூபி எமரால்டு, ஆண்டிக் வெள்ளிப் பொருட்கள் மற்றும் வெள்ளி செட்டிநாடு பாத்திரங்கள், வெள்ளி நகைகள் போன்ற சிறப்புப் பொருட்களுக்கு வாடிக்கையாளர் மற்ற மதிப்பு கூட்டப்பட்ட கட்டணங்களை (சேதாரம், செய்கூலி மற்றும் கல் கட்டணம்) செலுத்த வேண்டும்.",
  "16.KYC விவரங்களைச் சமர்ப்பிப்பதன் மூலம் வாடிக்கையாளர் ஒரு நாமினியை நியமிக்கலாம். பரிந்துரைக்கப்பட்டவர் 18 வயது பூர்த்தி செய்யவில்லை என்றால், விண்ணப்பப் படிவத்தில் பாதுகாவலரின் பெயர் மற்றும் உறவைத் தெளிவாகக் குறிப்பிட வேண்டும் மற்றும் கையெழுத்தை பதிவு செய்யவேண்டும்.",
  "17.இத்திட்டம் முதிர்வு நேரத்தில் OTP மூலம் வாடிக்கையாளர் மொபைல் எண் மற்றும் கையொப்பங்கள் சரிபார்க்கப்படும்.",
  "18.இத்திட்டத்தை வாடிக்கையாளர்கள் வேறு எந்த நபருக்கும் (அல்லது) உறவினர்களுக்கும் மாற்ற முடியாது.",
  "19.திட்டம் முதிர்வடைந்த நாளில் இருந்து 35 நாட்களுக்குள் நகை வாங்கவில்லை எனில், வாடிக்கையாளர் கட்டிய தொகையை பணமாக மட்டுமே வரவு வைக்கப்படும்.",
  "20.முகவரி அல்லது தொலைபேசி எண்ணில் மாற்றம் ஏற்பட்டால் வாடிக்கையாளர் உடனடியாக நிறுவனத்திற்கு தெரிவிக்க வேண்டும்.",
  "21.வாடிக்கையாளருக்கு பாஸ் புத்தகம் இழப்பு ஏற்பட்டால், உடனடியாக நிறுவனத்திற்குத் தெரிவித்து, அதற்குரிய KYC விவரங்களுடன் புதிய பாஸ்புத்தகத்தை பெற்றுகொள்ளவும்.",
  "22.இந்த தங்க பண அறுவடை திட்டத்தை வேறு திட்டங்கள், திருவிழா சலுகைகள் மற்றும் தள்ளுபடிகள் ஆகியவற்றுடன் இணைக்க முடியாது.",
  "23.தங்கத்தின் மார்க்கெட் விலை ஏற்ற இறக்கங்களுக்கு நிறுவனம் பொறுப்பாகாது.",
  "24.எந்த நேரத்திலும் விதிமுறைகள் மற்றும் நிபந்தனைகளை மாற்றம் செய்ய நிறுவனத்திற்கு உரிமை உண்டு. சர்ச்சைகள் ஏதேனும் இருந்தால் தேவகோட்டை நீதிமன்றத்தின் அதிகார வரம்புக்கு உட்பட்டது."
];

const DAILY_SAVINGS_BENEFITS = [
  "1.இத்திட்டத்தின் கீழ் வாடிக்கையாளர்கள் ரூ 100க்கு மேல் எந்த தொகையையும் எந்த நேரத்திலும் சேமிக்க முடியும், முதல் கட்டணம் செலுத்திய நாளிலிருந்து முதல் 330 நாட்களில் எந்த நேரத்திலும் சேகரிக்களலாம்.",
  "2.இத்திட்டத்தில் 330 நாட்களுக்கான திட்ட காலம், முதலில் செலுத்தப்பட்ட தேதியில் தொடங்கும். இந்த காலகட்டத்தில், வாடிக்கையாளர்கள் தினசரி பணம் செலுத்தலாம். பதிவுசெய்த நாளிலிருந்து 360வது நாளில், திட்டம் முதிர்ச்சியடையும்.",
  "3.இத்திட்டத்தின் கீழ் இறுதி 30 நாட்களில் (அதாவது 331வது நாள் முதல் 360வது நாள் வரை) செலுத்தப்படும் கட்டணங்களுக்கு எந்தப் பலன்களும் வழங்கப்படாது.) மற்றும் இத்திட்டம் முதிர்ச்சியடைந்தவுடன், வாடிக்கையாளர்கள் கட்டிய தொகைக்கு நிகரான தங்க நகைகளை 100% சேதாரம், செய்கூலி இல்லாமல் (போனஸ் இல்லாமல்) தங்க நகைகள் அன்றைய மார்க்கெட் விலைக்கு பெற்றுக்கொள்ளலாம் மற்றும் GST வரி செலுத்தவேண்டும்.",
  "4.ஒவ்வொரு 100 நாட்களிலும் 70 நாட்களாவது கண்டிப்பாக கட்டியிருக்க வேண்டும்.",
  "5.சீட்டு முடிவு நாட்களில் மொத்தமாக பணம் செலுத்தக் கூடாது. அப்படிச் செலுத்தினால் திட்டப் பலன்கள் எதுவும் கிடையாது.",
  "6.கட்டிய மொத்த தொகையில் இருந்து 35% சதவீதம் மாவது ஒவ்வொரு 100 நாட்களும் கட்டி இருக்க வேண்டும்.",
  "7.இத்திட்டத்தில் கட்டிய தொகைக்கு நிகரான எடைக்கு மேல் நகை தேர்வு செய்யும் பட்சத்தில் அதற்குரிய சேதாரம், செய்கூலி மற்றும் GST வரி செலுத்தவேண்டும்.",
  "8.வாடிக்கையாளர்கள் முதிர்வு தேதிக்கு முன் விலக விரும்பினால், வாங்கும் தேதியில் மட்டுமே மார்க்கெட் விலை நிர்ணயிக்கப்படும் மற்றும் வாடிக்கையாளர்களுக்கு திட்ட பலன்கள் வழங்கப்படாது மேலும் பணமாக திரும்ப பெற இயலாது.",
  "9.வாடிக்கையாளர்கள் அரசாங்க விதிமுறைகளின்படி GST 3% வரி செலுத்த வேண்டும். எதிர்காலத்தில் அரசாங்க வரிவிதிப்பு ஏதேனும் மாற்றங்கள் ஏற்பட்டால் அதை வாடிக்கையாளர்கள் செலுத்தவேண்டும்.",
  "10.வாடிக்கையாளர்கள் தேர்வு செய்யும் நகையின் மதிப்பு ரூபாய் 2,00,000 மேல் இருக்கும் பட்சத்தில் வாடிக்கையாளர்கள் தங்கள் PAN எண்ணை சமர்ப்பிக்க வேண்டும்.",
  "11.இத்திட்டத்தில் வாடிக்கையாளர்கள் தாங்கள் கட்டும் தொகைக்கு தங்க நாணயம் பெற்றுக்கொள்ளலாம், இதற்கு போனஸ் வழங்கபடாது.",
  "12.பதிவு செய்யும் போது யாருடைய பெயரை பதிவு செய்கிறாரோ அவர் மட்டுமே திட்டத்தை முடிக்க முடியும். திட்டத்தில் பதிவுசெய்த நபர் முடக்கப்பட்டிருந்தால் அல்லது காலாவதியாகிவிட்டால், நாமினி உரிய சான்றிதழ்களுடன் தொடர்புடைய அடையாளச் சான்றுகளைச் சமர்ப்பித்து திட்டத்தைப் பெற்றுக்கொள்ளலாம்.",
  "13.இத்திட்டத் தொகையை தங்கம் அல்லது வெள்ளி நகைகளாக மட்டுமே பெற்றுக்கொள்ள முடியும் மேலும் திட்டத் தொகை எந்த சூழ்நிலையிலும் பணமாக வலங்கபடாது. இத்திட்டத்தின் கீழ் ரெடிமேட் நகைகளை மட்டுமே வாங்க முடியும்.",
  "14.வைரம், அன்கட்வைரம், ஆண்டிக், ரூபி எமரால்டு, ஆண்டிக் வெள்ளிப் பொருட்கள் மற்றும் வெள்ளி செட்டிநாடு பாத்திரங்கள், வெள்ளி நகைகள் போன்ற சிறப்புப் பொருட்களுக்கு வாடிக்கையாளர் மதிப்பு கூட்டப்பட்ட கட்டணங்களை (சேதாரம், செய்கூலி மற்றும் கல் கட்டணம்) செலுத்த வேண்டும்.",
  "15.KYC விவரங்களைச் சமர்ப்பிப்பதன் மூலம் வாடிக்கையாளர் ஒரு நாமினியை நியமிக்கலாம். பரிந்துரைக்கப்பட்டவர் 18 வயது பூர்த்தி செய்யவில்லை என்றால், விண்ணப்பப் படிவத்தில் பாதுகாவலரின் பெயர் மற்றும் உறவைத் தெளிவாகக் குறிப்பிட வேண்டும் மற்றும் கையெழுத்தை பதிவு செய்யவேண்டும்.",
  "16.இத்திட்டம் முதிர்வு நேரத்தில் OTP மூலம் வாடிக்கையாளர் மொபைல் எண் மற்றும் கையொப்பங்கள் சரிபார்க்கப்படும்.",
  "17.இத்திட்டத்தை வாடிக்கையாளர்கள் வேறு எந்த நபருக்கும் (அல்லது) உறவினர்களுக்கும் மாற்ற முடியாது.",
  "18.முகவரி அல்லது தொலைபேசி எண்ணில் மாற்றம் ஏற்பட்டால் வாடிக்கையாளர் உடனடியாக நிறுவனத்திற்கு தெரிவிக்க வேண்டும்.",
  "19.இந்த தினசரி சேமிப்பு திட்டத்தை வேறு திட்டங்கள், திருவிழா சலுகைகள் மற்றும் தள்ளுபடிகள் ஆகியவற்றுடன் இணைக்க முடியாது.",
  "20.திட்டம் முதிர்வடைந்த நாளில் இருந்து 35 நாட்களுக்குள் நகை வாங்கவில்லை எனில், வாடிக்கையாளர் கட்டிய தொகையை பணமாக மட்டுமே வரவு வைக்கப்படும்.",
  "21.தங்கத்தின் மார்க்கெட் விலை ஏற்ற இறக்கங்களுக்கு நிறுவனம் பொறுப்பாகாது.",
  "22.இத்திட்டதில் ரெடிமேட் நகைகளை மட்டுமே வாங்க முடியும்.",
  "23.எந்த நேரத்திலும் விதிமுறைகள் மற்றும் நிபந்தனைகளை மாற்றம் செய்ய நிறுவனத்திற்கு உரிமை உண்டு. சர்ச்சைகள் ஏதேனும் இருந்தால் தேவகோட்டை நீதிமன்றத்தின் அதிகார வரம்புக்கு உட்பட்டது.",
  "24.இத்திட்டத்திற்கான தொகையை ஸ்ரீ சங்கர் ஜூவல்லரி மொபைல் ஆப் மற்றும் ஸ்ரீ சங்கர் ஜூவல்லரி இணையதளம் மூலம் மட்டுமே செலுத்த இயலும்"
];

const ONE_TIME_INVESTMENT_BENEFITS = [
  "1.இத்திட்டத்தின் கீழ் வாடிக்ககையாளர்கள் பணத்தை முதலீடு செய்து,தங்க நகைகள் பெற்றுக்கொள்ளலாம்.",
  "2.இத்திட்டத்தில் தாங்கள் முதலீடு செய்யும் தொகை அன்றைய மார்க்கெட் விலையில்(916)தங்க எடையாக வரவு வைக்கப்படும் மற்றும் இத்திட்டம் தங்க விலை ஏற்ற இறக்கத்திலிருந்து அவர்களின் முதலீட்டை பாதுகாக்கிறது.",
  "3.இத்திட்டத்தில் சேரவிருப்பம் உள்ளவர்கள் 18  வயது பூர்த்தி செய்திருக்கவேண்டும்.",
  "4.வாடிக்கையாளர்கள் குறைந்தபட்சம் ரூ:10000 முதல் முதலீடு செய்யலாம்.",
  "5.இத்திட்டத்தில் இணைந்த தேதியில் இருந்து 365 நாள் முடிந்த பிறகு முதிர்ச்சியடையும்.",
  "6.இத்திட்டம் முதிர்சியடைந்தவுடன்,வாடிகையாளர்கள் சேகரித்த தங்க எடைக்கு நிகரான மதிப்பிற்கு சேதாரம்,செய்கூலி இல்லாமல் தங்க நகைகள் பெற்றுக்கொள்ளலாம் மற்றும் மொத்த தங்க எடைக்கு GST வரி செலுத்தவேண்டும்.",
  "7.சேகரித்த எடைக்கு மேல் வாங்கும் நகைகளுக்கு,வாடிக்கையாளர் நகைகளுக்கான மதிப்பையும் சேதாரம்,செய்கூலி மற்றும் GSTவரி போன்ற மதிப்பு கூட்டப்பட்ட கட்டணங்களையும் நடப்பு விலையில் செலுத்தவேண்டும்.",
  "8.வாடிகையாளர்கள் முதிர்வு தேதிக்கு முன் விலக விரும்பினால்,இத்திட்ட பலன்கள் வழங்கபடாது மற்றும் கட்டிய தொகை தங்க எடையாக இருப்பதால்,தங்க நகைகள் மட்டுமே பெற்று கொள்ள முடியும்,பணமாக திரும்ப பெற இயலாது.",
  "9.வாடிகையாளர்கள் அரசாங்கம் விதிமுறைகளின்படி GST 3% வரி செலுத்த வேண்டும்.எதிர்காலத்தில் அரசாங்கம் வரிவிதிப்பு ஏதேனும் மாற்றங்கள் ஏற்பட்டால் அதை வாடிகையாளர்கள் செலுத்தவேண்டும்.",
  "10.இத்திட்டத்தில் சேரும் பட்சத்தில் தங்களது PAN எண்னை சமர்பிக்க வேண்டும்.",
  "11.இத்திட்டத்தில் ரெடிமேட் நகைகளை மட்டுமே வாங்கமுடியும்.",
  "12.வைரம்,அன்கட்வைரம்,ஆண்டிக்,ரூபி,எமரால்டு போன்ற சிறப்புப் பொருட்களுக்கு வாடிகையாளர்கள் மற்ற மதிப்பு கூட்டப்பட்ட கட்டணங்களை(சேதாரம்,செய்கூலி மற்றும் கல்கட்டணம்)செலுத்தவேண்டும்.",
  "13.இத்திட்டதிற்கு வட்டி ஏதும் வழங்கபடமாட்டாது.",
  "14.இத்திட்டதின் கீழ் வழங்கப்படும் தங்க நகை திட்ட வரவு அட்டை(பாஸ்புக்) பாதுகாப்பாக வைத்திருக்க வேண்டும் மேலும் அதனை தங்க நகை வாங்க வரும்போது கண்டிப்பாக கொண்டுவர வேண்டும்.இது இல்லை எனில் தங்க நகை பெற முடியாது.",
  "15.பதிவு செய்யும் போது யாருடைய பெயரை பதிவு செய்கிறாரோ அவர் மட்டுமே இத்திட்டத்தை பூர்த்தி செய்ய முடியும்,இத்திட்டத்தில் பதிவு செய்த நபர் முடக்கபட்டிருந்தால் அல்லது காலாவதியாகிவிட்டால்,நாமினி உரிய சான்றிதழ்களுடன் தொடர்புடைய அடையாள சான்றுகளை சமர்ப்பித்து இத்திட்டத்தை பெற்றுக்கொள்ளலாம்.",
  "16.வாடிக்ககையாளர் இத்திட்டதின் தங்க நகை வரவு அட்டை தவறிவிட்டால், வாடிக்ககையாளர் எழுத்து பூர்வமாக தங்க நகை வரவு அட்டை தவறிவிட்டது என கோரிக்கை பெறப்பட்டதற்கு பிறகு நகல் வழங்கப்படும்.",
  "17.திட்டம் முதிர்வடைந்த நாளில் இருந்து 35 நாட்களுக்குள் நகை வாங்கவில்லை எனில், வாடிக்கையாளர் கட்டிய தொகையை பணமாக மட்டுமே வரவு வைக்கப்படும்.",
  "18.இத்திட்டம் முதிர்வு நேரத்தில் OTP மூலம் பூர்த்திசெய்யப்படும்.",
  "19.இத்திட்டம் வேறுதிட்டங்கள்,திருவிழா சலுகைகள் மற்றும் தள்ளுபடிகள் ஆகியவற்றுடன் பொருந்தாது.",
  "20.தங்கத்தின் மார்க்கெட் விலை ஏற்ற இறக்கங்களுக்கு நிறுவனம் பொறுப்பாகாது.",
  "21.எந்த நேரத்திலும் விதிமுறைகள் மற்றும் நிபந்தனைகளை மாற்றம் செய்ய நிறுவனத்திற்கு உரிமை உண்டு,சர்சைகள் ஏதேனும் இருந்தால் தேவகோட்டை நீதிமன்றத்தின் அதிகார வரம்புக்கு உட்பட்டது."
];

const DIGI_GOLD_BENEFITS = [
  "1. இத்திட்டத்தில் ரூ.100 முதல் தங்கமாக சேமிக்கலாம்,எந்த நேரத்திலும் எத்தனை முறை வேண்டுமானாலும் பணம் செலுத்தி தங்கமாக சேமிக்கலாம்.முதல் தவணை செலுத்திய நாளிலிருந்து தொடங்கும்.",
  "2. இத்திட்டக் காலம் 330 நாட்கள் மட்டுமே.",
  "3. இத்திட்டத்தில்,\n\nØ  100 நாட்கள் – 4% போனஸ்\n\nØ  101வது நாள் முதல் 200வது நாட்கள் – 2% போனஸ்\n\nØ  201வது நாள் முதல் 300வது நாட்கள் - 1% போனஸ்\n\nஇறுதி 30 நாட்கள் (அதாவது 301வது நாள் முதல் 330வது நாள் வரை செலுத்தப்படும் தவணைக்கு எந்தப் பலன்களும் வழங்கப்படாது).",
  "4.இத்திட்டத்தில் கட்டும் தவணை அன்றைய மார்க்கெட் விலையில் தங்க எடையாக வரவு வைக்கப்படும்.",
  "5.இத்திட்டத்தில் சேதாரம் , செய்கூலி , கல் கட்டணம் , ஹல்மார்க் மற்றும் GSTவரி செலுத்தவேண்டும்.",
  "6.இத்திட்டத்தில் தங்க நாணயம் பெற்றுக்கொள்ளலாம்.",
  "7.இத்திட்டத்தில் முதிர்வு தேதிக்கு முன்விலக விரும்பினால்,திட்டப் பலன்கள் வழங்கபடாது,மேலும் பணமாக திரும்பப் பெற இயலாது.",
  "8.பதிவு செய்யும் போது யாருடைய பெயரை பதிவு செய்கிறாரோ அவர் மட்டுமே இத்திட்டத்தைப் பூர்த்திசெய்ய முடியும்.இத்திட்டத்தில் பதிவு செய்த நபர் முடக்கப்பட்டிருந்தால் அல்லது காலாவதியாகிவிட்டால்,நாமினி உரிய சான்றிதழ்களுடன் தொடர்புடைய அடையாளச் சான்றுகளைச் சமர்ப்பித்து இத்திட்டத்தைப் பெற்றுக்கொள்ளலாம்.",
  "9.இத்திட்டம் முதிர்வு நேரத்தில் OTP மூலம் பூர்த்தி செய்யப்படும்.",
  "10. இத்திட்டம் வேறு திட்டங்கள்,திருவிழா சலுகைகள் மற்றும் தள்ளுபடி ஆகியவற்றுடன் பொருந்தாது.",
  "11.திட்டம் முதிர்வடைந்த நாளில் இருந்து 35 நாட்களுக்குள் நகை வாங்கவில்லை எனில், வாடிக்கையாளர் கட்டிய தொகையை பணமாக மட்டுமே வரவு வைக்கப்படும்",
  "12. இத்திட்டதில் சேரும் பட்சத்தில் தங்களது PAN எண்ணை சமர்பிக்க வேண்டும்",
  "13. இத்திட்டதில் ரெடிமேட் நகைகளை மட்டுமே வாங்க முடியும்.",
  "14.எந்த நேரத்திலும் விதிமுறைகள் மற்றும் நிபந்தனைகளை மாற்றம் செய்ய நிறுவனத்திற்கு உரிமை உண்டு,சர்ச்சைகள் ஏதேனும் இருந்தால் தேவகோட்டை நீதிமன்றத்தின் அதிகார வரம்புக்கு உட்பட்டது."
];

const GOLDEN_SEED_BENEFITS_EN = [
  "1. Under this scheme, you can save a small amount monthly to purchase gold jewellery. You can choose a monthly instalment amount from: ₹500, ₹1000, ₹2000, ₹3000, ₹5000, ₹10000, ₹20000, ₹30000, ₹50000/-. The instalment paid by all customers will be credited as gold weight.",
  "2. Under this Golden Seed Harvest Scheme, the monthly instalment amount will be credited as gold weight at the prevailing market rate of that day.",
  "3. The weight of gold credited for each instalment may vary depending on the prevailing market price of gold at the time of payment.",
  "4. The interval between each monthly instalment must be 30 days.",
  "5. The scheme will mature only after the completion of the 11-month tenure from the date of enrollment.",
  "6. Customers can purchase gold jewellery only 30 days after completing their 11th instalment.",
  "7. Upon maturity, customers can collect gold jewellery equivalent to the accumulated gold weight with a 50% discount on value-added charges like wastage (wastage/making charges). (For example, if the wastage for the selected jewellery is 22%, the customer pays 11% and the difference in making charges, plus GST on the total gold weight).",
  "8. For jewellery purchased exceeding the accumulated gold weight, the customer must pay the value of the excess jewellery along with full value-added charges like wastage, making charges, and GST.",
  "9. The instalment amount fixed at the time of the first payment cannot be changed later. Customers must pay the selected amount for 11 months.",
  "10. If customers wish to withdraw before the maturity date, the market rate will only be determined on the purchase date, scheme benefits will not be provided, and no cash refunds will be given.",
  "11. Customers must pay 3% GST as per government regulations. Any future changes in government taxation must be borne by the customer.",
  "12. If the total value of the 11 instalments exceeds ₹2,00,000, customers must submit their PAN card details.",
  "13. Customers cannot purchase gold coins under this scheme.",
  "14. Only the person whose name is registered at the time of enrollment can close/complete the scheme. If the registered person is disabled or deceased, the nominee can claim the scheme benefits by submitting relevant identity proof and certificates.",
  "15. The accumulated weight under this scheme can only be redeemed as gold jewellery and under no circumstances will the scheme amount be refunded as cash. Only readymade jewellery can be purchased under this scheme.",
  "17. For special items like diamonds, uncut diamonds, antique jewellery, ruby, and emerald, customers must pay other value-added charges (wastage, making charges, and stone charges).",
  "18. Customers can appoint a nominee by submitting KYC details. If the nominee is a minor (under 18 years), the guardian's name, relationship, and signature must be clearly specified in the application.",
  "19. Upon scheme maturity, the customer's mobile number and signature will be verified via OTP.",
  "20. Customers cannot transfer this scheme to any other person or relative.",
  "21. Any change in address or phone number must be reported to the company immediately.",
  "22. If jewellery is not purchased within 35 days from the maturity date, the customer's accumulated amount will be credited as cash only.",
  "23. In case the passbook is lost, the customer must inform the company immediately and obtain a new passbook by submitting relevant KYC details.",
  "24. This Golden Seed Harvest Scheme cannot be combined with other schemes, festival offers, or discounts.",
  "25. The company is not responsible for fluctuations in the market price of gold.",
  "26. The company reserves the right to modify the terms and conditions at any time. Any disputes are subject to the jurisdiction of the Devakottai Court."
];

const GOLDEN_MONEY_BENEFITS_EN = [
  "1. Under this scheme, you can save a small amount monthly to purchase gold jewellery. Choose a monthly instalment amount from: ₹500, ₹1000, ₹2000, ₹3000, ₹5000, ₹10000, ₹20000, ₹30000, ₹50000/-. The instalment paid by customers will be credited as cash value.",
  "2. Under this Golden Money Harvest Scheme, the monthly instalments you pay will be accumulated solely as a cash value.",
  "3. The interval between each monthly instalment must be 30 days.",
  "4. The scheme will mature only after the completion of the 11-month tenure from the date of enrollment.",
  "5. Customers can purchase gold jewellery only 30 days after completing the 11th instalment.",
  "6. Upon maturity, customers can purchase gold jewellery equivalent to the accumulated amount with 100% discount on wastage/making charges (without bonus) at the prevailing market price on the date of purchase, plus GST.\n\n(OR)\n\nCustomers can receive a 1-month instalment bonus added to their accumulated amount to purchase gold jewellery at the prevailing market price, but wastage, making charges, and GST will apply.",
  "7. If you select jewellery exceeding the weight equivalent to your accumulated amount, you must pay the wastage, making charges, and GST for the excess weight.",
  "8. The instalment amount fixed at the time of the first payment cannot be changed later. Customers must pay the selected amount for 11 months.",
  "9. If customers wish to withdraw before the maturity date, the market rate will only be determined on the purchase date, scheme benefits will not be provided, and no cash refunds will be given.",
  "10. Customers must pay 3% GST as per government regulations. Any future changes in government taxation must be borne by the customer.",
  "11. If the total value of the 11 instalments exceeds ₹2,00,000, customers must submit their PAN card details.",
  "12. Under this scheme, customers can purchase gold coins with their accumulated amount, but no bonus will be provided.",
  "13. Only the person whose name is registered at the time of enrollment can close/complete the scheme. If the registered person is disabled or deceased, the nominee can claim the scheme benefits by submitting relevant identity proof and certificates.",
  "14. The scheme amount can only be redeemed as gold or silver jewellery, and under no circumstances will the amount be refunded as cash. Only readymade jewellery can be purchased under this scheme.",
  "15. For special items like diamonds, uncut diamonds, antique jewellery, ruby, emerald, antique silver articles, silver Chettinad vessels, and silver jewellery, customers must pay other value-added charges (wastage, making charges, and stone charges).",
  "16. Customers can appoint a nominee by submitting KYC details. If the nominee is a minor (under 18 years), the guardian's name, relationship, and signature must be clearly specified in the application.",
  "17. Upon scheme maturity, the customer's mobile number and signature will be verified via OTP.",
  "18. Customers cannot transfer this scheme to any other person or relative.",
  "19. If jewellery is not purchased within 35 days from the maturity date, the customer's accumulated amount will be credited as cash only.",
  "20. Any change in address or phone number must be reported to the company immediately.",
  "21. In case the passbook is lost, the customer must inform the company immediately and obtain a new passbook by submitting relevant KYC details.",
  "22. This Golden Money Harvest Scheme cannot be combined with other schemes, festival offers, or discounts.",
  "23. The company is not responsible for fluctuations in the market price of gold.",
  "24. The company reserves the right to modify the terms and conditions at any time. Any disputes are subject to the jurisdiction of the Devakottai Court."
];

const DAILY_SAVINGS_BENEFITS_EN = [
  "1. Under this scheme, customers can save any amount above ₹100 at any time, within the first 330 days from the date of the first payment.",
  "2. The 330-day savings tenure starts from the first payment date. During this period, customers can make daily payments. The scheme will mature on the 360th day from the registration date.",
  "3. No benefits will be provided for payments made during the final 30 days (i.e. from the 331st day to the 360th day). Upon maturity, customers can buy gold jewellery equivalent to the accumulated amount with a 100% discount on wastage/making charges (without bonus) at the prevailing market price, plus GST.",
  "4. Payments must be made on at least 70 days in every 100-day period.",
  "5. Lumpsum payments must not be made towards the end of the scheme. If done, no scheme benefits will be provided.",
  "6. At least 35% of the total estimated scheme target must be paid in every 100-day interval.",
  "7. If you select jewellery exceeding the weight equivalent to your accumulated amount, you must pay the wastage, making charges, and GST for the excess weight.",
  "8. If customers wish to withdraw before the maturity date, the market rate will only be determined on the purchase date, scheme benefits will not be provided, and no cash refunds will be given.",
  "9. Customers must pay 3% GST as per government regulations. Any future changes in government taxation must be borne by the customer.",
  "10. If the value of the selected jewellery exceeds ₹2,00,000, customers must submit their PAN card details.",
  "11. Under this scheme, customers can purchase gold coins with their accumulated amount, but no bonus will be provided.",
  "12. Only the person whose name is registered at the time of enrollment can close/complete the scheme. If the registered person is disabled or deceased, the nominee can claim the scheme benefits by submitting relevant identity proof and certificates.",
  "13. The scheme amount can only be redeemed as gold or silver jewellery, and under no circumstances will the amount be refunded as cash. Only readymade jewellery can be purchased under this scheme.",
  "14. For special items like diamonds, uncut diamonds, antique jewellery, ruby, emerald, antique silver articles, silver Chettinad vessels, and silver jewellery, customers must pay other value-added charges (wastage, making charges, and stone charges).",
  "15. Customers can appoint a nominee by submitting KYC details. If the nominee is a minor (under 18 years), the guardian's name, relationship, and signature must be clearly specified in the application.",
  "16. Upon scheme maturity, the customer's mobile number and signature will be verified via OTP.",
  "17. Customers cannot transfer this scheme to any other person or relative.",
  "18. Any change in address or phone number must be reported to the company immediately.",
  "19. This Daily Savings Scheme cannot be combined with other schemes, festival offers, or discounts.",
  "20. If jewellery is not purchased within 35 days from the maturity date, the customer's accumulated amount will be credited as cash only.",
  "21. The company is not responsible for fluctuations in the market price of gold.",
  "22. Only readymade jewellery can be purchased under this scheme.",
  "23. The company reserves the right to modify the terms and conditions at any time. Any disputes are subject to the jurisdiction of the Devakottai Court.",
  "24. The amount for this scheme can only be paid via the Sri Shankar Jewellery mobile app and Sri Shankar Jewellery website."
];

const ONE_TIME_INVESTMENT_BENEFITS_EN = [
  "1. Under this scheme, customers can invest a lump sum to purchase gold jewellery.",
  "2. The amount invested will be credited as gold weight (916 purity) at the prevailing market price of that day, protecting the investment from gold price fluctuations.",
  "3. Persons wishing to join this scheme must be at least 18 years of age.",
  "4. Customers can invest a minimum of ₹10,000.",
  "5. The scheme will mature after 365 days from the date of enrollment.",
  "6. Upon maturity, customers can buy gold jewellery equivalent to the accumulated gold weight with a 100% discount on wastage/making charges, plus GST on the total gold weight.",
  "7. For jewellery purchased exceeding the accumulated gold weight, the customer must pay the value of the excess jewellery along with wastage, making charges, and GST at current rates.",
  "8. If customers wish to withdraw before the maturity date, scheme benefits will not be provided. Since the accumulated savings are in gold weight, only gold jewellery can be collected, and no cash refunds will be given.",
  "9. Customers must pay 3% GST as per government regulations. Any future changes in government taxation must be borne by the customer.",
  "10. Customers must submit their PAN card details when joining this scheme.",
  "11. Only readymade jewellery can be purchased under this scheme.",
  "12. For special items like diamonds, uncut diamonds, antique jewellery, ruby, and emerald, customers must pay other value-added charges (wastage, making charges, and stone charges).",
  "13. No interest is paid on the invested amount under this scheme.",
  "14. The gold scheme passbook issued under this scheme must be kept safe and must be brought when collecting jewellery, without which jewellery cannot be obtained.",
  "15. Only the person whose name is registered at the time of enrollment can close/complete the scheme. If the registered person is disabled or deceased, the nominee can claim the scheme benefits by submitting relevant identity proof and certificates.",
  "16. If the passbook is lost, a duplicate will be issued only after a written request is received from the customer.",
  "17. If jewellery is not purchased within 35 days from the maturity date, the customer's accumulated amount will be credited as cash only.",
  "18. Upon scheme maturity, the process will be completed via OTP.",
  "19. This scheme cannot be combined with other schemes, festival offers, or discounts.",
  "20. The company is not responsible for fluctuations in the market price of gold.",
  "21. The company reserves the right to modify the terms and conditions at any time. Any disputes are subject to the jurisdiction of the Devakottai Court."
];

const DIGI_GOLD_BENEFITS_EN = [
  "1. Under this scheme, you can save in gold starting from ₹100. You can deposit money and save gold at any time and any number of times. The tenure starts from the first payment.",
  "2. The scheme duration is 330 days only.",
  "3. In this scheme: \n- Up to 100 days: 4% bonus\n- 101st to 200th day: 2% bonus\n- 201st to 300th day: 1% bonus\nNo benefits will be provided for deposits made during the final 30 days (i.e. from the 301st to the 330th day).",
  "4. The deposits paid will be credited as gold weight at the prevailing market rate of that day.",
  "5. Wastage, making charges, stone charges, hallmarking charges, and GST must be paid under this scheme.",
  "6. Gold coins can be purchased under this scheme.",
  "7. If you withdraw before the maturity date, scheme benefits will not be provided, and no cash refunds will be given.",
  "8. Only the person whose name is registered at the time of enrollment can close/complete the scheme. If the registered person is disabled or deceased, the nominee can claim the scheme benefits by submitting relevant identity proof and certificates.",
  "9. Upon scheme maturity, the process will be completed via OTP.",
  "10. This scheme cannot be combined with other schemes, festival offers, or discounts.",
  "11. If jewellery is not purchased within 35 days from the maturity date, the customer's accumulated amount will be credited as cash only.",
  "12. Customers must submit their PAN card details when joining this scheme.",
  "13. Only readymade jewellery can be purchased under this scheme.",
  "14. The company reserves the right to modify the terms and conditions at any time. Any disputes are subject to the jurisdiction of the Devakottai Court."
];

const getSchemeBenefits = (title: string, language: 'Tamil' | 'English'): string[] => {
  const titleUpper = title.toUpperCase();
  if (language === 'Tamil') {
    if (titleUpper.includes('GOLDEN SEED')) {
      return GOLDEN_SEED_BENEFITS;
    }
    if (titleUpper.includes('GOLDEN MONEY')) {
      return GOLDEN_MONEY_BENEFITS;
    }
    if (titleUpper.includes('DAILY')) {
      return DAILY_SAVINGS_BENEFITS;
    }
    if (titleUpper.includes('ONE TIME')) {
      return ONE_TIME_INVESTMENT_BENEFITS;
    }
    if (titleUpper.includes('DIGI GOLD')) {
      return DIGI_GOLD_BENEFITS;
    }
  } else {
    if (titleUpper.includes('GOLDEN SEED')) {
      return GOLDEN_SEED_BENEFITS_EN;
    }
    if (titleUpper.includes('GOLDEN MONEY')) {
      return GOLDEN_MONEY_BENEFITS_EN;
    }
    if (titleUpper.includes('DAILY')) {
      return DAILY_SAVINGS_BENEFITS_EN;
    }
    if (titleUpper.includes('ONE TIME')) {
      return ONE_TIME_INVESTMENT_BENEFITS_EN;
    }
    if (titleUpper.includes('DIGI GOLD')) {
      return DIGI_GOLD_BENEFITS_EN;
    }
  }
  return [
    "0% wastage and making charges on maturity",
    "Flexible and secure payment options",
    "Transparent live gold rate conversion"
  ];
};

export default function SchemeDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { type, name: routeName, amount, goldType } = params;

  const { colors } = useTheme();
  const { t } = useTranslation();
  const { scrollBottom } = useAppSafeArea();

  // Selected scheme properties
  const isFixed = type === 'FIXED_TERM';
  const schemeTitleText = routeName ? String(routeName) : (isFixed ? 'Fixed Term Swarna Plan' : 'Flexi Gold Accumulator');

  let schemeDescText = isFixed
    ? 'Maximize your gold savings with a disciplined 11-month fixed instalment plan. Build secure wealth systematically.'
    : 'Save gold at your own convenience. Flexible deposits anytime you wish, tailored to help you build gold wealth at your own pace.';

  if (routeName) {
    const nameStr = String(routeName).toUpperCase();
    if (nameStr.includes('GOLDEN SEED')) {
      schemeDescText = 'Save gold systematically based on gold weight each month and receive a massive 50% discount on making/wastage charges.';
    } else if (nameStr.includes('GOLDEN MONEY')) {
      schemeDescText = 'Disciplined monthly cash saving plan with flexible maturity benefit of 0% wastage or 1 full month instalment bonus.';
    } else if (nameStr.includes('DAILY SAVINGS')) {
      schemeDescText = 'Flexible daily saving option allowing you to save money step-by-step with zero wastage upon redemption.';
    } else if (nameStr.includes('ONE TIME')) {
      schemeDescText = 'Pay a single one-time lump sum and buy your dream jewellery with 100% wastage discount upon maturity.';
    } else if (nameStr.includes('DIGI GOLD')) {
      schemeDescText = 'Start accumulating pure gold digitally from the comfort of your home starting from just ₹100.';
    }
  }

  // Scheme Join States
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState('');
  const [fontSizeIndex, setFontSizeIndex] = useState(1); // 0 = Small, 1 = Regular, 2 = Large

  // ── Benefits Language (LOCAL – does NOT affect the global app language) ──────
  // Seeded from the global language so it respects the user's default preference,
  // but toggling here is purely scoped to the Scheme Benefits section.
  const globalLanguage = useUIStore((state) => state.language || 'English') as 'Tamil' | 'English';
  const [benefitsLang, setBenefitsLang] = useState<'Tamil' | 'English'>(globalLanguage);

  // Keep benefitsLang in sync when global language changes (e.g. user changes it in Profile)
  useEffect(() => {
    setBenefitsLang(globalLanguage);
  }, [globalLanguage]);

  const getFontSizeAndLineHeight = () => {
    switch (fontSizeIndex) {
      case 0:
        return { fontSize: 12, lineHeight: 18 };
      case 2:
        return { fontSize: 17, lineHeight: 25 };
      case 1:
      default:
        return { fontSize: 14, lineHeight: 21 };
    }
  };

  const { fontSize: activeFontSize, lineHeight: activeLineHeight } = getFontSizeAndLineHeight();

  const handleProceedToJoin = () => {
    if (!agreedToTerms) {
      setError(t('validationTermsRequired') || 'You must agree to the terms and conditions.');
      return;
    }

    setError('');
    router.push({
      pathname: '/(app)/investment',
      params: {
        type,
        name: routeName,
        amount: amount ? String(amount) : undefined,
        goldType: goldType ? String(goldType) : undefined
      },
    } as any);
  };

  const styles = getStyles(colors);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.app }]} edges={['left', 'right']}>
      <AppHeader
        title={t('schemeDetailsTitle') || 'Scheme Details'}
        onBackPress={() => router.back()}
        showBack
      />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Scheme Card */}
        <Card variant="default" style={styles.schemeCard}>
          <View style={styles.schemeHeaderRow}>
            <View style={styles.iconWrap}>
              <MaterialCommunityIcons
                name="lock-check"
                size={28}
                color={Colors.gold.gold}
              />
            </View>
            <View style={styles.schemeHeaderInfo}>
              <Text style={[styles.schemeTitle, { color: colors.text.primary }]}>{schemeTitleText}</Text>
              <Text style={[styles.schemeSubtitle, { color: colors.text.muted }]}>Tenure: 11 Months</Text>
            </View>
          </View>
          <Text style={[styles.schemeDescription, { color: colors.text.secondary }]}>
            {schemeDescText}
          </Text>

          {/* Scheme benefits / features for enhanced premium visual aesthetics */}
          <View style={styles.featuresContainer}>
            <View style={styles.featuresHeaderRow}>
              <Text style={[styles.featuresHeading, { color: colors.text.primary, marginTop: Spacing[1] }]}>{t('schemeBenefitsLabel')}</Text>
              <View style={styles.controlsCol}>
                {/* Language Switcher — LOCAL scope only, does NOT change global language */}
                <View style={styles.zoomContainer}>
                  <Text style={[styles.zoomLabel, { color: colors.text.muted }]}>Language:</Text>
                  <TouchableOpacity
                    style={[styles.zoomBtn, benefitsLang === 'Tamil' && styles.zoomBtnActive]}
                    onPress={() => setBenefitsLang('Tamil')}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={[styles.zoomBtnText, { color: benefitsLang === 'Tamil' ? Colors.gold.gold : colors.text.secondary, fontSize: 10 }]}>தமிழ்</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.zoomBtn, benefitsLang === 'English' && styles.zoomBtnActive]}
                    onPress={() => setBenefitsLang('English')}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={[styles.zoomBtnText, { color: benefitsLang === 'English' ? Colors.gold.gold : colors.text.secondary, fontSize: 10 }]}>EN</Text>
                  </TouchableOpacity>
                </View>

                {/* Text Size Switcher */}
                <View style={styles.zoomContainer}>
                  <Text style={[styles.zoomLabel, { color: colors.text.muted }]}>Text Size:</Text>
                  <TouchableOpacity
                    style={[styles.zoomBtn, fontSizeIndex === 0 && styles.zoomBtnActive]}
                    onPress={() => setFontSizeIndex(0)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={[styles.zoomBtnText, { color: fontSizeIndex === 0 ? Colors.gold.gold : colors.text.secondary }]}>A-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.zoomBtn, fontSizeIndex === 1 && styles.zoomBtnActive]}
                    onPress={() => setFontSizeIndex(1)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={[styles.zoomBtnText, { color: fontSizeIndex === 1 ? Colors.gold.gold : colors.text.secondary }]}>A</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.zoomBtn, fontSizeIndex === 2 && styles.zoomBtnActive]}
                    onPress={() => setFontSizeIndex(2)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={[styles.zoomBtnText, { color: fontSizeIndex === 2 ? Colors.gold.gold : colors.text.secondary }]}>A+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
            {getSchemeBenefits(schemeTitleText, benefitsLang).map((benefit, index) => (
              <View key={index} style={styles.featureItem}>
                <MaterialCommunityIcons name="check-circle" size={18} color={Colors.gold.gold} style={{ marginTop: 2 }} />
                <Text style={[styles.featureText, { color: colors.text.secondary, fontSize: activeFontSize, lineHeight: activeLineHeight }]}>
                  {benefit}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Agreement Checkbox */}
        <View style={styles.agreementSection}>
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => {
              setAgreedToTerms(!agreedToTerms);
              if (error) setError('');
            }}
            activeOpacity={0.8}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agreedToTerms }}
          >
            <MaterialCommunityIcons
              name={agreedToTerms ? 'checkbox-marked' : 'checkbox-blank-outline'}
              size={24}
              color={agreedToTerms ? Colors.gold.gold : colors.text.secondary}
            />
            <Text style={[styles.checkboxText, { color: colors.text.secondary }]}>
              {t('agreeTerms') || 'I agree to the Terms & Conditions and rules of this scheme'}
            </Text>
          </TouchableOpacity>
          {error ? (
            <Text style={[styles.inputError, { color: colors.text.negative }]}>
              {error}
            </Text>
          ) : null}
        </View>

        {/* Join Scheme Button */}
        <PrimaryButton
          label={t('joinScheme') || 'Join Scheme'}
          onPress={handleProceedToJoin}
          disabled={!agreedToTerms}
          fullWidth
          style={styles.joinButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[4],
    // paddingBottom set dynamically via useAppSafeArea
  },
  schemeCard: {
    padding: Spacing[4],
    borderWidth: 1.5,
    borderColor: Colors.gold.gold,
    borderRadius: Radius.lg,
    marginBottom: Spacing[6],
    backgroundColor: colors.background.elevated,
  },
  schemeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing[4],
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.gold.gold,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing[3],
    backgroundColor: 'rgba(212, 175, 55, 0.12)',
  },
  schemeHeaderInfo: {
    flex: 1,
  },
  schemeTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  schemeSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  schemeDescription: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 20,
    marginBottom: Spacing[4],
  },
  featuresContainer: {
    borderTopWidth: 1,
    borderTopColor: colors.border.muted,
    paddingTop: Spacing[4],
    marginTop: Spacing[2],
  },
  featuresHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing[3],
  },
  controlsCol: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: Spacing[2],
  },
  featuresHeading: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  zoomContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[1],
    backgroundColor: colors.background.app,
    borderRadius: Radius.sm,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.border.muted,
  },
  zoomLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    marginRight: Spacing[1],
    paddingLeft: Spacing[2],
  },
  zoomBtn: {
    paddingHorizontal: Spacing[2],
    paddingVertical: 5,
    borderRadius: Radius.xs,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 32,
  },
  zoomBtnActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
  },
  zoomBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    fontWeight: FontWeight.bold,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing[2],
    marginVertical: Spacing[1.5],
  },
  featureText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    flex: 1,
    lineHeight: 20,
  },
  agreementSection: {
    marginBottom: Spacing[6],
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    paddingHorizontal: Spacing[1],
  },
  checkboxText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    flex: 1,
  },
  inputError: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    marginTop: Spacing[2],
    paddingHorizontal: Spacing[1],
  },
  joinButton: {
    marginTop: Spacing[2],
  },
});
