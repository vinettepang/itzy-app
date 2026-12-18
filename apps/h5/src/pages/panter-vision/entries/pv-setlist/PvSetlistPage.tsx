import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useScrollDamping } from '@/hooks/useScrollDamping';
import { cheerHref, songHasCheer, TOURS, tourById } from './setlistData';
import './pv-setlist.css';

const NAV = [
  { to: '/home-page', label: 'Home' },
  { to: '/pv/schedules', label: 'Architecture' },
  { to: '/panter-vision', label: 'Lola', center: true },
  { to: '/pv/dolls', label: 'Landscape' },
  { to: '/pv/works', label: 'Work' },
] as const;

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function memberCell(member: string) {
  return <span className={`pvs-member${member ? '' : ' is-empty'}`}>{member || '—'}</span>;
}

export default function PvSetlistPage() {
  useScrollDamping();
  const [params, setParams] = useSearchParams();
  const tour = tourById(params.get('tour'));

  useEffect(() => {
    document.title = `${tour.theme} · ITZY Setlist`;
    const html = document.documentElement;
    const body = document.body;
    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyBg: body.style.background,
    };
    html.style.overflow = '';
    body.style.overflow = 'auto';
    body.style.background = '#fff';
    return () => {
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      body.style.background = prev.bodyBg;
    };
  }, [tour.theme]);

  const cheerCount = useMemo(
    () => tour.songs.filter((s) => songHasCheer(s.title)).length,
    [tour],
  );

  const selectTour = (id: string) => {
    setParams(id === 'tunnel-vision' ? {} : { tour: id }, { replace: true });
  };

  return (
    <div className="pvs">
      <div className="pvs-shell">
        <header className="pvs-nav">
          {NAV.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={`pvs-nav__link default-link${'center' in item && item.center ? ' is-logo' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </header>

        <div className="pvs-body">
          <h1 className="pvs-title">
            {tour.theme}
            <sup>{tour.yearLabel}</sup>
          </h1>

          <nav className="pvs-tours" aria-label="World tours">
            {TOURS.map((t, i) => (
              <span key={t.id}>
                {i > 0 ? <span className="pvs-slash">/</span> : null}
                <button
                  type="button"
                  className={t.id === tour.id ? 'is-on' : undefined}
                  onClick={() => selectTour(t.id)}
                  aria-current={t.id === tour.id ? 'page' : undefined}
                >
                  {pad(t.n)} {t.theme}
                </button>
              </span>
            ))}
          </nav>

          <div className="pvs-grid">
            <aside className="pvs-media">
              <figure className="pvs-figure">
                <img key={tour.poster} src={tour.poster} alt={`${tour.theme} world tour poster`} />
                <figcaption>
                  <span>Itzy</span>
                  <span className="pvs-slash">/</span>
                  <span>{tour.ordinal} tour</span>
                  <span className="pvs-slash">/</span>
                  <span>Setlist</span>
                </figcaption>
              </figure>
              <dl className="pvs-meta">
                <div>
                  <dt>{pad(tour.songs.length)}</dt>
                  <dd>
                    {tour.theme}
                    <br />
                    {tour.ordinal} World Tour · {tour.period}
                  </dd>
                </div>
                <div>
                  <dt>{pad(cheerCount)}</dt>
                  <dd>
                    Songs with fanchant
                    <br />
                    {cheerCount > 0 ? (
                      <Link className="default-link" to="/pv/cheer/tunnel-vision">
                        Open cheer guides
                      </Link>
                    ) : (
                      'No cheer guides for this tour yet'
                    )}
                  </dd>
                </div>
              </dl>
            </aside>

            <section className="pvs-table" aria-label={`${tour.theme} setlist`}>
              <div className="pvs-table__head" aria-hidden>
                <span>No.</span>
                <span>Article</span>
                <span>Solo</span>
                <span>Cover</span>
                <span>Place</span>
                <span>Year</span>
              </div>
              {tour.songs.map((song, i) => {
                const n = i + 1;
                const linked = songHasCheer(song.title);
                const solo = song.place === 'SOLO' ? (song.member ?? '') : '';
                const cover = song.place === 'COVER' ? (song.member ?? '') : '';
                const inner = (
                  <>
                    <span className="pvs-no">{pad(n)}</span>
                    <span className="pvs-song">
                      <span className={linked ? 'is-link' : undefined}>{song.title}</span>
                    </span>
                    {memberCell(solo)}
                    {memberCell(cover)}
                    <span className="pvs-place">{song.place}</span>
                    <span className="pvs-year">{song.year}</span>
                  </>
                );
                return linked ? (
                  <Link key={`${tour.id}-${song.title}-${n}`} className="pvs-row default-link" to={cheerHref(song.title)}>
                    {inner}
                  </Link>
                ) : (
                  <div key={`${tour.id}-${song.title}-${n}`} className="pvs-row">
                    {inner}
                  </div>
                );
              })}
            </section>
          </div>
        </div>

        <footer className="pvs-foot">
          <p>Lcla Studio</p>
          <p>Oslo, Medellin, CA +1 (323) 633-3458</p>
          <p>
            <a className="default-link" href="mailto:info@lclastudio.com">
              Info@lclastudio.com
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
