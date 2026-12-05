import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { FINDS, SAMPLE_CHILD, SAMPLE_PLACE, TOYBOX, findById, type FindId, type ObjectId } from './data';
import { finds, stage, useFound, useStage, type SceneId } from './store';
import { photoUrl } from './screen';
import {
  playBubbleTap,
  playDiscoveryChime,
  playProtectiveAlarm,
  playShutterSound,
  setMuted,
  speakLines,
  stopSpeaking,
} from '../utils/soundAndSpeech';

const Stage = lazy(() => import('./Stage'));

/* ------------------------------------------------------------------ */
/* Small pieces                                                         */
/* ------------------------------------------------------------------ */

function Btn({
  children,
  tone = 'paper',
  size = 'md',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'paper' | 'orange' | 'blue' | 'red' | 'yellow'; size?: 'md' | 'lg' }) {
  return (
    <button type="button" {...rest} className={`pbtn pbtn-${tone} pbtn-${size} ${rest.className ?? ''}`}>
      <span className="face">{children}</span>
    </button>
  );
}

function LinkBtn({ href, children, tone = 'paper' }: { href: string; children: ReactNode; tone?: 'paper' | 'orange' }) {
  return (
    <a href={href} className={`pbtn pbtn-${tone} pbtn-md`}>
      <span className="face">{children}</span>
    </a>
  );
}

