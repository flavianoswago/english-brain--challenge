"use client";

import { useState } from "react";
import Link from "next/link";

export default function MapExplorer() {
  const [place, setPlace] = useState("Nairobi, Kenya");
  const [search, setSearch] = useState("Nairobi, Kenya");
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(search)}&output=embed`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(search)}`;

  function handleSubmit(event) {
    event.preventDefault();
    const nextPlace = place.trim();
    if (nextPlace) setSearch(nextPlace);
  }

  return (
    <main className="map-page">
      <header className="map-header">
        <Link href="/" className="map-brand">English Brain Challenge</Link>
        <nav aria-label="Main navigation"><Link href="/lessons">Lessons</Link><Link href="/quizzes">Quizzes</Link></nav>
      </header>
      <section className="map-shell">
        <div className="map-intro">
          <span className="map-kicker">ENGLISH IN THE REAL WORLD</span>
          <h1>Explore a place.<br /><em>Find the words.</em></h1>
          <p>Choose somewhere on the map, look closely, and turn what you notice into a clear English description.</p>
        </div>
        <form className="map-search" onSubmit={handleSubmit}>
          <label htmlFor="map-place">Where would you like to explore?</label>
          <div><input id="map-place" value={place} onChange={(event) => setPlace(event.target.value)} placeholder="Try Mombasa, Kenya" /><button type="submit">Explore map <span aria-hidden="true">↗</span></button></div>
        </form>
        <div className="map-frame-wrap">
          <iframe key={search} title={`Google Map showing ${search}`} src={embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        </div>
        <a className="map-open-link" href={googleMapsUrl} target="_blank" rel="noreferrer">Open {search} in Google Maps ↗</a>
        <section className="map-challenge" aria-labelledby="map-challenge-title">
          <div className="map-challenge-number">YOUR MINI CHALLENGE</div>
          <h2 id="map-challenge-title">Describe what you discover</h2>
          <p>Write three sentences about this place. Use at least two of these words:</p>
          <div className="map-word-list"><span>busy</span><span>near</span><span>quiet</span><span>surrounded by</span></div>
          <label htmlFor="map-description">My description</label>
          <textarea id="map-description" rows="4" placeholder="This place is… It is near… I can see…" />
          <small>Tip: use a capital letter to start each sentence and a full stop to finish it.</small>
        </section>
      </section>
    </main>
  );
}
