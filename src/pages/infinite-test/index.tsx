import { useState } from 'react';
import CommonTable from 'src/customComponents/data-table/material-react-table';

const ParentComponent = () => {
    const [tableData, setTableData] = useState<any[]>([]);
    const handleDataFetched = (data: any[]) => {
        console.log('Received data from table:', data);
        setTableData(data);
    };

    const columns: any = [
        {
            accessorKey: 'stock_id',
            header: 'First Name',
        },
        {
            accessorKey: 'lastName',
            header: 'Last Name',
        },
        {
            accessorKey: 'address',
            header: 'Address',
        },
        {
            accessorKey: 'state',
            header: 'State',
        },
        {
            accessorKey: 'phoneNumber',
            header: 'Phone Number',
        },
    ];

    return (
        <div>
            <h2>Parent Component</h2>
            <p>Received {tableData.length} records from CommonTable</p>
            <CommonTable onDataFetched={handleDataFetched} columns={columns} endpoint={'https://ompapi.vihaainfotech.in/api/v1/admin/stock'} />
        </div>
    );
};

export default ParentComponent;
