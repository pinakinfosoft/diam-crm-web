// ** MUI Imports
import { Grid, Card } from '@mui/material'
import { useEffect, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import { BUSINESS_USER_STATUS } from 'src/services/AppServices'
import { DEFAULT_STATUS_CODE_SUCCESS, appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { STATUS_USER } from 'src/services/AdminServices'
import CommonTable from 'src/customComponents/data-table/material-react-table'

const ApprovalUserList = () => {

  const [statusSuccess, SetStatusSuccess] = useState<boolean>(false)

  const statusActiveApi = async (statusData: any) => {
    try {
      const data = await STATUS_USER(statusData.id)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data.message)
        SetStatusSuccess(true)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  const statusApi = async (statusData: any) => {
    const payload = {
      status: statusData?.status
    }
    try {
      const data = await BUSINESS_USER_STATUS(statusData.id, payload)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        SetStatusSuccess(true)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  const viewOnClickHandler = async (data: any) => {
    window.open(`/userDetails?id=${data.id}`, '_blank')
  }

  useEffect(() => {
    if (statusSuccess) {
      setTimeout(() => {
        SetStatusSuccess(false)
      }, 1);
    }
  }, [statusSuccess])

  // ----- Table column ----- //

  const column = [
    {
      flex: 1,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      viewOnClick: viewOnClickHandler,
      more: 'more',
      moreHandler: () => { },
      sortable: false,
      statusApi: statusApi
    },
    {
      flex: 0.8,
      value: 'image_path',
      headerName: 'Image',
      field: 'image',
      imagewithpath: 'imagewithpath'
    },
    {
      flex: 1,
      value: 'first_name',
      value2: 'last_name',
      headerName: 'name',
      field: 'first_name',
      twoName: 'twoName'
    },
    {
      flex: 1,
      value: 'email',
      headerName: 'email',
      field: 'email',
      text: 'text'
    },
    {
      flex: 1,
      value: 'phone_number',
      headerName: 'Phone Number',
      field: 'phone_number',
      phoneNumber: 'phoneNumber'
    },
    {
      flex: 1,
      value: 'is_verified',
      headerName: 'Verification',
      field: 'is_verified',
      user_status_chip: 'user_status_chip'
    },
    {
      flex: 1,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      SwitchonChange: statusActiveApi
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <TableHeader
            title={true}
            titleTect="Approval Request"
          />
          <CommonTable
            columns={column}
            statusSuccess={statusSuccess}
            endpoint={"v1/admin/users?status=pending"}
          />
        </Card>
      </Grid>
    </Grid>
  )
}

export default ApprovalUserList