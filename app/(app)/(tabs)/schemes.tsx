/**
 * AGS Thangamaligai — Screen: My Schemes
 *
 * Route: /(app)/(tabs)/schemes
 * Displays enrolled saving schemes categorized by Active and Completed.
 */

import React, { useState, useCallback, useMemo, useRef } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, Text, Modal, useWindowDimensions, Platform, Share, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { File, Paths } from 'expo-file-system';
import { Asset, Album, usePermissions } from 'expo-media-library';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader, EmptyState, TabSelector, ConfirmationModal } from '@/components/ui';
import type { TransactionItem } from '@/components/ui';

// ── Feature Components ────────────────────────────────────────────────────────
import { SchemeCard } from '@/features/schemes/components/SchemeCard';

// ── Mock Data ─────────────────────────────────────────────────────────────────

// ── State Stores ─────────────────────────────────────────────────────────────
import { useAuthStore } from '@/stores/authStore';
import { useSchemeStore } from '@/stores/schemeStore';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';

// ── Types & Constants ─────────────────────────────────────────────────────────
import { SchemeStatus, Scheme } from '@/types';
import { Colors, Spacing, Radius, FontFamily, FontSize, FontWeight, LetterSpacing } from '@/constants';
import { resolveSchemeRule, calculateNextDueDate } from '@/utils/schemeRules';
import { showSuccess, showError, showWarning, showInfo } from '@/utils/toast';

// ─── Constants ────────────────────────────────────────────────────────────────

type TabKey = 'ACTIVE' | 'COMPLETED';

