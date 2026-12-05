import React from 'react';
import { HardwareIcon, PALETTE } from '../data/flowersData';
import { useMosaicDevice } from '../hooks/useMosaicDevice';
import { MosaicFramesScreen } from './MosaicFramesScreen';

interface Props {
  onSay?: (text: string) => void;
  onSpeakingChange?: (speaking: boolean) => void;
}

/**
 * The real Mosaic device, running the real frame flow: one square screen,
 * three 92px thumb buttons with changing labels, and the small green Home key.
 */
export const MosaicDeviceDemo: React.FC<Props> = ({ onSay, onSpeakingChange }) => {
  const device = useMosaicDevice({ onSay, onSpeakingChange });
  const { hw } = device;

  return (
    <div className="mosaic-shell rounded-[44px] p-5 sm:p-6 w-full max-w-[400px]">
      {/* Top bezel: green Home key, lens, wordmark */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={device.pressHome}
          className="thumb-btn h-11 px-3.5 rounded-xl flex items-center gap-1.5 font-display text-base font-bold"
          style={{ backgroundColor: PALETTE.green, color: PALETTE.white }}
        >
          <HardwareIcon kind="home" size={18} color={PALETTE.white} />
          Home
        </button>
        <div className="flex items-center gap-2">
          <div
            className="w-9 h-9 rounded-full border-3 border-[#1A211B] flex items-center justify-center"
            style={{ backgroundColor: PALETTE.ink }}
          >
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: PALETTE.blue }} />
          </div>
          <span className="font-display text-lg font-bold">Bloomy-Zoomy</span>
        </div>
      </div>

      <div className="w-full aspect-square rounded-[32px] border-4 border-[#1A211B] overflow-hidden">
        <MosaicFramesScreen
          frame={device.frame}
          activeItem={device.activeItem}
          aimUnsafe={device.aimUnsafe}
          foundIds={device.foundIds}
          countStep={device.countStep}
          onSelectItem={device.selectItem}
        />
      </div>

      {/* Exactly three hardware buttons. The labels change with every screen. */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={device.pressBlue}
          className="thumb-btn h-[92px] rounded-3xl flex flex-col items-center justify-center gap-1 font-display text-lg font-bold leading-none"
          style={{ backgroundColor: PALETTE.blue, color: PALETTE.white }}
        >
          <HardwareIcon kind={hw.blue.icon} size={26} color={PALETTE.white} />
          <span>{hw.blue.label}</span>
        </button>
        <button
          type="button"
          onClick={device.pressRed}
          className="thumb-btn h-[92px] rounded-3xl flex flex-col items-center justify-center gap-1 font-display text-lg font-bold leading-none"
          style={{ backgroundColor: PALETTE.red, color: PALETTE.white }}
        >
          <HardwareIcon kind={hw.red.icon} size={28} color={PALETTE.white} />
          <span>{hw.red.label}</span>
        </button>
        <button
          type="button"
          onClick={device.pressYellow}
          className="thumb-btn h-[92px] rounded-3xl flex flex-col items-center justify-center gap-1 font-display text-lg font-bold leading-none"
          style={{ backgroundColor: PALETTE.yellow, color: PALETTE.ink }}
        >
          <HardwareIcon kind={hw.yellow.icon} size={26} color={PALETTE.ink} />
          <span>{hw.yellow.label}</span>
        </button>
      </div>
    </div>
  );
};
