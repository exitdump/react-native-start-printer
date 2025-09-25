import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {StarPrinterProvider} from '../providers/StarPrinterProvider';

// Screens
import HomeScreen from '../screens/HomeScreen';
import DiscoveryScreen from '../screens/DiscoveryScreen';
import ConnectionScreen from '../screens/ConnectionScreen';
import TextPrintScreen from '../screens/TextPrintScreen';
import ReceiptPrintScreen from '../screens/ReceiptPrintScreen';
import LabelPrintScreen from '../screens/LabelPrintScreen';
import ImagePrintScreen from '../screens/ImagePrintScreen';
import StatusScreen from '../screens/StatusScreen';

export type RootStackParamList = {
  Home: undefined;
  Discovery: undefined;
  Connection: undefined;
  TextPrint: undefined;
  ReceiptPrint: undefined;
  LabelPrint: undefined;
  ImagePrint: undefined;
  Status: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <StarPrinterProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#007AFF',
            },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            cardStyle: {
              backgroundColor: '#F5F5F5',
            },
          }}>
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{title: 'Star Printer Testing Suite'}}
          />
          <Stack.Screen
            name="Discovery"
            component={DiscoveryScreen}
            options={{title: 'Printer Discovery'}}
          />
          <Stack.Screen
            name="Connection"
            component={ConnectionScreen}
            options={{title: 'Printer Connection'}}
          />
          <Stack.Screen
            name="TextPrint"
            component={TextPrintScreen}
            options={{title: 'Text Printing'}}
          />
          <Stack.Screen
            name="ReceiptPrint"
            component={ReceiptPrintScreen}
            options={{title: 'Receipt Printing'}}
          />
          <Stack.Screen
            name="LabelPrint"
            component={LabelPrintScreen}
            options={{title: 'Label Printing'}}
          />
          <Stack.Screen
            name="ImagePrint"
            component={ImagePrintScreen}
            options={{title: 'Image Printing'}}
          />
          <Stack.Screen
            name="Status"
            component={StatusScreen}
            options={{title: 'Printer Status'}}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </StarPrinterProvider>
  );
};

export default AppNavigator;
