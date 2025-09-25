# Star Printer Testing Suite

A comprehensive React Native testing application for TSP100IIIBI and other Star Micronics printers using the react-native-star-io10 SDK.

## 🎯 Overview

This testing suite provides a complete testing environment for Star printer functionality without requiring a physical printer. It implements a provider pattern with separate screens for different printing capabilities, making it ideal for development and testing scenarios where physical hardware is not available.

## 🚀 Features

### Core Architecture

- **Provider Pattern**: Centralized printer management with `StarPrinterProvider`
- **Navigation**: Stack navigation with dedicated screens for each functionality
- **Error Handling**: Progressive interface testing and comprehensive error management
- **Type Safety**: Full TypeScript implementation with proper typing

### Functionality Screens

#### 1. **Home Screen** (`src/screens/HomeScreen.tsx`)

- Main dashboard with navigation to all features
- Connection status display
- Feature availability based on printer connection
- Provider reset functionality

#### 2. **Discovery Screen** (`src/screens/DiscoveryScreen.tsx`)

- Bluetooth printer discovery with progressive interface testing
- Real-time printer discovery status
- Device list with connection capabilities
- Automatic discovery on screen load

#### 3. **Connection Screen** (`src/screens/ConnectionScreen.tsx`)

- Printer connection management
- Connection status monitoring
- Printer status checking
- Connection tips and troubleshooting

#### 4. **Text Print Screen** (`src/screens/TextPrintScreen.tsx`)

- Custom text input and printing
- Predefined text templates (receipts, alignment tests, special characters)
- Text formatting guidelines
- Quick print options

#### 5. **Receipt Print Screen** (`src/screens/ReceiptPrintScreen.tsx`)

- Professional receipt templates
- Online order, retail, and pharmacy receipts
- Formatted layouts with proper alignment
- Dynamic data integration

#### 6. **Label Print Screen** (`src/screens/LabelPrintScreen.tsx`)

- Various label types (shipping, product, barcode)
- Multiple label sizes support
- QR code and barcode integration
- Precise positioning

#### 7. **Image Print Screen** (`src/screens/ImagePrintScreen.tsx`)

- Image printing with adjustable widths
- Support for PNG, JPG, BMP formats
- High-quality dithering for thermal printing
- Center alignment optimization

#### 8. **Status Screen** (`src/screens/StatusScreen.tsx`)

- Real-time printer status monitoring
- Spooler job management
- Hardware status information
- Error condition reporting

## 🛠 Technical Implementation

### Provider Architecture (`src/providers/StarPrinterProvider.tsx`)

```typescript
// Key Features:
- Progressive interface testing: [Bluetooth, BluetoothLE] → [Bluetooth] → [BluetoothLE]
- Centralized state management for discovery and connection
- Comprehensive error handling and recovery
- Type-safe printer operations
```

### Navigation Structure (`src/navigation/AppNavigator.tsx`)

```typescript
// Stack Navigation:
Home → Discovery → Connection → [Print Screens] → Status
```

### Progressive Interface Testing

The discovery system implements intelligent fallback testing:

1. **Primary**: Try `[Bluetooth, BluetoothLE]` combination
2. **Fallback 1**: Try `[Bluetooth]` only
3. **Fallback 2**: Try `[BluetoothLE]` only

This ensures compatibility across different platforms and simulator environments.

## 📱 Usage

### Getting Started

1. **Launch App**: Opens to Home Screen dashboard
2. **Discovery**: Navigate to Discovery to find nearby Bluetooth printers
3. **Connection**: Connect to discovered printers
4. **Testing**: Access all print functionality once connected

### Testing Without Physical Printer

The suite is designed for testing without physical hardware:

- All print commands are generated correctly
- Error handling simulates real scenarios
- Status information provides realistic feedback
- Connection flow mirrors actual printer behavior

### Real Printer Integration

When connected to actual TSP100IIIBI:

- Full discovery and connection functionality
- Real-time status monitoring
- Actual print output
- Hardware error reporting

