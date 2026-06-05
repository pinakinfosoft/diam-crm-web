/* eslint-disable lines-around-comment */
import MasterComponent from 'src/customComponents/MasterComponents'
import { MasterType } from 'src/utils/constant'

const PaymentMethod = () => {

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
        },
        {
            flex: 1,
            value: 'order_by',
            headerName: 'order',
            field: 'order_by',
            text: 'text'
        }
    ]

    return (
        <MasterComponent
            Title='Payment Method'
            order={true}
            EditorField={true}
            MasterType={MasterType.Payment_Method}
            ColumnData={column}
            AddImage={false}
            SortCodeField={false}
            DropDown={false}
            DropDownLabelName=''
        />
    )
}

export default PaymentMethod