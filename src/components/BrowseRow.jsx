import { memo, useEffect, useState } from "react";
import { imgUrl, tmdbFetch } from "../utils/api";

/**
 * Fills in what a row item lacks for landscape tiles and the billboard.
 * History entries (Continue Watching) only store the poster, so the
 * backdrop and overview come from the details endpoint (tmdbFetch caches).
 */
export function useItemDetails(item, apiKey) {
  const [details, setDetails] = useState(null);
  const complete = !!(item?.backdrop_path && item?.overview);
  useEffect(() => {
    setDetails(null);
    if (!item || complete || !apiKey) return;
    let alive = true;
    const type = item.media_type === "tv" ? "tv" : "movie";
    tmdbFetch(`/${type}/${item.id}`, apiKey)
      .then((d) => {
        if (alive && d) setDetails(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id, item?.media_type, complete, apiKey]);
  if (!item || !details) return item;
  return {
    ...item,
    backdrop_path: item.backdrop_path || details.backdrop_path,
    overview: item.overview || details.overview,
    vote_average: item.vote_average ?? details.vote_average,
    release_date: item.release_date || details.release_date,
    first_air_date: item.first_air_date || details.first_air_date,
  };
}

const BrowseTile = memo(function BrowseTile({
  item,
  apiKey,
  progress,
  subtitle,
  restricted,
  onSelect,
  onFeature,
}) {
  const full = useItemDetails(item, apiKey);
  const art =
    imgUrl(full.backdrop_path, "w780") || imgUrl(full.poster_path, "w500");
  return (
    <button
      type="button"
      className={`browse-tile${restricted ? " browse-tile--restricted" : ""}`}
      onClick={() => onSelect(item)}
      onFocus={(e) => {
        onFeature?.(full);
        // Snap the focused row up under the billboard. Deferred so it runs
        // after the D-pad nav's own scrollIntoView on the tile.
        const row = e.currentTarget.closest(".browse-row");
        setTimeout(() => row?.scrollIntoView({ block: "start", behavior: "smooth" }), 0);
      }}
      onMouseEnter={() => onFeature?.(full)}
    >
      {art && <img className="browse-tile__art" src={art} alt="" loading="lazy" />}
      <div className="browse-tile__label">
        <span className="browse-tile__title">{item.title || item.name}</span>
        {subtitle && <span className="browse-tile__sub">{subtitle}</span>}
      </div>
      {progress > 0 && (
        <div className="browse-tile__progress">
          <div style={{ width: `${Math.min(progress, 100)}%` }} />
        </div>
      )}
    </button>
  );
});

/** One Netflix-style row: a title over a sideways-scrolling strip of tiles. */
export default function BrowseRow({
  title,
  items,
  apiKey,
  onSelect,
  onFeature,
  progressFor,
  subtitleFor,
  restrictedFor,
}) {
  if (!items || items.length === 0) return null;
  return (
    <section className="browse-row">
      <h2 className="browse-row__title">{title}</h2>
      <div className="browse-row__track">
        {items.map((item) => (
          <BrowseTile
            key={`${item.media_type}_${item.id}_${item.season ?? ""}_${item.episode ?? ""}`}
            item={item}
            apiKey={apiKey}
            progress={progressFor?.(item) || 0}
            subtitle={subtitleFor?.(item)}
            restricted={restrictedFor?.(item)}
            onSelect={onSelect}
            onFeature={onFeature}
          />
        ))}
      </div>
    </section>
  );
}
