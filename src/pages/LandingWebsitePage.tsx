import React, { useState } from 'react';
import { MosaicDeviceDemo } from '../components/MosaicDeviceDemo';
import { HardwareIcon, MALAYSIAN_ITEMS, PALETTE, PixelSprite } from '../data/flowersData';
import {
  playBubbleTap,
  playDiscoveryChime,
  playProtectiveAlarm,
  setMuted,
  speakCute,
} from '../utils/soundAndSpeech';

const KEYS = [
  {
    id: 'blue',
    jobs: 'Hear · Finds · Switch',
    icon: 'speaker' as const,
    bg: PALETTE.blue,
    fg: PALETTE.white,
    spoken: 'Blue button! I talk!',
    body: 'Says the name, the fact, or the button out loud.',
  },
  {
    id: 'red',
    jobs: 'Look · Snap · Keep',
    icon: 'camera' as const,
    bg: PALETTE.red,
    fg: PALETTE.white,
    spoken: 'Red button! Let’s look!',
    body: 'Points the camera, takes the picture, keeps the find.',
  },
  {
    id: 'yellow',
    jobs: 'Count · Quest',
    icon: 'star' as const,
    bg: PALETTE.yellow,
    fg: PALETTE.ink,
    spoken: 'Yellow button! Let’s count!',
    body: 'Counts petals one press at a time, and opens today’s three-find quest.',
  },
];

