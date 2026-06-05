/* eslint-disable react-hooks/exhaustive-deps */
import {
    Grid, Card
} from '@mui/material'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { useRouter } from 'next/router'
import TableHeader from 'src/customComponents/data-table/header'
import CommonTable from 'src/customComponents/data-table/material-react-table'
import { DELETE_BLOG_DETAIL_DATA, STATUS_BLOG_DETAIL_DATA } from 'src/services/AdminServices'

const Blog = () => {
    const [deleteId, setDeleteId] = useState(0)
    const [showModel, setShowModel] = useState(false)
    const [loadingDelete, setLoadingDelete] = useState(false)
    const [isSuccess, SetIsSuccess] = useState<boolean>(false)
    const router = useRouter()
    const { id } = router.query

    const deleteApi = async (deleteIdData: number) => {
        setLoadingDelete(true)
        try {
            const data = await DELETE_BLOG_DETAIL_DATA(deleteIdData)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                setShowModel(!showModel)
                SetIsSuccess(true)
            } else {
                return toast.error(data.message)
            }
        } catch (error) { }
        finally {
            setLoadingDelete(false)
        }
    }

    const toggleModel = (showdata: any) => {
        setShowModel(showdata)
    }

    const deleteOnClickHandler = async (data: any) => {
        setDeleteId(data?.original?.id)
        setShowModel(!showModel)
    }

    const editOnClickHandler = (data: any) => {
        const encodedId = Buffer?.from(data?.original?.id?.toString(), 'utf-8').toString(
            'base64',
        )
        window.open(`/home-page/Blog/addBlog?blogId=${encodedId}`, '_blank')
    }

    const statusApi = async (row: any) => {

        try {
            const data = await STATUS_BLOG_DETAIL_DATA(row.id)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                SetIsSuccess(true)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const column = [
        {
            width: 115,
            headerName: 'Action',
            field: 'action',
            edit: 'edit',
            editOnClick: editOnClickHandler,
            deleted: 'deleted',
            deletedOnClick: deleteOnClickHandler
        },
        {
            width: 115,
            value: 'image_path',
            headerName: 'Image',
            field: 'Image',
            avatarsService: 'avatarsService',
        },
        {
            width: 120,
            value: 'title',
            headerName: 'Title',
            field: 'title',
            text: 'text'
        },
        {
            width: 115,
            value: 'author',
            headerName: 'Author',
            field: 'author',
            text: 'text'
        },
        {
            width: 115,
            value: 'category_name',
            headerName: 'Category Name',
            field: 'category_name',
            text: 'text'
        },
        {
            width: 115,
            headerName: 'status',
            field: 'status',
            switch: 'switch',
            value: 'is_active',
            SwitchonChange: statusApi
        }
    ]

    useEffect(() => {
        const deleteIdData: string = id as string
        setDeleteId(parseInt(deleteIdData))
    }, [router.isReady])

    useEffect(() => {
        if (isSuccess) {
            setTimeout(() => {
                SetIsSuccess(false)
            }, 10);
        }
    }, [isSuccess])

    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <TableHeader
                        isButton
                        toggle={() => {
                            window.open('/home-page/Blog/addBlog', '_blank')
                        }}
                        title={true}
                        titleTect="Blog"
                        ButtonName='Add Blog'
                    />
                    <CommonTable
                        height={"300px"}
                        minheight={"300px"}
                        isSuccess={isSuccess}
                        columns={column}
                        endpoint={"v1/admin/blog"}
                    />
                </Card>
            </Grid>
            <DeleteDataModel isloading={loadingDelete} showModel={showModel} toggle={toggleModel} onClick={() => deleteApi(deleteId)} />
        </Grid>
    )
}

export default Blog
