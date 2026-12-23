// DELETE before LIVE!!
'use client';

import { confirmUpload, requestUpload } from '@/actions/auth/media';

export function UploadTest() {
  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const kind = file.type.startsWith('image/')
      ? 'image'
      : file.type.startsWith('video/')
        ? 'video'
        : 'document';

    const res = await requestUpload({
      kind,
      mimeType: file.type,
      sizeBytes: file.size,
      filename: file.name,
      ...(kind === 'video' && { hasPoster: false }),
    });
    console.log('request', res);
    if (!res.ok) return;

    const form = new FormData();
    for (const [k, val] of Object.entries(res.upload.fields)) form.append(k, val);
    form.append('file', file); // must come after the fields
    console.log('upload', (await fetch(res.upload.url, { method: 'POST', body: form })).status);

    console.log('confirm', await confirmUpload({ id: res.id }));
  }
  return <input type="file" onChange={onChange} className="text-white" />;
}
