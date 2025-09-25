import React, {useEffect} from 'react';
import {useState} from 'react';

import {
  View,
  Text,
  TextInput,
  PermissionsAndroid,
  Platform,
  Pressable,
  StyleSheet,
  FlatList,
} from 'react-native';

import {
  InterfaceType,
  StarConnectionSettings,
  StarXpandCommand,
  StarPrinter,
  StarDeviceDiscoveryManager,
  StarDeviceDiscoveryManagerFactory,
} from 'react-native-star-io10';

export default function App() {
  const [printerInterfaceType, setInterfaceType] = useState(InterfaceType.Lan);
  const [identifier, setIdentifier] = useState('00:11:62:00:00:00');
  const [discoveredPrinters, setDiscoveredPrinters] = useState<StarPrinter[]>(
    [],
  );
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [manager, setManager] = useState<
    StarDeviceDiscoveryManager | undefined
  >(undefined);

  async function _onPressPrintButton() {
    var settings = new StarConnectionSettings();
    settings.interfaceType = printerInterfaceType;
    settings.identifier = identifier;
    // settings.autoSwitchInterface = true;

    // If you are using Android 12 and targetSdkVersion is 31 or later,
    // you have to request Bluetooth permission (Nearby devices permission) to use the Bluetooth printer.
    // https://developer.android.com/about/versions/12/features/bluetooth-permissions
    if (Platform.OS === 'android' && Platform.Version >= 31) {
      if (
        printerInterfaceType === InterfaceType.Bluetooth ||
        settings.autoSwitchInterface === true
      ) {
        var hasPermission = await _confirmBluetoothPermission();

        if (!hasPermission) {
          console.log(
            'PERMISSION ERROR: You have to allow Nearby devices to use the Bluetooth printer',
          );
          return;
        }
      }
    }

    var printer = new StarPrinter(settings);

    try {
      // TSP100III series and TSP100IIU+ do not support actionPrintText because these products are graphics-only printers.
      // Please use the actionPrintImage method to create printing data for these products.
      // For other available methods, please also refer to "Supported Model" of each method.
      // https://www.star-m.jp/products/s_print/sdk/react-native-star-io10/manual/en/api-reference/star-xpand-command/printer-builder/action-print-image.html
      var builder = new StarXpandCommand.StarXpandCommandBuilder();
      builder.addDocument(
        new StarXpandCommand.DocumentBuilder()
          // To open a cash drawer, comment out the following code.
          // .addDrawer(new StarXpandCommand.DrawerBuilder()
          //     .actionOpen(new StarXpandCommand.Drawer.OpenParameter())
          // )
          .addPrinter(
            new StarXpandCommand.PrinterBuilder()
              // .actionPrintImage(new StarXpandCommand.Printer.ImageParameter("logo_01.png", 406))
              .styleInternationalCharacter(
                StarXpandCommand.Printer.InternationalCharacterType.Usa,
              )
              .styleCharacterSpace(0)
              .styleAlignment(StarXpandCommand.Printer.Alignment.Center)
              .actionPrintText(
                'Star Clothing Boutique\n' +
                  '123 Star Road\n' +
                  'City, State 12345\n' +
                  '\n',
              )
              .styleAlignment(StarXpandCommand.Printer.Alignment.Left)
              .actionPrintText(
                'Date:MM/DD/YYYY    Time:HH:MM PM\n' +
                  '--------------------------------\n' +
                  '\n',
              )
              .actionPrintText(
                'SKU         Description    Total\n' +
                  '300678566   PLAIN T-SHIRT  10.99\n' +
                  '300692003   BLACK DENIM    29.99\n' +
                  '300651148   BLUE DENIM     29.99\n' +
                  '300642980   STRIPED DRESS  49.99\n' +
                  '300638471   BLACK BOOTS    35.99\n' +
                  '\n' +
                  'Subtotal                  156.95\n' +
                  'Tax                         0.00\n' +
                  '--------------------------------\n',
              )
              .actionPrintText('Total     ')
              .add(
                new StarXpandCommand.PrinterBuilder()
                  .styleMagnification(
                    new StarXpandCommand.MagnificationParameter(2, 2),
                  )
                  .actionPrintText('   $156.95\n'),
              )
              .actionPrintText(
                '--------------------------------\n' +
                  '\n' +
                  'Charge\n' +
                  '156.95\n' +
                  'Visa XXXX-XXXX-XXXX-0123\n' +
                  '\n',
              )
              .add(
                new StarXpandCommand.PrinterBuilder()
                  .styleInvert(true)
                  .actionPrintText('Refunds and Exchanges\n'),
              )
              .actionPrintText('Within ')
              .add(
                new StarXpandCommand.PrinterBuilder()
                  .styleUnderLine(true)
                  .actionPrintText('30 days'),
              )
              .actionPrintText(' with receipt\n')
              .actionPrintText('And tags attached\n' + '\n')
              .styleAlignment(StarXpandCommand.Printer.Alignment.Center)
              .actionPrintBarcode(
                new StarXpandCommand.Printer.BarcodeParameter(
                  '0123456',
                  StarXpandCommand.Printer.BarcodeSymbology.Jan8,
                )
                  .setBarDots(3)
                  .setBarRatioLevel(
                    StarXpandCommand.Printer.BarcodeBarRatioLevel.Level0,
                  )
                  .setHeight(5)
                  .setPrintHri(true),
              )
              .actionFeedLine(1)
              .actionPrintQRCode(
                new StarXpandCommand.Printer.QRCodeParameter('Hello World.\n')
                  .setModel(StarXpandCommand.Printer.QRCodeModel.Model2)
                  .setLevel(StarXpandCommand.Printer.QRCodeLevel.L)
                  .setCellSize(8),
              )
              .actionCut(StarXpandCommand.Printer.CutType.Partial),
          ),
      );

      var commands = await builder.getCommands();

      await printer.open();
      await printer.print(commands);

      console.log('Success');
    } catch (error) {
      console.log(`Error: ${String(error)}`);
    } finally {
      await printer.close();
      await printer.dispose();
    }
  }

  async function _confirmBluetoothPermission(): Promise<boolean> {
    var hasPermission = false;

    try {
      hasPermission = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      );

      if (!hasPermission) {
        const status = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        );

        hasPermission = status === PermissionsAndroid.RESULTS.GRANTED;
      }
    } catch (err) {
      console.warn(err);
    }

    return hasPermission;
  }

  async function onDiscoverPrinters() {
    // If you are using Android 12 and targetSdkVersion is 31 or later,
    // you have to request Bluetooth permission (Nearby devices permission) to use the Bluetooth printer.
    // https://developer.android.com/about/versions/12/features/bluetooth-permissions
    if (Platform.OS === 'android' && Platform.Version >= 31) {
      const hasPermission = await _confirmBluetoothPermission();

      if (!hasPermission) {
        console.log(
          'PERMISSION ERROR: You have to allow Nearby devices to use the Bluetooth printer',
        );
        return;
      }
    }

    try {
      await manager?.stopDiscovery();

      const interfaceTypes: Array<InterfaceType> = [
        InterfaceType.Lan,
        InterfaceType.Bluetooth,
        InterfaceType.BluetoothLE,
        InterfaceType.Usb,
      ];

      console.log(`Creating manager with ${interfaceTypes}`);
      setManager(
        await StarDeviceDiscoveryManagerFactory.create(interfaceTypes),
      );
      setIsDiscovering(true);
    } catch (error) {
      console.log(`Discovery Error: ${String(error)}`);
      setIsDiscovering(false);
    }
  }

  useEffect(() => {
    const startDiscovery = async () => {
      setDiscoveredPrinters([]);
      if (manager !== undefined) {
        manager.discoveryTime = 10000; // 10 seconds

        manager.onPrinterFound = async (printer: StarPrinter) => {
          setDiscoveredPrinters(printers => [...printers, printer]);
          console.log(
            `Found printer: ${printer.connectionSettings.interfaceType} ${printer.connectionSettings.identifier}`,
          );
        };

        manager.onDiscoveryFinished = () => {
          console.log('Discovery finished.');
          setIsDiscovering(false);
        };

        try {
          console.log('Discovery start.');
          await manager.startDiscovery();
        } catch (error) {
          console.log(`Discovery Error: ${String(error)}`);
          setIsDiscovering(false);
        }
      }
    };
    startDiscovery();
  }, [manager]);

  const selectPrinter = (printer: StarPrinter) => {
    setIdentifier(printer.connectionSettings.identifier);
    setInterfaceType(printer.connectionSettings.interfaceType);
    console.log('Selected printer:', printer.connectionSettings.identifier);
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>Interface</Text>
        <View style={styles.buttonContainer}>
          <Pressable
            style={
              printerInterfaceType === InterfaceType.Lan
                ? styles.activeButton
                : styles.inactiveButton
            }
            onPress={() => setInterfaceType(InterfaceType.Lan)}>
            <Text style={styles.buttonText}>Lan</Text>
          </Pressable>
          <Pressable
            style={
              printerInterfaceType === InterfaceType.Bluetooth
                ? styles.activeButton
                : styles.inactiveButton
            }
            onPress={() => setInterfaceType(InterfaceType.Bluetooth)}>
            <Text style={styles.buttonText}>Bluetooth</Text>
          </Pressable>
          <Pressable
            style={
              printerInterfaceType === InterfaceType.BluetoothLE
                ? styles.activeButton
                : styles.inactiveButton
            }
            onPress={() => setInterfaceType(InterfaceType.BluetoothLE)}>
            <Text style={styles.buttonText}>BluetoothLE</Text>
          </Pressable>
          <Pressable
            style={
              printerInterfaceType === InterfaceType.Usb
                ? styles.activeButton
                : styles.inactiveButton
            }
            onPress={() => setInterfaceType(InterfaceType.Usb)}>
            <Text style={styles.buttonText}>USB</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.identifierRow}>
        <Text style={styles.label}>Identifier</Text>
        <TextInput
          style={styles.textInput}
          value={identifier}
          onChangeText={value => {
            setIdentifier(value);
          }}
        />
      </View>

      <View style={styles.printButtonContainer}>
        <Pressable
          style={styles.activeButton}
          onPress={() => onDiscoverPrinters()}>
          <Text style={styles.buttonText}>
            {isDiscovering ? 'Discovering...' : 'Discover Printers'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.activeButton}
          onPress={() => _onPressPrintButton()}>
          <Text style={styles.buttonText}>Print</Text>
        </Pressable>
      </View>

      {discoveredPrinters.length > 0 && (
        <View style={styles.printerListContainer}>
          <Text style={styles.sectionTitle}>Discovered Printers:</Text>
          <FlatList
            style={styles.printerList}
            data={discoveredPrinters}
            renderItem={({item}) => (
              <Pressable
                style={styles.printerItem}
                onPress={() => selectPrinter(item)}>
                <Text style={styles.printerText}>
                  {item.connectionSettings.interfaceType}:{' '}
                  {item.connectionSettings.identifier}
                </Text>
              </Pressable>
            )}
            keyExtractor={(item, index) => index.toString()}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 10,
    marginTop: 50,
    marginBottom: 50,
    flex: 1,
  },
  row: {
    flexDirection: 'row',
  },
  label: {
    width: 100,
  },
  buttonContainer: {
    margin: 10,
  },
  identifierRow: {
    flexDirection: 'row',
    marginTop: 30,
  },
  textInput: {
    width: 200,
    marginLeft: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  printButtonContainer: {
    marginTop: 20,
  },
  printerListContainer: {
    marginTop: 20,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  printerList: {
    flex: 1,
    margin: 10,
  },
  printerItem: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    marginVertical: 5,
    borderRadius: 5,
  },
  printerText: {
    fontSize: 14,
  },
  activeButton: {
    margin: 5,
    width: 150,
    alignItems: 'center',
    backgroundColor: '#0026FF',
    padding: 10,
  },
  inactiveButton: {
    margin: 5,
    width: 150,
    alignItems: 'center',
    backgroundColor: '#606060',
    padding: 10,
  },
  buttonText: {
    color: '#FFFFFF',
  },
});
