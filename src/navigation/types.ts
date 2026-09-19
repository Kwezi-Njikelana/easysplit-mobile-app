import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  ScanReceipt: { groupId?: string } | undefined;
  EditReceipt: { groupId?: string; imageUri?: string } | undefined;
  AssignItems: { receiptId: string };
  EditProfile: undefined;
  NotificationSettings: undefined;
  SecuritySettings: undefined;
  HelpSupport: undefined;
  PrivacyPolicy: undefined;
  TermsConditions: undefined;
  DeleteAccount: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Groups: undefined;
  Balances: undefined;
  Profile: undefined;
};


export type RootStackScreenProps<T extends keyof RootStackParamList> = 
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> = 
  NativeStackScreenProps<AuthStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = 
  BottomTabScreenProps<MainTabParamList, T>;

// global navigation types for TypeScript
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
