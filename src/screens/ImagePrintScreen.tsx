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
import Canvas, {CanvasRenderingContext2D} from 'react-native-canvas';
import {StarXpandCommand} from 'react-native-star-io10';

const ImagePrintScreen: React.FC = () => {
  const {printImage, connectionStatus} = useStarPrinter();
  const [isPrinting, setIsPrinting] = useState(false);
  const canvas = React.useRef<Canvas>(null);
  const ctx = React.useRef<CanvasRenderingContext2D>(null);

  async function createGraphicReceipt(): Promise<string> {
    var builder = new StarXpandCommand.StarXpandCommandBuilder();
    builder.addDocument(
      new StarXpandCommand.DocumentBuilder().addPrinter(
        new StarXpandCommand.PrinterBuilder()
          .styleAlignment(StarXpandCommand.Printer.Alignment.Center)
          .actionPrintImage(
            await createImageParameterFromText(
              'Star Clothing Boutique\n' +
                '123 Star Road\n' +
                'City, State 12345\n' +
                '\n' +
                'Date:MM/DD/YYYY Time:HH:MM PM\n' +
                '-----------------------------\n' +
                '\n' +
                'SKU       Description   Total\n' +
                '300678566 PLAIN T-SHIRT 10.99\n' +
                '300692003 BLACK DENIM   29.99\n' +
                '300651148 BLUE DENIM    29.99\n' +
                '300642980 STRIPED DRESS 49.99\n' +
                '300638471 BLACK BOOTS   35.99\n' +
                '\n' +
                'Subtotal               156.95\n' +
                'Tax                      0.00\n' +
                '-----------------------------\n' +
                '\n' +
                'Total                 $156.95\n' +
                '------------------------------\n' +
                '\n' +
                'Charge\n' +
                '156.95\n' +
                'Visa XXXX-XXXX-XXXX-0123\n' +
                '\n',
            ),
          )
          .actionCut(StarXpandCommand.Printer.CutType.Partial),
      ),
    );

    return await builder.getCommands();
  }

  async function createImageParameterFromText(
    text: string,
  ): Promise<StarXpandCommand.Printer.ImageParameter> {
    const width = 384;
    var bitmap = await createBitmapFromText(text, 20, width);
    return new StarXpandCommand.Printer.ImageParameter(bitmap, width);
  }

  async function createBitmapFromText(
    text: string,
    fontSize: number,
    width: number,
  ): Promise<string> {
    const lines = text.split('\n');
    const printHeight = fontSize * (lines.length - 1) * 1.5;

    if (canvas.current) {
      canvas.current.width = width;
      canvas.current.height = printHeight;

      ctx.current = canvas.current.getContext('2d');
      if (ctx.current) {
        ctx.current.clearRect(0, 0, width, printHeight);
        ctx.current.textAlign = 'left';
        ctx.current.font = fontSize + 'px monospace';

        var y = fontSize;
        for (var i = 0; i < lines.length; i++) {
          ctx.current.fillText(lines[i], 0, y);
          y += fontSize * 1.5;
        }
      }
    }

    var imageBase64 = '';

    if (canvas.current) {
      var imageDataURL: string = await canvas.current.toDataURL('image/png');
      imageBase64 = imageDataURL.substring(
        imageDataURL.indexOf(',') + 1,
        imageDataURL.length - 1,
      );
    }
    return imageBase64;
  }

  // const imageOptions = [
  //   {
  //     title: 'Company Logo',
  //     path: 'logo_01.png',
  //     width: 384,
  //     description: 'Standard company logo (384px width)',
  //   },
  //   {
  //     title: 'QR Code Sample',
  //     path: 'sample_qr.png',
  //     width: 200,
  //     description: 'QR code for product information',
  //   },
  //   {
  //     title: 'Barcode Sample',
  //     path: 'sample_barcode.png',
  //     width: 300,
  //     description: 'Product barcode (300px width)',
  //   },
  // ];

  const handlePrintImage = async () => {
    if (!connectionStatus.isConnected) {
      Alert.alert('Error', 'Please connect to a printer first');
      return;
    }

    setIsPrinting(true);
    try {
      const base64 = await createGraphicReceipt();
      const result = await printImage(base64);

      if (result.success) {
        Alert.alert('Success', 'Image printed successfully!');
      } else {
        Alert.alert('Print Failed', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to print image');
      console.error('Print image error:', error);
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

      {/* Image Options */}
      <View style={styles.optionsCard}>
        <Text style={styles.cardTitle}>Image Print Options</Text>
        {/* {imageOptions.map((item, index) => ( */}
        <View style={styles.imageItem}>
          <TouchableOpacity
            style={[
              styles.printButton,
              (!connectionStatus.isConnected || isPrinting) &&
                styles.disabledButton,
            ]}
            onPress={() => handlePrintImage()}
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
        {/* ))} */}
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
  optionsCard: {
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
    backgroundColor: '#FFF3E0',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 16,
  },
  imageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    marginBottom: 12,
  },
  imageInfo: {
    flex: 1,
    marginRight: 12,
  },
  imageTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  imagePath: {
    fontSize: 12,
    color: '#007AFF',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  imageDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  imageWidth: {
    fontSize: 12,
    color: '#888888',
  },
  printButton: {
    backgroundColor: '#795548',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    width: '100%',
  },
  printButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    width: '100%',
    textAlign: 'center',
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
  tipText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
    lineHeight: 18,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E65100',
    marginBottom: 8,
  },
  noteText: {
    fontSize: 14,
    color: '#BF360C',
    lineHeight: 18,
  },
});

export default ImagePrintScreen;
