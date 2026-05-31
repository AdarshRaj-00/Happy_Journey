import React, { useEffect, useMemo, useState } from "react";

const fallbackPhotos = {
  hotels: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=900",
  restaurants: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=900",
  attractions: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?q=80&w=900",
  place: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?q=80&w=900"
};

function getSearchTerms(place, category, city) {
  const tags = place?.tags || {};
  const name = tags.name || "";
  const wikipediaTitle = tags.wikipedia?.split(":").slice(1).join(":");
  const wikidata = tags.wikidata || "";
  const commons = tags.wikimedia_commons || "";

  return [
    commons,
    wikipediaTitle,
    wikidata,
    `${name} ${city || ""}`,
    `${name} ${category}`
  ].filter(Boolean);
}

function buildCommonsUrl(searchTerm) {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    generator: "search",
    gsrnamespace: "6",
    gsrlimit: "1",
    gsrsearch: searchTerm,
    prop: "imageinfo",
    iiprop: "url|mime",
    iiurlwidth: "900"
  });

  return `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
}

async function fetchCommonsPhoto(searchTerm) {
  const response = await fetch(buildCommonsUrl(searchTerm));
  const data = await response.json();
  const pages = Object.values(data.query?.pages || {});
  const image = pages[0]?.imageinfo?.[0];

  if (!image || !image.mime?.startsWith("image/")) {
    return null;
  }

  return image.thumburl || image.url;
}

function PlacePhoto({
  place,
  category = "place",
  city = "",
  className = "place-photo"
}) {
  const [photoUrl, setPhotoUrl] = useState("");
  const [failed, setFailed] = useState(false);
  const fallback = fallbackPhotos[category] || fallbackPhotos.place;

  const searchTerms = useMemo(
    () => getSearchTerms(place, category, city),
    [place, category, city]
  );

  useEffect(() => {
    let cancelled = false;

    const loadPhoto = async () => {
      setFailed(false);
      setPhotoUrl("");

      for (const term of searchTerms) {
        try {
          const nextPhoto = await fetchCommonsPhoto(term);

          if (nextPhoto && !cancelled) {
            setPhotoUrl(nextPhoto);
            return;
          }
        } catch (err) {
          console.log(err);
        }
      }

      if (!cancelled) {
        setFailed(true);
      }
    };

    loadPhoto();

    return () => {
      cancelled = true;
    };
  }, [searchTerms]);

  return (
    <div className={`${className}-wrap`}>
      <img
        className={className}
        src={photoUrl || fallback}
        alt={place?.tags?.name || category}
        loading="lazy"
        onError={() => setFailed(true)}
      />
      {failed && (
        <span className="photo-source-note">
          Exact public photo unavailable
        </span>
      )}
    </div>
  );
}

export default PlacePhoto;
