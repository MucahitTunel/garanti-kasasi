import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { planReminders, REMINDER_DAYS } from './plan';

const CHANNEL_ID = 'warranty-reminders';
const reminderId = (warrantyId: string, days: number) => `warranty-${warrantyId}-${days}`;

export function configureNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function ensurePermission(): Promise<boolean> {
  // Android 13+ izin penceresini ancak bir kanal varsa gösterir.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Garanti hatırlatmaları',
      importance: AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return current.canAskAgain && (await Notifications.requestPermissionsAsync()).granted;
}

type Target = { id: string; name: string; expiresOn: string };

export async function scheduleReminders(target: Target): Promise<void> {
  const plan = planReminders(target.expiresOn, new Date());
  if (plan.length === 0 || !(await ensurePermission())) return;
  for (const { daysBefore, at } of plan) {
    await Notifications.scheduleNotificationAsync({
      identifier: reminderId(target.id, daysBefore),
      content: {
        title: 'Garanti bitiyor',
        body: `${target.name}: garantinin bitmesine ${daysBefore} gün kaldı.`,
        data: { warrantyId: target.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: at,
        channelId: CHANNEL_ID,
      },
    });
  }
}

export async function cancelReminders(warrantyId: string): Promise<void> {
  await Promise.all(
    REMINDER_DAYS.map((days) =>
      Notifications.cancelScheduledNotificationAsync(reminderId(warrantyId, days)),
    ),
  );
}