const DUMMY_LEDGER: TransactionItem[] = [
  {
    id: 'TXN-908172',
    date: '15 Jun 2026',
    scheme: 'AGS Swarna Sakthi',
    amount: '₹5,000',
    weight: '0.781 g',
    method: 'UPI (GPay)',
    status: 'Success',
  },
  {
    id: 'TXN-897261',
    date: '10 May 2026',
    scheme: 'AGS Swarna Sakthi',
    amount: '₹5,000',
    weight: '0.802 g',
    method: 'NetBanking',
    status: 'Success',
  },
  {
    id: 'TXN-881927',
    date: '12 Apr 2026',
    scheme: 'AGS Swarna Sakthi',
    amount: '₹5,000',
    weight: '0.814 g',
    method: 'Debit Card',
    status: 'Success',
  },
  {
    id: 'TXN-871625',
    date: '15 Mar 2026',
    scheme: 'AGS Swarna Sakthi',
    amount: '₹5,000',
    weight: '0.840 g',
    method: 'UPI (PhonePe)',
    status: 'Success',
  },
  {
    id: 'TXN-861092',
    date: '10 Feb 2026',
    scheme: 'AGS Swarna Sakthi',
    amount: '₹5,000',
    weight: '0.825 g',
    method: 'UPI (GPay)',
    status: 'Failed',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Screen Component
// ─────────────────────────────────────────────────────────────────────────────

export default function MySchemesScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { width: screenWidth } = useWindowDimensions();
  const styles = getStyles(colors);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('ACTIVE');
  const horizontalFlatListRef = useRef<FlatList>(null);

  // User info
  const { user } = useAuthStore();

  // Modals state
  const [selectedSchemeForReceipts, setSelectedSchemeForReceipts] = useState<Scheme | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<(TransactionItem & { receiptNo?: string }) | null>(null);

  /* Toast states removed */

  // Media Library permissions & downloading state
  const [permissionResponse, requestPermission] = usePermissions();
  const [isDownloading, setIsDownloading] = useState(false);

  // Close modals when screen loses focus (user navigates away to another tab)
  useFocusEffect(
    useCallback(() => {
      return () => {
        setSelectedSchemeForReceipts(null);
        setSelectedReceipt(null);
      };
    }, [])
  );

  // ── Metrics & Filters ────────────────────────────────────────────────────────

  // Scheme payment overrides from the store (incremented on each successful Pay)
  const payments = useSchemeStore((state) => state.payments);
  const schemes = useSchemeStore((state) => state.schemes);

  /**
   * Derive effective scheme list:
   * - Apply any in-app additional payments to monthsCompleted
   * - Promote ACTIVE schemes where all dues are now paid to COMPLETED
   */
  const resolvedSchemes = useMemo<Scheme[]>(() => {
    return schemes.map((scheme) => {
      const entry = payments[scheme.schemeId];
      const additionalPaid = entry?.additionalPaid ?? 0;
      const effectiveMonthsCompleted = scheme.monthsCompleted + additionalPaid;

      // Sum raw weight from individual transactions for accuracy (each uses its own board rate)
      const successAttempts = entry?.attempts?.filter(a => a.status === 'Success') ?? [];
      const extraWeightFromAttempts = successAttempts.reduce((sum, a) => {
        // Use weightRaw if available (new format), fall back to amountRaw / 7200 (legacy)
        const w = (a as any).weightRaw ?? ((a as any).amountRaw ? (a as any).amountRaw / 7200 : 0);
        return sum + w;
      }, 0);
      // For attempts that have no weightRaw/amountRaw (pre-migration), fall back to per-instalment estimate
      const extraWeight = extraWeightFromAttempts > 0
        ? extraWeightFromAttempts
        : (additionalPaid * scheme.monthlyInstalment) / 7200;

      const extraAmount = additionalPaid * scheme.monthlyInstalment;

      // Dynamically advance nextDueDate based on additionalPaid payments
      let dynamicNextDueDate = scheme.nextDueDate;
      if (additionalPaid > 0 && scheme.nextDueDate) {
        const rule = resolveSchemeRule(scheme.name, scheme.type, scheme.monthlyInstalment, scheme.nextDueDate);
        let currentDueDate = scheme.nextDueDate.split('T')[0]; // only date part
        for (let i = 0; i < additionalPaid; i++) {
          currentDueDate = calculateNextDueDate(currentDueDate, rule.frequency);
        }
        dynamicNextDueDate = currentDueDate;
      }

      const updatedScheme: Scheme = {
        ...scheme,
        monthsCompleted: effectiveMonthsCompleted,
        totalSavedAmount: scheme.totalSavedAmount + extraAmount,
        totalWeightSaved: scheme.totalWeightSaved + extraWeight,
        nextDueDate: dynamicNextDueDate,
      };

      if (updatedScheme.status !== SchemeStatus.ACTIVE) return updatedScheme;
      // Promote to COMPLETED when all dues are paid
      if (effectiveMonthsCompleted >= scheme.totalMonths) {
        return { ...updatedScheme, status: SchemeStatus.COMPLETED };
      }
      return updatedScheme;
    });
  }, [payments, schemes]);

  const activeCount = useMemo(() => resolvedSchemes.filter(s => s.status === SchemeStatus.ACTIVE).length, [resolvedSchemes]);
  const completedCount = useMemo(() => resolvedSchemes.filter(s => s.status === SchemeStatus.COMPLETED).length, [resolvedSchemes]);

  const tabs = useMemo(() => [
    { key: 'ACTIVE' as TabKey, label: `${t('activeSchemes')} (${activeCount})` },
    { key: 'COMPLETED' as TabKey, label: `${t('completed')} (${completedCount})` },
  ], [t, activeCount, completedCount]);

  const totalSchemes = resolvedSchemes.length;
  const totalInvested = resolvedSchemes.reduce((sum, s) => sum + s.totalSavedAmount, 0);
  const totalGoldSaved = resolvedSchemes.reduce((sum, s) => sum + s.totalWeightSaved, 0);

  const schemeReceipts = useMemo(() => {
    if (!selectedSchemeForReceipts) return [];
    
    // Get additional payments made in-app
    const schemePaymentEntry = payments[selectedSchemeForReceipts.schemeId];
    const attempts = schemePaymentEntry?.attempts ?? [];
    
    let newTxns = [];
    
    if (attempts.length > 0) {
      // Map attempts to include the scheme name
      newTxns = [...attempts].reverse().map(txn => ({
        ...txn,
        scheme: selectedSchemeForReceipts.name,
      }));
    } else {
      const additionalPaid = schemePaymentEntry?.additionalPaid ?? 0;
      const paymentTimes = schemePaymentEntry?.paymentTimes ?? [];
      
      // Fallback generator for backward compatibility
      newTxns = Array.from({ length: additionalPaid }).map((_, idx) => {
        const timeIndex = additionalPaid - 1 - idx;
        let formattedDate = '';
        if (paymentTimes[timeIndex]) {
          formattedDate = paymentTimes[timeIndex];
        } else {
          const d = new Date();
          d.setDate(d.getDate() - idx);
          const day = String(d.getDate()).padStart(2, '0');
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          const month = months[d.getMonth()];
          const year = d.getFullYear();
          formattedDate = `${day} ${month} ${year}, 04:30 PM`;
        }
        
        const txnId = `TXN-GEN-${selectedSchemeForReceipts.schemeId}-${1000 + idx}`;
        const receiptNo = `REC-GEN-${selectedSchemeForReceipts.schemeId}-${1000 + idx}`;
        
        return {
          id: txnId,
          date: formattedDate,
          scheme: selectedSchemeForReceipts.name,
          amount: `₹${selectedSchemeForReceipts.monthlyInstalment.toLocaleString('en-IN')}`,
          weight: `${(selectedSchemeForReceipts.monthlyInstalment / 7200).toFixed(3)} g`,
          method: 'UPI (GPay)',
          status: 'Success' as const,
          receiptNo,
          goldRatePerGram: 7200,
        };
      });
    }

    const parseTxnDate = (dateStr: string): number => {
      if (!dateStr) return 0;
      try {
        const match = dateStr.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4}),\s+(\d{1,2}):(\d{2})\s+(AM|PM)$/i);
        if (match) {
          const [_, dayStr, monthStr, yearStr, hourStr, minStr, ampm] = match;
          const day = parseInt(dayStr, 10);
          const year = parseInt(yearStr, 10);
          const hourVal = parseInt(hourStr, 10);
          const min = parseInt(minStr, 10);
          const months: Record<string, number> = {
            jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
            jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
          };
          const month = months[monthStr.toLowerCase()] ?? 0;
          let hour = hourVal;
          if (ampm.toUpperCase() === 'PM' && hour < 12) hour += 12;
          else if (ampm.toUpperCase() === 'AM' && hour === 12) hour = 0;
          return new Date(year, month, day, hour, min).getTime();
        }

        const matchSimple = dateStr.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/i);
        if (matchSimple) {
          const [_, dayStr, monthStr, yearStr] = matchSimple;
          const day = parseInt(dayStr, 10);
          const year = parseInt(yearStr, 10);
          const months: Record<string, number> = {
            jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
            jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
          };
          const month = months[monthStr.toLowerCase()] ?? 0;
          return new Date(year, month, day).getTime();
        }
      } catch {}
      const parsed = Date.parse(dateStr);
      return isNaN(parsed) ? 0 : parsed;
    };

    const combined = [...newTxns];
    combined.sort((a, b) => parseTxnDate(b.date) - parseTxnDate(a.date));

    // Only return successful payments/receipts that have actually been made
    return combined.filter((t) => t.status === 'Success');
  }, [payments, selectedSchemeForReceipts]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handlePayPress = useCallback((scheme: Scheme) => {
    router.push({
      pathname: '/(app)/pay',
      params: {
        schemeId: scheme.schemeId,
        schemeName: scheme.name,
        amount: String(scheme.monthlyInstalment),
        dueDate: scheme.nextDueDate,
      },
    } as any);
  }, [router]);

  const handleHistoryPress = useCallback((scheme: Scheme) => {
    setSelectedSchemeForReceipts(scheme);
  }, []);

  /* triggerToast callback removed */

  const generateReceiptPDF = useCallback(async (receipt: TransactionItem & { receiptNo?: string }): Promise<string> => {
    const userName = user?.name || 'Valued Member';
    const isSuccess = receipt.status === 'Success';
    
    let PrintModule: any;
    try {
      PrintModule = require('expo-print');
    } catch (e) {
      console.warn('Print module missing.', e);
      throw new Error('PDF generation module is missing.');
    }

    const htmlContent = `
      <html>
        <head>
          <style>
            body {
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              padding: 24px;
              color: #333;
              background-color: #fff;
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
            }
            .title {
              font-size: 24px;
              font-weight: bold;
              letter-spacing: 1px;
              color: #1a1a1a;
            }
            .subtitle {
              font-size: 14px;
              color: #666;
              margin-top: 4px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .dashed {
              border-top: 2px dashed #ccc;
              margin: 16px 0;
            }
            .details-grid {
              margin: 12px 0;
            }
            .row {
              display: flex;
              justify-content: space-between;
              margin: 8px 0;
              font-size: 14px;
            }
            .label {
              font-weight: bold;
            }
            .footer {
              text-align: center;
              font-size: 12px;
              color: #888;
              margin-top: 30px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">AGS THANGAMALIGAI</div>
            <div class="subtitle">${isSuccess ? 'Official Gold Saving Chit Receipt' : 'Transaction Failure Report'}</div>
          </div>
          <div class="dashed"></div>
          <div class="details-grid">
            <div class="row">
              <span>${isSuccess ? 'Receipt No:' : 'Transaction ID:'}</span>
              <span class="label">${isSuccess ? receipt.receiptNo : receipt.id}</span>
            </div>
            <div class="row">
              <span>Date &amp; Time:</span>
              <span>${receipt.date.includes(',') ? receipt.date : `${receipt.date}, 04:30 PM`}</span>
            </div>
            <div class="row">
              <span>Scheme Name:</span>
              <span>${receipt.scheme}</span>
            </div>
            <div class="row">
              <span>Customer:</span>
              <span>${userName}</span>
            </div>
          </div>
          <div class="dashed"></div>
          <div class="details-grid">
            <div class="row">
              <span>Dues Paid:</span>
              <span>${isSuccess ? '1 Month' : '0 Month (Failed)'}</span>
            </div>
            <div class="row">
              <span>Gold Rate:</span>
              <span>Rs. ${(receipt.goldRatePerGram || 7200).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / g</span>
            </div>
            <div class="row">
              <span>Gold Saved:</span>
              <span class="label">${isSuccess ? receipt.weight : '--'}</span>
            </div>
          </div>
          <div class="dashed"></div>
          <div class="details-grid">
            <div class="row" style="font-size: 18px; font-weight: bold;">
              <span>${isSuccess ? 'Amount Paid:' : 'Attempted Amt:'}</span>
              <span>${receipt.amount}</span>
            </div>
            <div class="row">
              <span>Payment Mode:</span>
              <span>${receipt.method}</span>
            </div>
            <div class="row">
              <span>Status:</span>
              <span style="color: ${isSuccess ? '#1b8a3c' : '#c92a2a'}; font-weight: bold;">${receipt.status.toUpperCase()}</span>
            </div>
          </div>
          <div class="dashed"></div>
          <div class="footer">
            ${isSuccess ? 'Thank you for saving gold with us!' : 'Please try again or contact customer support.'}
          </div>
        </body>
      </html>
    `;

    const { uri: tempUri } = await PrintModule.printToFileAsync({ html: htmlContent });
    const fileName = `${receipt.receiptNo || receipt.id}.pdf`;

    const tempFile = new File(tempUri);
    const destFile = new File(Paths.document, fileName);
    await tempFile.copy(destFile, { overwrite: true });

    return destFile.uri;
  }, [user]);

  const handleDownloadPDF = useCallback(async (receipt: TransactionItem & { receiptNo?: string }) => {
    try {
      const isSuccess = receipt.status === 'Success';
      
      if (Platform.OS === 'web') {
        const userName = user?.name || 'Valued Member';
        const content = 
`AGS THANGAMALIGAI
${isSuccess ? 'OFFICIAL CHIT RECEIPT' : 'TRANSACTION FAILURE REPORT'}

${isSuccess ? 'Receipt No' : 'Transaction ID'}   : ${isSuccess ? receipt.receiptNo : receipt.id}
Date & Time  : ${receipt.date.includes(',') ? receipt.date : `${receipt.date}, 04:30 PM`}
Scheme Name  : ${receipt.scheme}
Customer     : ${userName}

Dues Paid    : ${isSuccess ? '1 Month' : '0 Month (Failed)'}
Gold Rate    : Rs. ${(receipt.goldRatePerGram || 7200).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / g
Gold Saved   : ${isSuccess ? receipt.weight : '--'}
----------------------------------------
${isSuccess ? 'Amount Paid' : 'Attempted Amt'}  : ${receipt.amount}
Payment Mode : ${receipt.method}
Status       : ${receipt.status.toUpperCase()}

${isSuccess ? 'Thank you for saving gold with us!' : 'Please try again or contact support.'}`;

        const pdfHeader = "%PDF-1.4\n";
        const pdfCatalog = "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n";
        const pdfPages = "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n";
        const pdfPage = "3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 595.28 841.89] /Contents 5 0 R >>\nendobj\n";
        const pdfFont = "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n";
        
        const escapedText = content.replace(/[()]/g, '\\$&');
        const lines = escapedText.split('\n');
        
        let streamContent = "BT\n/F1 12 Tf\n18 TL\n50 780 Td\n";
        for (const line of lines) {
          streamContent += `(${line}) Tj T*\n`;
        }
        streamContent += "ET";
        
        const streamLength = streamContent.length;
        const pdfStreamObj = `5 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj\n`;
        
        const pdfTrailer = 
`xref\n0 6\n0000000000 65535 f \n` +
`trailer\n<< /Size 6 /Root 1 0 R >>\n` +
`startxref\n300\n%%EOF`;

        const pdfData = pdfHeader + pdfCatalog + pdfPages + pdfPage + pdfFont + pdfStreamObj + pdfTrailer;
        
        const blob = new Blob([pdfData], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${receipt.receiptNo || receipt.id}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        showSuccess('Receipt PDF has been saved to your device.', 'PDF Downloaded');
        return;
      }

      setIsDownloading(true);

      const pdfUri = await generateReceiptPDF(receipt);

      if (Platform.OS === 'android') {
        let perm = permissionResponse;
        if (!perm || perm.status !== 'granted') {
          perm = await requestPermission();
        }
        if (perm.status !== 'granted') {
          showWarning('Storage permission is required to save the receipt PDF.', 'Permission Denied');
          setIsDownloading(false);
          return;
        }

        const asset = await Asset.create(pdfUri);

        let album = await Album.get('Download');
        if (album) {
          await album.add(asset);
        } else {
          await Album.create('Download', [asset]);
        }

        showSuccess('Receipt PDF has been saved to your Download folder.', 'PDF Downloaded');
      } else if (Platform.OS === 'ios') {
        let SharingModule: any;
        try {
          SharingModule = require('expo-sharing');
        } catch (e) {
          console.warn('Sharing module missing.', e);
          showError('PDF sharing module is missing in this build.', 'Download Failed');
          setIsDownloading(false);
          return;
        }

        const isSharingAvailable = SharingModule && (await SharingModule.isAvailableAsync());
        if (isSharingAvailable) {
          await SharingModule.shareAsync(pdfUri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Save PDF Receipt',
          });
        } else {
          showError('Sharing is not available on this device.', 'Download Failed');
        }
      }
    } catch (error) {
      console.error('Error downloading PDF receipt:', error);
      showError('An error occurred while generating or saving the receipt PDF. Please try again.', 'Download Failed');
    } finally {
      setIsDownloading(false);
    }
  }, [user, permissionResponse, requestPermission, generateReceiptPDF]);

  const handleShareReceiptPDF = useCallback(async (receipt: TransactionItem & { receiptNo?: string }) => {
    try {
      if (Platform.OS === 'web') {
        showWarning('Sharing is not supported on web.', 'Share Failed');
        return;
      }

      let SharingModule: any;
      try {
        SharingModule = require('expo-sharing');
      } catch (e) {
        console.warn('Sharing module missing.', e);
        showError('PDF sharing module is missing in this build.', 'Share Failed');
        return;
      }

      const pdfUri = await generateReceiptPDF(receipt);
      const isSharingAvailable = SharingModule && (await SharingModule.isAvailableAsync());
      if (isSharingAvailable) {
        await SharingModule.shareAsync(pdfUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Share PDF Receipt',
        });
      } else {
        showError('Sharing is not available on this device.', 'Share Failed');
      }
    } catch (error) {
      console.error('Error sharing PDF receipt:', error);
      showError('Could not share PDF receipt.', 'Share Failed');
    }
  }, [generateReceiptPDF]);

  const handleShareReceipt = useCallback(async (receipt: TransactionItem & { receiptNo?: string }) => {
    try {
      const userName = user?.name || 'Valued Member';
      const isSuccess = receipt.status === 'Success';
      const message = 
`AGS THANGAMALIGAI — ${isSuccess ? 'Gold Chit Scheme Receipt' : 'Transaction Failure Report'}
----------------------------------------
${isSuccess ? 'Receipt No' : 'Transaction ID'}: ${isSuccess ? receipt.receiptNo : receipt.id}
Customer  : ${userName}
Scheme    : ${receipt.scheme}
Date      : ${receipt.date}
Gold Rate : Rs. ${(receipt.goldRatePerGram || 7200).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / g
Amount    : ${receipt.amount}
Gold Saved: ${isSuccess ? receipt.weight : '--'}
Status    : ${receipt.status.toUpperCase()}
----------------------------------------
${isSuccess ? 'Thank you for saving gold with us!' : 'Please try again or contact support.'}`;

      await Share.share({
        message,
        title: isSuccess ? `AGS Receipt - ${receipt.receiptNo}` : `AGS Transaction Failed - ${receipt.id}`,
      });
    } catch (error) {
      console.error('Error sharing receipt:', error);
      showError('Could not open share provision.', 'Share Failed');
    }
  }, [user]);



  const handleTabChange = useCallback((key: TabKey) => {
    setActiveTab(key);
    const index = tabs.findIndex((t) => t.key === key);
    if (index !== -1) {
      horizontalFlatListRef.current?.scrollToIndex({ index, animated: true });
    }
  }, [tabs]);

  const handleMomentumScrollEnd = useCallback((event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / screenWidth);
    if (index >= 0 && index < tabs.length) {
      setActiveTab(tabs[index].key as TabKey);
    }
  }, [screenWidth, tabs]);

  const getItemLayout = useCallback((data: any, index: number) => ({
    length: screenWidth,
    offset: screenWidth * index,
    index,
  }), [screenWidth]);

  const renderTabPage = useCallback(({ item: tab }: { item: typeof tabs[0] }) => {
    const listData = resolvedSchemes.filter((scheme) => scheme.status === tab.key);

    return (
      <View style={{ width: screenWidth }}>
        <FlatList
          data={listData}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SchemeCard
              scheme={item}
              onPayPress={handlePayPress}
              onHistoryPress={handleHistoryPress}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              title="No record found"
              description={
                tab.key === 'ACTIVE'
                  ? 'You are not enrolled in any gold savings scheme currently.'
                  : 'Your completed schemes will appear here once your tenure is closed.'
              }
              icon="folder-open-outline"
            />
          }
        />
      </View>
    );
  }, [screenWidth, handlePayPress, handleHistoryPress, styles.listContent, resolvedSchemes]);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      {/* ── AppHeader ── */}
      <AppHeader
        title={t('mySchemes')}
        variant="brand"
        showNotification
        notificationCount={2}
        onNotificationPress={() => console.log('notifs')}
      />

      <View style={styles.container}>

        {/* ── Metrics Row ── */}
        <View style={styles.metricsContainer}>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{totalSchemes}</Text>
            <Text style={styles.metricLabel}>Total Schemes</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>₹{totalInvested.toLocaleString('en-IN')}</Text>
            <Text style={styles.metricLabel}>Total Invested</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{totalGoldSaved.toFixed(3)}g</Text>
            <Text style={styles.metricLabel}>Gold Saved</Text>
          </View>
        </View>

        {/* ── Tab Selector ── */}
        <TabSelector
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          style={styles.tabSelector}
        />

        {/* ── Horizontal Scrollable Content Pager ── */}
        <FlatList
          ref={horizontalFlatListRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          data={tabs}
          keyExtractor={(item) => item.key}
          renderItem={renderTabPage}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          getItemLayout={getItemLayout}
          style={styles.horizontalPager}
        />
      </View>

      {/* ── Receipt List Modal ── */}
      <Modal
        visible={selectedSchemeForReceipts !== null}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setSelectedSchemeForReceipts(null)}
      >
        {selectedSchemeForReceipts && (
          <SafeAreaView style={[styles.ledgerFullScreenContainer, { backgroundColor: colors.background.app }]}>
            {/* Header */}
            <View style={[styles.ledgerFullHeader, { borderBottomColor: colors.border.muted }]}>
              <TouchableOpacity
                onPress={() => setSelectedSchemeForReceipts(null)}
                style={styles.ledgerHeaderBackButton}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                accessibilityRole="button"
                accessibilityLabel="Close Receipt List"
              >
                <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text.primary} />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.ledgerFullTitle}>Scheme Receipts</Text>
                <Text style={[styles.ledgerFullSubtitle, { color: colors.text.secondary }]}>
                  {selectedSchemeForReceipts.schemeId} — {selectedSchemeForReceipts.name}
                </Text>
              </View>
              {/* Receipt Count Chip */}
              <View style={[styles.txnCountChip, { backgroundColor: colors.background.muted }]}>
                <MaterialCommunityIcons name="file-document" size={13} color={colors.brand.primary} style={{ marginRight: 4 }} />
                <Text style={[styles.txnCountText, { color: colors.brand.primary }]}>
                  {schemeReceipts.length} receipts
                </Text>
              </View>
            </View>

             {/* Receipts FlatList */}
            <FlatList
              data={schemeReceipts}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const isSuccess = item.status === 'Success';
                return (
                  <TouchableOpacity
                    style={[
                      styles.receiptCard,
                      {
                        backgroundColor: colors.background.elevated,
                        borderColor: isSuccess ? colors.border.default : 'rgba(201, 42, 42, 0.2)',
                        borderLeftWidth: 4,
                        borderLeftColor: isSuccess ? colors.brand.primary : Colors.semantic.error,
                      }
                    ]}
                    onPress={() => setSelectedReceipt(item)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`View details of receipt ${isSuccess ? item.receiptNo : item.id}`}
                  >
                    <View style={styles.receiptCardLeft}>
                      <View style={[styles.receiptIconContainer, { backgroundColor: isSuccess ? 'rgba(212, 175, 55, 0.1)' : 'rgba(201, 42, 42, 0.1)' }]}>
                        <MaterialCommunityIcons
                          name={isSuccess ? "file-document-outline" : "alert-circle-outline"}
                          size={24}
                          color={isSuccess ? Colors.gold.gold : Colors.semantic.error}
                        />
                      </View>
                      <View style={styles.receiptTextContainer}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
                          <Text 
                            style={[styles.receiptNumberText, { color: colors.text.primary, flexShrink: 1 }]}
                            numberOfLines={1}
                            ellipsizeMode="middle"
                          >
                            {isSuccess ? item.receiptNo : item.id}
                          </Text>
                          {!isSuccess && (
                            <View style={{ backgroundColor: 'rgba(201, 42, 42, 0.1)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, flexShrink: 0 }}>
                              <Text style={{ fontSize: 9, fontFamily: FontFamily.bold, color: Colors.semantic.error }}>FAILED</Text>
                            </View>
                          )}
                        </View>
                        <Text style={[styles.receiptDateText, { color: colors.text.secondary }]}>{item.date}</Text>
                      </View>
                    </View>
                    <View style={styles.receiptCardRight}>
                      <Text style={[styles.receiptAmountText, { color: isSuccess ? colors.text.primary : Colors.semantic.error }]}>{item.amount}</Text>
                      <Text style={[styles.receiptWeightText, { color: isSuccess ? Colors.gold.gold : colors.text.muted }]}>
                        {isSuccess ? item.weight : '--'}
                      </Text>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={20} color={colors.text.secondary} style={{ marginLeft: Spacing[2] }} />
                  </TouchableOpacity>
                );
              }}
              style={{ flex: 1 }}
              contentContainerStyle={styles.receiptListContent}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <EmptyState
                  title="No records found"
                  description="There are no successful payments/receipts available for this scheme."
                  icon="receipt"
                />
              }
            />
          </SafeAreaView>
        )}
      </Modal>

      {/* ── Receipt Detail Modal (Ticket style card overlay) ── */}
      <Modal
        visible={selectedReceipt !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedReceipt(null)}
      >
        {selectedReceipt && (
          <View style={styles.receiptDetailBackdrop}>
            <View style={[styles.receiptDetailContainer, { backgroundColor: colors.background.card }]}>
              {/* Ticket silhouette side cutouts */}
              <View style={[styles.cutoutLeft, { backgroundColor: 'rgba(0, 0, 0, 0.6)' }]} />
              <View style={[styles.cutoutRight, { backgroundColor: 'rgba(0, 0, 0, 0.6)' }]} />

              <FlatList
                data={[{ key: 'receipt' }]}
                keyExtractor={(item) => item.key}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={styles.receiptScrollArea}
                renderItem={() => (
                  <View style={styles.receiptPaper}>
                    {/* Header branding */}
                    <View style={styles.receiptHeader}>
                      <MaterialCommunityIcons name="crown-outline" size={28} color={Colors.gold.gold} style={{ marginBottom: 4 }} />
                      <Text style={[styles.receiptStoreName, { color: colors.text.primary }]}>AGS THANGAMALIGAI</Text>
                      <Text style={[styles.receiptStoreSub, { color: colors.text.secondary }]}>OFFICIAL CHIT RECEIPT</Text>
                    </View>

                    {/* Dashed Line */}
                    <View style={[styles.dashedLine, { borderColor: colors.border.default }]} />

                    {/* Meta details */}
                    <View style={styles.receiptMetaGrid}>
                      <View style={styles.receiptMetaCol}>
                        <Text style={[styles.receiptMetaLabel, { color: colors.text.secondary }]}>
                          {selectedReceipt.status === 'Success' ? 'Receipt No' : 'Transaction ID'}
                        </Text>
                        <Text style={[styles.receiptMetaValue, { color: colors.text.primary }]}>
                          {selectedReceipt.status === 'Success' ? selectedReceipt.receiptNo : selectedReceipt.id}
                        </Text>
                      </View>
                      <View style={styles.receiptMetaCol}>
                        <Text style={[styles.receiptMetaLabel, { color: colors.text.secondary }]}>Date & Time</Text>
                        <Text style={[styles.receiptMetaValue, { color: colors.text.primary }]}>
                          {selectedReceipt.date.includes(',') ? selectedReceipt.date : `${selectedReceipt.date}, 04:30 PM`}
                        </Text>
                      </View>
                    </View>

                    <View style={[styles.receiptMetaGrid, { marginTop: Spacing[3.5] }]}>
                      <View style={styles.receiptMetaCol}>
                        <Text style={[styles.receiptMetaLabel, { color: colors.text.secondary }]}>Scheme Name</Text>
                        <Text style={[styles.receiptMetaValue, { color: colors.text.primary }]} numberOfLines={1}>{selectedReceipt.scheme}</Text>
                      </View>
                      <View style={styles.receiptMetaCol}>
                        <Text style={[styles.receiptMetaLabel, { color: colors.text.secondary }]}>Customer Name</Text>
                        <Text style={[styles.receiptMetaValue, { color: colors.text.primary }]}>{user?.name || 'Valued Member'}</Text>
                      </View>
                    </View>

                    {/* Dashed Line */}
                    <View style={[styles.dashedLine, { borderColor: colors.border.default }]} />

                    {/* Items/Dues Details */}
                    <View style={styles.receiptItemsTable}>
                      <View style={styles.receiptItemRow}>
                        <Text style={[styles.receiptItemLabel, { color: colors.text.secondary }]}>Dues / Installments</Text>
                        <Text style={[styles.receiptItemValue, { color: colors.text.primary }]}>
                          {selectedReceipt.status === 'Success' ? '1 Month' : '0 Month (Failed)'}
                        </Text>
                      </View>
                      <View style={[styles.receiptItemRow, { marginTop: Spacing[2] }]}>
                        <Text style={[styles.receiptItemLabel, { color: colors.text.secondary }]}>Gold Rate (per gram)</Text>
                        <Text style={[styles.receiptItemValue, { color: colors.text.primary }]}>
                          ₹{(selectedReceipt.goldRatePerGram || 7200).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </Text>
                      </View>
                      <View style={[styles.receiptItemRow, { marginTop: Spacing[2] }]}>
                        <Text style={[styles.receiptItemLabel, { color: colors.text.secondary }]}>Gold Weight Saved</Text>
                        <Text style={[styles.receiptItemValue, { color: selectedReceipt.status === 'Success' ? Colors.gold.gold : colors.text.muted, fontFamily: FontFamily.bold, fontWeight: FontWeight.bold }]}>
                          {selectedReceipt.status === 'Success' ? selectedReceipt.weight : '--'}
                        </Text>
                      </View>

                      <View style={[styles.dashedLine, { borderColor: colors.border.default, marginVertical: Spacing[3] }]} />

                      <View style={styles.receiptTotalRow}>
                        <Text style={[styles.receiptTotalLabel, { color: colors.text.primary }]}>
                          {selectedReceipt.status === 'Success' ? 'Amount Paid' : 'Attempted Amount'}
                        </Text>
                        <Text style={[styles.receiptTotalValue, { color: selectedReceipt.status === 'Success' ? colors.brand.primary : Colors.semantic.error }]}>
                          {selectedReceipt.amount}
                        </Text>
                      </View>
                    </View>

                    {/* Dashed Line */}
                    <View style={[styles.dashedLine, { borderColor: colors.border.default }]} />

                    {/* Payment info */}
                    <View style={styles.receiptItemRow}>
                      <Text style={[styles.receiptItemLabel, { color: colors.text.secondary }]}>Payment Mode</Text>
                      <Text style={[styles.receiptItemValue, { color: colors.text.primary }]}>{selectedReceipt.method}</Text>
                    </View>
                    <View style={[styles.receiptItemRow, { marginTop: Spacing[2] }]}>
                      <Text style={[styles.receiptItemLabel, { color: colors.text.secondary }]}>Transaction Status</Text>
                      <View style={[
                        styles.receiptStatusBadge,
                        { backgroundColor: selectedReceipt.status === 'Success' ? 'rgba(27, 138, 60, 0.1)' : 'rgba(201, 42, 42, 0.1)' }
                      ]}>
                        <MaterialCommunityIcons
                          name={selectedReceipt.status === 'Success' ? "check-circle" : "close-circle"}
                          size={13}
                          color={selectedReceipt.status === 'Success' ? Colors.semantic.success : Colors.semantic.error}
                          style={{ marginRight: 4 }}
                        />
                        <Text style={[
                          styles.receiptStatusText,
                          { color: selectedReceipt.status === 'Success' ? Colors.semantic.success : Colors.semantic.error }
                        ]}>
                          {selectedReceipt.status.toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    {/* Dashed Line */}
                    <View style={[styles.dashedLine, { borderColor: colors.border.default }]} />

                    {/* Visual Barcode */}
                    <View style={styles.barcodeContainer}>
                      <View style={styles.barcodeLines}>
                        {[1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 4, 1, 2].map((w, idx) => (
                          <View
                            key={idx}
                            style={{
                              width: w,
                              height: 36,
                              backgroundColor: colors.text.primary,
                              marginHorizontal: 1,
                            }}
                          />
                        ))}
                      </View>
                      <Text style={[styles.barcodeText, { color: colors.text.secondary }]}>
                        * {selectedReceipt.status === 'Success' ? selectedReceipt.receiptNo : selectedReceipt.id} *
                      </Text>
                    </View>

                    <Text style={[styles.receiptFooterText, { color: colors.text.secondary }]}>
                      {selectedReceipt.status === 'Success' ? 'Thank you for saving gold with us!' : 'Please check your account details or retry the transaction.'}
                    </Text>
                  </View>
                )}
              />

              {/* Action buttons row */}
              <View style={styles.receiptActionsRow}>
                <TouchableOpacity
                  style={[
                    styles.receiptActionButton,
                    { backgroundColor: colors.background.elevated, borderColor: colors.border.default, borderWidth: 1 },
                    isDownloading && { opacity: 0.6 }
                  ]}
                  onPress={() => selectedReceipt && handleDownloadPDF(selectedReceipt)}
                  activeOpacity={0.7}
                  disabled={isDownloading}
                  accessibilityRole="button"
                  accessibilityLabel="Download Receipt PDF"
                >
                  {isDownloading ? (
                    <ActivityIndicator size="small" color={colors.text.primary} style={{ marginRight: 6 }} />
                  ) : (
                    <MaterialCommunityIcons name="download" size={18} color={colors.text.primary} style={{ marginRight: 6 }} />
                  )}
                  <Text style={[styles.receiptActionButtonText, { color: colors.text.primary }]}>
                    {isDownloading ? 'Saving...' : 'Download'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.receiptActionButton, { backgroundColor: colors.brand.primary }]}
                  onPress={() => selectedReceipt && handleShareReceiptPDF(selectedReceipt)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Share Receipt"
                >
                  <MaterialCommunityIcons name="share-variant" size={18} color={Colors.neutral.white} style={{ marginRight: 6 }} />
                  <Text style={[styles.receiptActionButtonText, { color: Colors.neutral.white }]}>Share</Text>
                </TouchableOpacity>
              </View>

              {/* Close Button */}
              <TouchableOpacity
                style={[styles.receiptCloseButton, { borderTopColor: colors.border.muted }]}
                onPress={() => setSelectedReceipt(null)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Close Receipt Details"
              >
                <Text style={[styles.receiptCloseButtonText, { color: colors.brand.primary }]}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Modal>

      {/* Toast banner removed */}
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const getStyles = (colors: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.app,
  },
  container: {
    flex: 1,
    paddingTop: Spacing[4],
  },
  horizontalPager: {
    flex: 1,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing[4],
    marginBottom: Spacing[5],
    gap: Spacing[3],
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.background.elevated,
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: Radius.md,
    paddingVertical: Spacing[3],
    paddingHorizontal: Spacing[2],
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.gold.gold,
    marginBottom: 4,
  },
  metricLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    color: colors.text.muted,
    textAlign: 'center',
  },
  tabSelector: {
    marginHorizontal: Spacing[4],
    marginBottom: Spacing[3],
  },
  listContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[6],
  },
  ledgerFullScreenContainer: {
    flex: 1,
  },
  ledgerFullHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[4],
    borderBottomWidth: 1,
  },
  ledgerHeaderBackButton: {
    marginRight: Spacing[3.5],
  },
  ledgerFullTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  ledgerFullSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  txnCountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[2.5],
    paddingVertical: Spacing[1],
    borderRadius: Radius.full,
  },
  txnCountText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  receiptListContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[4],
    paddingBottom: Spacing[6],
  },
  receiptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing[4],
    marginBottom: Spacing[3],
  },
  receiptCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  receiptIconContainer: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(201, 146, 10, 0.08)',
    marginRight: Spacing[3.5],
  },
  receiptTextContainer: {
    flex: 1,
    justifyContent: 'center',
    marginRight: Spacing[2],
  },
  receiptNumberText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginBottom: 2,
  },
  receiptDateText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  receiptCardRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginRight: Spacing[1.5],
  },
  receiptAmountText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginBottom: 2,
  },
  receiptWeightText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  receiptDetailBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing[5],
  },
  receiptDetailContainer: {
    borderRadius: Radius.lg,
    width: '100%',
    maxWidth: 380,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
    position: 'relative',
  },
  cutoutLeft: {
    position: 'absolute',
    left: -10,
    top: '45%',
    marginTop: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    zIndex: 10,
  },
  cutoutRight: {
    position: 'absolute',
    right: -10,
    top: '45%',
    marginTop: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    zIndex: 10,
  },
  receiptScrollArea: {
    maxHeight: '75%',
  },
  receiptPaper: {
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[6],
    paddingBottom: Spacing[4],
  },
  receiptHeader: {
    alignItems: 'center',
    marginBottom: Spacing[1],
  },
  receiptStoreName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  receiptStoreSub: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    fontWeight: FontWeight.medium,
    letterSpacing: 1.2,
  },
  dashedLine: {
    borderStyle: 'dashed',
    borderWidth: 1,
    borderRadius: 1,
    height: 0.5,
    width: '100%',
    marginVertical: Spacing[4],
  },
  receiptMetaGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  receiptMetaCol: {
    flex: 1,
  },
  receiptMetaLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: 4,
  },
  receiptMetaValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  receiptItemsTable: {
    width: '100%',
  },
  receiptItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptItemLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
  },
  receiptItemValue: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  receiptTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptTotalLabel: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  receiptTotalValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  receiptStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(27, 138, 60, 0.1)',
    paddingHorizontal: Spacing[2.5],
    paddingVertical: Spacing[0.5],
    borderRadius: Radius.full,
  },
  receiptStatusText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: Colors.semantic.success,
  },
  barcodeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing[2],
  },
  barcodeLines: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
  },
  barcodeText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    letterSpacing: 4,
    marginTop: 6,
    textAlign: 'center',
  },
  receiptFooterText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
    marginTop: Spacing[4],
    fontStyle: 'italic',
  },
  receiptActionsRow: {
    flexDirection: 'row',
    gap: Spacing[3],
    paddingHorizontal: Spacing[5],
    marginBottom: Spacing[4],
  },
  receiptActionButton: {
    flex: 1,
    height: 44,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptActionButtonText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  receiptCloseButton: {
    height: 48,
    borderTopWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptCloseButtonText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
});
