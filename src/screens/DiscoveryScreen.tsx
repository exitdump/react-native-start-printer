import React, {useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useStarPrinter} from '../providers/StarPrinterProvider';

const DiscoveryScreen: React.FC = () => {
  const {
    discoveryStatus,
    startDiscovery,
    stopDiscovery,
    clearDiscoveredDevices,
    connectToPrinter,
    connectionStatus,
  } = useStarPrinter();

  useEffect(() => {
    // Start discovery automatically when screen loads
    startDiscovery();

    // Cleanup on unmount
    return () => {
      if (discoveryStatus.isDiscovering) {
        stopDiscovery();
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleConnectToDevice = async (device: any) => {
    if (connectionStatus.isConnecting) {
      return;
    }

    Alert.alert('Connect to Printer', `Connect to ${device.identifier}?`, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Connect',
        onPress: async () => {
          const success = await connectToPrinter(device);
          if (success) {
            Alert.alert('Success', 'Connected to printer successfully!');
          } else {
            Alert.alert('Error', 'Failed to connect to printer');
          }
        },
      },
    ]);
  };

  const renderDeviceItem = ({item}: {item: any}) => (
    <View style={styles.deviceItem}>
      <View style={styles.deviceInfo}>
        <Text style={styles.deviceName}>{item.identifier}</Text>
        <Text style={styles.deviceDetails}>
          Interface: {item.interfaceType}
        </Text>
        {item.information && (
          <Text style={styles.deviceDetails}>Info: {item.information}</Text>
        )}
      </View>
      <TouchableOpacity
        style={[
          styles.connectButton,
          connectionStatus.isConnecting && styles.disabledButton,
        ]}
        onPress={() => handleConnectToDevice(item)}
        disabled={connectionStatus.isConnecting}>
        <Text style={styles.connectButtonText}>
          {connectionStatus.isConnecting ? 'Connecting...' : 'Connect'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>🔍</Text>
      <Text style={styles.emptyStateTitle}>
        {discoveryStatus.isDiscovering
          ? 'Searching for printers...'
          : 'No printers found'}
      </Text>
      <Text style={styles.emptyStateText}>
        {discoveryStatus.isDiscovering
          ? 'Make sure your Bluetooth printer is turned on and in pairing mode'
          : 'Try starting discovery to find nearby Bluetooth printers'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Status Bar */}
      <View style={styles.statusBar}>
        <View style={styles.statusInfo}>
          <Text style={styles.statusTitle}>Discovery Status</Text>
          <Text style={styles.statusText}>
            {discoveryStatus.isDiscovering ? '🔄 Discovering...' : '⏸️ Stopped'}
          </Text>
          <Text style={styles.deviceCount}>
            Found: {discoveryStatus.discoveredDevices.length} device(s)
          </Text>
        </View>

        {discoveryStatus.isDiscovering ? (
          <TouchableOpacity style={styles.stopButton} onPress={stopDiscovery}>
            <Text style={styles.stopButtonText}>Stop</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.startButton} onPress={startDiscovery}>
            <Text style={styles.startButtonText}>Start Discovery</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Error Display */}
      {discoveryStatus.lastDiscoveryError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            ⚠️ Error: {discoveryStatus.lastDiscoveryError}
          </Text>
        </View>
      )}

      {/* Loading Indicator */}
      {discoveryStatus.isDiscovering && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>
            Searching for Bluetooth printers...
          </Text>
        </View>
      )}

      {/* Device List */}
      <FlatList
        data={discoveryStatus.discoveredDevices}
        keyExtractor={item => item.identifier}
        renderItem={renderDeviceItem}
        ListEmptyComponent={
          !discoveryStatus.isDiscovering ? renderEmptyState : null
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.clearButton}
          onPress={clearDiscoveredDevices}
          disabled={discoveryStatus.discoveredDevices.length === 0}>
          <Text
            style={[
              styles.clearButtonText,
              discoveryStatus.discoveredDevices.length === 0 &&
                styles.disabledText,
            ]}>
            Clear List
          </Text>
        </TouchableOpacity>

        <Text style={styles.hintText}>
          Tip: Make sure your Printer is powered on and in pairing mode
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  statusBar: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  deviceCount: {
    fontSize: 12,
    color: '#888888',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  stopButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  stopButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF5252',
  },
  errorText: {
    fontSize: 14,
    color: '#C62828',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#666666',
    marginTop: 8,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    flexGrow: 1,
  },
  deviceItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  deviceInfo: {
    flex: 1,
    marginRight: 12,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  deviceDetails: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 2,
  },
  connectButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  connectButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 20,
  },
  actionsContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  clearButton: {
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF6B6B',
    marginBottom: 12,
  },
  clearButtonText: {
    color: '#FF6B6B',
    fontWeight: '600',
    fontSize: 14,
  },
  disabledText: {
    color: '#CCCCCC',
  },
  hintText: {
    fontSize: 12,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default DiscoveryScreen;
