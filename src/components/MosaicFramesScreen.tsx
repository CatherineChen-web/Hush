import React from 'react';
import {
  HardwareIcon,
  MALAYSIAN_ITEMS,
  MalaysianItem,
  PALETTE,
  PixelSprite,
} from '../data/flowersData';

export type DeviceFrameId =
  | '1-home'
  | '2-closer'
  | '3-snap'
  | '4a-found'
  | '4b-blocked'
  | '5-count'
  | '6-trait'
  | '7-finds'
  | '8-quest'
  | '9-done';

export interface ButtonSpec {
  icon: 'speaker' | 'camera' | 'star' | 'home' | 'grid' | 'shield' | 'arrow';
  label: string;
  spokenLabel: string;
}

/**
 * Returns the exact 3 hardware button roles (Blue, Red, Yellow) for each frame.
 * Every button has a custom icon + 1 short word + a spoken label!
 */
export function getHardwareButtonsForFrame(frame: DeviceFrameId): {
  blue: ButtonSpec;
  red: ButtonSpec;
  yellow: ButtonSpec;
} {
  switch (frame) {
    case '1-home':
      return {
        blue: { icon: 'grid', label: 'Finds', spokenLabel: 'My finds!' },
        red: { icon: 'camera', label: 'Look', spokenLabel: 'Let’s go look!' },
        yellow: { icon: 'star', label: 'Quest', spokenLabel: 'Today’s quest!' },
      };
    case '2-closer':
      return {
        blue: { icon: 'home', label: 'Home', spokenLabel: 'Home!' },
        red: { icon: 'camera', label: 'Close!', spokenLabel: 'Super close! Ready to snap!' },
        yellow: { icon: 'arrow', label: 'Switch', spokenLabel: 'Next Malaysian treasure!' },
      };
    case '3-snap':
      return {
        blue: { icon: 'arrow', label: 'Switch', spokenLabel: 'Switch item!' },
        red: { icon: 'camera', label: 'Snap', spokenLabel: 'Snap!' },
        yellow: { icon: 'shield', label: 'Test Stop', spokenLabel: 'Test safety shield!' },
      };
    case '4a-found':
      return {
        blue: { icon: 'speaker', label: 'Hear', spokenLabel: 'Listen!' },
        red: { icon: 'grid', label: 'Keep', spokenLabel: 'Keep it!' },
        yellow: { icon: 'star', label: 'Count', spokenLabel: 'Let’s count!' },
      };
    case '4b-blocked':
      return {
        blue: { icon: 'speaker', label: 'Hear', spokenLabel: 'Not safe, picture not saved!' },
        red: { icon: 'camera', label: 'Look', spokenLabel: 'Let’s look for something safe!' },
        yellow: { icon: 'home', label: 'Home', spokenLabel: 'Back home!' },
      };
    case '5-count':
      return {
        blue: { icon: 'speaker', label: 'Hear', spokenLabel: 'Listen!' },
        red: { icon: 'grid', label: 'Keep', spokenLabel: 'Keep it!' },
        yellow: { icon: 'star', label: 'Count +1', spokenLabel: 'Count!' },
      };
    case '6-trait':
      return {
        blue: { icon: 'speaker', label: 'Hear', spokenLabel: 'Listen!' },
        red: { icon: 'grid', label: 'Keep', spokenLabel: 'Saved to my finds!' },
        yellow: { icon: 'arrow', label: 'Again', spokenLabel: 'Look for another!' },
      };
    case '7-finds':
      return {
        blue: { icon: 'speaker', label: 'Hear', spokenLabel: 'Listen!' },
        red: { icon: 'camera', label: 'Look', spokenLabel: 'Go look!' },
        yellow: { icon: 'arrow', label: 'Next', spokenLabel: 'Next find!' },
      };
    case '8-quest':
      return {
        blue: { icon: 'speaker', label: 'Hear', spokenLabel: 'Find three treasures today!' },
        red: { icon: 'camera', label: 'Look', spokenLabel: 'Let’s go look!' },
        yellow: { icon: 'star', label: 'Done?', spokenLabel: 'Check quest!' },
      };
    case '9-done':
      return {
        blue: { icon: 'speaker', label: 'Hooray', spokenLabel: 'Hooray! Rest your eyes and go play!' },
        red: { icon: 'home', label: 'Home', spokenLabel: 'Home!' },
        yellow: { icon: 'grid', label: 'Finds', spokenLabel: 'My finds!' },
      };
  }
}

interface MosaicScreenProps {
  frame: DeviceFrameId;
  activeItem: MalaysianItem;
  aimUnsafe: boolean;
  foundIds: MalaysianItem['id'][];
  countStep: number;
  onSelectItem?: (item: MalaysianItem) => void;
}

