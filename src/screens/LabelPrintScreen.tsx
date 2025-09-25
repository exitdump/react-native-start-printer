import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {useStarPrinter} from '../providers/StarPrinterProvider';

const LabelPrintScreen: React.FC = () => {
  const {printLabel, connectionStatus} = useStarPrinter();
  const [isPrinting, setIsPrinting] = useState(false);

  const labelTemplates = [
    {
      title: 'Shipping Label',
      template:
        'FROM:\nStar Micronics Corp\n123 Business Ave\nNew York, NY 10001\n\nTO:\nJohn Customer\n456 Home Street\nLos Angeles, CA 90210\n\nTracking: SM123456789',
    },
    {
      title: 'Product Label',
      template:
        'PRODUCT INFO\n\nName: Premium Coffee\nSKU: PC-001\nPrice: $12.99\nDate: ' +
        new Date().toLocaleDateString() +
        '\nBatch: B2024001',
    },
    {
      title: 'Barcode Label',
      template:
        'BARCODE LABEL\n\nItem: TSP100IIIBI\nModel: TSP143IIIBI GY US\nSerial: 123456789\nBarcode: |||| |||| ||||',
    },
  ];

  const handlePrintLabel = async (template: string, title: string) => {
    if (!connectionStatus.isConnected) {
      Alert.alert('Error', 'Please connect to a printer first');
      return;
    }

    setIsPrinting(true);
    try {
      const result = await printLabel(template);

      if (result.success) {
        Alert.alert('Success', `${title} printed successfully!`);
      } else {
        Alert.alert('Print Failed', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to print label');
      console.error('Print label error:', error);
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Status */}
      <View style={styles.statusCard}>
        <Text style={styles.statusText}>
          {connectionStatus.isConnected
            ? `✅ Connected to: ${connectionStatus.connectedDevice?.identifier}`
            : '❌ Not connected to any printer'}
        </Text>
      </View>

      {/* Label Templates */}
      <View style={styles.templatesCard}>
        <Text style={styles.cardTitle}>Label Templates</Text>
        {labelTemplates.map((item, index) => (
          <View key={index} style={styles.templateItem}>
            <View style={styles.templateInfo}>
              <Text style={styles.templateTitle}>{item.title}</Text>
              <Text style={styles.templatePreview} numberOfLines={4}>
                {item.template}
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.printButton,
                (!connectionStatus.isConnected || isPrinting) &&
                  styles.disabledButton,
              ]}
              onPress={() => handlePrintLabel(item.template, item.title)}
              disabled={!connectionStatus.isConnected || isPrinting}>
              <Text
                style={[
                  styles.printButtonText,
                  (!connectionStatus.isConnected || isPrinting) &&
                    styles.disabledText,
                ]}>
                {isPrinting ? 'Printing...' : 'Print'}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Features */}
      <View style={styles.featuresCard}>
        <Text style={styles.cardTitle}>Label Features</Text>
        <Text style={styles.featureText}>
          🏷️ Multiple label sizes supported
        </Text>
        <Text style={styles.featureText}>📦 Shipping and product labels</Text>
        <Text style={styles.featureText}>📱 QR code and barcode support</Text>
        <Text style={styles.featureText}>✂️ Automatic label cutting</Text>
        <Text style={styles.featureText}>🎯 Precise positioning</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
  templatesCard: {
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
  featuresCard: {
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
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 16,
  },
  templateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 12,
  },
  templateInfo: {
    flex: 1,
    marginRight: 12,
  },
  templateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  templatePreview: {
    fontSize: 12,
    color: '#666666',
    fontFamily: 'monospace',
    lineHeight: 16,
  },
  printButton: {
    backgroundColor: '#00BCD4',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  printButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  disabledText: {
    color: '#888888',
  },
  featureText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
    lineHeight: 18,
  },
});

export default LabelPrintScreen;
