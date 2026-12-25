import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import './App.css'
import { type Coordinates, type bsc5Type, type starStatusType } from './types'
import bsc5Data from "./assets/data/bsc5.json";
import StarDataDisplayer from './StarDataDisplayer';
import UserRegion from './UserRegion';
import Footer from './Footer';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MathUtils } from 'three';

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
      {currentStarIndex !== null && location && (
        <StarDataDisplayer 
          chosenStar = {bsc5.data[currentStarIndex]} 
          risingTime = {risingTime} 
          settingTime = {settingTime} 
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

  useEffect(() => {
    if (!location || currentStarIndex === null) return;

    const timer = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [currentStarIndex, location]);

  const { starStatus, LST, risingTime, settingTime } = useMemo(() => {
    let starStatus: starStatusType = null;
    let LST = 0;
    let risingTime = 0;
    let settingTime = 0;

    if (!location || currentStarIndex === null) {
      return { starStatus, LST, risingTime, settingTime };
    }

    const chosenStar = bsc5.data[currentStarIndex];
    const date = new Date(currentTime);
    let year = date.getUTCFullYear()
    let month = date.getUTCMonth() + 1;
    const day = date.getUTCDate();
    const hour = date.getUTCHours();
    const minute = date.getUTCMinutes();
    const second = date.getUTCSeconds();
    const millisecond = date.getUTCMilliseconds();
    if (month <= 2) {
      year--;
      month += 12;
    }
    const A = Math.floor(year / 100);
    const B = 2 - A + Math.floor(A / 4);

    const JD =
      Math.floor(365.25 * (year + 4716)) +
      Math.floor(30.6001 * (month + 1)) +
      day + B - 1524.5 + (
        hour + minute / 60 +
        second / 3600 +
        millisecond / 3600000
      )
      / 24;

    const T = (JD - 2451545.0) / 36525;
    let GMST: number =
      280.46061837 +
      360.98564736629 * (JD - 2451545.0) +
      0.000387933 * T * T -
      (T * T * T) / 38710000;

    GMST = ((GMST % 360) + 360) % 360;
    // Local Mean Sidereal Time
    LST = ((GMST + location!.longitude) % 360 + 360) % 360;

    /*  // Convert degrees to sidereal time
    const totalSeconds = LST * 240;

    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60; */
    const declination = chosenStar[3];
    const rightAscension = chosenStar[2];
    const cosHourAngle = -Math.tan(MathUtils.degToRad(location.latitude)) * Math.tan(MathUtils.degToRad(declination));
    if (cosHourAngle > 1) {
      starStatus = 'always-set'
    } else if (cosHourAngle < -1) {
      starStatus = 'always-risen'
    } else {
      starStatus = 'rises-and-sets'
    }
    const hourAngle = MathUtils.radToDeg(Math.acos(cosHourAngle));
    const risingTimeLST = ((rightAscension - hourAngle) % 360 + 360) % 360;
    const settingTimeLST = ((rightAscension + hourAngle) % 360 + 360) % 360;
    const earthSiderealAngularVelocity = 360.98564736629 / 86400000
    risingTime = currentTime + ((((risingTimeLST - LST) % 360) + 360) % 360) / earthSiderealAngularVelocity;
    settingTime = currentTime + ((((settingTimeLST - LST) % 360) + 360) % 360) / earthSiderealAngularVelocity;
    return { starStatus, LST, risingTime, settingTime };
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
