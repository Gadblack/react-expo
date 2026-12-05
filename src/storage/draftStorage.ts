import AsyncStorage from '@react-native-async-storage/async-storage';
import { TaskFormValues } from '../types/task';
import { parseTaskFormValues } from '../utils/task';

const DRAFT_KEY = '@campus-planner/task-draft';

export async function loadDraft(): Promise<TaskFormValues | null> {
  try {
    const raw = await AsyncStorage.getItem(DRAFT_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    return parseTaskFormValues(parsed);
  } catch {
    return null;
  }
}

export async function saveDraft(values: TaskFormValues): Promise<void> {
  try {
    await AsyncStorage.setItem(DRAFT_KEY, JSON.stringify(values));
  } catch {
    // игнорируем
  }
}

export async function clearDraft(): Promise<void> {
  try {
    await AsyncStorage.removeItem(DRAFT_KEY);
  } catch {
    // игнорируем
  }
}
