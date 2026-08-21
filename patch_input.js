const fs = require('fs');
const files = [
  'app/(auth)/personal-details.tsx',
  'app/(auth)/kyc-details.tsx',
  'app/(app)/edit-profile.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let code = fs.readFileSync(file, 'utf8');

  // Remove isFocused, onFocus, onBlur from CustomInputProps
  code = code.replace(/isFocused:\s*boolean;\s*onFocus:\s*\(\)\s*=>\s*void;\s*onBlur:\s*\(\)\s*=>\s*void;/g, '');
  
  // Also remove if they are optional
  code = code.replace(/isFocused\?:\s*boolean;\s*onFocus\?:\s*\(\)\s*=>\s*void;\s*onBlur\?:\s*\(\)\s*=>\s*void;/g, '');

  // Update CustomInput signature
  code = code.replace(/error,\s*isFocused,\s*onFocus,\s*onBlur,\s*maxLength,/g, 'error,\n  maxLength,');

  // Insert internal state inside CustomInput
  code = code.replace(/const { colors } = useTheme\(\);/, 'const { colors } = useTheme();\n  const [isFocused, setIsFocused] = React.useState(false);');

  // Change TextInput props in CustomInput
  code = code.replace(/onFocus={onFocus}\s*onBlur={onBlur}/g, 'onFocus={() => setIsFocused(true)}\n        onBlur={() => setIsFocused(false)}');

  // Remove renderContainer
  code = code.replace(/const renderContainer = \(\) => \(([\s\S]*?)\);\s*return \(\s*<View style={styles\.inputGroup}>\s*<Text[\s\S]*?<\/Text>\s*\{isDatePicker \? \(\s*<TouchableOpacity onPress={onPress} activeOpacity={0\.8} style=\{\{ width: '100%' \}\}>\s*\{renderContainer\(\)\}\s*<\/TouchableOpacity>\s*\) : \(\s*renderContainer\(\)\s*\)\}\s*\{!!error && <Text style={styles\.errorText}>\{error\}<\/Text>\}\s*<\/View>\s*\);/m, (match, containerJSX) => {
    return `return (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
        {label.toUpperCase()}
        {required && <Text style={{ color: '#E53935' }}> *</Text>}
      </Text>
      {isDatePicker ? (
        <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={{ width: '100%' }}>
          ${containerJSX}
        </TouchableOpacity>
      ) : (
        ${containerJSX}
      )}
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );`;
  });

  // Remove focus states in the main screen
  code = code.replace(/const \[is\w+Focused,\s*setIs\w+Focused\]\s*=\s*useState\(false\);\n/g, '');

  // Remove focus props when calling CustomInput
  code = code.replace(/isFocused=\{is\w+Focused\}\s*onFocus=\{[\s\S]*?\}\s*onBlur=\{[\s\S]*?\}/g, '');
  
  fs.writeFileSync(file, code);
  console.log('Patched', file);
});
