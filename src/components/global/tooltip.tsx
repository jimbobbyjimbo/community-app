'use client';
import { Tooltip } from '@base-ui/react/tooltip';

export function TooltipPopover({
  text,
  children,
}: {
  text: string;
  children: React.ReactElement; // must be a single element that forwards props + ref
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={children} aria-label={text} />
      <Tooltip.Portal>
        <Tooltip.Positioner sideOffset={12}>
          <Tooltip.Popup className="tooltip-popup">
            <Tooltip.Arrow className="tooltip-arrow" />
            {text}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
