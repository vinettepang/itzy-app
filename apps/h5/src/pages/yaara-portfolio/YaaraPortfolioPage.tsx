import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import {
  ABOUT_BOBO,
  ABOUT_OUTRO,
  ABOUT_TAGS,
  ABOUT_TEXT,
  BOBO_POSTER,
  BOBO_SHOTS,
  BOBO_VIDEO,
  CONTACT,
  MediaItem,
  PLAYGROUND,
  PROJECTS,
  Project,
  WORDMARK_PATHS,
  WORDMARK_VIEWBOX,
  wixImage,
  wixVideo,
} from './siteData';
import { PanterVisionHero } from '@/components/uicoms';
import { useYaaraBase } from './YaaraBaseContext';
import { yaaraItzyGlassBackdrop, YAARA_ITZY_GLASS_BG } from './itzyGlassBackdrop';
import {
  itzyHomeMenuDisplayNo,
  itzyHomeMenuEntryForNo,
  itzyHomeMenuUsesHeartIcon,
  itzyHomeProjectTo,
} from './itzyHomeMenuIcons';
import { ItzyHomeHeartIcon } from './ItzyHomeHeartIcon';
import './yaara-portfolio.css';

function ProjectNoLabel({ no, itzyHome }: { no: string; itzyHome: boolean }) {
  if (itzyHome && itzyHomeMenuUsesHeartIcon(no)) {
    return (
      <span className="yi-list__no yi-list__no--heart" aria-label="jar">
        <ItzyHomeHeartIcon />
      </span>
    );
  }
  return <span className="yi-list__no">{formatProjectNo(no, itzyHome)}</span>;
}

function formatProjectNo(no: string, itzyHome: boolean): string {
  if (itzyHome) {
    const label = itzyHomeMenuDisplayNo(no);
    if (label) return `{${label}}`;
  }
  return `{${no}}`;
}

type Vars = CSSProperties & Record<`--${string}`, string | number>;

const box = (x: number, y: number, w: number, h: number, extra: Vars = {}): Vars => ({
  '--x': x,
  '--y': y,
  '--w': w,
  '--h': h,
  ...extra,
});

const breathe = (dur: number, dist: number): Vars => ({
  '--dur': `${dur}s`,
  '--dist': `${dist}px`,
});

function LazyVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!video.src) video.src = src;
          video.play().catch(() => undefined);
        } else {
          video.pause();
        }
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [src]);

  return <video ref={ref} className={className} poster={poster} muted loop playsInline preload="none" />;
}

function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={WORDMARK_VIEWBOX} preserveAspectRatio="xMidYMid meet" aria-label="yaara i.">
      {WORDMARK_PATHS.map((d) => (
        <path key={d.slice(0, 24)} d={d} />
      ))}
    </svg>
  );
}

function ProjectList({
  current,
  active,
  onActive,
}: {
  current?: string;
  active: string | null;
  onActive: (no: string | null) => void;
}) {
  const BASE = useYaaraBase();
  const itzyHome = BASE === '/home-page';
  return (
    <nav className="yi-list" onMouseLeave={() => onActive(null)}>
      <span className="yi-list__rule" />
      {PROJECTS.map((p, i) => (
        <Link
          key={p.no}
          to={itzyHome ? itzyHomeProjectTo(p.no, BASE, p.slug) : `${BASE}/${p.slug}`}
          style={{ '--i': i } as Vars}
          className={[
            'yi-list__item',
            active && active !== p.no ? 'is-dim' : '',
            active === p.no ? 'is-focus' : '',
            current === p.no ? 'is-current' : '',
          ].join(' ')}
          onMouseEnter={() => onActive(p.no)}
        >
          <span className="yi-list__title">{p.title}</span>
          <span className="yi-list__kind">{p.kind}</span>
          <ProjectNoLabel no={p.no} itzyHome={itzyHome} />
        </Link>
      ))}
    </nav>
  );
}

function Contact() {
  return (
    <div className="yi-contact">
      <p>Talk to me..</p>
      <p>
        <a href={CONTACT.email}>Email/</a> <a href={CONTACT.instagram} target="_blank" rel="noreferrer">Instagram/</a>{' '}
        <a href={CONTACT.linkedin} target="_blank" rel="noreferrer">Linkedin</a>
      </p>
    </div>
  );
}

function AboutLayer({ onClose }: { onClose: () => void }) {
  return (
    <div className="yi-about" onClick={onClose} role="presentation">
      <div className="yi-about__bio">
        {ABOUT_TEXT.map((t) => (
          <p key={t.slice(0, 12)}>{t}</p>
        ))}
        <p>
          {ABOUT_BOBO[0]}
          <em>tres_bobo</em>
          {ABOUT_BOBO[1]}
        </p>
        <p>{ABOUT_OUTRO}</p>
      </div>
      {ABOUT_TAGS.map((tag) => (
        <span key={tag.t} className="yi-about__tag yi-breathe" style={{ ...box(tag.x, tag.y, 0, 0), ...breathe(tag.dur, tag.dist) }}>
          {tag.t}
        </span>
      ))}
      <span className="yi-about__star" aria-hidden>
        ✳
      </span>
    </div>
  );
}

