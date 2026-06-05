import React, { createContext, useState } from 'react'

export const TimeZone = createContext({
  timeZoneData: {} as any,
  updateTimeZoneData: (value: any) => {}
})

function TimeZoneDataContext({ children }: any) {
  const [timeZoneData, setTimeZoneData] = useState({} as any)

  const updateTimeZoneData = (value: any) => {
    setTimeZoneData(value)
  }

  return (
    <TimeZone.Provider
      value={{
        timeZoneData,
        updateTimeZoneData
      }}
    >
      {children}
    </TimeZone.Provider>
  )
}

export default TimeZoneDataContext