function Scene({ id, scene, children, className = '' }: { id?: string; scene: SceneId; children: ReactNode; className?: string }) {
  return (
    <section id={id} data-scene={scene} className={`scene ${className}`}>
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Peppa's behaviour: one snap, followed all the way through             */
/* ------------------------------------------------------------------ */

function useSnapper(setCaption: (c: string) => void, onCareful: () => void) {
  const timers = useRef<number[]>([]);
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(() => clear, []);

  return useCallback(
    (what?: ObjectId) => {
      clear();
      stopSpeaking();
      const sel = what ?? stage.get().selected;
      stage.set({ selected: sel, snapAt: performance.now(), screen: 'nice', screenFind: null });
      playShutterSound();
      setCaption('Nice photo!');

      if (sel === 'knife') {
        later(650, () => {
          stage.set({ screen: 'careful', phone: 'danger', phoneAt: performance.now() });
          playProtectiveAlarm();
          setCaption("Let's ask a grown-up. The picture isn't kept, and a grown-up's phone gets the alert.");
          speakLines([{ text: "Hmm. Let's ask a grown-up.", lang: 'en' }]);
          onCareful();
        });
        later(5200, () => stage.set({ screen: 'eyes' }));
        return;
      }

      const rec = findById(sel)!;
      later(700, () => {
        stage.set({ screen: 'thinking', screenFind: rec.id });
        setCaption('Hmm, let me look…');
      });
      later(1700, () => {
        stage.set({ screen: 'name', screenFind: rec.id });
        finds.add(rec.id);
        playDiscoveryChime();
        setCaption(`It's a ${rec.en.toLowerCase()}! ${rec.line}`);
        let lessonShown = false;
        const showLesson = () => {
          if (lessonShown) return;
          lessonShown = true;
          stage.set({ screen: 'lesson', screenFind: rec.id });
          setCaption(`Say it with me: ${rec.en}! In Malay, ${rec.ms}. In Mandarin, ${rec.zh} (${rec.pinyin}).`);
          speakLines([
            { text: `Say it with me. ${rec.en}!`, lang: 'en' },
            { text: 'In Malay,', lang: 'en' },
            { text: rec.ms, lang: 'ms' },
            { text: 'In Mandarin,', lang: 'en' },
            { text: rec.zh, lang: 'zh' },
          ]);
        };
        const spokeAt = performance.now();
        // Keep the name on screen for at least two seconds, even when sound is off.
        speakLines([{ text: `It's a ${rec.en.toLowerCase()}! ${rec.line}`, lang: 'en' }], () =>
          later(Math.max(300, 2000 - (performance.now() - spokeAt)), showLesson),
        );
        // Speech can stall when the browser has no voices; move on anyway.
        later(9000, () => {
          if (stage.get().screen === 'name' && stage.get().screenFind === rec.id) showLesson();
        });
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
}

/* ------------------------------------------------------------------ */
/* Hold for SOS                                                         */
/* ------------------------------------------------------------------ */

function HoldSos({ onFire }: { onFire: () => void }) {
  const [progress, setProgress] = useState(0);
  const raf = useRef(0);
  const start = useRef(0);
  const fired = useRef(false);

  const begin = () => {
    if (raf.current) return;
    fired.current = false;
    start.current = performance.now();
    const tick = () => {
      const p = Math.min(1, (performance.now() - start.current) / 3000);
      setProgress(p);
      if (p >= 1 && !fired.current) {
        fired.current = true;
        onFire();
      }
      if (p < 1) raf.current = requestAnimationFrame(tick);
      else raf.current = 0;
    };
    raf.current = requestAnimationFrame(tick);
  };
  const end = () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    setProgress(0);
  };

  return (
    <button
      type="button"
      className="pbtn pbtn-paper pbtn-md hold"
      style={{ ['--p' as string]: progress }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        begin();
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') end();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="face">
        <span className="hold-fill" aria-hidden="true" />
        <span className="hold-label">Hold for SOS (3 seconds)</span>
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* My finds: shelf + detail                                             */
/* ------------------------------------------------------------------ */

function FindDetail({ id, onClose, onFindIt }: { id: FindId; onClose: () => void; onFindIt: (id: FindId) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const found = useFound();
  const rec = findById(id)!;
  const have = found.includes(id);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  const replay = () => {
    playBubbleTap();
    speakLines([
      { text: `It's a ${rec.en.toLowerCase()}! ${rec.line}`, lang: 'en' },
      { text: `Say it with me. ${rec.en}!`, lang: 'en' },
      { text: rec.ms, lang: 'ms' },
      { text: rec.zh, lang: 'zh' },
    ]);
  };

  return (
    <dialog
      ref={ref}
      className="detail"
      aria-labelledby="detail-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="detail-photo">
        <img src={photoUrl(rec.id, 480)} alt={`Peppa's picture of a ${rec.en.toLowerCase()}`} className={have ? '' : 'locked'} />
      </div>
      <div className="detail-body">
        <h2 id="detail-title">{have ? rec.en : 'Not found yet'}</h2>
        {have ? (
          <>
            <p className="detail-line">{rec.line}</p>
            <dl className="words">
              <div>
                <dt>English</dt>
                <dd>{rec.en}</dd>
              </div>
              <div>
                <dt>Bahasa Melayu</dt>
                <dd>{rec.ms}</dd>
              </div>
              <div>
                <dt>中文</dt>
                <dd>
                  {rec.zh} <span className="pinyin">{rec.pinyin}</span>
                </dd>
              </div>
            </dl>
            <div className="row">
              <Btn tone="blue" onClick={replay}>
                Hear it again
              </Btn>
              <Btn onClick={onClose}>Back to my finds</Btn>
            </div>
          </>
        ) : (
          <>
            <p className="detail-line">This one is still in the toybox. Snap it to keep it here.</p>
            <div className="row">
              <Btn tone="orange" onClick={() => onFindIt(id)}>
                Find it in the toybox
              </Btn>
              <Btn onClick={onClose}>Back to my finds</Btn>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                 */
/* ------------------------------------------------------------------ */

function parseHash(): { section: string; find: FindId | null } {
  const h = decodeURIComponent(window.location.hash.replace(/^#/, ''));
  const m = h.match(/^finds\/(\w+)$/);
  if (m && findById(m[1])) return { section: 'finds', find: m[1] as FindId };
  return { section: h, find: null };
}

export function PeppaSite() {
  const scene = useStage((s) => s.scene);
  const selected = useStage((s) => s.selected);
  const found = useFound();
  const [soundOn, setSoundOn] = useState(true);
  const [caption, setCaption] = useState('Pick something, then press Snap.');
  const [carefulCaption, setCarefulCaption] = useState('');
  const [hadCareful, setHadCareful] = useState(false);
  const [openFind, setOpenFind] = useState<FindId | null>(() => (typeof window === 'undefined' ? null : parseHash().find));
  const openedHere = useRef(false);
  const lastCard = useRef<FindId | null>(null);

  const snap = useSnapper(setCaption, () => setHadCareful(true));

  /* which scene is on stage: the section crossing the reading line */
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const mobile = window.innerWidth < 900;
      const line = mobile ? window.innerHeight * 0.66 : window.innerHeight * 0.5;
      const els = document.querySelectorAll<HTMLElement>('[data-scene]');
      let current = 'hello' as SceneId;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= line) current = el.dataset.scene as SceneId;
      });
      if (current !== stage.get().scene) {
        stage.set({ scene: current, screen: current === 'snap' || current === 'careful' ? stage.get().screen : 'eyes' });
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /* Peppa watches the pointer */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      stage.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  /* reduced motion follows the system setting live */
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => stage.set({ reducedMotion: mq.matches });
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  /* addresses: #snap, #finds, #finds/cat … */
  useEffect(() => {
    const first = parseHash();
    if (first.section) {
      requestAnimationFrame(() => document.getElementById(first.section)?.scrollIntoView());
    }
    const onHash = () => {
      const { find } = parseHash();
      setOpenFind(find);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const closeFind = () => {
    const id = openFind;
    if (openedHere.current) {
      openedHere.current = false;
      history.back();
    } else {
      history.replaceState(null, '', '#finds');
      setOpenFind(null);
    }
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`[data-card="${id ?? lastCard.current}"]`)?.focus();
    });
  };

  const findIt = (id: FindId) => {
    stage.set({ selected: id });
    openedHere.current = false;
    history.replaceState(null, '', '#snap');
    setOpenFind(null);
    requestAnimationFrame(() => {
      document.getElementById('snap')?.scrollIntoView({ behavior: stage.get().reducedMotion ? 'auto' : 'smooth' });
      document.getElementById('snap-btn')?.focus({ preventScroll: true });
    });
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setMuted(!next);
    if (next) playBubbleTap();
  };

  const fireSos = () => {
    stage.set({ screen: 'sos', phone: 'sos', phoneAt: performance.now() });
    playProtectiveAlarm();
    setCarefulCaption("SOS sent. Peppa says: I'm calling your grown-up!");
    speakLines([{ text: "I'm calling your grown-up!", lang: 'en' }]);
    window.setTimeout(() => {
      if (stage.get().screen === 'sos') stage.set({ screen: 'eyes' });
    }, 6000);
  };

  const storyFinds = found.length ? found : (['bottle', 'hibiscus', 'cat'] as FindId[]);
  const isSample = found.length === 0;
  const storyRecs = storyFinds.map((id) => findById(id)!);
  const listJoin = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

  return (
    <div className={`site scene-${scene}`}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="topbar">
        <a href="#hello" className="brand" aria-label="Peppa, back to the start">
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          Peppa
        </a>
        <nav aria-label="Sections">
          <a href="#snap" className="navlink">
            Try it
          </a>
          <a href="#finds" className="navlink">
            My finds
          </a>
          <a href="#careful" className="navlink">
            Safety
          </a>
        </nav>
        <button type="button" className="pbtn pbtn-paper pbtn-sm" aria-pressed={soundOn} onClick={toggleSound}>
          <span className="face">{soundOn ? 'Sound on' : 'Sound off'}</span>
        </button>
      </header>

      <div className="stage" aria-hidden="true">
        <Suspense fallback={<div className="stage-wait" />}>
          <Stage />
        </Suspense>
      </div>

      <main id="main" className="column">
        <Scene id="hello" scene="hello" className="hero">
          <h1>
            Kids ask <q>what&rsquo;s that?</q> all day long.
            <br />
            Now something answers.
          </h1>
          <p className="lede">
            Peppa is a soft little camera for ages 3 to 6. Point it at anything. Peppa tells your child what it is in
            English, Malay and Mandarin.
          </p>
          <div className="row">
            <LinkBtn href="#snap" tone="orange">
              Take a picture
            </LinkBtn>
            <LinkBtn href="#meet">Meet Peppa</LinkBtn>
          </div>
        </Scene>

        <div id="meet">
          <Scene scene="camera" className="beat">
            <p className="kicker">Today we&rsquo;re making three things.</p>
            <h2>A camera that knows what it sees.</h2>
          </Scene>
          <Scene scene="teacher" className="beat">
            <h2>A teacher that speaks three languages.</h2>
            <p className="lede">Bottle. Botol. 瓶子.</p>
          </Scene>
          <Scene scene="guardian" className="beat">
            <h2>A guardian that calls home.</h2>
          </Scene>
          <Scene scene="one" className="beat">
            <h2>
              Camera. Teacher. Guardian.
              <br />
              Not three things. One friend.
            </h2>
            <p className="lede">
              This is Peppa. Inside is a real ESP-Mosaico board: a touch screen for a face, a camera on its back, and an
              orange button on top for little thumbs.
            </p>
          </Scene>
        </div>

        <Scene id="snap" scene="snap" className="play">
          <h2>Try it. Pick something from the toybox.</h2>
          <fieldset className="toybox">
            <legend>Point Peppa at</legend>
            {TOYBOX.map((t) => (
              <label key={t.id} className={`toy ${selected === t.id ? 'is-on' : ''}`}>
                <input
                  type="radio"
                  name="toy"
                  value={t.id}
                  checked={selected === t.id}
                  onChange={() => {
                    stage.set({ selected: t.id, screen: 'eyes' });
                    playBubbleTap();
                  }}
                />
                <img src={photoUrl(t.id, 96)} alt="" width={40} height={40} />
                <span>{t.label}</span>
              </label>
            ))}
          </fieldset>
          <Btn id="snap-btn" tone="orange" size="lg" onClick={() => snap()}>
            Snap
          </Btn>
          <p className="speech" aria-live="polite">
            <span className="speech-who">Peppa</span> {caption}
          </p>
          <p className="note">On the real device the answer takes about 2 to 3 seconds over a phone hotspot.</p>
        </Scene>

        <Scene id="finds" scene="finds" className="play">
          <h2>Every snap lands in My finds.</h2>
          <p className="lede">Tap one and Peppa says it again, any time, even with no internet.</p>
          <ul className="shelf">
            {FINDS.map((f) => {
              const have = found.includes(f.id);
              return (
                <li key={f.id}>
                  <a
                    href={`#finds/${f.id}`}
                    data-card={f.id}
                    className={`card ${have ? '' : 'is-empty'}`}
                    onClick={() => {
                      openedHere.current = true;
                      lastCard.current = f.id;
                    }}
                  >
                    <img src={photoUrl(f.id, 192)} alt="" />
                    <span className="card-name">{have ? f.en : 'Not found yet'}</span>
                    {have && <span className="card-ms">{f.ms}</span>}
                  </a>
                </li>
              );
            })}
          </ul>
          {found.length > 0 && (
            <Btn
              onClick={() => {
                finds.clear();
                playBubbleTap();
              }}
            >
              Empty my finds
            </Btn>
          )}
        </Scene>

        <Scene id="careful" scene="careful" className="play">
          <h2>Some things aren&rsquo;t for snapping.</h2>
          <p className="lede">
            Point Peppa at a knife and it won&rsquo;t keep the picture. It says <q>let&rsquo;s ask a grown-up</q>, and
            the grown-up&rsquo;s phone gets the alert with the photo and the place.
          </p>
          <div className="row">
            <Btn
              tone="orange"
              onClick={() => {
                snap('knife');
              }}
            >
              Snap the knife
            </Btn>
            <HoldSos onFire={fireSos} />
          </div>
          <p className="speech" aria-live="polite">
            {carefulCaption ||
              (hadCareful
                ? `Alert sent to the grown-up's phone: ${SAMPLE_CHILD} found a knife at ${SAMPLE_PLACE}.`
                : 'Holding the orange button for three seconds sends an SOS. No photo needed.')}
          </p>
          <p className="note">The child and the place on the phone are a sample.</p>
        </Scene>

        <Scene id="adventure" scene="adventure" className="play">
          <p className="kicker">One more thing.</p>
          <h2>Today&rsquo;s Adventure.</h2>
          <p className="lede">At the end of the day, Peppa turns the finds into a little story for the grown-up.</p>
          <article className="story" aria-label="Today's Adventure">
            {isSample && <p className="story-tag">Sample day. Snap something above and it shows up here.</p>}
            <p className="story-head">
              {SAMPLE_CHILD} went exploring at {SAMPLE_PLACE}.
            </p>
            <ul className="story-strip">
              {storyRecs.map((r) => (
                <li key={r.id}>
                  <img src={photoUrl(r.id, 160)} alt={r.en} />
                </li>
              ))}
            </ul>
            <p>
              Peppa saw {listJoin(storyRecs.map((r) => `a ${r.en.toLowerCase()}`))}. {SAMPLE_CHILD} practised{' '}
              {storyRecs.length * 2} new words: {listJoin(storyRecs.map((r) => `${r.ms} (${r.zh})`))}.
            </p>
            {hadCareful && <p>One careful moment: a knife. Peppa asked for a grown-up and sent you the alert.</p>}
          </article>
        </Scene>

        <Scene id="close" scene="close" className="hero closing">
          <h2>
            Peppa.
            <br />
            For small hands and big questions.
          </h2>
          <dl className="specs">
            <div>
              <dt>Board</dt>
              <dd>ESP-Mosaico</dd>
            </div>
            <div>
              <dt>Screen</dt>
              <dd>2.16&Prime; touch screen, 480&times;480</dd>
            </div>
            <div>
              <dt>Speaks</dt>
              <dd>
                English, Bahasa Melayu, <span className="nowrap">中文</span>
              </dd>
            </div>
            <div>
              <dt>For</dt>
              <dd>Ages 3 to 6</dd>
            </div>
          </dl>
          <div className="row">
            <LinkBtn href="#snap" tone="orange">
              Play again
            </LinkBtn>
            <LinkBtn href="#hello">Back to the start</LinkBtn>
          </div>
        </Scene>
      </main>

      {openFind && <FindDetail key={openFind} id={openFind} onClose={closeFind} onFindIt={findIt} />}
    </div>
  );
}
