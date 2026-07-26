/**
 * AGS Thangamaligai — Reusable Component: DocumentUploadBox
 *
 * A dashed-border upload area for document files (Aadhaar, PAN, etc.).
 * Tapping opens the device file/image picker.
 *
 * Usage:
 *   <DocumentUploadBox
 *     label="Upload Aadhaar"
 *     hint="JPG, PNG or PDF · Max 5MB"
 *     optional
 *     onPick={(file) => console.log(file)}
 *   />
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { useTranslation } from '@/utils/i18n';

const GOLD       = '#C89B3C';
const GOLD_LIGHT = '#FBF3E0';
const DASH_COLOR = '#D4B97A';

export interface PickedFile {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

export interface DocumentUploadBoxProps {
  /** Label shown next to the upload icon */
  label: string;
  /** Small hint below the label (file types / size limit) */
  hint?: string;
  /** Shows an "Optional" gold badge next to the label */
  optional?: boolean;
  /** Currently picked file (controlled) */
  file?: PickedFile | null;
  /** Called when user picks a file */
  onPick?: (file: PickedFile) => void;
  /** Called when user removes the picked file */
  onRemove?: () => void;
  /** Show loading state (e.g. while uploading) */
  loading?: boolean;
  /** Validation error message */
  error?: string;
}

export function DocumentUploadBox({
  label,
  hint,
  optional = false,
  file,
  onPick,
  onRemove,
  loading = false,
  error,
}: DocumentUploadBoxProps) {
  const { t } = useTranslation();

  const handlePress = () => {
    if (loading) return;
    if (file) {
      onRemove?.();
      return;
    }
    // TODO: integrate expo-document-picker or expo-image-picker
    // Example stub — call onPick with a dummy file
    onPick?.({ uri: '', name: 'aadhaar.pdf', type: 'application/pdf' });
  };

  const hasFile = !!file;

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.75}
        style={[
          styles.box,
          hasFile && styles.boxFilled,
          !!error && styles.boxError,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={GOLD} />
        ) : (
          <>
            {/* Upload icon */}
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons
                name={hasFile ? 'check-circle-outline' : 'upload-outline'}
                size={22}
                color={hasFile ? '#4CAF50' : GOLD}
              />
            </View>

            {/* Text area */}
            <View style={styles.textArea}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>
                  {hasFile ? file!.name : label}
                </Text>
                {optional && !hasFile && (
                  <View style={styles.optionalBadge}>
                    <Text style={styles.optionalText}>{t('optionalLabel')}</Text>
                  </View>
                )}
                {hasFile && (
                  <MaterialCommunityIcons name="close" size={16} color="#888" />
                )}
              </View>
              {!!hint && !hasFile && (
                <Text style={styles.hint}>{hint}</Text>
              )}
            </View>
          </>
        )}
      </TouchableOpacity>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },

  // Dashed upload box
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: DASH_COLOR,
    borderRadius: Radius.md,
    paddingVertical: Spacing[4],
    paddingHorizontal: Spacing[4],
    backgroundColor: '#FEFAF2',
  },
  boxFilled: {
    borderColor: '#4CAF50',
    backgroundColor: '#F6FFF6',
    borderStyle: 'solid',
  },
  boxError: {
    borderColor: '#E53935',
    backgroundColor: '#FFF5F5',
  },

  // Upload icon circle
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: GOLD_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Label + hint
  textArea: {
    flex: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    flexWrap: 'wrap',
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: '#333333',
  },

  // "Optional" badge
  optionalBadge: {
    backgroundColor: GOLD_LIGHT,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing[2],
    paddingVertical: 2,
  },
  optionalText: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: GOLD,
    letterSpacing: 0.3,
  },

  hint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#AAAAAA',
    marginTop: 2,
  },

  errorText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#E53935',
    marginTop: Spacing[1.5],
    paddingLeft: Spacing[1],
  },
});
