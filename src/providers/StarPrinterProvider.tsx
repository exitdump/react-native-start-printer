import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import {
  StarDeviceDiscoveryManager,
  StarDeviceDiscoveryManagerFactory,
  StarPrinter,
  StarConnectionSettings,
  InterfaceType,
  StarXpandCommand,
} from 'react-native-star-io10';

// Types
export interface PrinterDevice {
  identifier: string;
  interfaceType: InterfaceType;
  connectionSettings: StarConnectionSettings;
  information?: string;
}

export interface PrintResult {
  success: boolean;
  message: string;
  error?: any;
}

export interface ConnectionStatus {
  isConnected: boolean;
  connectedDevice?: PrinterDevice;
  isConnecting: boolean;
}

export interface DiscoveryStatus {
  isDiscovering: boolean;
  discoveredDevices: PrinterDevice[];
  lastDiscoveryError?: string;
}

// Context Interface
interface StarPrinterContextType {
  // Discovery
  discoveryStatus: DiscoveryStatus;
  startDiscovery: () => Promise<void>;
  stopDiscovery: () => Promise<void>;

  // Connection
  connectionStatus: ConnectionStatus;
  connectToPrinter: (device: PrinterDevice) => Promise<boolean>;
  disconnectPrinter: () => Promise<void>;

  // Printing
  printText: (text: string) => Promise<PrintResult>;
  printReceipt: (template: string, fieldData?: any) => Promise<PrintResult>;
  printLabel: (template: string, fieldData?: any) => Promise<PrintResult>;
  printImage: (imageBase64: string) => Promise<PrintResult>;

  // Status
  checkPrinterStatus: () => Promise<any>;
  getSpoolerJobs: () => Promise<any[]>;

  // Utility
  clearDiscoveredDevices: () => void;
  resetProvider: () => void;
}

// Context
const StarPrinterContext = createContext<StarPrinterContextType | undefined>(
  undefined,
);

// Provider Component
interface StarPrinterProviderProps {
  children: ReactNode;
}