type Mode = 'home' | 'project' | 'playground';

const YAARA_NARROW_MQ = '(max-width: 760px)';

function useYaaraNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(YAARA_NARROW_MQ).matches);
  useEffect(() => {
    const mq = window.matchMedia(YAARA_NARROW_MQ);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    on();
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}

function Shell({
  mode,
  children,
  hideChrome = false,
  wordmark,
  homeVariant,
}: {
  mode: Mode;
  children: ReactNode;
  hideChrome?: boolean;
  wordmark?: ReactNode;
  /** home-page：左侧列表 + 顶部居中玻璃字 */
  homeVariant?: 'itzy';
}) {
  const BASE = useYaaraBase();
  const [about, setAbout] = useState(false);
  const location = useLocation();

  useEffect(() => setAbout(false), [location.pathname]);

  useEffect(() => {
    if (!about) return undefined;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setAbout(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [about]);

  return (
    <div
      className={`yi-root yi-root--${mode}${homeVariant === 'itzy' ? ' yi-root--itzy-home' : ''}${about ? ' is-about' : ''}${hideChrome ? ' is-bobo' : ''}`}
    >
      {wordmark}
      <div className="yi-stage">{children}</div>

      <header className="yi-head">
        <Link to={BASE} className="yi-head__brand">
          yaara israeli
        </Link>
        <p className="yi-head__tag">
          I design, create &amp; think.
          <br />
          Based in Tel Aviv.
          <br />
          This is my portfolio.
        </p>
      </header>

      <nav className="yi-nav">
        <Link to={`${BASE}/playground`} className={`yi-nav__link yi-nav__play${mode === 'playground' ? ' is-on' : ''}`}>
          Playground
        </Link>
        <button type="button" className={`yi-nav__link yi-nav__about${about ? ' is-on' : ''}`} onClick={() => setAbout((v) => !v)}>
          About
        </button>
      </nav>

      <Contact />

      {about && <AboutLayer onClose={() => setAbout(false)} />}
    </div>
  );
}

function BoboLayer() {
  return (
    <div className="yi-bobo" aria-hidden>
      <video className="yi-bobo__bg" src={BOBO_VIDEO} poster={BOBO_POSTER} autoPlay muted loop playsInline />
      {BOBO_SHOTS.map((s) => (
        <figure key={s.id} className="yi-bobo__shot yi-breathe" style={{ ...box(s.x, s.y, s.w, s.h), ...breathe(s.dur, s.dist) }}>
          <img src={wixImage(s.id, s.w, s.h)} alt="" />
          <figcaption>
            <span>
              <small>Time:</small>
              <em>
                {s.date} {s.time}
              </em>
            </span>
            <span>
              <small>Place:</small>
              <em>Paris, France</em>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function HomeView() {
  const BASE = useYaaraBase();
  const [active, setActive] = useState<string | null>(null);
  const [bobo, setBobo] = useState(false);

  useEffect(() => {
    document.title = 'Yaara Israeli Portfolio | Home';
  }, []);

  const showItzyGlass = BASE === '/home-page';
  const narrow = useYaaraNarrow();

  const homeWordmark = showItzyGlass ? (
    <PanterVisionHero
      className={`yi-itzy-glass yi-itzy-glass--wordmark${narrow ? ' yi-itzy-glass--top' : ' yi-itzy-glass--crest'}`}
      glassText="ITZY"
      dprCap={1.75}
      motion="together"
      glassVariant="black"
      glassFit="fill"
      glassScale={narrow ? 0.5 : 0.44}
      glassRotationDeg={0}
      backdrop={yaaraItzyGlassBackdrop}
      title="ITZY black glass lettering"
      scenePaused={bobo}
      followViewportPointer
      clearColor={YAARA_ITZY_GLASS_BG}
    />
  ) : (
    <Wordmark className="yi-wordmark" />
  );

  return (
    <Shell mode="home" hideChrome={bobo} wordmark={homeWordmark} homeVariant={showItzyGlass ? 'itzy' : undefined}>
      {bobo && <BoboLayer />}

      <div className="yi-gallery" onMouseLeave={() => setActive(null)}>
        {PROJECTS.map((p) => {
          const t = p.thumb;
          const on = active === p.no;
          const menuIcon = showItzyGlass ? itzyHomeMenuEntryForNo(p.no) : null;
          return (
            <Link
              key={p.no}
              to={
                showItzyGlass ? itzyHomeProjectTo(p.no, BASE, p.slug) : `${BASE}/${p.slug}`
              }
              className={`yi-thumb${on ? ' is-on' : ''}${menuIcon ? ' yi-thumb--itzy-menu' : ''}`}
              style={box(t.x, t.y, t.w, t.h, { zIndex: on ? 20 : t.z, '--lx': t.lx, '--ly': t.ly })}
              onMouseEnter={() => setActive(p.no)}
            >
              <span className="yi-thumb__label">
                {showItzyGlass && itzyHomeMenuUsesHeartIcon(p.no) ? (
                  <span className="yi-thumb__no yi-thumb__no--heart" aria-hidden>
                    <ItzyHomeHeartIcon />
                  </span>
                ) : (
                  <span className="yi-thumb__no">{formatProjectNo(p.no, showItzyGlass)}</span>
                )}
                <span className="yi-thumb__title">{p.title}</span>
              </span>
              <span
                className={`yi-thumb__media${menuIcon ? ` yi-thumb__media--itzy yi-thumb__media--${menuIcon.iconKind}` : ''}`}
              >
                {menuIcon?.iconKind === 'heart' ? (
                  <ItzyHomeHeartIcon className="yi-itzy-heart" />
                ) : menuIcon && 'icon' in menuIcon ? (
                  <img src={menuIcon.icon} alt={menuIcon.label} />
                ) : t.video ? (
                  <video src={t.video} poster={t.src} autoPlay muted loop playsInline />
                ) : (
                  <img src={t.src} alt={p.title} />
                )}
              </span>
            </Link>
          );
        })}
      </div>

      <ProjectList active={active} onActive={setActive} />

      <div className={`yi-bobo-copy${showItzyGlass ? ' yi-bobo-copy--trigger-only' : ''}`}>
        {!showItzyGlass && (
          <p className="yi-bobo-copy__text">
            <a href={CONTACT.bobo} target="_blank" rel="noreferrer">
              <u>“Bobo”</u> is a French term
              <br />
              (<em>bourgeois-bohème</em>),
              <br />
              it’s a vibe and worldview.
              <br />
              Shaped by documentary details.
            </a>
          </p>
        )}
        <span
          className="yi-bobo-copy__trigger"
          onMouseEnter={() => setBobo(true)}
          onMouseLeave={() => setBobo(false)}
          onClick={() => setBobo((v) => !v)}
          role="button"
          tabIndex={0}
        >
          très_bobo
        </span>
      </div>
    </Shell>
  );
}

function MediaBlock({ item }: { item: MediaItem }) {
  const [id, x, y, w, h] = item;
  const video = wixVideo(id);
  const poster = wixImage(id, w, h);
  return (
    <div className="yi-media" style={box(x, y, w, h)}>
      {video ? <LazyVideo src={video} poster={poster} /> : <img src={poster} alt="" loading="lazy" />}
    </div>
  );
}

function ProjectView({ project }: { project: Project }) {
  const [active, setActive] = useState<string | null>(null);
  const colRef = useRef<HTMLDivElement>(null);
  const bottom = Math.max(...project.media.map(([, , y, , h]) => y + h)) + 70;

  useEffect(() => {
    document.title = `${project.title} | Yaara Israeli Portfolio`;
    colRef.current?.scrollTo({ top: 0 });
  }, [project]);

  return (
    <Shell mode="project">
      <p className="yi-proj__desc">
        {project.description}
        {project.credit && <u>{project.credit}</u>}
      </p>
      <p className="yi-proj__meta">
        <span>{project.meta[0]}</span>
        <strong>{project.meta[1]}</strong>
      </p>

      <div className="yi-proj__col" ref={colRef}>
        <div className="yi-proj__canvas" style={{ '--h': bottom } as Vars}>
          <h1 className="yi-proj__title">{project.title}</h1>
          {project.media.map((m) => (
            <MediaBlock key={`${m[0]}-${m[2]}`} item={m} />
          ))}
        </div>
      </div>

      <ProjectList current={project.no} active={active} onActive={setActive} />
    </Shell>
  );
}

function ProjectRoute() {
  const BASE = useYaaraBase();
  const { slug } = useParams();
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return <Navigate to={BASE} replace />;
  return <ProjectView project={project} />;
}

function PlaygroundView() {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    document.title = 'Playground | Yaara Israeli Portfolio';
  }, []);

  return (
    <Shell mode="playground">
      <div className={`yi-play${active !== null ? ' has-focus' : ''}`}>
        {PLAYGROUND.map((it, i) => (
          <div
            key={it.id}
            className={`yi-play__card yi-breathe${active === i ? ' is-on' : ''}`}
            style={{ ...box(it.x, it.y, it.w, it.h, { '--ix': it.ix ?? 0 }), ...breathe(it.dur, it.dist) }}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            <p className="yi-play__cap">
              <span className="yi-play__title">{it.title}</span>
              <span className="yi-play__kind">{it.kind}</span>
              <em className="yi-play__year">{it.year}</em>
            </p>
            <img src={wixImage(it.id, it.w, it.h)} alt={it.title} loading="lazy" />
          </div>
        ))}
      </div>
    </Shell>
  );
}

export default function YaaraPortfolioPage() {
  useEffect(() => {
    const body = document.body;
    const prevBg = body.style.background;
    body.style.background = '#e0e0e0';
    return () => {
      body.style.background = prevBg;
    };
  }, []);

  return (
    <Routes>
      <Route index element={<HomeView />} />
      <Route path="playground" element={<PlaygroundView />} />
      <Route path=":slug" element={<ProjectRoute />} />
    </Routes>
  );
}
