import { yupResolver } from '@hookform/resolvers/yup'
import { CardContent, Grid, Card, Button, Box } from '@mui/material'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import InputControlField from 'src/customComponents/InputControlledField'
import SelectControlField from 'src/customComponents/SelectControlledField'
import { COMPANY_LIST, GET_All_MASTER_FILTER, PACKET_ADD, PACKET_EDIT, PACKET_DETAIL } from 'src/services/AdminServices'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import * as yup from 'yup'
import BackArrow from 'src/customComponents/components/back-arrow'

const AddPacket = () => {

    const [decodedId, setDecodedId] = useState<any>()
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [company, setCompany] = useState([])
    const [loading, setLoading] = useState(false)

    const route = useRouter()
    const { packetId }: any = route.query
    const userData = localStorageUtils.getUserInfo()
    const stoneShapeData = masterData?.shapeData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));
    const diamondColorData = masterData?.colorData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));
    const wColorData = masterData?.wColorData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));
    const ClarityData = masterData?.clarityData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));
    const isSuperAdmin = userData?.id_role === '0' || userData?.id_role === 0;
    const schema = yup.object().shape({
        packetId: yup.string().required("Packet Id is required"),
        quantity: yup
            .number()
            .required("Quantity is required")
            .typeError("Quantity must be a number"),
        rate: yup
            .number()
            .typeError("Rate must be a number")
            .required("Rate is required"),
        cost_per_carat: yup
            .number()
            .transform((value, originalValue) => (originalValue === "" ? null : value))
            .nullable()
            .typeError("Cost Per Carat must be a number"),
        company: isSuperAdmin ? yup.string().required("Company is required") : yup.string().nullable(),
        weight: yup
            .number()
            .typeError("Weight must be a number")
            .required("Weight is required"),
        status: yup.string().nullable(),
        shape: yup.string().required("Shape is required"),
        color: yup.string().nullable(),
        clarity: yup.string().required("Clarity is required"),
        measurementLength: yup
            .string()
            .transform((value, originalValue) => (originalValue === "" ? null : value))
            .nullable(),
        sieve_size: yup.string().nullable(),
        each_piece_weight: yup
            .number()
            .transform((value, originalValue) => (originalValue === "" ? null : value))
            .nullable()
            .typeError("Each Piece Weight must be a number"),
        w_color: yup.string().nullable(),
    }).test('color-or-w_color', '', function (values: any) {
        const { color, w_color } = values;
        if (!color && !w_color) {
            return new yup.ValidationError([
                this.createError({ path: 'color', message: 'Fancy Color or Color is required' }),
                this.createError({ path: 'w_color', message: 'Color or Fancy Color is required' }),
            ]);
        }
        if (color && w_color) {
            return new yup.ValidationError([
                this.createError({ path: 'color', message: 'Select only one: Fancy Color or Color' }),
                this.createError({ path: 'w_color', message: 'Select only one: Color or Fancy Color' }),
            ]);
        }

        return true;
    });
    const defaultValues = {
        packetId: '',
        quantity: '',
        rate: '',
        cost_per_carat: '',
        company: '',
        weight: '',
        status: '',
        shape: '',
        color: '',
        measurementLength: '',
        clarity: '',
        sieve_size: '',
        each_piece_weight: '',
        w_color: '',
    };
    const {
        control,
        setValue,
        reset,
        handleSubmit,
        watch,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(schema as any),
    })
    const colorValue = watch('color');
    const wColorValue = watch('w_color');
    const isFancyColorDisabled = Boolean(wColorValue) && !colorValue;
    const isWhiteColorDisabled = Boolean(colorValue) && !wColorValue;
    const option = [
        {
            "value": "available",
            "label": "Available",
        },
        {
            "value": "sold",
            "label": "Sold",
        },
        {
            "value": "memo",
            "label": "Memo",
        },
    ]

    const handleRedirect = () => {
        route.push('/bulkUploadPacket');
    }

    const getPacket = async (decodedId: any) => {
        try {
            const data = await PACKET_DETAIL(decodedId);
            if (data?.code === 200 || data?.code === '200') {
                setValue('packetId', data?.data?.packet_id)
                setValue('quantity', data?.data?.remain_quantity)
                setValue('rate', data?.data?.price_per_carat)
                setValue('cost_per_carat', data?.data?.cost_per_carat)
                setValue('company', data?.data?.company_id)
                setValue('weight', Number(data?.data?.remain_weight).toFixed(2));
                setValue('status', data?.data?.status)
                setValue('shape', data?.data?.shape)
                setValue('color', data?.data?.color)
                setValue('clarity', data?.data?.clarity)
                if (data?.data?.measurement_length || data?.data?.measurement_width || data?.data?.measurement_depth) {
                    const measurements = [
                        data?.data?.measurement_length,
                        data?.data?.measurement_width,
                        data?.data?.measurement_depth
                    ].filter(val => val !== null && val !== undefined);

                    if (measurements.length > 0) {
                        setValue('measurementLength', measurements.join(' x '))
                    }
                }
                setValue('sieve_size', data?.data?.sieve_size)
                setValue('each_piece_weight', data?.data?.average_weight)
                setValue('w_color', data?.data?.w_color)
            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'ERROR');
        }

        return false;
    };

    const editApi = async (data: any, packetId: number) => {
        setLoading(true)
        let id
        if (data?.certificate) {
            id = data?.certificate.slice(data?.certificate.indexOf("?r=") + 3);
        }
        const [measurementLength, measurementWidth, measurementDepth] = data.measurementLength
            ? data.measurementLength.split('x').map((v: string) => v.trim())
            : [undefined, undefined, undefined];
        const payload: any = {
            packet_id: data?.packetId,
            quantity: data?.quantity,
            carat_rate: data?.rate,
            company_id: isSuperAdmin ? data?.company : userData?.company_id,
            weight: data?.weight,
            status: data?.status,
            shape: data?.shape,
            color: data?.color,
            clarity: data?.clarity,
            average_weight: data?.each_piece_weight,
            ...(data?.cost_per_carat && { cost_per_carat: data.cost_per_carat }),
            ...(data?.sieve_size && { sieve_size: data.sieve_size }),
            ...(data?.measurementLength && { measurement_length: measurementLength, measurement_width: measurementWidth, measurement_depth: measurementDepth }),
            ...(data?.w_color && { w_color: data.w_color }),
        }
        try {
            const data = await PACKET_EDIT(payload, packetId)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                window.close()
                reset()
            } else {
                return toast.error(data.message, {
                    position: 'top-center'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: 'top-center'
            })
        } finally {
            setLoading(false)
        }

        return false
    }

    const addApi = async (data: any) => {
        setLoading(true)
        let id
        if (data?.certificate) {
            id = data?.certificate.slice(data?.certificate.indexOf("?r=") + 3);
        }
        const [measurementLength, measurementWidth, measurementDepth] = data.measurementLength
            ? data.measurementLength.split('x').map((v: string) => v.trim())
            : [undefined, undefined, undefined];
        const payload: any = {
            packet_id: data?.packetId,
            quantity: data?.quantity,
            carat_rate: data?.rate,
            company_id: isSuperAdmin ? data?.company : userData?.company_id,
            weight: data?.weight,
            status: data?.status,
            shape: data?.shape,
            color: data?.color,
            clarity: data?.clarity,
            average_weight: data?.each_piece_weight,
            ...(data?.cost_per_carat && { cost_per_carat: data.cost_per_carat }),
            ...(data?.sieve_size && { sieve_size: data.sieve_size }),
            ...(data?.measurementLength && { measurement_length: measurementLength, measurement_width: measurementWidth, measurement_depth: measurementDepth }),
            ...(data?.w_color && { w_color: data.w_color }),
        }
        try {
            const data = await PACKET_ADD(payload)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                window.close()
                reset()
            } else {
                return toast.error(data.message, {
                    position: 'top-center'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setLoading(false)
        }

        return false
    }

    const onSubmit = (data: any) => {
        if (decodedId === undefined) {
            addApi(data)
        } else {
            editApi(data, decodedId)
        }
    }

    const handleCancel = () => {
        window.close();
    };

    const getAllCompany = async () => {
        try {
            const data = await COMPANY_LIST()
            if (data.code === 200 || data.code === '200') {
                const options = data?.data?.map((item: any) => ({
                    value: item.id,
                    label: item.name,
                }));
                setCompany(options)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    const getAllMasterDataApi = async () => {
        try {
            const data = await GET_All_MASTER_FILTER();
            if (data.code === 200 || data.code === '200') {
                setMasterData(data?.data);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    // ---- useEffect ---- //

    useEffect(() => {
        getAllMasterDataApi()
    }, []);

    useEffect(() => {
        if (packetId) {
            const decoded = Buffer.from(packetId as string, 'base64').toString(
                'utf-8',
            )
            setDecodedId(decoded)
        }
    }, [packetId])

    useEffect(() => {
        if (decodedId) {
            getPacket(decodedId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decodedId])

    useEffect(() => {
        getAllCompany()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        if (decodedId === undefined) {
            setValue('status', option[0]?.value)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decodedId])

    return (
        <div>
            <Box
                sx={{
                    rowGap: 2,
                    columnGap: 4,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <BackArrow size='md' />
                    <h2 style={{ marginTop: 10, marginBottom: 10 }}>{decodedId ? 'Edit Packet Diamond' : 'Add Packet Diamond'}</h2>
                </Box>
                {decodedId ? '' :
                    <Button
                        onClick={handleRedirect}
                        variant="contained"
                        sx={{ '& svg': { mr: 2 }, padding: '6px 16px' }}
                    >
                        Bulk Upload
                    </Button>
                }
            </Box>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Card sx={{ mt: 2 }}>
                    <CardContent >
                        <Grid container columnSpacing={7} rowSpacing={2}>
                            <Grid item xs={2.4}>
                                <InputControlField checkEValidation={false} label='Packet Id *' errors={errors} fieldName='packetId' control={control} />
                            </Grid>
                            <Grid item xs={2.4}>
                                <InputControlField label='Quantity *' errors={errors} fieldName='quantity' control={control} />
                            </Grid>
                            <Grid item xs={2.4}>
                                <InputControlField label='Price Per Carat ( Rate ) *' errors={errors} fieldName='rate' control={control} />
                            </Grid>
                            <Grid item xs={2.4}>
                                <InputControlField label='Cost Per Carat' errors={errors} fieldName='cost_per_carat' control={control} />
                            </Grid>
                            {isSuperAdmin && (
                                <Grid item xs={2.4}>
                                    <SelectControlField label="Company *" fieldName="company" control={control} errors={errors} options={company} />
                                </Grid>
                            )}
                            <Grid item xs={2.4}>
                                <InputControlField label='Carat ( Weight ) *' roundOff={true} errors={errors} fieldName='weight' control={control} />
                            </Grid>
                            <Grid item xs={2.4}>
                                <SelectControlField
                                    disabled={decodedId === undefined ? true : true}
                                    label="Status *"
                                    fieldName="status"
                                    control={control}
                                    errors={errors}
                                    options={option}
                                />
                            </Grid>
                            <Grid item xs={2.4}>
                                <SelectControlField
                                    label="Shape *"
                                    fieldName="shape"
                                    control={control}
                                    errors={errors}
                                    options={stoneShapeData}
                                />
                            </Grid>
                            <Grid item xs={2.4}>
                                <SelectControlField
                                    label={`Fancy Color ${!wColorValue ? '*' : ''}`}
                                    fieldName="color"
                                    control={control}
                                    errors={errors}
                                    options={diamondColorData}
                                    required={false}
                                    disabled={isFancyColorDisabled}
                                    disableClearable={false}
                                />
                            </Grid>
                            <Grid item xs={2.4}>
                                <SelectControlField
                                    label={`Color ${!colorValue ? '*' : ''}`}
                                    fieldName="w_color"
                                    control={control}
                                    errors={errors}
                                    options={wColorData}
                                    required={false}
                                    disabled={isWhiteColorDisabled}
                                    disableClearable={false}
                                />
                            </Grid>
                            <Grid item xs={2.4}>
                                <SelectControlField
                                    label="Clarity *"
                                    fieldName="clarity"
                                    control={control}
                                    errors={errors}
                                    options={ClarityData}
                                />
                            </Grid>
                            <Grid item xs={2.4}>
                                <InputControlField label='Measurement' errors={errors} fieldName='measurementLength' control={control} />
                            </Grid>
                            <Grid item xs={2.4}>
                                <InputControlField label='Sieve Size' errors={errors} fieldName='sieve_size' control={control} />
                            </Grid>
                            <Grid item xs={2.4}>
                                <InputControlField label='Each Piece Weight' errors={errors} fieldName='each_piece_weight' control={control} />
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 5 }}>
                    <Button
                        type="submit"
                        variant="contained"
                        sx={{ mr: 2 }}
                        disabled={loading}
                    >
                        {loading ? <span className='loader'></span> : `${decodedId ? 'Edit' : 'ADD'}`}
                    </Button>
                    <Button
                        onClick={handleCancel}
                        variant="outlined"
                        color="secondary"
                    >
                        Cancel
                    </Button>
                </Box>
            </form>
        </div>
    )
}

export default AddPacket
