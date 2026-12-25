import { type boxValuesType, type citiesType, type bsc5Type, type Coordinates } from './types'
import { useRef, useState } from 'react'
import cities from "./assets/data/cities.json";

const citiesList: citiesType = cities as citiesType;

function normalizeCityName(name: string) {
    return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ").toLowerCase()
}

function UserRegion({bsc5, setCurrentStarIndex, setLocation}: {
    bsc5: bsc5Type,
    setCurrentStarIndex: React.Dispatch<React.SetStateAction<number | null>>,
    setLocation: React.Dispatch<React.SetStateAction<Coordinates | null>>
}) {
    const userRegion = useRef<HTMLDivElement>(null);
    const [boxValues, setBoxValues] = useState<boxValuesType>({
        cityBox: "", latitudeBox: "", longitudeBox: "", starBox: ""
    });
    const [validationMessage, setValidationMessage] = useState("");

    function handleCityChange(typedContent: string) {
        const normalizedName = normalizeCityName(typedContent);
        const exactMatch = citiesList.find((row) => normalizeCityName(row[0]) === normalizedName);
        const prefixMatches = normalizedName
            ? citiesList.filter((row) => normalizeCityName(row[0]).startsWith(normalizedName))
            : [];
        const selectedCity = exactMatch ?? (prefixMatches.length === 1 ? prefixMatches[0] : undefined);

        setBoxValues((prev) => ({
            ...prev,
            cityBox: typedContent,
            longitudeBox: selectedCity ? selectedCity[2].toString() : "",
            latitudeBox: selectedCity ? selectedCity[1].toString() : ""
        }));
        setValidationMessage("");
    }

    function handleLocationButtonClick() {
        if (!navigator.geolocation) {
            setValidationMessage("Geolocation is not supported by this browser.");
            return;
        }

        navigator.geolocation.getCurrentPosition((position) => {
            const latitude = Number(position.coords.latitude.toFixed(5));
            const longitude = Number(position.coords.longitude.toFixed(5));
            setLocation({ latitude, longitude });
            setBoxValues((prev) => ({
                ...prev,
                cityBox: "",
                latitudeBox: latitude.toString(),
                longitudeBox: longitude.toString()
            }));
            setValidationMessage("");
        }, (error) => {
            if (error.code === error.PERMISSION_DENIED) {
                setValidationMessage("Location access was denied. Allow location access in your browser settings or enter coordinates.");
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                setValidationMessage("Your location is currently unavailable. Enter coordinates or try again.");
            } else if (error.code === error.TIMEOUT) {
                setValidationMessage("Finding your location timed out. Please try again.");
            } else {
                setValidationMessage("Unable to detect your location. Enter coordinates or try again.");
            }
        });
    }

    const handleGoButtonClick = () => {
        const latitudeText = boxValues.latitudeBox.trim();
        const longitudeText = boxValues.longitudeBox.trim();
        const starText = boxValues.starBox.trim();

        if (!latitudeText || !Number.isFinite(Number(latitudeText)) || Number(latitudeText) < -90 || Number(latitudeText) > 90) {
            setValidationMessage("Enter a valid latitude between -90 and 90.");
            return;
        }
        if (!longitudeText || !Number.isFinite(Number(longitudeText)) || Number(longitudeText) < -180 || Number(longitudeText) > 180) {
            setValidationMessage("Enter a valid longitude between -180 and 180.");
            return;
        }
        if (!starText) {
            setValidationMessage("Enter an HR number or star name.");
            return;
        }

        let starIndex: number;
        if (Number.isNaN(Number(starText))) {
            starIndex = bsc5.data.findIndex((item) => item[7]?.toLowerCase() === starText.toLowerCase());
            if (starIndex === -1) {
                setValidationMessage(`No star named "${starText}" was found.`);
                return;
            }
        } else {
            const hrNumber = Number(starText);
            if (!Number.isInteger(hrNumber) || hrNumber < 1 || hrNumber > 9110) {
                setValidationMessage("HR number must be a number between 1 and 9110.");
                return;
            }
            starIndex = bsc5.data.findIndex((item) => item[0] === hrNumber);
            if (starIndex === -1) {
                setValidationMessage(`No star with HR number ${hrNumber} was found.`);
                return;
            }
        }

        setCurrentStarIndex(starIndex);
        setLocation({
            latitude: Number(latitudeText),
            longitude: Number(longitudeText)
        });
        setValidationMessage("");
        userRegion.current?.classList.add("mobileCollapsed");
    }

    return (
        <div id="userRegion" ref={userRegion}>
            <div className="userLine"><span>Type a nearby city: </span></div>
            <div className="userLine">
                <input
                    type="text"
                    list="cities-list"
                    value={boxValues.cityBox}
                    size={12}
                    onChange={(e) => handleCityChange(e.target.value)}
                />
            </div>
            <datalist id="cities-list">
            {citiesList.map((row, index) => (
                <option key={index} value={row[0]} />
            ))}
            </datalist>
            <div className="userLine fullLine"><span>OR</span></div>
            <div className="userLine"><span>Enter your latitude: </span></div>
            <div className="userLine">
                <input
                    type="text"
                    value={boxValues.latitudeBox}
                    size={7}
                    aria-invalid={validationMessage.startsWith("Enter a valid latitude")}
                    aria-describedby={validationMessage ? "user-region-error" : undefined}
                    onChange={(e) => {
                        setBoxValues((prev) => ({ ...prev, latitudeBox: e.target.value }));
                        setValidationMessage("");
                    }}
                />
                &deg;
            </div>
            <div className="userLine"><span>Enter your longitude: </span></div>
            <div className="userLine">
                <input
                    type="text"
                    value={boxValues.longitudeBox}
                    size={7}
                    aria-invalid={validationMessage.startsWith("Enter a valid longitude")}
                    aria-describedby={validationMessage ? "user-region-error" : undefined}
                    onChange={(e) => {
                        setBoxValues((prev) => ({ ...prev, longitudeBox: e.target.value }));
                        setValidationMessage("");
                    }}
                />
                &deg;
            </div>
            <div className="userLine fullLine"><span>OR</span></div>
            <div className="userLine fullLine locationButton">
                <button type="button" onClick={handleLocationButtonClick}>Detect Location</button>
            </div>
            <div className='userLine fullLine bottomLine onlyLine'></div>
            <div className="userLine">
                <span>Enter star HR Number (1-9110) or name:
                </span>
                <span>
                    <br />Eg.
                </span>
                <button
                    className='exampleStarsButton'
                    onClick={() => {
                        setBoxValues((prev) => ({ ...prev, starBox: "1115" }));
                        setValidationMessage("");
                    }}
                >
                    1115
                </button>
                <button
                    className='exampleStarsButton'
                    onClick={() => {
                        setBoxValues((prev) => ({ ...prev, starBox: "Vega" }));
                        setValidationMessage("");
                    }}
                >
                    Vega
                </button>
            </div>
            <div className="userLine">
                <input
                    value={boxValues.starBox}
                    onChange={(e) => {
                        setBoxValues((prev) => ({ ...prev, starBox: e.target.value }));
                        setValidationMessage("");
                    }}
                    size={10}
                    list="starNamesList"
                    aria-invalid={validationMessage.startsWith("Enter an HR number") || validationMessage.startsWith("HR number") || validationMessage.startsWith("No star")}
                    aria-describedby={validationMessage ? "user-region-error" : undefined}
                />
            </div>
            <datalist id="starNamesList">
            {bsc5.data.map((row, index) => (
                row[7] !== null && (
                    <option key={index} value={row[7]} />
                )))}
            </datalist>
            <div className='userLine fullLine bottomLine onlyLine'></div>
            {validationMessage && (
                <p className="userRegionError" id="user-region-error" role="alert">
                    {validationMessage}
                </p>
            )}
            <div className="userLine">
                <button type="button" onClick={handleGoButtonClick} style={{
                        userSelect: "none",
                        WebkitUserSelect: "none",
                        WebkitTouchCallout: "none",
                        touchAction: "none",
                    }}>
                    Go
                </button>
            </div>
            <div>
                <button className = "mobileOnly" onClick = {() => {userRegion.current?.classList.toggle("mobileCollapsed")}}>&#8693;</button>
            </div>
        </div>
    )
}

export default UserRegion;
