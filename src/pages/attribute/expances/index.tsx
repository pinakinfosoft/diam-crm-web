/* eslint-disable lines-around-comment */
import MasterComponent from 'src/customComponents/MasterComponents'

const Expance = () => {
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
      value: 'slug',
      headerName: 'slug',
      field: 'slug',
      text: 'text'
    }
  ]

  return (
    <MasterComponent
      Title='Expance'
      EditorField={true}
      MasterType={'expanse_master'}
      ColumnData={column}
      AddImage={false}
      SortCodeField={false}
      DropDown={false}
      DropDownLabelName=''
    />
  )
}

export default Expance
