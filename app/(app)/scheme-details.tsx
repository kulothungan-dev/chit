/**
 * AGS Thangamaligai — Screen: Scheme Details
 *
 * Route: /(app)/scheme-details
 * Renders details of the selected scheme (Flexi Gold or Fixed Term),
 * and allows accepting the terms and conditions to proceed to enrollment/investment.
 */

import React, { useState } from 'react';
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
import { useTranslation } from '@/utils/i18n';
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

const getSchemeBenefits = (title: string): string[] => {
  const titleUpper = title.toUpperCase();
  if (titleUpper.includes('GOLDEN SEED')) {
    return GOLDEN_SEED_BENEFITS;
  }
  if (titleUpper.includes('GOLDEN MONEY')) {
    return [
      "1. Save monthly cash installment and buy gold jewelry upon maturity.",
      "2. 0% wastage discount or receive 1 full month installment as bonus.",
      "3. Flexible payment options via UPI, NetBanking, Debit Card.",
      "4. Minimum monthly payment amount is ₹1,000.",
      "5. Tenure is 11 months, mature after the final payment completion."
    ];
  }
  if (titleUpper.includes('DAILY')) {
    return [
      "1. Save daily flexible amounts from ₹100 onwards.",
      "2. Buy jewelry with 0% wastage charges.",
      "3. Daily rates will be updated automatically.",
      "4. Track all details instantly on mobile ledger."
    ];
  }
  if (titleUpper.includes('ONE TIME')) {
    return [
      "1. Pay one-time lump sum to lock in the gold rate.",
      "2. Buy gold jewelry with 100% wastage discount on maturity.",
      "3. Minimum tenure and rules apply as per the plan guidelines."
    ];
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
  const { type, name: routeName } = params;
  
  const { colors } = useTheme();
  const { t } = useTranslation();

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
      params: { type, name: routeName },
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
        contentContainerStyle={styles.scrollContent}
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
              <Text style={[styles.featuresHeading, { color: colors.text.primary }]}>Scheme Benefits</Text>
              <View style={styles.zoomContainer}>
                <Text style={[styles.zoomLabel, { color: colors.text.muted }]}>Text Size:</Text>
                <TouchableOpacity 
                  style={[styles.zoomBtn, fontSizeIndex === 0 && styles.zoomBtnActive]} 
                  onPress={() => setFontSizeIndex(0)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.zoomBtnText, { color: fontSizeIndex === 0 ? Colors.gold.gold : colors.text.secondary }]}>A-</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.zoomBtn, fontSizeIndex === 1 && styles.zoomBtnActive]} 
                  onPress={() => setFontSizeIndex(1)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.zoomBtnText, { color: fontSizeIndex === 1 ? Colors.gold.gold : colors.text.secondary }]}>A</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.zoomBtn, fontSizeIndex === 2 && styles.zoomBtnActive]} 
                  onPress={() => setFontSizeIndex(2)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.zoomBtnText, { color: fontSizeIndex === 2 ? Colors.gold.gold : colors.text.secondary }]}>A+</Text>
                </TouchableOpacity>
              </View>
            </View>
            {getSchemeBenefits(schemeTitleText).map((benefit, index) => (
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
    paddingBottom: Spacing[8],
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
    alignItems: 'center',
    marginBottom: Spacing[3],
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
    padding: 2,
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
    paddingVertical: 2,
    borderRadius: Radius.xs,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 26,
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
