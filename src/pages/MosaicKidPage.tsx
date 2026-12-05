import React, { useState } from 'react';
import {
  DeviceFrameId,
  getHardwareButtonsForFrame,
  MosaicFramesScreen,
} from '../components/MosaicFramesScreen';
import {
  HardwareIcon,
  MALAYSIAN_ITEMS,
  MalaysianItem,
  PALETTE,
} from '../data/flowersData';
import {
  playBubbleTap,
  playCountNote,
  playDiscoveryChime,
  playProtectiveAlarm,
  playShutterSound,
  speakCute,
  stopSpeaking,
} from '../utils/soundAndSpeech';

export const ALL_FRAMES: { id: DeviceFrameId; num: string; title: string }[] = [
  { id: '1-home', num: '1', title: 'Home' },
  { id: '2-closer', num: '2', title: 'Come Close' },
  { id: '3-snap', num: '3', title: 'Snap' },
  { id: '4a-found', num: '4A', title: 'Found' },
  { id: '4b-blocked', num: '4B', title: 'Not Safe' },
  { id: '5-count', num: '5', title: 'Count' },
  { id: '6-trait', num: '6', title: 'Trait' },
  { id: '7-finds', num: '7', title: 'My Finds' },
  { id: '8-quest', num: '8', title: 'Quest' },
  { id: '9-done', num: '9', title: 'Go Play' },
];

const NUMBER_WORDS = ['One', 'Two', 'Three', 'Four', 'Five'];

