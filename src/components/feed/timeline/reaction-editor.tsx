'use client';

import EmojiPicker from 'emoji-picker-react';

import { TooltipPopover } from '@/components/global/tooltip';
import { Emoji } from '@/components/icons';

type ReactionButtonProps = {
  emojiAction: (emoji: string) => void;
  ref: React.Ref<HTMLDivElement>;
};

export function ReactionIcon({
  openEmojiAction,
}: {
  openEmojiAction: (event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <TooltipPopover text="Reaction">
      <button
        type="button"
        onClick={openEmojiAction}
        className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 transition-colors duration-200 ease-in-out hover:bg-zinc-100 hover:text-zinc-600 dark:border-zinc-900 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-950 dark:hover:text-white"
      >
        <Emoji className="size-6" />
      </button>
    </TooltipPopover>
  );
}

export function Reaction({ emojiAction, ref }: ReactionButtonProps) {
  return (
    <div className="relative" ref={ref}>
      <EmojiPicker
        cssLayer="epr"
        reactionsDefaultOpen
        reactions={['1f44d', '2764-fe0f', '1f602', '1f389', '1f914', '1f440', '1f525']}
        width={420}
        height={380}
        onReactionClick={(emoji) => emojiAction(emoji.unified)}
        onEmojiClick={(emoji) => emojiAction(emoji.unified)}
        className="[--epr-emoji-size:16px] sm:[--epr-emoji-size:24px]"
      />
    </div>
  );
}
