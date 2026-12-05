import { useState } from 'react';
import { DeviceFrameId, getHardwareButtonsForFrame } from '../components/MosaicFramesScreen';
import { MALAYSIAN_ITEMS, MalaysianItem } from '../data/flowersData';
import {
  playBubbleTap,
  playCountNote,
  playDiscoveryChime,
  playProtectiveAlarm,
  playShutterSound,
  speakCute,
  stopSpeaking,
} from '../utils/soundAndSpeech';

const NUMBER_WORDS = ['One', 'Two', 'Three', 'Four', 'Five'];

interface Options {
  initialFoundIds?: MalaysianItem['id'][];
  onSay?: (text: string) => void;
  onSpeakingChange?: (speaking: boolean) => void;
}

/**
 * The Mosaic device's real state machine: 3 thumb buttons whose roles change per frame,
 * plus the small green Home key. Shared by the landing demo so the page never drifts
 * from the device it is describing.
 */
export function useMosaicDevice({
  initialFoundIds = ['bunga-raya', 'rambutan'],
  onSay,
  onSpeakingChange,
}: Options = {}) {
  const [frame, setFrame] = useState<DeviceFrameId>('1-home');
  const [itemIdx, setItemIdx] = useState(0);
  const [aimUnsafe, setAimUnsafe] = useState(false);
  const [foundIds, setFoundIds] = useState<MalaysianItem['id'][]>(initialFoundIds);
  const [countStep, setCountStep] = useState(1);

  const activeItem = MALAYSIAN_ITEMS[itemIdx];
  const hw = getHardwareButtonsForFrame(frame);

  const say = (text: string) => {
    onSay?.(text);
    speakCute(text, onSpeakingChange);
  };

  const goFrame = (next: DeviceFrameId) => {
    stopSpeaking();
    onSpeakingChange?.(false);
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

  /* Blue: talk / my finds / home, depending on the screen */
  const pressBlue = () => {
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

  /* Red: look, get closer, snap, keep */
  const pressRed = () => {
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
        setTimeout(() => say('Uh-oh! Not safe for kids! Picture not saved!'), 500);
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

  /* Yellow: count, switch, quest */
  const pressYellow = () => {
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

  const pressHome = () => {
    playBubbleTap();
    say('Home!');
    goFrame('1-home');
  };

  const selectItem = (item: MalaysianItem) => {
    const idx = MALAYSIAN_ITEMS.findIndex((m) => m.id === item.id);
    if (idx >= 0) setItemIdx(idx);
    say(item.kidVoiceIntro);
  };

  return {
    frame,
    activeItem,
    aimUnsafe,
    foundIds,
    countStep,
    hw,
    pressBlue,
    pressRed,
    pressYellow,
    pressHome,
    selectItem,
  };
}
