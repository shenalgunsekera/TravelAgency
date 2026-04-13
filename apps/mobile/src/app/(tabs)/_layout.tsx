import { Tabs } from 'expo-router';
import { Platform, View, Text } from 'react-native';
import { BlurView } from 'expo-blur';
import { Home, Compass, Search, CalendarCheck, User } from 'lucide-react-native';
import { useThemeStore } from '@/store/useThemeStore';

function TabIcon({ icon: Icon, focused, label, color }: { icon: typeof Home; focused: boolean; label: string; color: string }) {
  return (
    <View className="items-center justify-center pt-2">
      <Icon size={22} color={color} strokeWidth={focused ? 2.5 : 1.8} />
      <Text
        style={{
          fontSize: 10,
          marginTop: 2,
          color,
          fontFamily: focused ? 'Inter_600SemiBold' : 'Inter_400Regular',
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  const theme = useThemeStore(s => s.resolvedTheme);
  const isDark = theme === 'dark';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: Platform.OS === 'ios' ? 84 : 70,
          borderTopWidth: 0,
          elevation: 0,
          backgroundColor: 'transparent',
        },
        tabBarBackground: () => (
          <BlurView
            intensity={80}
            tint={isDark ? 'dark' : 'light'}
            style={{
              position: 'absolute',
              inset: 0,
              borderTopWidth: 1,
              borderTopColor: isDark ? 'rgba(42,51,71,0.5)' : 'rgba(0,0,0,0.08)',
            }}
          />
        ),
        tabBarShowLabel: false,
        tabBarActiveTintColor: '#0f5c5c',
        tabBarInactiveTintColor: isDark ? '#8892A4' : '#94A3B8',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused, color }) => <TabIcon icon={Home} focused={focused} label="Home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="packages"
        options={{
          tabBarIcon: ({ focused, color }) => <TabIcon icon={Compass} focused={focused} label="Packages" color={color} />,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          tabBarIcon: ({ focused, color }) => <TabIcon icon={Search} focused={focused} label="Search" color={color} />,
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          tabBarIcon: ({ focused, color }) => <TabIcon icon={CalendarCheck} focused={focused} label="Bookings" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused, color }) => <TabIcon icon={User} focused={focused} label="Profile" color={color} />,
        }}
      />
    </Tabs>
  );
}