## 🔧 Key Components

### StarPrinterProvider Context

```typescript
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
  printImage: (imagePath: string, width?: number) => Promise<PrintResult>;

  // Status & Utility
  checkPrinterStatus: () => Promise<any>;
  getSpoolerJobs: () => Promise<any[]>;
  resetProvider: () => void;
}
```

### Error Handling Patterns

```typescript
// Progressive Interface Testing
const interfaceCombinations = [
  [InterfaceType.Bluetooth, InterfaceType.BluetoothLE],
  [InterfaceType.Bluetooth],
  [InterfaceType.BluetoothLE],
];

// Graceful fallback with detailed logging
for (const interfaces of interfaceCombinations) {
  try {
    manager = await StarDeviceDiscoveryManagerFactory.create(interfaces);
    break;
  } catch (error) {
    console.log(`Failed with interfaces [${interfaces.join(', ')}]:`, error);
    continue;
  }
}
```

## 🎨 UI/UX Design

### Design Principles

- **Clean Interface**: Modern card-based layout
- **Status Indicators**: Clear connection and operation status
- **Accessibility**: Proper touch targets and feedback
- **Responsive**: Works across different screen sizes

### Color Scheme

- Primary: `#007AFF` (iOS Blue)
- Success: `#4CAF50` (Green)
- Warning: `#FF9800` (Orange)
- Error: `#FF6B6B` (Red)
- Background: `#F5F5F5` (Light Gray)

### Typography

- Headlines: Bold, 18-24pt
- Body Text: Regular, 14-16pt
- Code/IDs: Monospace, 12-14pt

## 📋 Features Checklist

- ✅ Bluetooth Discovery with Progressive Interface Testing
- ✅ Connection Management with Status Monitoring
- ✅ Text Printing with Custom Input and Templates
- ✅ Receipt Printing with Professional Templates
- ✅ Label Printing with Multiple Formats
- ✅ Image Printing with Size Optimization
- ✅ Printer Status and Spooler Job Management
- ✅ Provider Pattern Architecture
- ✅ Navigation with Stack Navigator
- ✅ Error Handling and Recovery
- ✅ TypeScript Implementation
- ✅ Testing Mode for Development

## 🔍 Testing Scenarios

### Discovery Testing

- Bluetooth permission handling
- Interface compatibility testing
- Device discovery and filtering
- Connection establishment

### Print Testing

- Text formatting and alignment
- Receipt layout and styling
- Label sizing and positioning
- Image quality and dithering

### Error Testing

- Connection failures
- Print command errors
- Status check failures
- Interface not supported errors

## 📦 Dependencies

- `react-native-star-io10`: ^1.10.0
- `@react-navigation/native`: Navigation framework
- `@react-navigation/stack`: Stack navigation
- `react-native-screens`: Native screen components
- `react-native-safe-area-context`: Safe area handling

## 🚀 Future Enhancements

- [ ] Template editor for custom receipts
- [ ] Print preview functionality
- [ ] Batch printing capabilities
- [ ] Network printer support (LAN/WiFi)
- [ ] Advanced formatting options
- [ ] Print history and logs
- [ ] Multi-language support
- [ ] Dark mode theme

## 💡 Development Notes

This testing suite was specifically designed for scenarios where physical TSP100IIIBI printers are not available (e.g., development in Bangladesh without access to the hardware). All functionality is implemented to work both in testing mode and with real hardware when available.

The progressive interface testing pattern was developed to handle the common "Not supported interface" error that occurs when trying to use interface combinations not supported by the current platform or simulator environment.

## 🤝 Contributing

The codebase follows React Native best practices with TypeScript:

- Provider pattern for state management
- Screen-based navigation architecture
- Comprehensive error handling
- Clean separation of concerns
- Proper TypeScript typing throughout

---

**Note**: This testing suite provides complete Star printer functionality testing without requiring physical hardware, making it ideal for development and QA scenarios where actual printers are not available.