export const LandingWebsitePage: React.FC = () => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [selectedFind, setSelectedFind] = useState<string | null>(null);
  const [caption, setCaption] = useState('Press red to start.');
  const [soundOn, setSoundOn] = useState(true);

  const speak = (id: string, text: string) => {
    setPlayingId(id);
    setCaption(text);
    speakCute(text, (speaking) => {
      if (!speaking) setPlayingId((current) => (current === id ? null : current));
    });
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setMuted(!next);
    setPlayingId(null);
    if (next) playBubbleTap();
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: PALETTE.beige, color: PALETTE.ink }}>
      <header className="border-b-2 border-[#1A211B]" style={{ backgroundColor: PALETTE.white }}>
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <a href="#landing" className="flex items-center gap-3 no-underline" style={{ color: PALETTE.ink }}>
            <div className="w-10 h-10 rounded-lg border-2 border-[#1A211B] p-1 grid grid-cols-2 gap-0.5 bg-white">
              <span style={{ backgroundColor: PALETTE.red }} />
              <span style={{ backgroundColor: PALETTE.yellow }} />
              <span style={{ backgroundColor: PALETTE.blue }} />
              <span style={{ backgroundColor: PALETTE.green }} />
            </div>
            <span className="font-display text-2xl font-bold leading-none">Bloomy-Zoomy</span>
          </a>

          <nav className="flex items-center gap-2">
            <a href="#finds" className="nav-item hidden md:inline-block">Finds</a>
            <a href="#buttons" className="nav-item hidden md:inline-block">Buttons</a>
            <a href="#safety" className="nav-item hidden md:inline-block">Safety</a>
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundOn}
              className="quiet-btn ml-2 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold"
              style={{ backgroundColor: soundOn ? PALETTE.white : PALETTE.beige }}
            >
              <HardwareIcon kind="speaker" size={16} color={soundOn ? PALETTE.blue : PALETTE.ink} />
              {soundOn ? 'Sound on' : 'Sound off'}
            </button>
            <a
              href="#device"
              onClick={() => playBubbleTap()}
              className="thumb-btn ml-2 rounded-xl px-4 py-2 font-display text-base font-bold no-underline"
              style={{ backgroundColor: PALETTE.red, color: PALETTE.white }}
            >
              Open the device
            </a>
          </nav>
        </div>
      </header>

      {/* Hero: the real device, playable on arrival */}
      <section className="max-w-6xl mx-auto px-6 pt-14 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 flex flex-col gap-6">
          <h1 className="font-display text-5xl sm:text-[64px] font-bold leading-[1.02] m-0 max-w-[13ch]">
            Point it at a bunga raya. It counts the petals with your child.
          </h1>
          <p className="text-lg leading-relaxed max-w-[40ch] m-0">
            A pocket camera for kids aged 4 to 6. Three big buttons, a friendly voice, nothing to
            scroll.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href="#device"
              onClick={() => playBubbleTap()}
              className="thumb-btn rounded-2xl px-7 py-4 font-display text-xl font-bold no-underline"
              style={{ backgroundColor: PALETTE.green, color: PALETTE.white }}
            >
              Open the full device
            </a>
            <a
              href="#finds"
              className="quiet-btn rounded-2xl px-6 py-4 font-display text-xl font-bold no-underline"
              style={{ backgroundColor: PALETTE.white }}
            >
              See the finds
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col items-center gap-4">
          <MosaicDeviceDemo onSay={setCaption} />
          <p
            aria-live="polite"
            className="m-0 w-full max-w-[400px] rounded-2xl border-2 border-[#1A211B] px-4 py-3 text-base font-semibold"
            style={{ backgroundColor: PALETTE.white }}
          >
            <span style={{ color: PALETTE.blue }}>Bloomy: </span>
            {caption}
          </p>
        </div>
      </section>

      {/* Finds: one shelf, pick one, hear it */}
      <section id="finds" className="border-y-2 border-[#1A211B] py-20" style={{ backgroundColor: PALETTE.white }}>
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-display text-4xl font-bold m-0">Four finds to start with</h2>
          <p className="text-lg m-0 mt-2">Tap one to hear Bloomy.</p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 border-t-2 border-l-2 border-[#1A211B]">
            {MALAYSIAN_ITEMS.map((item) => {
              const selected = selectedFind === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setSelectedFind(item.id);
                    playDiscoveryChime();
                    speak(item.id, item.kidVoiceIntro);
                  }}
                  className="shelf-cell border-r-2 border-b-2 border-[#1A211B] p-7 flex items-center gap-6 text-left cursor-pointer"
                  style={{ backgroundColor: selected ? PALETTE.yellow : PALETTE.white }}
                >
                  <span className="shrink-0 p-2 rounded-xl" style={{ backgroundColor: PALETTE.beige }}>
                    <PixelSprite name={item.id} size={88} />
                  </span>
                  <span className="flex flex-col gap-1 min-w-0">
                    <span className="font-display text-[26px] font-bold leading-none">{item.shortName}</span>
                    <span className="text-base">{item.englishSub}</span>
                    <span className="font-display text-lg font-bold" style={{ color: PALETTE.green }}>
                      {item.traitWord}
                    </span>
                  </span>
                  <span
                    className="ml-auto shrink-0 w-12 h-12 rounded-full border-2 border-[#1A211B] flex items-center justify-center"
                    style={{ backgroundColor: playingId === item.id ? PALETTE.blue : PALETTE.white }}
                    aria-hidden="true"
                  >
                    <HardwareIcon
                      kind="speaker"
                      size={20}
                      color={playingId === item.id ? PALETTE.white : PALETTE.blue}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Buttons: exactly three, plus the small Home key */}
      <section id="buttons" className="max-w-6xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <h2 className="font-display text-4xl font-bold m-0 leading-tight">Three thumb buttons</h2>
          <p className="text-lg leading-relaxed m-0">
            The screen shows each button’s job, and the job changes with the screen. Press one to
            hear it.
          </p>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <ul className="list-none m-0 p-0 border-t-2 border-[#1A211B]">
            {KEYS.map((key) => (
              <li key={key.id} className="py-6 border-b-2 border-[#1A211B] flex items-center gap-6">
                <button
                  type="button"
                  aria-label={`${key.id} button`}
                  onClick={() => {
                    playBubbleTap();
                    speak(key.id, key.spoken);
                  }}
                  className="thumb-btn shrink-0 w-20 h-20 rounded-3xl flex items-center justify-center"
                  style={{ backgroundColor: key.bg }}
                >
                  <HardwareIcon kind={key.icon} size={32} color={key.fg} />
                </button>
                <div className="flex flex-col gap-1">
                  <div className="font-display text-2xl font-bold leading-none">{key.jobs}</div>
                  <p className="text-base leading-relaxed m-0">{key.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-base m-0 mt-5 flex items-center gap-2">
            <span
              className="inline-flex w-7 h-7 rounded-lg border-2 border-[#1A211B] items-center justify-center"
              style={{ backgroundColor: PALETTE.green }}
            >
              <HardwareIcon kind="home" size={14} color={PALETTE.white} />
            </span>
            A small Home key in the corner always goes back to the start.
          </p>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" style={{ backgroundColor: PALETTE.ink, color: PALETTE.beige }}>
        <div className="max-w-6xl mx-auto px-6 py-16 flex flex-col md:flex-row md:items-center gap-8">
          <PixelSprite name="shield" size={112} />
          <div className="flex-1 flex flex-col gap-2">
            <h2 className="font-display text-4xl font-bold m-0 leading-tight">Unsafe pictures are never saved</h2>
            <p className="text-lg m-0">A soft chime, a Not Saved screen, and the picture is gone.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              playProtectiveAlarm();
              setTimeout(() => speak('safety', 'Uh-oh! Not safe for kids! Picture not saved!'), 700);
            }}
            className="thumb-btn shrink-0 self-start md:self-auto inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-display text-lg font-bold"
            style={{ backgroundColor: PALETTE.beige, color: PALETTE.ink }}
          >
            <HardwareIcon kind="speaker" size={20} color={PALETTE.ink} />
            {playingId === 'safety' ? 'Playing…' : 'Hear it'}
          </button>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-sm">
        <span>
          <span className="font-display font-bold text-base">Bloomy-Zoomy</span> · made in Malaysia
        </span>
        <a
          href="#device"
          onClick={() => playBubbleTap()}
          className="quiet-btn rounded-xl px-4 py-2 font-bold no-underline"
          style={{ backgroundColor: PALETTE.white }}
        >
          Open the device
        </a>
      </footer>
    </div>
  );
};
