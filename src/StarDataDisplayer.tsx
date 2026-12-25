import type { Star, starStatusType } from "./types"

function StarDataDisplayer({chosenStar, risingTime, settingTime, timeZone, starStatus}: {
    chosenStar: Star,
    risingTime: number, 
    settingTime: number,
    timeZone: string,
    starStatus: starStatusType
}) {
  const timeFormatOptions: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone
  }

  return (
    <div id="dataWindow">
      <span>
        {chosenStar.name ? `The star ${chosenStar.name}` : `The star HR ${chosenStar.hrNumber}`}
        {starStatus === "always-risen" ? 
            ` is always visible in the sky at this location.` : 
            starStatus === "always-set" ? 
                ` is never visible in the sky at this location.` : 
                risingTime && settingTime ? ` rises at ${new Date(risingTime).toLocaleString(
                    "en-US", timeFormatOptions
                )} and sets at ${new Date(settingTime).toLocaleString(
                    "en-US", timeFormatOptions
                )} at this location.` :
                ""
        }
      </span>
    </div>
  )
}

export default StarDataDisplayer;