export default async () => {
  const res = await fetch(`${process.env.URL}/webhooks/cron/media-cleanup`, {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  console.log('[media-cleanup]', res.status, await res.text());
};

export const config = { schedule: '0 3 * * *' }; // 03:00 UTC daily
