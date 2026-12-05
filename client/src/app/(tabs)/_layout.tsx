import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="Dashboard"
        options={{}}
      />

      <Tabs.Screen
        name="Settings"
        options={{}}
      />  
    </Tabs>
    
  );
}
