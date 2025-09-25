import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {StackNavigationProp} from '@react-navigation/stack';
import {useStarPrinter} from '../providers/StarPrinterProvider';
import {RootStackParamList} from '../navigation/AppNavigator';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

const HomeScreen: React.FC<Props> = ({navigation}) => {
  const {connectionStatus, resetProvider} = useStarPrinter();

  const handleResetProvider = async () => {
    Alert.alert(
      'Reset Provider',
      'This will disconnect from any connected printer and clear all data. Are you sure?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => resetProvider(),
        },
      ],
    );
  };

  const menuItems = [
    {
      title: 'Printer Discovery',
      subtitle: 'Find and discover Bluetooth printers',
      screen: 'Discovery' as keyof RootStackParamList,
      icon: '🔍',
      color: '#4CAF50',
    },
    {
      title: 'Connection Manager',
      subtitle: connectionStatus.isConnected
        ? `Connected to ${
            connectionStatus.connectedDevice?.identifier || 'Unknown'
          }`
        : 'Connect to discovered printers',
      screen: 'Connection' as keyof RootStackParamList,
      icon: '🔗',
      color: connectionStatus.isConnected ? '#2196F3' : '#FF9800',
    },
    {
      title: 'Text Printing',
      subtitle: 'Print simple text messages',
      screen: 'TextPrint' as keyof RootStackParamList,
      icon: '📝',
      color: '#9C27B0',
      requiresConnection: true,
    },
    {
      title: 'Receipt Printing',
      subtitle: 'Print formatted receipts with templates',
      screen: 'ReceiptPrint' as keyof RootStackParamList,
      icon: '🧾',
      color: '#3F51B5',
      requiresConnection: true,
    },
    {
      title: 'Label Printing',
      subtitle: 'Print various types of labels',
      screen: 'LabelPrint' as keyof RootStackParamList,
      icon: '🏷️',
      color: '#00BCD4',
      requiresConnection: true,
    },
    {
      title: 'Image Printing',
      subtitle: 'Print images and graphics',
      screen: 'ImagePrint' as keyof RootStackParamList,
      icon: '🖼️',
      color: '#795548',
      requiresConnection: true,
    },
    {
      title: 'Printer Status',
      subtitle: 'Check printer status and information',
      screen: 'Status' as keyof RootStackParamList,
      icon: '📊',
      color: '#607D8B',
      requiresConnection: true,
    },
  ];

  const handleMenuPress = (item: (typeof menuItems)[0]) => {
    // if (item.requiresConnection && !connectionStatus.isConnected) {
    //   Alert.alert(
    //     'Printer Required',
    //     'This feature requires a connected printer. Please connect to a printer first.',
    //     [
    //       {text: 'OK'},
    //       {
    //         text: 'Go to Connection',
    //         onPress: () => navigation.navigate('Connection'),
    //       },
    //     ],
    //   );
    //   return;
    // }

    navigation.navigate(item.screen);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Star Printer Testing Suite</Text>
        <Text style={styles.subtitle}>
          Comprehensive testing for Star printers
        </Text>

        {connectionStatus.isConnected && (
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>
              ✅ Connected to: {connectionStatus.connectedDevice?.identifier}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.menuItem,
              {borderLeftColor: item.color},
              item.requiresConnection &&
                !connectionStatus.isConnected &&
                styles.disabledItem,
            ]}
            onPress={() => handleMenuPress(item)}
            // disabled={item.requiresConnection && !connectionStatus.isConnected}
          >
            <View style={styles.menuItemContent}>
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <View style={styles.menuTextContainer}>
                <Text
                  style={[
                    styles.menuTitle,
                    item.requiresConnection &&
                      !connectionStatus.isConnected &&
                      styles.disabledText,
                  ]}>
                  {item.title}
                </Text>
                <Text
                  style={[
                    styles.menuSubtitle,
                    item.requiresConnection &&
                      !connectionStatus.isConnected &&
                      styles.disabledText,
                  ]}>
                  {item.subtitle}
                </Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.resetButton}
          onPress={handleResetProvider}>
          <Text style={styles.resetButtonText}>Reset Provider</Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          This testing suite allows you to test all Star printer functionality
          {'\n'}
          without needing a physical printer connected.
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
  header: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
  },
  statusContainer: {
    marginTop: 15,
    padding: 12,
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  statusText: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '500',
  },
  menuContainer: {
    paddingHorizontal: 20,
  },
  menuItem: {
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  disabledItem: {
    opacity: 0.5,
    backgroundColor: '#F8F8F8',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  menuIcon: {
    fontSize: 24,
    marginRight: 16,
    width: 32,
    textAlign: 'center',
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  menuSubtitle: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 18,
  },
  disabledText: {
    color: '#AAAAAA',
  },
  arrow: {
    fontSize: 18,
    color: '#CCCCCC',
    fontWeight: 'bold',
  },
  footer: {
    padding: 20,
    marginTop: 20,
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  footerText: {
    fontSize: 12,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default HomeScreen;
