import { Box, Button, Card, CardHeader, Divider, Grid } from '@mui/material'
import { Icon } from '@iconify/react'
import Router from 'next/router'
import Banner from './Banner'
import GallerySection from './DiamondGallery'
import { GET_DIAMOND_SECTION_DATA } from 'src/services/AdminServices'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { useEffect, useState } from 'react'
import BlogCategory from './BlogCategory'
import Blog from './Blog'

const HomePage = () => {

    const [result, setResult] = useState([])
    const serviceType = 'diamond_shape'
    const getAllApi = async () => {
        try {
            const data = await GET_DIAMOND_SECTION_DATA(serviceType)
            if (data.code === 200 || data.code === '200') {
                setResult(data?.data?.result)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    useEffect(() => {
        getAllApi()
    }, [])

    return (
        <>

            <Box sx={{ mb: 4 }}>
                <Blog />
            </Box>

            <Box sx={{ mb: 4 }}>
                <BlogCategory />
            </Box>

            <Box sx={{ mt: 4 }}>
                <Banner />
            </Box>

            <Box sx={{ mt: 4 }}>
                <Card>
                    <CardHeader title='Diamond Gallery'></CardHeader>
                    <Divider />
                    <Grid container spacing={3} sx={{ p: 5 }}>
                        {result.slice(0, 5).map((item: any, index) => (
                            <Grid item xs={2.4} key={index}>
                                <GallerySection fetchId={item.id} submitId={item.id} />
                            </Grid>
                        ))}
                    </Grid>
                </Card>
            </Box>

        </>
    )
}
export default HomePage