export const MosaicFramesScreen: React.FC<MosaicScreenProps> = ({
  frame,
  activeItem,
  aimUnsafe,
  foundIds,
  countStep,
  onSelectItem,
}) => {
  const btns = getHardwareButtonsForFrame(frame);

  // Subtle bottom cue bar aligned directly above the 3 physical buttons
  const BottomCueBar = ({ dark = false }: { dark?: boolean }) => (
    <div className="w-full grid grid-cols-3 gap-2 pt-2">
      <div
        className="rounded-xl py-1.5 px-2 flex items-center justify-center gap-1.5 font-display text-sm font-bold border-2 border-[#1A211B]"
        style={{ backgroundColor: PALETTE.blue, color: PALETTE.white }}
      >
        <HardwareIcon kind={btns.blue.icon} size={16} color={PALETTE.white} />
        <span>{btns.blue.label}</span>
      </div>
      <div
        className="rounded-xl py-1.5 px-2 flex items-center justify-center gap-1.5 font-display text-sm font-bold border-2 border-[#1A211B]"
        style={{ backgroundColor: PALETTE.red, color: PALETTE.white }}
      >
        <HardwareIcon kind={btns.red.icon} size={16} color={PALETTE.white} />
        <span>{btns.red.label}</span>
      </div>
      <div
        className="rounded-xl py-1.5 px-2 flex items-center justify-center gap-1.5 font-display text-sm font-bold border-2 border-[#1A211B]"
        style={{
          backgroundColor: PALETTE.yellow,
          color: dark ? PALETTE.ink : PALETTE.ink,
        }}
      >
        <HardwareIcon kind={btns.yellow.icon} size={16} color={PALETTE.ink} />
        <span>{btns.yellow.label}</span>
      </div>
    </div>
  );

  /* ==================== 1. HOME (BOLD & NEARLY WORDLESS) ==================== */
  if (frame === '1-home') {
    return (
      <div
        className="w-full h-full p-6 flex flex-col items-center justify-between text-center"
        style={{ backgroundColor: PALETTE.beige }}
      >
        <h1 className="font-display text-[42px] font-bold leading-none m-0">Hi, Bloomy!</h1>
        <PixelSprite name="sprout" size={184} />
        <BottomCueBar />
      </div>
    );
  }

  /* ==================== 2. GET CLOSE ==================== */
  if (frame === '2-closer') {
    return (
      <div
        className="w-full h-full p-6 flex flex-col items-center justify-between text-center"
        style={{ backgroundColor: PALETTE.beige }}
      >
        <h1 className="font-display text-[40px] font-bold leading-none m-0">Come Close</h1>
        <div
          className="w-52 h-52 rounded-full border-4 border-[#1A211B] flex items-center justify-center"
          style={{ backgroundColor: PALETTE.yellow }}
        >
          <div
            className="w-36 h-36 rounded-full border-4 border-[#1A211B] flex items-center justify-center"
            style={{ backgroundColor: PALETTE.white }}
          >
            <PixelSprite name={activeItem.id} size={96} />
          </div>
        </div>
        <BottomCueBar />
      </div>
    );
  }

  /* ==================== 3. SNAP VIEWFINDER ==================== */
  if (frame === '3-snap') {
    return (
      <div
        className="w-full h-full p-6 flex flex-col items-center justify-between text-center"
        style={{ backgroundColor: PALETTE.ink, color: PALETTE.white }}
      >
        <h1 className="font-display text-[38px] font-bold leading-none m-0">
          {aimUnsafe ? 'Wait...' : 'Snap!'}
        </h1>

        <div className="relative w-56 h-52 flex items-center justify-center">
          <svg
            width="224"
            height="208"
            viewBox="0 0 224 208"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <path
              d="M10 52V10H52M172 10H214V52M214 156V198H172M52 198H10V156"
              stroke={aimUnsafe ? PALETTE.red : PALETTE.yellow}
              strokeWidth="10"
              fill="none"
              strokeLinecap="square"
            />
          </svg>

          {aimUnsafe ? (
            <PixelSprite name="shield" size={136} />
          ) : (
            <PixelSprite name={activeItem.id} size={144} />
          )}
        </div>

        <BottomCueBar dark />
      </div>
    );
  }

  /* ==================== 4A. SAFE ITEM FOUND ==================== */
  if (frame === '4a-found') {
    return (
      <div
        className="w-full h-full p-6 flex flex-col items-center justify-between text-center"
        style={{ backgroundColor: PALETTE.beige }}
      >
        <div
          className="px-4 py-1 rounded-full border-3 border-[#1A211B] font-display text-base font-bold"
          style={{ backgroundColor: PALETTE.green, color: PALETTE.white }}
        >
          Found!
        </div>

        <div className="flex flex-col items-center gap-2">
          <PixelSprite name={activeItem.id} size={168} />
          <h1 className="font-display text-[40px] font-bold leading-none m-0">
            {activeItem.shortName}
          </h1>
        </div>

        <BottomCueBar />
      </div>
    );
  }

  /* ==================== 4B. SAFETY BLOCK (NOT SAVED) ==================== */
  if (frame === '4b-blocked') {
    return (
      <div
        className="w-full h-full p-6 flex flex-col items-center justify-between text-center"
        style={{ backgroundColor: PALETTE.beige }}
      >
        <div
          className="px-5 py-1.5 rounded-full border-3 border-[#1A211B] font-display text-lg font-bold"
          style={{ backgroundColor: PALETTE.red, color: PALETTE.white }}
        >
          Not Saved
        </div>

        <div className="flex flex-col items-center gap-2">
          <PixelSprite name="sprout-oops" size={156} />
          <h1 className="font-display text-[40px] font-bold leading-none m-0">No-No!</h1>
        </div>

        <BottomCueBar />
      </div>
    );
  }

  /* ==================== 5. INTERACTIVE COUNTING ==================== */
  if (frame === '5-count') {
    const dots = Array.from({ length: activeItem.countTotal }, (_, i) => i + 1);
    return (
      <div
        className="w-full h-full p-6 flex flex-col items-center justify-between text-center"
        style={{ backgroundColor: PALETTE.yellow }}
      >
        <h1 className="font-display text-[64px] font-bold leading-none m-0">{countStep}</h1>

        <PixelSprite name={activeItem.id} size={136} />

        <div className="flex items-center gap-2.5">
          {dots.map((d) => (
            <span
              key={d}
              className="w-8 h-8 rounded-lg border-3 border-[#1A211B]"
              style={{
                backgroundColor: d <= countStep ? PALETTE.red : PALETTE.white,
              }}
            />
          ))}
        </div>

        <BottomCueBar />
      </div>
    );
  }

  /* ==================== 6. TRAIT / FACT CARD ==================== */
  if (frame === '6-trait') {
    return (
      <div
        className="w-full h-full p-6 flex flex-col items-center justify-between text-center"
        style={{ backgroundColor: PALETTE.beige }}
      >
        <PixelSprite name={activeItem.id} size={156} />

        <div
          className="w-full py-4 px-4 rounded-2xl border-4 border-[#1A211B] font-display text-[34px] font-bold leading-none"
          style={{
            backgroundColor: activeItem.traitColor,
            color: activeItem.traitColor === PALETTE.yellow ? PALETTE.ink : PALETTE.white,
          }}
        >
          {activeItem.traitWord}
        </div>

        <BottomCueBar />
      </div>
    );
  }

  /* ==================== 7. 2x2 PIXEL COLLECTION ("MY FINDS") ==================== */
  if (frame === '7-finds') {
    return (
      <div
        className="w-full h-full p-5 flex flex-col justify-between"
        style={{ backgroundColor: PALETTE.beige }}
      >
        <h1 className="font-display text-[34px] font-bold text-center leading-none m-0">
          My Finds
        </h1>

        <div className="grid grid-cols-2 gap-3 my-1">
          {MALAYSIAN_ITEMS.map((it) => {
            const unlocked = foundIds.includes(it.id);
            const selected = activeItem.id === it.id;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => unlocked && onSelectItem?.(it)}
                className={`h-[126px] rounded-2xl border-4 border-[#1A211B] flex flex-col items-center justify-center p-2 cursor-pointer ${
                  selected && unlocked ? 'ring-4 ring-[#2673E8]' : ''
                }`}
                style={{
                  backgroundColor: unlocked ? PALETTE.white : PALETTE.beige,
                }}
              >
                {unlocked ? (
                  <>
                    <PixelSprite name={it.id} size={74} />
                    <span className="font-display text-base font-bold leading-none mt-1.5">
                      {it.shortName}
                    </span>
                  </>
                ) : (
                  <span className="font-display text-5xl font-bold text-[#1A211B]/35">?</span>
                )}
              </button>
            );
          })}
        </div>

        <BottomCueBar />
      </div>
    );
  }

  /* ==================== 8. DAILY QUEST (3 SLOTS) ==================== */
  if (frame === '8-quest') {
    const slots = [0, 1, 2];
    const progress = Math.min(foundIds.length, 3);
    return (
      <div
        className="w-full h-full p-6 flex flex-col items-center justify-between text-center"
        style={{ backgroundColor: PALETTE.yellow }}
      >
        <h1 className="font-display text-[42px] font-bold leading-none m-0">{progress} / 3</h1>

        <div className="grid grid-cols-3 gap-3 w-full">
          {slots.map((idx) => {
            const fid = foundIds[idx];
            return (
              <div
                key={idx}
                className={`aspect-square rounded-2xl border-4 border-[#1A211B] flex items-center justify-center ${
                  fid ? '' : 'border-dashed'
                }`}
                style={{ backgroundColor: fid ? PALETTE.white : PALETTE.beige }}
              >
                {fid ? (
                  <PixelSprite name={fid} size={76} />
                ) : (
                  <span className="font-display text-4xl font-bold text-[#1A211B]/35">?</span>
                )}
              </div>
            );
          })}
        </div>

        <BottomCueBar />
      </div>
    );
  }

  /* ==================== 9. ALL DONE / GO PLAY ==================== */
  return (
    <div
      className="w-full h-full p-6 flex flex-col items-center justify-between text-center"
      style={{ backgroundColor: PALETTE.green, color: PALETTE.white }}
    >
      <h1 className="font-display text-[42px] font-bold leading-none m-0">Go Play!</h1>
      <div className="w-48 h-48 rounded-3xl border-4 border-[#1A211B] bg-[#FFFFFF] flex items-center justify-center">
        <PixelSprite name="sprout" size={148} />
      </div>
      <BottomCueBar />
    </div>
  );
};
