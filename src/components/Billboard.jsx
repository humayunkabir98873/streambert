import { useEffect, useRef, useState } from "react";
import { PlayIcon, StarIcon } from "./Icons";
import { imgUrl } from "../utils/api";

/**
 * Pinned banner at the top of the rows view, showing whichever title is
 * focused below it. The buttons only show (and only take D-pad focus) while
 * the page is scrolled to the top, so Up from a lower row goes to the row
 * above instead of jumping to them.
 */
export default function Billboard({ item, onSelect }) {
  const ref = useRef(null);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const scroller = ref.current?.closest(".main");
    if (!scroller) return;
    const update = () => setAtTop(scroller.scrollTop < 24);
    scroller.addEventListener("scroll", update, { passive: true });
    update();
    return () => scroller.removeEventListener("scroll", update);
  }, []);

  if (!item) return null;
  const isTV = item.media_type === "tv";
  const year = (item.release_date || item.first_air_date || "").slice(0, 4);
  const art = imgUrl(item.backdrop_path, "w1280");

  return (
    <div className="billboard" ref={ref}>
      <div
        key={`${item.media_type}_${item.id}`}
        className="billboard__art"
        style={art ? { backgroundImage: `url(${art})` } : undefined}
      />
      <div className="billboard__shade" />
      <div className="billboard__content">
        <div className="billboard__type">{isTV ? "Series" : "Film"}</div>
        <h1 className="billboard__title">{item.title || item.name}</h1>
        <div className="billboard__meta">
          {item.vote_average > 0 && (
            <span className="billboard__rating">
              <StarIcon /> {item.vote_average.toFixed(1)}
            </span>
          )}
          {year && <span>{year}</span>}
        </div>
        {item.overview && <p className="billboard__overview">{item.overview}</p>}
        <div
          className={`billboard__actions${atTop ? "" : " billboard__actions--hidden"}`}
          data-gamepad-ignore={atTop ? undefined : ""}
        >
          <button className="btn billboard__play" onClick={() => onSelect(item)}>
            <PlayIcon /> Play
          </button>
          <button className="btn billboard__info" onClick={() => onSelect(item)}>
            More Info
          </button>
        </div>
      </div>
    </div>
  );
}
