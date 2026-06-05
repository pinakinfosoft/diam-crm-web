/* eslint-disable lines-around-comment */
import { MasterType } from 'src/utils/constant'
import MasterComponent from 'src/customComponents/MasterComponents'

const DiamondWhiteColor = () => {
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
        }
    ]

    return (
        <MasterComponent
            Title='Diamond Color'
            EditorField={true}
            MasterType={MasterType.Diamond_white_color}
            ColumnData={column}
            AddImage={false}
            SortCodeField={true}
            DropDown={false}
            DropDownLabelName=''
        />
    )
}

export default DiamondWhiteColor