export const StarPrinterProvider: React.FC<StarPrinterProviderProps> = ({
  children,
}) => {
  // State
  const [discoveryStatus, setDiscoveryStatus] = useState<DiscoveryStatus>({
    isDiscovering: false,
    discoveredDevices: [],
    lastDiscoveryError: undefined,
  });

  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isConnected: false,
    connectedDevice: undefined,
    isConnecting: false,
  });

  // Discovery Manager Reference
  const [discoveryManager, setDiscoveryManager] =
    useState<StarDeviceDiscoveryManager | null>(null);
  const [currentPrinter, setCurrentPrinter] = useState<StarPrinter | null>(
    null,
  );

  // Discovery Functions
  const startDiscovery = useCallback(async () => {
    if (discoveryStatus.isDiscovering) {
      return;
    }

    setDiscoveryStatus(prev => ({
      ...prev,
      isDiscovering: true,
      lastDiscoveryError: undefined,
    }));

    try {
      // Progressive interface testing - try different combinations
      const interfaceCombinations = [
        [InterfaceType.Bluetooth, InterfaceType.BluetoothLE],
        [InterfaceType.Bluetooth],
        [InterfaceType.BluetoothLE],
      ];

      let manager: StarDeviceDiscoveryManager | null = null;
      let lastError: any = null;

      for (const interfaces of interfaceCombinations) {
        try {
          manager = await StarDeviceDiscoveryManagerFactory.create(interfaces);
          console.log(
            `Discovery manager created with interfaces: ${interfaces.join(
              ', ',
            )}`,
          );
          break;
        } catch (error) {
          console.log(
            `Failed with interfaces [${interfaces.join(', ')}]:`,
            error,
          );
          lastError = error;
          continue;
        }
      }

      if (!manager) {
        throw lastError || new Error('All interface combinations failed');
      }

      setDiscoveryManager(manager);

      // Set up discovery callback
      manager.onPrinterFound = printer => {
        const device: PrinterDevice = {
          identifier: printer.connectionSettings.identifier,
          interfaceType: printer.connectionSettings.interfaceType,
          connectionSettings: printer.connectionSettings,
          information: printer.information?.model || 'Unknown',
        };

        setDiscoveryStatus(prev => ({
          ...prev,
          discoveredDevices: [
            ...prev.discoveredDevices.filter(
              d => d.identifier !== device.identifier,
            ),
            device,
          ],
        }));

        console.log('Printer found:', device);
      };

      manager.onDiscoveryFinished = () => {
        console.log('Discovery finished');
        setDiscoveryStatus(prev => ({
          ...prev,
          isDiscovering: false,
        }));
      };

      // Start discovery
      await manager.startDiscovery(); // Start discovery without timeout parameter
    } catch (error) {
      console.error('Discovery error:', error);
      setDiscoveryStatus(prev => ({
        ...prev,
        isDiscovering: false,
        lastDiscoveryError:
          error instanceof Error ? error.message : 'Discovery failed',
      }));
    }
  }, [discoveryStatus.isDiscovering]);

  const stopDiscovery = useCallback(async () => {
    if (discoveryManager && discoveryStatus.isDiscovering) {
      try {
        await discoveryManager.stopDiscovery();
        setDiscoveryStatus(prev => ({
          ...prev,
          isDiscovering: false,
        }));
      } catch (error) {
        console.error('Stop discovery error:', error);
      }
    }
  }, [discoveryManager, discoveryStatus.isDiscovering]);

  // Connection Functions
  const connectToPrinter = useCallback(
    async (device: PrinterDevice): Promise<boolean> => {
      if (connectionStatus.isConnecting || connectionStatus.isConnected) {
        return false;
      }

      setConnectionStatus(prev => ({
        ...prev,
        isConnecting: true,
      }));

      try {
        const printer = new StarPrinter(device.connectionSettings);
        await printer.open();

        setCurrentPrinter(printer);
        setConnectionStatus({
          isConnected: true,
          connectedDevice: device,
          isConnecting: false,
        });

        console.log('Connected to printer:', device.identifier);
        return true;
      } catch (error) {
        console.error('Connection error:', error);
        setConnectionStatus(prev => ({
          ...prev,
          isConnecting: false,
        }));
        return false;
      }
    },
    [connectionStatus],
  );

  const disconnectPrinter = useCallback(async () => {
    if (currentPrinter && connectionStatus.isConnected) {
      try {
        await currentPrinter.close();
        setCurrentPrinter(null);
        setConnectionStatus({
          isConnected: false,
          connectedDevice: undefined,
          isConnecting: false,
        });
        console.log('Disconnected from printer');
      } catch (error) {
        console.error('Disconnect error:', error);
      }
    }
  }, [currentPrinter, connectionStatus.isConnected]);

  // Printing Functions
  const printText = useCallback(
    async (text: string): Promise<PrintResult> => {
      if (!currentPrinter || !connectionStatus.isConnected) {
        return {success: false, message: 'Printer not connected'};
      }

      try {
        const builder = new StarXpandCommand.StarXpandCommandBuilder();
        builder.addDocument(
          new StarXpandCommand.DocumentBuilder().addPrinter(
            new StarXpandCommand.PrinterBuilder()
              .actionPrintText(text)
              .actionPrintText('\n')
              .actionCut(StarXpandCommand.Printer.CutType.Partial),
          ),
        );

        const commands = await builder.getCommands();
        await currentPrinter.print(commands);

        return {success: true, message: 'Text printed successfully'};
      } catch (error) {
        console.error('Print text error:', error);
        return {
          success: false,
          message: error instanceof Error ? error.message : 'Print failed',
          error,
        };
      }
    },
    [currentPrinter, connectionStatus.isConnected],
  );

  const printReceipt = useCallback(
    async (template: string, _fieldData?: any): Promise<PrintResult> => {
      if (!currentPrinter || !connectionStatus.isConnected) {
        return {success: false, message: 'Printer not connected'};
      }

      try {
        // Here you would use the template with field data
        // For demo purposes, we'll create a simple receipt
        const builder = new StarXpandCommand.StarXpandCommandBuilder();
        builder.addDocument(
          new StarXpandCommand.DocumentBuilder()
            .settingPrintableArea(72.0)
            .addPrinter(
              new StarXpandCommand.PrinterBuilder()
                .styleAlignment(StarXpandCommand.Printer.Alignment.Center)
                .styleBold(true)
                .styleMagnification(
                  new StarXpandCommand.MagnificationParameter(2, 2),
                )
                .actionPrintText('RECEIPT\n')
                .styleBold(false)
                .styleMagnification(
                  new StarXpandCommand.MagnificationParameter(1, 1),
                )
                .styleAlignment(StarXpandCommand.Printer.Alignment.Left)
                .actionPrintText('\n')
                .actionPrintText(template || 'Sample Receipt Content\n')
                .actionPrintText('\n')
                .actionPrintText('Thank you!\n')
                .actionPrintText('\n')
                .actionCut(StarXpandCommand.Printer.CutType.Partial),
            ),
        );

        const commands = await builder.getCommands();
        await currentPrinter.print(commands);

        return {success: true, message: 'Receipt printed successfully'};
      } catch (error) {
        console.error('Print receipt error:', error);
        return {
          success: false,
          message:
            error instanceof Error ? error.message : 'Receipt print failed',
          error,
        };
      }
    },
    [currentPrinter, connectionStatus.isConnected],
  );

  const printLabel = useCallback(
    async (template: string, _fieldData?: any): Promise<PrintResult> => {
      if (!currentPrinter || !connectionStatus.isConnected) {
        return {success: false, message: 'Printer not connected'};
      }

      try {
        const builder = new StarXpandCommand.StarXpandCommandBuilder();
        builder.addDocument(
          new StarXpandCommand.DocumentBuilder()
            .settingPrintableArea(48.0) // Typical label width
            .addPrinter(
              new StarXpandCommand.PrinterBuilder()
                .styleAlignment(StarXpandCommand.Printer.Alignment.Center)
                .styleBold(true)
                .actionPrintText('LABEL\n')
                .styleBold(false)
                .styleAlignment(StarXpandCommand.Printer.Alignment.Left)
                .actionPrintText('\n')
                .actionPrintText(template || 'Sample Label Content\n')
                .actionPrintText('\n')
                .actionCut(StarXpandCommand.Printer.CutType.Partial),
            ),
        );

        const commands = await builder.getCommands();
        await currentPrinter.print(commands);

        return {success: true, message: 'Label printed successfully'};
      } catch (error) {
        console.error('Print label error:', error);
        return {
          success: false,
          message:
            error instanceof Error ? error.message : 'Label print failed',
          error,
        };
      }
    },
    [currentPrinter, connectionStatus.isConnected],
  );

  const printImage = useCallback(
    async (imageBase64: string): Promise<PrintResult> => {
      if (!currentPrinter || !connectionStatus.isConnected) {
        return {success: false, message: 'Printer not connected'};
      }

      try {
        await currentPrinter.print(imageBase64);

        return {success: true, message: 'Image printed successfully'};
      } catch (error) {
        console.error('Print image error:', error);
        return {
          success: false,
          message:
            error instanceof Error ? error.message : 'Image print failed',
          error,
        };
      }
    },
    [currentPrinter, connectionStatus.isConnected],
  );

  // Status Functions
  const checkPrinterStatus = useCallback(async () => {
    if (!currentPrinter || !connectionStatus.isConnected) {
      return null;
    }

    try {
      const status = await currentPrinter.getStatus();
      return status;
    } catch (error) {
      console.error('Status check error:', error);
      return null;
    }
  }, [currentPrinter, connectionStatus.isConnected]);

  const getSpoolerJobs = useCallback(async (): Promise<any[]> => {
    if (!currentPrinter || !connectionStatus.isConnected) {
      return [];
    }

    // Note: getSpoolJobStatusList requires StarSpoolJobSettings parameter
    // For demo purposes, we'll return empty array since we don't have settings
    // In a real implementation, you would need to provide the settings parameter
    // try {
    //   const jobs = await currentPrinter.getSpoolJobStatusList(settings);
    //   return jobs;
    // } catch (error) {
    //   console.error('Get spooler jobs error:', error);
    //   return [];
    // }
    return [];
  }, [currentPrinter, connectionStatus.isConnected]);

  // Utility Functions
  const clearDiscoveredDevices = useCallback(() => {
    setDiscoveryStatus(prev => ({
      ...prev,
      discoveredDevices: [],
      lastDiscoveryError: undefined,
    }));
  }, []);

  const resetProvider = useCallback(async () => {
    // Stop discovery
    if (discoveryManager && discoveryStatus.isDiscovering) {
      try {
        await discoveryManager.stopDiscovery();
      } catch (error) {
        console.error('Error stopping discovery during reset:', error);
      }
    }

    // Disconnect printer
    if (currentPrinter && connectionStatus.isConnected) {
      try {
        await currentPrinter.close();
      } catch (error) {
        console.error('Error disconnecting printer during reset:', error);
      }
    }

    // Reset all state
    setDiscoveryStatus({
      isDiscovering: false,
      discoveredDevices: [],
      lastDiscoveryError: undefined,
    });

    setConnectionStatus({
      isConnected: false,
      connectedDevice: undefined,
      isConnecting: false,
    });

    setDiscoveryManager(null);
    setCurrentPrinter(null);
  }, [
    discoveryManager,
    discoveryStatus.isDiscovering,
    currentPrinter,
    connectionStatus.isConnected,
  ]);

  // Context Value
  const contextValue: StarPrinterContextType = {
    // Discovery
    discoveryStatus,
    startDiscovery,
    stopDiscovery,

    // Connection
    connectionStatus,
    connectToPrinter,
    disconnectPrinter,

    // Printing
    printText,
    printReceipt,
    printLabel,
    printImage,

    // Status
    checkPrinterStatus,
    getSpoolerJobs,

    // Utility
    clearDiscoveredDevices,
    resetProvider,
  };

  return (
    <StarPrinterContext.Provider value={contextValue}>
      {children}
    </StarPrinterContext.Provider>
  );
};

// Custom Hook
export const useStarPrinter = (): StarPrinterContextType => {
  const context = useContext(StarPrinterContext);
  if (context === undefined) {
    throw new Error('useStarPrinter must be used within a StarPrinterProvider');
  }
  return context;
};
