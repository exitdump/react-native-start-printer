import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import {useStarPrinter} from '../providers/StarPrinterProvider';

const ConnectionScreen: React.FC = () => {
  const {connectionStatus, disconnectPrinter, checkPrinterStatus} =
    useStarPrinter();

  const [printerStatus, setPrinterStatus] = useState<any>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const handleDisconnect = () => {
    Alert.alert(
      'Disconnect Printer',
      'Are you sure you want to disconnect from the current printer?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            await disconnectPrinter();
            setPrinterStatus(null);
            Alert.alert(
              'Disconnected',
              'Successfully disconnected from printer',
            );
          },
        },
      ],
    );
  };

  const handleCheckStatus = async () => {
    if (!connectionStatus.isConnected) {
      Alert.alert('Error', 'No printer connected');
      return;
    }

    setIsCheckingStatus(true);
    try {
      const status = await checkPrinterStatus();
      setPrinterStatus(status);

      if (status) {
        Alert.alert('Status Check', 'Printer status retrieved successfully');
      } else {
        Alert.alert('Error', 'Failed to get printer status');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to check printer status');
      console.error('Status check error:', error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const renderStatusInfo = () => {
    if (!printerStatus) {
      return null;
    }

    return (
      <View style={styles.statusContainer}>
        <Text style={styles.statusTitle}>Printer Status Information</Text>
        <View style={styles.statusContent}>
          <Text style={styles.statusText}>
            {JSON.stringify(printerStatus, null, 2)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Connection Status */}
      <View style={styles.connectionCard}>
        <Text style={styles.cardTitle}>Connection Status</Text>

        {connectionStatus.isConnected ? (
          <View style={styles.connectedContainer}>
            <View style={styles.statusIndicator}>
              <View style={styles.connectedDot} />
              <Text style={styles.connectedText}>Connected</Text>
            </View>

            <View style={styles.deviceInfo}>
              <Text style={styles.deviceLabel}>Printer ID:</Text>
              <Text style={styles.deviceValue}>
                {connectionStatus.connectedDevice?.identifier || 'Unknown'}
              </Text>

              <Text style={styles.deviceLabel}>Interface:</Text>
              <Text style={styles.deviceValue}>
                {connectionStatus.connectedDevice?.interfaceType || 'Unknown'}
              </Text>

              {connectionStatus.connectedDevice?.information && (
                <>
                  <Text style={styles.deviceLabel}>Information:</Text>
                  <Text style={styles.deviceValue}>
                    {connectionStatus.connectedDevice.information}
                  </Text>
                </>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.disconnectedContainer}>
            <View style={styles.statusIndicator}>
              <View style={styles.disconnectedDot} />
              <Text style={styles.disconnectedText}>Not Connected</Text>
            </View>
            <Text style={styles.noConnectionText}>
              No printer is currently connected. Go to Discovery to find and
              connect to a printer.
            </Text>
          </View>
        )}
      </View>

      {/* Connection Actions */}
      <View style={styles.actionsCard}>
        <Text style={styles.cardTitle}>Actions</Text>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.statusButton,
            !connectionStatus.isConnected && styles.disabledButton,
          ]}
          onPress={handleCheckStatus}
          disabled={!connectionStatus.isConnected || isCheckingStatus}>
          <Text
            style={[
              styles.actionButtonText,
              !connectionStatus.isConnected && styles.disabledText,
            ]}>
            {isCheckingStatus ? 'Checking...' : 'Check Printer Status'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.disconnectButton,
            !connectionStatus.isConnected && styles.disabledButton,
          ]}
          onPress={handleDisconnect}
          disabled={!connectionStatus.isConnected}>
          <Text
            style={[
              styles.actionButtonText,
              !connectionStatus.isConnected && styles.disabledText,
            ]}>
            Disconnect
          </Text>
        </TouchableOpacity>
      </View>

      {/* Status Information */}
      {renderStatusInfo()}

      {/* Testing Note */}
      <View style={styles.noteCard}>
        <Text style={styles.noteTitle}>Connection Tips</Text>
        <View style={styles.tipContainer}>
          <Text style={styles.tipText}>
            Make sure the printer is powered on
          </Text>
          <Text style={styles.tipText}>Enable Bluetooth on your device</Text>
          <Text style={styles.tipText}>Printer should be in pairing mode</Text>
          <Text style={styles.tipText}>
            Stay within Bluetooth range (typically 10m)
          </Text>
          <Text style={styles.tipText}>Check printer battery if wireless</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  connectionCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionsCard: {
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
    backgroundColor: '#E3F2FD',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 16,
  },
  connectedContainer: {
    // No additional styles needed
  },
  disconnectedContainer: {
    // No additional styles needed
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  connectedDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
    marginRight: 8,
  },
  disconnectedDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF6B6B',
    marginRight: 8,
  },
  connectedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  disconnectedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B6B',
  },
  deviceInfo: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 8,
  },
  deviceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
    marginTop: 8,
  },
  deviceValue: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  noConnectionText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  actionButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  statusButton: {
    backgroundColor: '#2196F3',
  },
  disconnectButton: {
    backgroundColor: '#FF6B6B',
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  disabledText: {
    color: '#888888',
  },
  statusContainer: {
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
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 16,
  },
  statusContent: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#333333',
    lineHeight: 16,
  },
  tipContainer: {
    // No additional styles needed
  },
  tipText: {
    fontSize: 14,
    color: '#1565C0',
    marginBottom: 8,
    lineHeight: 18,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 8,
  },
});

export default ConnectionScreen;
