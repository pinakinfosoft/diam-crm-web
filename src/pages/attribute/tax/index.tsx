/* eslint-disable lines-around-comment */
// ** MUI Imports

import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import MasterComponent from 'src/customComponents/MasterComponents'
import { COUNTRY_LIST } from 'src/services/AdminServices'
import { MasterType } from 'src/utils/constant'

const Tax = () => {

  const [countryData, setCountryData] = useState<{ title: string; id: number }[]>([])

  const getAllCountry = async () => {
    try {
      const data = await COUNTRY_LIST()
      if (data.code === 200 || data.code === '200') {

        const tempRoleOptions = []
        for (const item of data.data) {
          tempRoleOptions.push({ title: item.name, id: item.id })
        }
        setCountryData(tempRoleOptions)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  useEffect(() => {
    getAllCountry()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const column = [
    {
      flex: 1,
      value: 'name',
      headerName: 'name',
      field: 'name',
      text: 'text'
    },
    {
      flex: 1,
      value: 'sort_code',
      headerName: 'code',
      field: 'sort_code',
      text: 'text'
    },
    {
      flex: 1,
      value: 'slug',
      headerName: 'slug',
      field: 'slug',
      text: 'text'
    },
    {
      flex: 1,
      value: 'value',
      headerName: 'Tax Value',
      field: 'value',
      text: 'text'
    },
    {
      flex: 1,
      value: 'country_name',
      headerName: 'Country',
      field: 'country_name',
      text: 'text'
    }
  ]


  return (
    <MasterComponent
      Title='Tax'
      EditorField={true}
      MasterType={MasterType.Tax}
      ColumnData={column}
      AddImage={false}
      SortCodeField={true}
      DropDown={false}
      DropDownLabelName=''
      taxValue={true}
      country={true}
      optionSelect={countryData}
    />
  )
}

export default Tax
