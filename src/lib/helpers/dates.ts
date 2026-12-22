import { formatDistanceToNow } from 'date-fns';
import { io } from 'next/cache';

export async function setDatePosted(date: Date) {
  await io();
  return formatDistanceToNow(date, { addSuffix: true });
}
