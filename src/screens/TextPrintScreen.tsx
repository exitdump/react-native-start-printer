import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {useStarPrinter} from '../providers/StarPrinterProvider';

const TextPrintScreen: React.FC = () => {
  const {printText, connectionStatus} = useStarPrinter();
  const [customText, setCustomText] = useState('');
  const [isPrinting, setIsPrinting] = useState(false);

  const predefinedTexts = [
    {
      title: 'Test Receipt',
      text:
        'Star Micronics Test Receipt\n' +
        '================================\n' +
        'Date: ' +
        new Date().toLocaleDateString() +
        '\n' +
        'Time: ' +
        new Date().toLocaleTimeString() +
        '\n' +
        '================================\n' +
        'Item 1: Sample Product    $10.99\n' +
        'Item 2: Another Item      $5.50\n' +
        'Item 3: Test Item         $2.25\n' +
        '--------------------------------\n' +
        'Subtotal:                $18.74\n' +
        'Tax:                      $1.50\n' +
        '================================\n' +
        'Total:                   $20.24\n' +
        '================================\n' +
        'Thank you for your business!\n' +
        'Visit us again soon.\n',
    },
    {
      title: 'Simple Text',
      text:
        'Hello from Star Printer!\nThis is a simple text print test.\nDate: ' +
        new Date().toDateString(),
    },
    {
      title: 'Alignment Test',
      text:
        'LEFT ALIGNED TEXT\n' +
        '        CENTER TEXT\n' +
        '                    RIGHT\n' +
        '================================\n' +
        'Testing different alignments\n' +
        'and text formatting options.\n',
    },
    {
      title: 'Special Characters',
      text:
        'Special Characters Test:\n' +
        '★ ☆ ♦ ♠ ♣ ♥ ♪ ♫ ☀ ☁\n' +
        '© ® ™ § ¶ † ‡ • ‰ ′\n' +
        '¡ ¿ ¢ £ ¥ € ± × ÷ ≠\n' +
        '================================\n',
    },
  ];

  const handlePrintText = async (text: string) => {
    if (!connectionStatus.isConnected) {
      Alert.alert('Error', 'Please connect to a printer first');
      return;
    }

    if (!text.trim()) {
      Alert.alert('Error', 'Please enter some text to print');
      return;
    }

    setIsPrinting(true);
    try {
      const result = await printText(text);

      if (result.success) {
        Alert.alert('Success', 'Text printed successfully!');
      } else {
        Alert.alert('Print Failed', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to print text');
      console.error('Print error:', error);
    } finally {
      setIsPrinting(false);
    }
  };

  const handlePrintCustomText = () => {
    handlePrintText(customText);
  };

  const handlePrintPredefined = (text: string) => {
    handlePrintText(text);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}>
        {/* Connection Status */}
        <View style={styles.statusCard}>
          <Text style={styles.statusText}>
            {connectionStatus.isConnected
              ? `✅ Connected to: ${connectionStatus.connectedDevice?.identifier}`
              : '❌ Not connected to any printer'}
          </Text>
        </View>

        {/* Custom Text Input */}
        <View style={styles.inputCard}>
          <Text style={styles.cardTitle}>Custom Text</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter your text here..."
            multiline
            numberOfLines={6}
            value={customText}
            onChangeText={setCustomText}
            textAlignVertical="top"
          />
          <TouchableOpacity
            style={[
              styles.printButton,
              (!connectionStatus.isConnected ||
                isPrinting ||
                !customText.trim()) &&
                styles.disabledButton,
            ]}
            onPress={handlePrintCustomText}
            disabled={
              !connectionStatus.isConnected || isPrinting || !customText.trim()
            }>
            <Text
              style={[
                styles.printButtonText,
                (!connectionStatus.isConnected ||
                  isPrinting ||
                  !customText.trim()) &&
                  styles.disabledText,
              ]}>
              {isPrinting ? 'Printing...' : 'Print Custom Text'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Predefined Texts */}
        <View style={styles.predefinedCard}>
          <Text style={styles.cardTitle}>Quick Print Options</Text>
          {predefinedTexts.map((item, index) => (
            <View key={index} style={styles.predefinedItem}>
              <View style={styles.predefinedInfo}>
                <Text style={styles.predefinedTitle}>{item.title}</Text>
                <Text style={styles.predefinedPreview} numberOfLines={3}>
                  {item.text}
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.quickPrintButton,
                  (!connectionStatus.isConnected || isPrinting) &&
                    styles.disabledButton,
                ]}
                onPress={() => handlePrintPredefined(item.text)}
                disabled={!connectionStatus.isConnected || isPrinting}>
                <Text
                  style={[
                    styles.quickPrintButtonText,
                    (!connectionStatus.isConnected || isPrinting) &&
                      styles.disabledText,
                  ]}>
                  Print
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.cardTitle}>Printing Tips</Text>
          <Text style={styles.tipText}>
            💡 Line breaks: Use \n for new lines
          </Text>
          <Text style={styles.tipText}>
            📏 Width: Keep lines under 48 characters for TSP100IIIBI
          </Text>
          <Text style={styles.tipText}>
            🎯 Alignment: Text is typically left-aligned by default
          </Text>
          <Text style={styles.tipText}>
            ⚡ Speed: Shorter text prints faster
          </Text>
          <Text style={styles.tipText}>
            🔤 Fonts: Default font is used for compatibility
          </Text>
        </View>

        {/* Testing Note */}
        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>Testing Mode</Text>
          <Text style={styles.noteText}>
            Without a physical printer, this will simulate the printing process.
            All print commands are generated correctly and would work with a
            real TSP100IIIBI printer.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333333',
  },
  inputCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  predefinedCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tipsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  noteCard: {
    backgroundColor: '#E8F5E8',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 16,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 120,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  printButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  printButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  disabledText: {
    color: '#888888',
  },
  predefinedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 12,
  },
  predefinedInfo: {
    flex: 1,
    marginRight: 12,
  },
  predefinedTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  predefinedPreview: {
    fontSize: 12,
    color: '#666666',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    lineHeight: 16,
  },
  quickPrintButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  quickPrintButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  tipText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
    lineHeight: 18,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 8,
  },
  noteText: {
    fontSize: 14,
    color: '#388E3C',
    lineHeight: 18,
  },
});

export default TextPrintScreen;