export const MosaicKidPage: React.FC = () => {
  const [mode, setMode] = useState<'device' | 'frames'>('device');
  const [frame, setFrame] = useState<DeviceFrameId>('1-home');
  const [itemIdx, setItemIdx] = useState(0);
  const [aimUnsafe, setAimUnsafe] = useState(false);
  const [foundIds, setFoundIds] = useState<MalaysianItem['id'][]>(['bunga-raya', 'rambutan']);
  const [countStep, setCountStep] = useState(1);

  const activeItem = MALAYSIAN_ITEMS[itemIdx];
  const hw = getHardwareButtonsForFrame(frame);

  const say = (text: string) => {
    speakCute(text);
  };

  const goFrame = (next: DeviceFrameId) => {
    stopSpeaking();
    setFrame(next);
  };

  const cycleItem = () => {
    const nextIdx = (itemIdx + 1) % MALAYSIAN_ITEMS.length;
    setItemIdx(nextIdx);
    say(MALAYSIAN_ITEMS[nextIdx].shortName);
  };

  const saveCurrentItem = () => {
    playDiscoveryChime();
    if (!foundIds.includes(activeItem.id)) {
      setFoundIds((prev) => [...prev, activeItem.id]);
    }
    say(`Saved ${activeItem.shortName}!`);
    setFrame('7-finds');
  };

  /* ==================== HUGE THUMB BUTTON 1: BLUE (LEFT) ==================== */
  const pressBlueButton = () => {
    playBubbleTap();
    if (frame === '1-home') {
      say(hw.blue.spokenLabel);
      goFrame('7-finds');
    } else if (frame === '2-closer') {
      say(hw.blue.spokenLabel);
      goFrame('1-home');
    } else if (frame === '3-snap') {
      setAimUnsafe(false);
      cycleItem();
    } else if (frame === '4a-found' || frame === '5-count') {
      say(activeItem.kidVoiceIntro);
    } else if (frame === '6-trait') {
      say(activeItem.kidVoiceTrait);
    } else if (frame === '7-finds') {
      say(activeItem.kidVoiceIntro);
    } else {
      say(hw.blue.spokenLabel);
    }
  };

  /* ==================== HUGE THUMB BUTTON 2: BRIGHT RED (CENTER) ==================== */
  const pressRedButton = () => {
    if (frame === '1-home') {
      playBubbleTap();
      say(hw.red.spokenLabel);
      goFrame('2-closer');
    } else if (frame === '2-closer') {
      playBubbleTap();
      say(hw.red.spokenLabel);
      goFrame('3-snap');
    } else if (frame === '3-snap') {
      playShutterSound();
      if (aimUnsafe) {
        playProtectiveAlarm();
        setFrame('4b-blocked');
        setTimeout(() => {
          say('Uh-oh! Not safe for kids! Picture not saved!');
        }, 500);
      } else {
        playDiscoveryChime();
        setFrame('4a-found');
        say(activeItem.kidVoiceIntro);
      }
    } else if (frame === '4a-found' || frame === '5-count' || frame === '6-trait') {
      saveCurrentItem();
    } else if (frame === '4b-blocked') {
      playBubbleTap();
      setAimUnsafe(false);
      say(hw.red.spokenLabel);
      goFrame('3-snap');
    } else if (frame === '7-finds' || frame === '8-quest') {
      playBubbleTap();
      say(hw.red.spokenLabel);
      goFrame('3-snap');
    } else {
      playBubbleTap();
      say(hw.red.spokenLabel);
      goFrame('1-home');
    }
  };

  /* ==================== HUGE THUMB BUTTON 3: BRIGHT YELLOW (RIGHT) ==================== */
  const pressYellowButton = () => {
    playBubbleTap();
    if (frame === '1-home') {
      say(hw.yellow.spokenLabel);
      goFrame('8-quest');
    } else if (frame === '2-closer') {
      cycleItem();
    } else if (frame === '3-snap') {
      const nextUnsafe = !aimUnsafe;
      setAimUnsafe(nextUnsafe);
      say(nextUnsafe ? 'Safety test on!' : activeItem.shortName);
    } else if (frame === '4a-found') {
      setCountStep(1);
      setFrame('5-count');
      playCountNote(0);
      say('One! Press yellow to count!');
    } else if (frame === '5-count') {
      if (countStep < activeItem.countTotal) {
        const next = countStep + 1;
        setCountStep(next);
        playCountNote(next - 1);
        say(`${NUMBER_WORDS[next - 1]}!`);
      } else {
        playDiscoveryChime();
        setFrame('6-trait');
        say(activeItem.kidVoiceTrait);
      }
    } else if (frame === '6-trait') {
      goFrame('3-snap');
      say(hw.yellow.spokenLabel);
    } else if (frame === '7-finds') {
      cycleItem();
    } else if (frame === '8-quest') {
      if (foundIds.length >= 3) {
        playDiscoveryChime();
        goFrame('9-done');
        say('Hooray! All three found! Go play outside!');
      } else {
        say('Let’s find one more!');
        goFrame('3-snap');
      }
    } else {
      goFrame('7-finds');
      say(hw.yellow.spokenLabel);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-between py-6 px-4 gap-6"
      style={{ backgroundColor: PALETTE.beige }}
    >
      {mode === 'device' ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          {/* PHYSICAL MOSAIC HANDHELD DEVICE */}
          <div className="mosaic-shell rounded-[48px] p-6 sm:p-7 w-[360px] sm:w-[490px]">
            {/* Top Bezel: Green Thumb Home Button + Camera Lens */}
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={() => {
                  playBubbleTap();
                  say('Home!');
                  goFrame('1-home');
                }}
                className="thumb-btn h-14 px-5 rounded-2xl flex items-center gap-2 font-display text-lg font-bold"
                style={{ backgroundColor: PALETTE.green, color: PALETTE.white }}
              >
                <HardwareIcon kind="home" size={22} color={PALETTE.white} />
                <span>Home</span>
              </button>

              <div className="flex items-center gap-2.5">
                <div
                  className="w-11 h-11 rounded-full border-4 border-[#1A211B] flex items-center justify-center"
                  style={{ backgroundColor: PALETTE.ink }}
                >
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: PALETTE.blue }}
                  />
                </div>
                <span className="font-display text-xl font-bold">Bloomy-Zoomy</span>
              </div>
            </div>

            {/* 480x480 Square Mosaic Screen (Zero Clutter — Driven by the 3 Hardware Buttons!) */}
            <div className="w-full aspect-square rounded-[36px] border-4 border-[#1A211B] overflow-hidden">
              <MosaicFramesScreen
                frame={frame}
                activeItem={activeItem}
                aimUnsafe={aimUnsafe}
                foundIds={foundIds}
                countStep={countStep}
                onSelectItem={(it) => {
                  const idx = MALAYSIAN_ITEMS.findIndex((m) => m.id === it.id);
                  if (idx >= 0) setItemIdx(idx);
                  say(it.kidVoiceIntro);
                }}
              />
            </div>

            {/* 3 HUGE THUMB-SIZED HARDWARE BUTTONS (ICON + SPOKEN LABEL) */}
            <div className="mt-6 grid grid-cols-3 gap-4">
              <button
                type="button"
                onClick={pressBlueButton}
                className="thumb-btn h-[92px] rounded-3xl flex flex-col items-center justify-center gap-1.5 font-display text-xl font-bold"
                style={{ backgroundColor: PALETTE.blue, color: PALETTE.white }}
              >
                <HardwareIcon kind={hw.blue.icon} size={30} color={PALETTE.white} />
                <span>{hw.blue.label}</span>
              </button>

              <button
                type="button"
                onClick={pressRedButton}
                className="thumb-btn h-[92px] rounded-3xl flex flex-col items-center justify-center gap-1.5 font-display text-xl font-bold"
                style={{ backgroundColor: PALETTE.red, color: PALETTE.white }}
              >
                <HardwareIcon kind={hw.red.icon} size={32} color={PALETTE.white} />
                <span>{hw.red.label}</span>
              </button>

              <button
                type="button"
                onClick={pressYellowButton}
                className="thumb-btn h-[92px] rounded-3xl flex flex-col items-center justify-center gap-1.5 font-display text-xl font-bold"
                style={{ backgroundColor: PALETTE.yellow, color: PALETTE.ink }}
              >
                <HardwareIcon kind={hw.yellow.icon} size={30} color={PALETTE.ink} />
                <span>{hw.yellow.label}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ALL 10 MOSAIC FRAMES SIDE-BY-SIDE */
        <div className="w-full max-w-6xl py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 justify-items-center">
            {ALL_FRAMES.map((f) => (
              <div key={f.id} className="space-y-2">
                <div className="font-display text-lg font-bold px-1">
                  Frame {f.num} · {f.title}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMode('device');
                    goFrame(f.id);
                  }}
                  className="w-[340px] h-[340px] rounded-[36px] border-4 border-[#1A211B] overflow-hidden shadow-[0_8px_0_#1A211B] block p-0 cursor-pointer text-left"
                >
                  <MosaicFramesScreen
                    frame={f.id}
                    activeItem={activeItem}
                    aimUnsafe={f.id === '4b-blocked'}
                    foundIds={foundIds}
                    countStep={3}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clean Frame Switcher + Laptop Landing Website Link */}
      <div className="flat-card rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
        {ALL_FRAMES.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              setMode('device');
              goFrame(f.id);
            }}
            className="px-2.5 py-1.5 rounded-lg border-2 border-[#1A211B] cursor-pointer"
            style={{
              backgroundColor:
                mode === 'device' && frame === f.id ? PALETTE.green : PALETTE.white,
              color: mode === 'device' && frame === f.id ? PALETTE.white : PALETTE.ink,
            }}
          >
            {f.num}. {f.title}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setMode(mode === 'device' ? 'frames' : 'device')}
          className="px-3 py-1.5 rounded-lg border-2 border-[#1A211B] cursor-pointer"
          style={{ backgroundColor: PALETTE.yellow, color: PALETTE.ink }}
        >
          {mode === 'device' ? 'All 10 Frames' : 'Single Device'}
        </button>

        <a
          href="#landing"
          className="px-3 py-1.5 rounded-lg border-2 border-[#1A211B] no-underline"
          style={{ backgroundColor: PALETTE.blue, color: PALETTE.white }}
        >
          Laptop Landing Page
        </a>
      </div>
    </div>
  );
};
