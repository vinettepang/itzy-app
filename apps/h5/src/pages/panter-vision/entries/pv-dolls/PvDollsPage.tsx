import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';
import { UNSEEN_LETTERS, UNSEEN_MONOLITHS } from '@/pages/unseen/unseenWorldData';
import {
  layoutMerchByLineForViewport,
  UNSEEN_OVERVIEW_SCALE,
} from '@/pages/unseen/buildDollGallery';
import { fetchDollGallery, getDollById } from '@/pages/unseen/fetchDollCatalog';
import type { CatalogLineupSection, UnseenDoll, DollMerch } from '@/types/dollCatalog';
import { useUnseenDrag } from '@/pages/unseen/useUnseenDrag';
import './DollsPage.css';

type Phase = 'loading' | 'gallery' | 'world';

function focusPanForDoll(doll: UnseenDoll) {
  return { x: -doll.worldX, y: -doll.worldY };
}

export default function PvDollsPage() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [progress, setProgress] = useState(0);
  const [selectedDollId, setSelectedDollId] = useState<string | null>(null);
  const [overviewMode, setOverviewMode] = useState(false);
  const [worldScale, setWorldScale] = useState(1);
  const [detailDoll, setDetailDoll] = useState<UnseenDoll | null>(null);
  const [detailMerch, setDetailMerch] = useState<DollMerch | null>(null);
  const [arranged, setArranged] = useState(false);
  const [dolls, setDolls] = useState<UnseenDoll[]>([]);
  const [lineups, setLineups] = useState<CatalogLineupSection[]>([]);
  const [activeSeries, setActiveSeries] = useState<string | null>(null);
  const [indexHidden, setIndexHidden] = useState(false);
  const [activeLineupId, setActiveLineupId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const gateRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const transitionRef = useRef<gsap.core.Timeline | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [worldSession, setWorldSession] = useState(0);
  const worldScaleRef = useRef(1);
  worldScaleRef.current = worldScale;
  const { resetPan, applyTransform } = useUnseenDrag(
    stageRef,
    phase === 'world' && !detailDoll,
    worldSession,
    { dragOnInteractive: true, scaleRef: worldScaleRef, surfaceRef: worldRef },
  );
  const merchPointerRef = useRef<{ x: number; y: number } | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window === 'undefined' ? 390 : window.innerWidth,
    h: typeof window === 'undefined' ? 844 : window.innerHeight,
  }));

  const selectedDoll = selectedDollId ? getDollById(dolls, selectedDollId) : null;
  const visibleDolls = overviewMode ? dolls : selectedDoll ? [selectedDoll] : [];
  const arrangedLayout = useMemo(
    () =>
      arranged && !overviewMode && selectedDoll
        ? layoutMerchByLineForViewport(selectedDoll.merch, viewport.w, viewport.h)
        : null,
    [arranged, overviewMode, selectedDoll, viewport.w, viewport.h],
  );

  const seriesList = useMemo(() => {
    const groups = new Map<string, CatalogLineupSection[]>();
    lineups.forEach((lineup) => {
      const list = groups.get(lineup.series) ?? [];
      list.push(lineup);
      groups.set(lineup.series, list);
    });
    return [...groups].map(([series, items]) => {
      const years = items.map((item) => item.year);
      return {
        series,
        count: items.length,
        minYear: Math.min(...years),
        maxYear: Math.max(...years),
        placeholders: items.filter((item) => item.imagePlaceholder).length,
      };
    });
  }, [lineups]);
  const currentSeries = activeSeries ?? seriesList[0]?.series ?? null;
  const currentSeriesInfo = seriesList.find((s) => s.series === currentSeries);
  const visibleLineups = lineups.filter((lineup) => lineup.series === currentSeries);

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // 当 worldScale 变化时同步 transform
  useEffect(() => {
    applyTransform();
  }, [worldScale, applyTransform]);

  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    const start = performance.now();
    const duration = 1600;

    const catalogPromise = fetchDollGallery()
      .then((res) => {
        if (cancelled) return;
        if (res.code !== 0) {
          setLoadError(res.message || '加载失败');
          return;
        }
        setDolls(res.data.dolls);
        setLineups(res.data.lineups ?? []);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : '加载失败');
      });

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setProgress(Math.round(t * 100));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        Promise.resolve(catalogPromise).then(() => {
          if (!cancelled) setPhase('gallery');
        });
      }
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'gallery' || !gateRef.current) return;

    const rows = gateRef.current.querySelectorAll('.pvd-index__row');
    if (!rows.length) return;

    gsap.fromTo(
      rows,
      { y: 12, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        ease: 'power3.out',
        stagger: 0.025,
      },
    );
  }, [phase, lineups, currentSeries]);

  useEffect(() => {
    const gate = gateRef.current;
    const content = gate?.firstElementChild as HTMLElement | null;
    if (phase !== 'gallery' || !gate || !content) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      wrapper: gate,
      content,
      duration: 1.2,
      easing: (t: number) => 1 - Math.pow(1 - t, 3.25),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.1,
    });
    lenisRef.current = lenis;

    let raf = 0;
    const tick = (ms: number) => {
      lenis.raf(ms);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [phase, lineups.length]);

  useEffect(() => {
    const gate = gateRef.current;
    if (phase !== 'gallery' || !gate) return;

    const index = gate.querySelector('.pvd-index');
    const sections = gate.querySelectorAll('.pvd-lineup');
    setIndexHidden(false);
    setActiveLineupId(null);

    const indexObserver = new IntersectionObserver(
      ([entry]) => setIndexHidden(!entry.isIntersecting),
      { root: gate },
    );
    if (index) indexObserver.observe(index);

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLineupId(entry.target.id.replace('pvd-lineup-', ''));
          }
        });
      },
      { root: gate, rootMargin: '-10% 0px -85% 0px' },
    );
    sections.forEach((section) => sectionObserver.observe(section));

    return () => {
      indexObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, [phase, lineups, currentSeries]);

  useEffect(() => {
    const toc = gateRef.current?.querySelector<HTMLElement>('.pvd-side__toc');
    const item = toc?.querySelector<HTMLElement>('.pvd-side__toc-item.is-active');
    if (!toc || !item) return;
    const top = item.offsetTop - toc.offsetTop;
    if (top < toc.scrollTop || top + item.offsetHeight > toc.scrollTop + toc.clientHeight) {
      toc.scrollTo({ top: top - toc.clientHeight / 2, behavior: 'smooth' });
    }
  }, [activeLineupId]);

  function scrollToLineup(id: string) {
    const target = document.getElementById(`pvd-lineup-${id}`);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.resize();
      lenisRef.current.scrollTo(target, { duration: 1.4 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function selectSeries(series: string) {
    setActiveSeries(series);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      gateRef.current?.scrollTo({ top: 0 });
    }
  }

  function enterWorld(dollId: string) {
    if (phase !== 'gallery' || !gateRef.current || !worldRef.current) return;

    const doll = getDollById(dolls, dollId);
    if (!doll) return;

    transitionRef.current?.kill();

    setSelectedDollId(dollId);
    setOverviewMode(false);
    setWorldScale(1);
    setDetailDoll(null);
    setArranged(false);
    setWorldSession((n) => n + 1);
    setPhase('world');

    const focus = focusPanForDoll(doll);
    resetPan(focus.x, focus.y);

    const tl = gsap.timeline();
    transitionRef.current = tl;
    tl.to(gateRef.current, {
      opacity: 0,
      y: -24,
      duration: 0.85,
      ease: 'power2.inOut',
    }).to(
      worldRef.current,
      {
        opacity: 1,
        duration: 0.85,
        ease: 'power2.out',
      },
      0.15,
    ).eventCallback('onComplete', () => {
      transitionRef.current = null;
    });
  }

  function backToGallery() {
    if (phase !== 'world' || !gateRef.current || !worldRef.current) return;

    transitionRef.current?.kill();

    setPhase('gallery');
    setOverviewMode(false);
    setWorldScale(1);
    setDetailDoll(null);
    setArranged(false);

    const tl = gsap.timeline();
    transitionRef.current = tl;
    tl.to(worldRef.current, {
      opacity: 0,
      duration: 0.85,
      ease: 'power2.inOut',
    }).fromTo(
      gateRef.current,
      { opacity: 0, y: -24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: 'power2.out',
      },
      0.15,
    ).eventCallback('onComplete', () => {
      transitionRef.current = null;
      if (worldRef.current) {
        gsap.set(worldRef.current, { clearProps: 'opacity' });
      }
      if (gateRef.current) {
        gsap.set(gateRef.current, { clearProps: 'opacity,transform' });
      }
    });
  }

  function toggleOverview() {
    if (!selectedDoll) return;

    setArranged(false);

    if (overviewMode) {
      setOverviewMode(false);
      setWorldScale(1);
      const focus = focusPanForDoll(selectedDoll);
      resetPan(focus.x, focus.y);
      return;
    }

    setOverviewMode(true);
    setWorldScale(UNSEEN_OVERVIEW_SCALE);
    resetPan(0, 0);
  }

  function openDollDetail(doll: UnseenDoll, merch?: DollMerch, pointer?: { x: number; y: number }) {
    if (pointer && merchPointerRef.current) {
      const dx = pointer.x - merchPointerRef.current.x;
      const dy = pointer.y - merchPointerRef.current.y;
      if (Math.hypot(dx, dy) > 18) return;
    }
    setDetailDoll(doll);
    setDetailMerch(merch ?? null);
  }

  function focusDollFromOverview(doll: UnseenDoll) {
    setSelectedDollId(doll.id);
    setOverviewMode(false);
    setWorldScale(1);
    setArranged(false);
    const focus = focusPanForDoll(doll);
    resetPan(focus.x, focus.y);
  }

  // 混乱（螺旋）→ 整齐（按系列分排）：切换状态，卡片 left/top 由 CSS transition 平滑过渡，再次点击还原
  function toggleArrange() {
    if (!selectedDoll || overviewMode) return;

    const next = !arranged;
    // 排列时把镜头拉回该娃娃中心，确保看清整齐布局
    if (next) resetPan(-selectedDoll.worldX, -selectedDoll.worldY);
    setArranged(next);
  }

  const gateInteractive = phase === 'loading' || phase === 'gallery';

  return (
    <div className={`unseen-page ${phase === 'world' ? '' : 'unseen-page--light'}`}>
      <div
        className={`unseen-gate ${gateInteractive ? '' : 'unseen-gate--hidden'}`}
        ref={gateRef}
        aria-hidden={!gateInteractive}
      >
        {phase === 'loading' ? (
          <p className="unseen-gate__status">(Loading) {progress}%</p>
        ) : loadError ? (
          <p className="unseen-gate__status">{loadError}</p>
        ) : (
          <div className="pvd-catalog" aria-label="Doll collection">
            <aside className="pvd-side">
              <h1 className="pvd-side__title">{currentSeries ?? 'Index'}.</h1>
              {currentSeriesInfo ? (
                <p className="pvd-side__note">
                  {currentSeriesInfo.series} · {currentSeriesInfo.count} products ·{' '}
                  {currentSeriesInfo.minYear === currentSeriesInfo.maxYear
                    ? currentSeriesInfo.minYear
                    : `${currentSeriesInfo.minYear}–${currentSeriesInfo.maxYear}`}
                  {currentSeriesInfo.placeholders
                    ? ` · ${currentSeriesInfo.placeholders} 图片待替换`
                    : ''}
                </p>
              ) : null}
              <nav className="pvd-side__nav" aria-label="Series">
                <span className="pvd-side__label">Series</span>
                {seriesList.map((item, index) => (
                  <button
                    key={item.series}
                    type="button"
                    className={`pvd-side__link ${item.series === currentSeries ? 'is-active' : ''}`}
                    aria-pressed={item.series === currentSeries}
                    onClick={() => selectSeries(item.series)}
                  >
                    {index + 1}.{item.series}
                    <sup>{item.count}</sup>
                  </button>
                ))}
              </nav>
              <nav
                className={`pvd-side__toc ${indexHidden ? 'is-visible' : ''}`}
                aria-label="Products"
                aria-hidden={!indexHidden}
                data-lenis-prevent
              >
                <span className="pvd-side__label">Products</span>
                {visibleLineups.map((lineup) => (
                  <button
                    key={lineup.id}
                    type="button"
                    tabIndex={indexHidden ? 0 : -1}
                    className={`pvd-side__toc-item ${lineup.id === activeLineupId ? 'is-active' : ''}`}
                    onClick={() => scrollToLineup(lineup.id)}
                  >
                    <span className="pvd-side__toc-no">{lineup.seriesIndex.split('-').pop()}</span>
                    <span className="pvd-side__toc-name">{lineup.productNameZh ?? lineup.productName}</span>
                  </button>
                ))}
              </nav>
            </aside>

            <div className="pvd-main">
            <nav className="pvd-index" aria-label="Product index">
              {visibleLineups.map((lineup) => (
                <button
                  key={lineup.id}
                  type="button"
                  className="pvd-index__row"
                  onClick={() => scrollToLineup(lineup.id)}
                >
                  <span className="pvd-index__year">{lineup.year}</span>
                  <span className="pvd-index__name">
                    × {lineup.productNameZh ?? lineup.productName}
                    {lineup.productNameZh ? null : <sup>®</sup>}
                  </span>
                  <span className="pvd-index__tag">
                    {lineup.series} · {lineup.category}
                    {lineup.imagePlaceholder ? ' · 图片待替换' : ''}
                  </span>
                  <span className="pvd-index__arrow" aria-hidden="true">
                    ↓
                  </span>
                </button>
              ))}
            </nav>

            {visibleLineups.map((lineup) => (
              <section
                key={lineup.id}
                id={`pvd-lineup-${lineup.id}`}
                className="pvd-lineup"
                aria-labelledby={`pvd-lineup-title-${lineup.id}`}
              >
                <div className="pvd-lineup__meta">
                  <span>{lineup.seriesIndex}</span>
                  <span>{lineup.category}</span>
                  <span>{lineup.collection}</span>
                  <span>
                    {lineup.line ?? ''} {lineup.year}
                  </span>
                </div>

                <div className="pvd-lineup__body">
                  <div className="pvd-lineup__intro">
                    <div className="pvd-lineup__heading">
                      <h2 id={`pvd-lineup-title-${lineup.id}`} className="pvd-lineup__title">
                        × {lineup.productNameZh ?? lineup.productName}
                        {lineup.productNameZh ? null : <sup>®</sup>}
                      </h2>
                      {lineup.productNameZh ? (
                        <span className="pvd-lineup__name-en">
                          {lineup.nameEn ?? lineup.productName}
                        </span>
                      ) : null}
                    </div>
                    <span className="pvd-lineup__series">+ {lineup.series}</span>
                    <p className="pvd-lineup__desc">{lineup.officialSource}</p>
                    {lineup.imagePlaceholder ? (
                      <p className="pvd-lineup__placeholder">占位图 · 图片待替换</p>
                    ) : null}
                  </div>

                  <div className="pvd-lineup__grid">
                    {lineup.items.map((item) => (
                      <button
                        key={item.member}
                        type="button"
                        className="pvd-lineup__item"
                        onClick={() => enterWorld(item.dollId)}
                      >
                        <span className="pvd-lineup__label">
                          {item.characterName} · {item.member}
                        </span>
                        <span className={`pvd-lineup__media ${item.backSrc ? 'has-back' : ''}`}>
                          {item.src ? (
                            <img
                              className="pvd-lineup__front"
                              src={item.src}
                              alt={`${item.characterName} ${lineup.productName}`}
                              loading="lazy"
                              draggable={false}
                            />
                          ) : null}
                          {item.backSrc ? (
                            <img
                              className="pvd-lineup__back"
                              src={item.backSrc}
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              draggable={false}
                            />
                          ) : null}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            ))}
            </div>
          </div>
        )}
      </div>

      <div
        className={`unseen-world ${phase === 'world' ? 'is-active' : ''}`}
        ref={worldRef}
      >
        <div
          className="unseen-world__stage"
          ref={stageRef}
        >
          {UNSEEN_MONOLITHS.map((mono, i) => (
            <div
              key={i}
              className="unseen-monolith"
              style={{
                left: `calc(50% + ${mono.x}px)`,
                top: `calc(50% + ${mono.y}px)`,
                transform: `translate(-50%, -50%) scale(${mono.scale})`,
              }}
            >
              {UNSEEN_LETTERS.map((ch) => (
                <span key={ch} className="unseen-monolith__char">
                  {ch}
                </span>
              ))}
            </div>
          ))}

          {visibleDolls.map((doll) => (
            <div
              key={doll.id}
              className={`unseen-doll-cluster${arrangedLayout ? ' is-arranged' : ''}`}
              data-doll-id={doll.id}
              style={{
                left: `calc(50% + ${doll.worldX}px)`,
                top: `calc(50% + ${doll.worldY}px)`,
                ['--unseen-merch-w' as string]: arrangedLayout
                  ? `${arrangedLayout.cardW}px`
                  : undefined,
              }}
            >
              {overviewMode ? (
                <button
                  type="button"
                  className="unseen-doll-cluster__title unseen-doll-cluster__title--btn"
                  data-no-drag="strict"
                  onClick={() => focusDollFromOverview(doll)}
                >
                  {doll.characterName}
                </button>
              ) : (
                <button
                  type="button"
                  className={`unseen-doll-cluster__title unseen-doll-cluster__title--btn${
                    arrangedLayout ? '' : ' unseen-doll-cluster__title--float'
                  }`}
                  data-no-drag="strict"
                  style={{
                    ['--float-duration' as string]: '7.4s',
                    ['--float-delay' as string]: `${doll.id.length * 0.06}s`,
                    ...(arrangedLayout ? { top: arrangedLayout.titleY } : null),
                  }}
                  onClick={() => openDollDetail(doll)}
                >
                  {doll.characterName}
                </button>
              )}

              {doll.merch.map((item, index) => {
                const floatDuration = 6.2 + (index % 4) * 0.9;
                const floatDelay = index * 0.55 + doll.id.length * 0.04;
                const arrangedPos = arrangedLayout?.positions[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`unseen-merch ${arranged && !overviewMode ? '' : 'unseen-merch--float'}`}
                    data-doll-id={doll.id}
                    data-merch-index={index}
                    style={{
                      left:
                        arranged && !overviewMode
                          ? arrangedPos?.x ?? item.gridX ?? item.x ?? 0
                          : item.x,
                      top:
                        arranged && !overviewMode
                          ? arrangedPos?.y ?? item.gridY ?? item.y ?? 0
                          : item.y,
                      transitionDelay: arranged ? `${index * 0.04}s` : '0s',
                      ['--float-duration' as string]: `${floatDuration}s`,
                      ['--float-delay' as string]: `${floatDelay}s`,
                    }}
                    onPointerDown={(event) => {
                      merchPointerRef.current = { x: event.clientX, y: event.clientY };
                    }}
                    onClick={(event) =>
                      openDollDetail(doll, item, { x: event.clientX, y: event.clientY })
                    }
                  >
                    <img src={item.src} alt={item.label} draggable={false} />
                    <span className="unseen-merch__label">{item.label}</span>
                    {item.line ? (
                      <span
                        className={`unseen-merch__line unseen-merch__line--${item.line.toLowerCase()}`}
                      >
                        {item.line === 'KR' ? '韩版' : item.line === 'JP' ? '日版' : 'SEGA'}
                      </span>
                    ) : null}
                    {item.size ? (
                      <span className="unseen-merch__size">{item.size}</span>
                    ) : null}
                    {item.model ? (
                      <span className="unseen-merch__model">{item.model}</span>
                    ) : null}
                  </button>
                );
              })}

              {arrangedLayout
                ? arrangedLayout.labels.map((g) => (
                    <span
                      key={g.line}
                      className={`unseen-line-label unseen-line-label--${g.line.toLowerCase()}`}
                      style={{ left: g.x, top: g.y }}
                    >
                      {g.line === 'KR' ? '韩版' : g.line === 'JP' ? '日版' : 'SEGA'}
                    </span>
                  ))
                : null}
            </div>
          ))}
        </div>
      </div>

      {phase === 'world' ? (
        <button
          type="button"
          className="unseen-back-btn unseen-back-btn--solo"
          onClick={backToGallery}
        >
          ← Gallery
        </button>
      ) : null}

      {phase === 'world' ? (
        <button
          type="button"
          className={`unseen-overview-btn ${overviewMode ? 'is-active' : ''}`}
          onClick={toggleOverview}
        >
          {overviewMode ? 'Focus' : 'All Dolls'}
        </button>
      ) : null}

      {phase === 'world' && !overviewMode ? (
        <button
          type="button"
          className={`unseen-arrange-btn ${arranged ? 'is-active' : ''}`}
          onClick={toggleArrange}
        >
          {arranged ? '打散' : '按系列排列'}
        </button>
      ) : null}

      {phase === 'world' && !overviewMode ? (
        arrangedLayout?.overflows ? (
          <p className="unseen-hint unseen-hint--scroll">
            <span aria-hidden="true">↓</span>
            向下滑动查看更多
          </p>
        ) : (
          <>
            <p className="unseen-hint">Drag to explore merchandise</p>
            <p className="unseen-hint unseen-hint--hold">Tap item for details</p>
          </>
        )
      ) : null}

      {phase === 'world' && overviewMode ? (
        <p className="unseen-hint">Overview — tap a doll to focus</p>
      ) : null}

      {phase === 'world' ? (
        <span className="unseen-copy">©2026</span>
      ) : null}

      {phase === 'world' && detailDoll ? (
        <div
          className="unseen-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unseen-modal-title"
          onClick={() => {
            setDetailDoll(null);
            setDetailMerch(null);
          }}
        >
          <div
            className="unseen-modal__panel"
            data-no-drag
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="unseen-modal__close"
              onClick={() => {
                setDetailDoll(null);
                setDetailMerch(null);
              }}
              aria-label="Close"
            >
              ×
            </button>
            <img
              className="unseen-modal__img"
              src={detailMerch ? detailMerch.src : detailDoll.src}
              alt={
                detailMerch
                  ? `${detailDoll.characterName} ${detailMerch.productName}`
                  : `${detailDoll.name} ${detailDoll.series}`
              }
            />
            <h2 id="unseen-modal-title" className="unseen-modal__title">
              {detailMerch
                ? `${detailDoll.characterName} · ${detailMerch.productName}`
                : `${detailDoll.characterName} · ${detailDoll.series}`}
            </h2>
            {detailMerch ? (
              <dl className="unseen-modal__meta">
                {detailMerch.line ? (
                  <div>
                    <dt>Line</dt>
                    <dd>
                      {detailMerch.line === 'KR'
                        ? '韩版'
                        : detailMerch.line === 'JP'
                          ? '日版'
                          : 'SEGA'}
                    </dd>
                  </div>
                ) : null}
                {detailMerch.size ? (
                  <div>
                    <dt>Size</dt>
                    <dd>{detailMerch.size}</dd>
                  </div>
                ) : null}
                {detailMerch.model ? (
                  <div>
                    <dt>Model</dt>
                    <dd>{detailMerch.model}</dd>
                  </div>
                ) : null}
                {detailMerch.jan ? (
                  <div>
                    <dt>JAN</dt>
                    <dd>{detailMerch.jan}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Year</dt>
                  <dd>{detailMerch.year}</dd>
                </div>
                <div>
                  <dt>Series</dt>
                  <dd>{detailMerch.collection}</dd>
                </div>
                {detailMerch.release ? (
                  <div>
                    <dt>Release</dt>
                    <dd>{detailMerch.release}</dd>
                  </div>
                ) : null}
              </dl>
            ) : (
              <dl className="unseen-modal__meta">
                <div>
                  <dt>Member</dt>
                  <dd>{detailDoll.name}</dd>
                </div>
                <div>
                  <dt>Character</dt>
                  <dd>{detailDoll.characterName}</dd>
                </div>
                <div>
                  <dt>Collection</dt>
                  <dd>{detailDoll.collection}</dd>
                </div>
                <div>
                  <dt>Year</dt>
                  <dd>{detailDoll.year}</dd>
                </div>
                <div>
                  <dt>Product</dt>
                  <dd>{detailDoll.productName}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{detailDoll.status}</dd>
                </div>
              </dl>
            )}
            <p className="unseen-modal__source">
              {detailMerch ? detailMerch.collection : detailDoll.officialSource}
            </p>
            {!detailMerch ? (
              <p className="unseen-modal__desc">{detailDoll.description}</p>
            ) : null}

            <button
              type="button"
              className="unseen-modal__action-btn"
              onClick={() => {
                const doll = detailDoll;
                setDetailDoll(null);
                setDetailMerch(null);
                focusDollFromOverview(doll);
              }}
            >
              定位视角 Focus on Doll →
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
