import { Composition, Still } from 'remotion'
import { Poster, POSTER_W, POSTER_H } from './posters/Posters'
import { POSTER_KEYS } from './posters/copy.mjs'
import { BannaiAd, calculateMetadata } from './BannaiAd'
import { LANGUAGES } from './copy.mjs'
import { FPS } from './theme'
import { SeoAd, calculateSeoMetadata, SEO_TOTAL_FRAMES } from './seo/SeoAd'
import { FilmAd, calculateFilmMetadata, FILM_TOTAL_FRAMES } from './film/FilmAd'
import { AppAd, appAdFrames, calculateAppAdMetadata } from './app/AppAd'
import { AppPoster } from './app/AppPoster'
import appExample from './app/example.json'
import { ListingVideo, calculateListingMetadata } from './listing/ListingVideo'
import { StoryVideo, calculateStoryMetadata } from './story/StoryVideo'
import { VersusVideo, calculateVersusMetadata } from './story/VersusVideo'
import listingExample from '../public/apps/app-2/listing-ar.json'

// One standalone app's ad and posters, driven by --props (salla-standalone skill).
const APP_FORMATS = [
  { id: '4x5', width: 1080, height: 1350 },
  { id: '9x16', width: 1080, height: 1920 },
  { id: '16x9', width: 1920, height: 1080 },
]

export const RemotionRoot = () => (
  <>
    {LANGUAGES.map((lang) => (
      <Composition
        key={lang}
        id={`BannaiAd-${lang}`}
        component={BannaiAd}
        defaultProps={{ lang, sceneFrames: [130, 150, 130, 165, 115], available: {} }}
        calculateMetadata={calculateMetadata}
        fps={FPS}
        width={1080}
        height={1350}
        durationInFrames={642}
      />
    ))}
    {LANGUAGES.map((lang) => (
      <Composition
        key={`seo-${lang}`}
        id={`SeoStudio-${lang}`}
        component={SeoAd}
        defaultProps={{ lang, available: {} }}
        calculateMetadata={calculateSeoMetadata}
        fps={FPS}
        width={1080}
        height={1350}
        durationInFrames={SEO_TOTAL_FRAMES}
      />
    ))}
    {LANGUAGES.map((lang) => (
      <Composition
        key={`film-${lang}`}
        id={`BannaiFilm-${lang}`}
        component={FilmAd}
        defaultProps={{ lang, available: {} }}
        calculateMetadata={calculateFilmMetadata}
        fps={FPS}
        width={1920}
        height={1080}
        durationInFrames={FILM_TOTAL_FRAMES}
      />
    ))}
    {[
      { format: 'reel', width: 1080, height: 1920 },
      { format: 'full', width: 1920, height: 1080 },
    ].map((f) => (
      <Composition
        key={f.format}
        id={`Listing-${f.format}`}
        component={ListingVideo}
        defaultProps={{ ...listingExample, format: f.format, voice: null }}
        calculateMetadata={calculateListingMetadata}
        fps={FPS}
        width={f.width}
        height={f.height}
        durationInFrames={FPS}
      />
    ))}
    <Composition
      id="Story-full"
      component={StoryVideo}
      defaultProps={{ ...listingExample, voice: [], story: { chips: [], vo: [] } }}
      calculateMetadata={calculateStoryMetadata}
      fps={FPS}
      width={1920}
      height={1080}
      durationInFrames={FPS}
    />
    <Composition
      id="Versus-full"
      component={VersusVideo}
      defaultProps={{ ...listingExample, voice: [], scenes: [], names: {} }}
      calculateMetadata={calculateVersusMetadata}
      fps={FPS}
      width={1920}
      height={1080}
      durationInFrames={FPS}
    />
    {APP_FORMATS.map((f) => (
      <Composition
        key={`app-${f.id}`}
        id={`AppAd-${f.id}`}
        component={AppAd}
        defaultProps={{ ...appExample, available: {} }}
        calculateMetadata={calculateAppAdMetadata}
        fps={FPS}
        width={f.width}
        height={f.height}
        durationInFrames={appAdFrames(appExample)}
      />
    ))}
    {APP_FORMATS.map((f) => (
      <Still
        key={`app-poster-${f.id}`}
        id={`AppPoster-${f.id}`}
        component={AppPoster}
        defaultProps={{ ...appExample, poster: 0 }}
        width={f.width}
        height={f.height}
      />
    ))}
  {LANGUAGES.flatMap((lang) =>
      POSTER_KEYS.map((poster) => (
        <Still
          key={`poster-${poster}-${lang}`}
          id={`Poster-${poster}-${lang}`}
          component={Poster}
          defaultProps={{ lang, poster }}
          width={POSTER_W}
          height={POSTER_H}
        />
      )),
    )}
  </>
)
