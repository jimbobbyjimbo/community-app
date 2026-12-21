import { dbp } from '@/db/drizzle';

/* A ------------------------------------------------------------------------------------------ A */
export type Author = {
  userId: string;
  username: string;
  avatarKey: string | null;
  avatarSmallKey: string | null;
  role: 'member' | 'expert' | 'moderator' | 'admin';
  expertTitle: string | null;
};
/* B ------------------------------------------------------------------------------------------ B */
/* C ------------------------------------------------------------------------------------------ C */
/* D ------------------------------------------------------------------------------------------ D */
/* E ------------------------------------------------------------------------------------------ E */
/* F ------------------------------------------------------------------------------------------ F */
export type FolderType = 'avatars' | 'links' | 'images' | 'videos' | 'documents';
/* G ------------------------------------------------------------------------------------------ G */
/* H ------------------------------------------------------------------------------------------ H */
/* I ------------------------------------------------------------------------------------------ I */
/* J ------------------------------------------------------------------------------------------ J */
/* K ------------------------------------------------------------------------------------------ K */
/* L ------------------------------------------------------------------------------------------ L */
export type LexNode = {
  type: string;
  text?: string;
  format?: number | string; // number on text nodes, alignment string on elements
  tag?: string;
  url?: string;
  userId?: string;
  username?: string;
  children?: LexNode[];
};

export type LexicalJSON = {
  type?: string;
  text?: string;
  userId?: string;
  url?: string;
  children?: LexicalJSON[];
  root?: LexicalJSON;
};

export type LinkPreview = {
  url?: string;
  title?: string;
  description?: string;
  siteName?: string;
  imageKey: string | null;
  layout: 'large' | 'compact';
};
/* M ------------------------------------------------------------------------------------------ M */
/* N ------------------------------------------------------------------------------------------ N */
export type NeonAuthWebhook = {
  event_id: string;
  event_type: 'send.otp' | 'send.magic_link';
  timestamp: string;
  context: {
    endpoint_id: string;
    project_name: string;
  };
  user: NeonAuthUser;
  event_data: {
    link_type: 'sign-in' | 'email-verification' | 'forget-password';
    link_url: string;
    token: string;
    expires_at: string;
    ip_address: string;
    user_agent: string;
  };
};

export type NeonAuthUser = {
  id: string;
  email: string;
  name?: string;
  email_verified: boolean;
  created_at: string;
};
/* O ------------------------------------------------------------------------------------------ O */
/* P ------------------------------------------------------------------------------------------ P */
/* Q ------------------------------------------------------------------------------------------ Q */
/* R ------------------------------------------------------------------------------------------ R */
/* S ------------------------------------------------------------------------------------------ S */
export type StatusType = 'draft' | 'published';
/* T ------------------------------------------------------------------------------------------ T */
export type Tx = Parameters<Parameters<typeof dbp.transaction>[0]>[0];
/* U ------------------------------------------------------------------------------------------ U */
export type UploadInput = {
  folder: FolderType;
  file?: File | undefined;
  filename?: string;
};

export type UploadResult =
  | { ok: true; key: string; small: string }
  | { ok: false; error: string }
  | { ok: true; key: null; small: null };
/* V ------------------------------------------------------------------------------------------ V */
/* W ------------------------------------------------------------------------------------------ W */
/* X ------------------------------------------------------------------------------------------ X */
/* Y ------------------------------------------------------------------------------------------ Y */
/* Z ------------------------------------------------------------------------------------------ Z */
