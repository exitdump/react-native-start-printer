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

const StatusScreen: React.FC = () => {
  const {connectionStatus, checkPrinterStatus, getSpoolerJobs} =
    useStarPrinter();

  const [printerStatus, setPrinterStatus] = useState<any>(null);
  const [spoolerJobs, setSpoolerJobs] = useState<any[]>([]);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [isCheckingJobs, setIsCheckingJobs] = useState(false);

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
        Alert.alert('Success', 'Printer status retrieved successfully');
      } else {
        Alert.alert('Info', 'No status information available');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to check printer status');
      console.error('Status check error:', error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleCheckSpoolerJobs = async () => {
    if (!connectionStatus.isConnected) {
      Alert.alert('Error', 'No printer connected');
      return;
    }

    setIsCheckingJobs(true);
    try {
      const jobs = await getSpoolerJobs();
      setSpoolerJobs(jobs);
      Alert.alert('Info', `Found ${jobs.length} spooler jobs`);
    } catch (error) {
      Alert.alert('Error', 'Failed to get spooler jobs');
      console.error('Spooler jobs error:', error);
    } finally {
      setIsCheckingJobs(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Connection Status */}
      <View style={styles.connectionCard}>
        <Text style={styles.cardTitle}>Connection Status</Text>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              connectionStatus.isConnected
                ? styles.connectedDot
                : styles.disconnectedDot,
            ]}
          />
          <Text style={styles.statusText}>
            {connectionStatus.isConnected ? 'Connected' : 'Disconnected'}
          </Text>
        </View>
        {connectionStatus.connectedDevice && (
          <View style={styles.deviceInfo}>
            <Text style={styles.deviceLabel}>Device ID:</Text>
            <Text style={styles.deviceValue}>
              {connectionStatus.connectedDevice.identifier}
            </Text>
            <Text style={styles.deviceLabel}>Interface:</Text>
            <Text style={styles.deviceValue}>
              {connectionStatus.connectedDevice.interfaceType}
            </Text>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actionsCard}>
        <Text style={styles.cardTitle}>Status Actions</Text>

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
            {isCheckingStatus ? 'Checking Status...' : 'Check Printer Status'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.jobsButton,
            !connectionStatus.isConnected && styles.disabledButton,
          ]}
          onPress={handleCheckSpoolerJobs}
          disabled={!connectionStatus.isConnected || isCheckingJobs}>
          <Text
            style={[
              styles.actionButtonText,
              !connectionStatus.isConnected && styles.disabledText,
            ]}>
            {isCheckingJobs ? 'Checking Jobs...' : 'Check Spooler Jobs'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Printer Status */}
      {printerStatus && (
        <View style={styles.statusCard}>
          <Text style={styles.cardTitle}>Printer Status Information</Text>
          <View style={styles.statusContent}>
            <Text style={styles.statusJson}>
              {JSON.stringify(printerStatus, null, 2)}
            </Text>
          </View>
        </View>
      )}

      {/* Spooler Jobs */}
      {spoolerJobs.length > 0 && (
        <View style={styles.jobsCard}>
          <Text style={styles.cardTitle}>
            Spooler Jobs ({spoolerJobs.length})
          </Text>
          {spoolerJobs.map((job, index) => (
            <View key={index} style={styles.jobItem}>
              <Text style={styles.jobText}>Job {index + 1}:</Text>
              <Text style={styles.jobDetails}>
                {JSON.stringify(job, null, 2)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Status Information */}
      <View style={styles.infoCard}>
        <Text style={styles.cardTitle}>Status Information</Text>
        <Text style={styles.infoText}>
          📊 Printer Status: Hardware and paper status
        </Text>
        <Text style={styles.infoText}>
          🖨️ Spooler Jobs: Print queue information
        </Text>
        <Text style={styles.infoText}>
          🔋 Power Status: Battery and power information
        </Text>
        <Text style={styles.infoText}>
          📄 Paper Status: Paper presence and type
        </Text>
        <Text style={styles.infoText}>
          ⚠️ Error Status: Any hardware errors
        </Text>
      </View>

      {/* Note */}
      <View style={styles.noteCard}>
        <Text style={styles.noteTitle}>Testing Note</Text>
        <Text style={styles.noteText}>
          Status information will be simulated in testing mode. With a real
          TSP100IIIBI printer, you would receive actual hardware status, paper
          levels, and error conditions.
        </Text>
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
  statusCard: {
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
  jobsCard: {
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
  infoCard: {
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
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  connectedDot: {
    backgroundColor: '#4CAF50',
  },
  disconnectedDot: {
    backgroundColor: '#FF6B6B',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
  },
  deviceInfo: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
  },
  deviceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 2,
  },
  deviceValue: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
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
  jobsButton: {
    backgroundColor: '#9C27B0',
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
  statusContent: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 8,
  },
  statusJson: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#333333',
    lineHeight: 16,
  },
  jobItem: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  jobText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  jobDetails: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#666666',
    lineHeight: 16,
  },
  infoText: {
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

export default StatusScreen;
