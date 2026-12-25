import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { type Coordinates, type Star, type StarCatalogue, type starStatusType } from './types'
import bsc5Data from "./assets/data/bsc5.json";
import StarDataDisplayer from './StarDataDisplayer';
import UserRegion from './UserRegion';
import Footer from './Footer';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { calculateRiseSetTimes } from './astronomy';
import tzlookup from 'tz-lookup';

const Scene = lazy(() => import('./Scene'));
const About = lazy(() => import('./pages/About'));

type Bsc5Row = [number, string | null, number, number, number, string | null, number, string | null];

const starCatalogue: StarCatalogue = {
  stars: (bsc5Data.data as Bsc5Row[]).map(([
    hrNumber,
    alternativeName,
    rightAscension,
    declination,
    visualMagnitude,
    multiple,
    spectralClass,
    name
  ]): Star => ({
    hrNumber,
    alternativeName,
    rightAscension,
    declination,
    visualMagnitude,
    multiple,
    spectralClass,
    name
  }))
};

function HomePage({
  setCurrentStarIndex, 
  setLocation, 
  starCatalogue,
  currentStarIndex, 
  starDistance, 
  LST, 
  risingTime, 
  settingTime, 
  timeZone,
  starStatus, 
  location
}: {
  setCurrentStarIndex: React.Dispatch<React.SetStateAction<number | null>>, 
  setLocation: React.Dispatch<React.SetStateAction<Coordinates | null>>, 
  starCatalogue: StarCatalogue,
  currentStarIndex: number | null, 
  starDistance: number, 
  LST: number, 
  risingTime: number, 
  settingTime: number, 
  timeZone: string | null,
  starStatus: starStatusType, 
  location: Coordinates | null
}) {
  return (
    <section id="main">
      <UserRegion starCatalogue={starCatalogue} setCurrentStarIndex={setCurrentStarIndex} setLocation={setLocation}/>
      <Suspense fallback={
        <div className="scene-loading">
          <div className="earth-model-status" role="status">
            <span className="earth-loading-spinner" aria-hidden="true" />
            Loading Earth scene...
          </div>
        </div>
      }>
        <Scene
          location={location}
          chosenStar={currentStarIndex !== null ? starCatalogue.stars[currentStarIndex] : null}
          starDistance={starDistance}
          LST = {LST}
        />
      </Suspense>
      {currentStarIndex !== null && location && timeZone && (
        <StarDataDisplayer 
          chosenStar={starCatalogue.stars[currentStarIndex]}
          risingTime = {risingTime} 
          settingTime = {settingTime} 
          timeZone={timeZone}
          starStatus = {starStatus}
        />
      )}
      <Footer />
    </section>
  )
}

function App() {
  const starDistance = 4
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [currentStarIndex, setCurrentStarIndex] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  const timeZone = useMemo(
    () => location ? tzlookup(location.latitude, location.longitude) : null,
    [location]
  );

  useEffect(() => {
    if (!location || currentStarIndex === null) return;

    const timer = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [currentStarIndex, location]);

  const { starStatus, LST, risingTime, settingTime } = useMemo(() => {
    if (!location || currentStarIndex === null) {
      return { starStatus: null, LST: 0, risingTime: 0, settingTime: 0 };
    }

    const chosenStar = starCatalogue.stars[currentStarIndex];
    return calculateRiseSetTimes(currentTime, location, chosenStar.rightAscension, chosenStar.declination);
  }, [currentTime, currentStarIndex, location]);

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/*" element={<HomePage 
            setCurrentStarIndex = {setCurrentStarIndex} 
            setLocation={setLocation} 
            starCatalogue={starCatalogue}
            currentStarIndex={currentStarIndex}
            starDistance ={starDistance}
            LST={LST}
            risingTime = {risingTime}
            settingTime = {settingTime}
            timeZone={timeZone}
            starStatus = {starStatus}
            location={location}
          />} />
          <Route path = "/about" element={<Suspense fallback={null}><About /></Suspense>} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
