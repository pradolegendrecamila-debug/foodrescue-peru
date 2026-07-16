import { db } from './db';

export const track = (event: string, props: Record<string, any> = {}) => {
  if (typeof window === 'undefined') return;

  const eventData = {
    id: `evt-${Math.random().toString(36).substr(2, 9)}`,
    event,
    props: JSON.stringify(props),
    timestamp: new Date().toISOString(),
  };

  // Save in local storage DB
  try {
    db.analytics.create(eventData);
  } catch (e) {
    console.error('Error saving analytics event', e);
  }

  // Print to console as requested
  console.log(`[Analytics Tracked] Event: "${event}"`, props);
};
