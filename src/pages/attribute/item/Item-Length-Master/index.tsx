/* eslint-disable lines-around-comment */
// ** MUI Imports
import MasterComponent from 'src/customComponents/MasterComponents'
import { MasterType } from 'src/utils/constant'

const Itemlength = () => {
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
      field: 'code',
      text: 'text'
    },
    {
      flex: 1,
      value: 'slug',
      headerName: 'slug',
      field: 'slug',
      text: 'text'
    }
  ]

  return (
    <MasterComponent
      Title='Item Length'
      EditorField={true}
      MasterType={MasterType.Item_length}
      ColumnData={column}
      AddImage={false}
      SortCodeField={true}
      DropDown={false}
      DropDownLabelName=''
    />
  )
}

export default Itemlength
