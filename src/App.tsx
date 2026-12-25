import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import './App.css'
import { type Coordinates, type bsc5Type, type starStatusType } from './types'
import bsc5Data from "./assets/data/bsc5.json";
import StarDataDisplayer from './StarDataDisplayer';
import UserRegion from './UserRegion';
import Footer from './Footer';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { calculateRiseSetTimes } from './astronomy';
import tzlookup from 'tz-lookup';

const Scene = lazy(() => import('./Scene'));
const About = lazy(() => import('./pages/About'));

const bsc5: bsc5Type = bsc5Data as bsc5Type;

function HomePage({
  setCurrentStarIndex, 
  setLocation, 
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
      <UserRegion bsc5 = {bsc5} setCurrentStarIndex = {setCurrentStarIndex} setLocation = {setLocation}/>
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
          chosenStar = {currentStarIndex !== null ? bsc5.data[currentStarIndex] : null}
          starDistance={starDistance}
          LST = {LST}
        />
      </Suspense>
      {currentStarIndex !== null && location && timeZone && (
        <StarDataDisplayer 
          chosenStar = {bsc5.data[currentStarIndex]} 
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

    const chosenStar = bsc5.data[currentStarIndex];
    return calculateRiseSetTimes(currentTime, location, chosenStar[2], chosenStar[3]);
  }, [currentTime, currentStarIndex, location]);

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/*" element={<HomePage 
            setCurrentStarIndex = {setCurrentStarIndex} 
            setLocation={setLocation} 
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
