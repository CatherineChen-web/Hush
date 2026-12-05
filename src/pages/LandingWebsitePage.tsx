import React, { useState } from 'react';
import {
  HardwareIcon,
  MALAYSIAN_ITEMS,
  PALETTE,
  PixelSprite,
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

const NUMBER_WORDS = ['One', 'Two', 'Three', 'Four', 'Five'];

const HARDWARE_KEYS = [
  {
    name: 'Blue',
    verb: 'Hear',
    icon: 'speaker' as const,
    bg: PALETTE.blue,
    fg: PALETTE.white,
    body: 'Reads out whatever is on screen: the name of the find, a short fact, the label of the button under their thumb. A child who cannot read yet never gets stuck.',
  },
  {
    name: 'Red',
    verb: 'Look & keep',
    icon: 'camera' as const,
    bg: PALETTE.red,
    fg: PALETTE.white,
    body: 'Point, move closer, snap. If the picture is safe, the same button keeps it in the Finds grid.',
  },
  {
    name: 'Yellow',
    verb: 'Count',
    icon: 'star' as const,
    bg: PALETTE.yellow,
    fg: PALETTE.ink,
    body: 'One press per petal or kuih layer, each with its own note. It also shows the daily quest, which ends after three finds so play has a natural stopping point.',
  },
  {
    name: 'Green',
    verb: 'Home',
    icon: 'home' as const,
    bg: PALETTE.green,
    fg: PALETTE.white,
    body: 'Back to the start from anywhere. Small hands press the wrong thing a lot, so there is always a way out.',
  },
];

export const LandingWebsitePage: React.FC = () => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [count, setCount] = useState(0);

  const previewItem = previewIndex === null ? null : MALAYSIAN_ITEMS[previewIndex];
  const countDone = previewItem !== null && count >= previewItem.countTotal;

  const speak = (id: string, text: string) => {
    setPlayingId(id);
    speakCute(text, (speaking) => {
      if (!speaking) setPlayingId((current) => (current === id ? null : current));
    });
  };

  const pressHome = () => {
    playBubbleTap();
    stopSpeaking();
    setPlayingId(null);
    setPreviewIndex(null);
    setCount(0);
  };

  const pressLook = () => {
    playShutterSound();
    const next = previewIndex === null ? 0 : (previewIndex + 1) % MALAYSIAN_ITEMS.length;
    setPreviewIndex(next);
    setCount(0);
    speak('preview', MALAYSIAN_ITEMS[next].shortName);
  };

  const pressHear = () => {
    playBubbleTap();
    if (previewItem) {
      speak('preview', countDone ? previewItem.kidVoiceTrait : previewItem.kidVoiceIntro);
    } else {
      speak('preview', "Hi! I'm Bloomy. Press the red button to look at something!");
    }
  };

  const pressCount = () => {
    if (!previewItem) {
      playBubbleTap();
      speak('preview', 'Press red to look first!');
      return;
    }
    if (count < previewItem.countTotal) {
      const next = count + 1;
      setCount(next);
      playCountNote(next - 1);
      speak('preview', `${NUMBER_WORDS[next - 1]}!`);
    } else {
      playDiscoveryChime();
      speak('preview', previewItem.kidVoiceTrait);
    }
  };

  const playShelfVoice = (id: string, voice: string) => {
    playDiscoveryChime();
    speak(id, voice);
  };

  const playSafetyDemo = () => {
    playProtectiveAlarm();
    setTimeout(() => speak('safety', 'Uh-oh! Not safe for kids! Picture not saved!'), 700);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: PALETTE.beige, color: PALETTE.ink }}>
      <header className="border-b-2 border-[#1A211B]" style={{ backgroundColor: PALETTE.white }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <a
            href="#landing"
            className="flex items-center gap-3 no-underline"
            style={{ color: PALETTE.ink }}
          >
            <div className="w-10 h-10 rounded-lg border-2 border-[#1A211B] p-1 grid grid-cols-2 gap-0.5 bg-white">
              <span style={{ backgroundColor: PALETTE.red }} />
              <span style={{ backgroundColor: PALETTE.yellow }} />
              <span style={{ backgroundColor: PALETTE.blue }} />
              <span style={{ backgroundColor: PALETTE.green }} />
            </div>
            <span className="font-display text-2xl font-bold leading-none">Bloomy-Zoomy</span>
          </a>

          <nav className="flex items-center gap-6">
            <a href="#finds" className="nav-link hidden sm:inline-block text-sm font-semibold">
              The finds
            </a>
            <a href="#buttons" className="nav-link hidden sm:inline-block text-sm font-semibold">
              Buttons
            </a>
            <a href="#safety" className="nav-link hidden sm:inline-block text-sm font-semibold">
              Safety
            </a>
            <a
              href="#device"
              onClick={() => playBubbleTap()}
              className="thumb-btn rounded-xl px-4 py-2 font-display text-base font-bold flex items-center gap-2 no-underline"
              style={{ backgroundColor: PALETTE.red, color: PALETTE.white }}
            >
              <HardwareIcon kind="camera" size={18} color={PALETTE.white} />
              <span>Open the device</span>
            </a>
          </nav>
        </div>
      </header>

      {/* Hero: direct statement + a device preview that actually works */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
        <div className="lg:col-span-7 flex flex-col gap-7">
          <h1 className="font-display text-5xl sm:text-[64px] font-bold leading-[1.02] m-0 max-w-[13ch]">
            Point it at a bunga raya. It counts the petals with your child.
          </h1>

          <p className="text-lg leading-relaxed max-w-[52ch] m-0">
            Bloomy-Zoomy is a pocket camera for Malaysian kids aged 4 to 6. It recognises
            flowers, fruit and kuih they already see every day, says the name out loud, and
            counts along. There is no feed and nothing to scroll. Four physical buttons do
            everything.
          </p>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <a
              href="#device"
              onClick={() => playBubbleTap()}
              className="thumb-btn rounded-2xl px-7 py-4 font-display text-xl font-bold flex items-center gap-2.5 no-underline"
              style={{ backgroundColor: PALETTE.green, color: PALETTE.white }}
            >
              <span>Walk through the full device</span>
              <HardwareIcon kind="arrow" size={22} color={PALETTE.white} />
            </a>
            <a href="#finds" className="nav-link text-base font-semibold">
              Meet the four finds
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center gap-4">
          <div className="mosaic-shell rounded-[44px] p-6 w-full max-w-[360px]">
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={pressHome}
                aria-label="Home"
                className="thumb-btn h-10 px-3 rounded-xl flex items-center gap-1.5 font-display text-sm font-bold"
                style={{ backgroundColor: PALETTE.green, color: PALETTE.white }}
              >
                <HardwareIcon kind="home" size={16} color={PALETTE.white} />
                <span>Home</span>
              </button>
              <div className="w-9 h-9 rounded-full border-3 border-[#1A211B] bg-[#1A211B] flex items-center justify-center">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: playingId === 'preview' ? PALETTE.yellow : PALETTE.blue }}
                />
              </div>
            </div>

            <div
              aria-live="polite"
              className="aspect-square w-full rounded-[28px] border-4 border-[#1A211B] p-5 flex flex-col items-center justify-between text-center"
              style={{ backgroundColor: PALETTE.beige }}
            >
              {previewItem ? (
                <>
                  <div className="font-display text-3xl font-bold leading-none">
                    {countDone ? previewItem.traitWord : previewItem.shortName}
                  </div>
                  <PixelSprite name={previewItem.id} size={128} />
                  <div className="flex gap-2 h-6 items-center">
                    {Array.from({ length: previewItem.countTotal }, (_, i) => (
                      <span
                        key={i}
                        className="count-dot w-5 h-5 rounded-full border-2 border-[#1A211B]"
                        style={{ backgroundColor: i < count ? PALETTE.yellow : PALETTE.white }}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="font-display text-3xl font-bold leading-none">Hi!</div>
                  <PixelSprite name="sprout" size={128} />
                  <div className="font-display text-lg font-bold flex items-center gap-1.5">
                    <span
                      className="inline-block w-4 h-4 rounded-full border-2 border-[#1A211B]"
                      style={{ backgroundColor: PALETTE.red }}
                    />
                    Look
                  </div>
                </>
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={pressHear}
                className="thumb-btn h-16 rounded-2xl flex flex-col items-center justify-center font-display text-sm font-bold"
                style={{ backgroundColor: PALETTE.blue, color: PALETTE.white }}
              >
                <HardwareIcon kind="speaker" size={20} color={PALETTE.white} />
                <span>Hear</span>
              </button>
              <button
                type="button"
                onClick={pressLook}
                className="thumb-btn h-16 rounded-2xl flex flex-col items-center justify-center font-display text-sm font-bold"
                style={{ backgroundColor: PALETTE.red, color: PALETTE.white }}
              >
                <HardwareIcon kind="camera" size={20} color={PALETTE.white} />
                <span>Look</span>
              </button>
              <button
                type="button"
                onClick={pressCount}
                className="thumb-btn h-16 rounded-2xl flex flex-col items-center justify-center font-display text-sm font-bold"
                style={{ backgroundColor: PALETTE.yellow, color: PALETTE.ink }}
              >
                <HardwareIcon kind="star" size={20} color={PALETTE.ink} />
                <span>Count</span>
              </button>
            </div>
          </div>
          <p className="text-sm m-0 opacity-80 text-center max-w-[300px]">
            Go ahead and press them. Red looks, yellow counts, blue talks.
          </p>
        </div>
      </section>

      {/* Field-guide shelf of the four finds */}
      <section id="finds" className="border-t-2 border-[#1A211B] py-20" style={{ backgroundColor: PALETTE.white }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10 items-end">
            <h2 className="lg:col-span-5 font-display text-4xl font-bold m-0 leading-tight">
              Things they'll find before lunch
            </h2>
            <p className="lg:col-span-6 lg:col-start-7 text-base leading-relaxed m-0">
              We started with four things a kid in Malaysia will run into at home, at the pasar
              or in a neighbour's garden. Each one has its own hand-drawn 16×16 sprite and its
              own voice line.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 border-t-2 border-l-2 border-[#1A211B]">
            {MALAYSIAN_ITEMS.map((item) => {
              const active = playingId === item.id;
              return (
                <article
                  key={item.id}
                  className="border-r-2 border-b-2 border-[#1A211B] p-8 flex gap-7 items-start"
                >
                  <div className="shrink-0 p-2" style={{ backgroundColor: PALETTE.beige }}>
                    <PixelSprite name={item.id} size={96} />
                  </div>
                  <div className="flex flex-col gap-2 min-w-0 items-start">
                    <h3 className="font-display text-2xl font-bold leading-none m-0">
                      {item.shortName}
                    </h3>
                    <div className="text-sm font-semibold opacity-70">{item.englishSub}</div>
                    <p className="text-[15px] leading-relaxed m-0 pt-1">{item.landingSummary}</p>
                    <button
                      type="button"
                      onClick={() => playShelfVoice(item.id, item.kidVoiceIntro)}
                      aria-pressed={active}
                      className="quiet-btn mt-3 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-bold"
                      style={{ backgroundColor: active ? PALETTE.yellow : PALETTE.white }}
                    >
                      <HardwareIcon kind="speaker" size={16} color={PALETTE.blue} />
                      <span>{active ? 'Playing…' : 'Hear what Bloomy says'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial split: the buttons */}
      <section id="buttons" className="border-t-2 border-[#1A211B]">
        <div className="max-w-6xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-8 self-start">
            <h2 className="font-display text-4xl font-bold m-0 leading-tight">
              No touchscreen, on purpose
            </h2>
            <p className="text-base leading-relaxed m-0">
              Touchscreens teach swiping. We wanted a device a four-year-old can learn in a
              minute and put down when they're done, so the screen only shows one or two words
              and the buttons do the rest.
            </p>
            <p className="text-base leading-relaxed m-0">
              Every button has a colour, a shape and a spoken name, so a child can say "press
              the yellow one" long before they can read the word "count".
            </p>
          </div>

          <ul className="lg:col-span-7 lg:col-start-6 list-none m-0 p-0 border-t-2 border-[#1A211B]">
            {HARDWARE_KEYS.map((key) => (
              <li
                key={key.name}
                className="py-7 border-b-2 border-[#1A211B] grid grid-cols-[64px_1fr] gap-6 items-start"
              >
                <div
                  className="keycap w-16 h-16 rounded-2xl border-3 border-[#1A211B] flex items-center justify-center"
                  style={{ backgroundColor: key.bg }}
                >
                  <HardwareIcon kind={key.icon} size={28} color={key.fg} />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-2xl font-bold m-0 leading-none">
                    {key.verb}
                    <span className="text-base font-semibold opacity-60 ml-2">{key.name}</span>
                  </h3>
                  <p className="text-base leading-relaxed m-0 max-w-[56ch]">{key.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Safety band */}
      <section id="safety" style={{ backgroundColor: PALETTE.ink, color: PALETTE.beige }}>
        <div className="max-w-6xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-3 flex md:justify-start">
            <PixelSprite name="shield" size={140} />
          </div>
          <div className="md:col-span-8 flex flex-col gap-5 items-start">
            <h2 className="font-display text-4xl font-bold m-0 leading-tight">
              If the picture isn't safe, it isn't kept.
            </h2>
            <p className="text-lg leading-relaxed m-0 max-w-[60ch] opacity-90">
              Sometimes a child points the camera at a knife, a plug socket or something they
              shouldn't see. Bloomy-Zoomy plays a soft two-tone chime, shows a{' '}
              <strong>Not Saved</strong> screen and throws the frame away straight away. Then it
              sends them back to looking for flowers.
            </p>
            <button
              type="button"
              onClick={playSafetyDemo}
              className="thumb-btn inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-display text-lg font-bold"
              style={{ backgroundColor: PALETTE.beige, color: PALETTE.ink }}
            >
              <HardwareIcon kind="speaker" size={20} color={PALETTE.ink} />
              <span>{playingId === 'safety' ? 'Playing…' : 'Hear the Not Saved chime'}</span>
            </button>
          </div>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-10 flex flex-wrap items-center justify-between gap-4 text-sm">
        <span>
          <span className="font-display font-bold text-base">Bloomy-Zoomy</span>
          <span className="opacity-70"> · made for 4 to 6 year olds in Malaysia</span>
        </span>
        <a href="#device" onClick={() => playBubbleTap()} className="nav-link font-semibold">
          Open the device
        </a>
      </footer>
    </div>
  );
};
