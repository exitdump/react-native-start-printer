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

const ReceiptPrintScreen: React.FC = () => {
  const {printReceipt, connectionStatus} = useStarPrinter();
  const [isPrinting, setIsPrinting] = useState(false);

  const receiptTemplates = [
    {
      title: 'Online Order Receipt',
      template:
        'ONLINE ORDER RECEIPT\n' +
        '================================\n' +
        'Order #: 12345\n' +
        'Date: ' +
        new Date().toLocaleDateString() +
        '\n' +
        'Customer: John Doe\n' +
        '================================\n' +
        'Burger Deluxe        1x  $12.99\n' +
        'French Fries         1x   $4.50\n' +
        'Cola                 1x   $2.99\n' +
        '--------------------------------\n' +
        'Subtotal:               $20.48\n' +
        'Tax:                     $1.64\n' +
        'Delivery:                $3.99\n' +
        '================================\n' +
        'TOTAL:                  $26.11\n' +
        '================================\n' +
        'Thank you for your order!\n',
    },
    {
      title: 'Retail Receipt',
      template:
        'RETAIL STORE RECEIPT\n' +
        '================================\n' +
        'Store #: 001\n' +
        'Cashier: Jane Smith\n' +
        'Date: ' +
        new Date().toLocaleDateString() +
        '\n' +
        '================================\n' +
        'T-Shirt Blue         1x  $19.99\n' +
        'Jeans Denim          1x  $39.99\n' +
        'Sneakers             1x  $59.99\n' +
        '--------------------------------\n' +
        'Subtotal:              $119.97\n' +
        'Tax:                     $9.60\n' +
        '================================\n' +
        'TOTAL:                 $129.57\n' +
        'CASH:                  $150.00\n' +
        'CHANGE:                 $20.43\n' +
        '================================\n' +
        'Thank you for shopping!\n',
    },
    {
      title: 'Pharmacy Receipt',
      template:
        'PHARMACY RECEIPT\n' +
        '================================\n' +
        'Patient: Mary Johnson\n' +
        'DOB: 01/15/1980\n' +
        'Prescription #: RX123456\n' +
        '================================\n' +
        'Medication: Amoxicillin 500mg\n' +
        'Qty: 30 tablets\n' +
        'Instructions: Take 1 tablet\n' +
        '3 times daily with food\n' +
        '--------------------------------\n' +
        'Cost:                   $15.99\n' +
        'Insurance:              -$10.00\n' +
        'Copay:                   $5.99\n' +
        '================================\n' +
        'Pharmacist: Dr. Wilson\n' +
        'Questions? Call: 555-0123\n',
    },
  ];

  const handlePrintReceipt = async (template: string, title: string) => {
    if (!connectionStatus.isConnected) {
      Alert.alert('Error', 'Please connect to a printer first');
      return;
    }

    setIsPrinting(true);
    try {
      const result = await printReceipt(template);

      if (result.success) {
        Alert.alert('Success', `${title} printed successfully!`);
      } else {
        Alert.alert('Print Failed', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to print receipt');
      console.error('Print receipt error:', error);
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

      {/* Receipt Templates */}
      <View style={styles.templatesCard}>
        <Text style={styles.cardTitle}>Receipt Templates</Text>
        {receiptTemplates.map((item, index) => (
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
              onPress={() => handlePrintReceipt(item.template, item.title)}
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
        <Text style={styles.cardTitle}>Receipt Features</Text>
        <Text style={styles.featureText}>
          📏 Formatted layout with proper alignment
        </Text>
        <Text style={styles.featureText}>
          💰 Price formatting and calculations
        </Text>
        <Text style={styles.featureText}>
          🧾 Professional receipt structure
        </Text>
        <Text style={styles.featureText}>✂️ Automatic paper cutting</Text>
        <Text style={styles.featureText}>📅 Dynamic date integration</Text>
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
    fontSize: 11,
    color: '#666666',
    fontFamily: 'monospace',
    lineHeight: 14,
  },
  printButton: {
    backgroundColor: '#4CAF50',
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

export default ReceiptPrintScreen;
