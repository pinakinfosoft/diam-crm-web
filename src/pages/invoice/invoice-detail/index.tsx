import React, { useEffect, useState } from 'react'
import moment from "moment";
import { useRouter } from 'next/router';
import { DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants';
import { GET_DETAILS_INVOICE } from 'src/services/AdminServices';
import toast from 'react-hot-toast';
import { Button, Card, Grid, TextField } from '@mui/material';
import {
    Box,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Typography,
    Divider,
    Stack,
} from '@mui/material';
import TableHeader from 'src/customComponents/data-table/header';

const InvoiceDetail = () => {


    const [status, setStatus] = useState('');
    const [partialAmount, setPartialAmount] = useState<any>('');
    const [submittedPartial, setSubmittedPartial] = useState(null);
    const [showPartialInput, setShowPartialInput] = useState(false);
    const [invoiceDetailsData, setInvoiceDetailsData] = useState<any>();

    const router = useRouter();
    const { id }: any = router.query;

    const timelineEvents = new Array(5).fill({
        user: 'John Smith',
        action: 'Created Invoice',
        date: '07 April 2023',
    })

    const handleStatusChange = (event: any) => {
        const value = event.target.value;
        setStatus(value);
        setShowPartialInput(value === 'Partially Paid');

        if (value !== 'Partially Paid') {
            setPartialAmount('');
            setSubmittedPartial(null);
        }
    };

    const handlePartialSubmit = () => {
        setSubmittedPartial(partialAmount);
        setShowPartialInput(false);
    };

    const getInvoiceDetailsApi = async () => {
        try {
            const data = await GET_DETAILS_INVOICE(id);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setInvoiceDetailsData(data?.data);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    const handleDateAndTimeStamp = (timestamp: number) => {
        const date = moment(timestamp);
        const formattedDate = date.format("DD-MM-YYYY");
        const formattedTime = date?.format("LT");

        return `${formattedDate} at ${formattedTime}`;
    };

    const getDueStatus = (dueDate: string | Date): string => {
        if (!dueDate) return '';
        const today = new Date();
        const due = new Date(dueDate);
        const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const dueDateOnly = new Date(due.getFullYear(), due.getMonth(), due.getDate());
        const diffInMs = dueDateOnly.getTime() - todayDateOnly.getTime(); // <- fix here
        const diffInDays = Math.round(diffInMs / (1000 * 60 * 60 * 24));
        if (diffInDays > 0) {
            return `● Due in ${diffInDays} day${diffInDays > 1 ? 's' : ''}`;
        } else if (diffInDays === 0) {
            return `● Due today`;
        } else {
            return `● Overdue by ${Math.abs(diffInDays)} day${Math.abs(diffInDays) > 1 ? 's' : ''}`;
        }
    };

    useEffect(() => {
        if (id) {
            getInvoiceDetailsApi();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    return (

        <Card sx={{ overflow: "visible" }}>

            <TableHeader
                title={true}
                titleTect="Invoice Details"
            />

            <Grid container spacing={6}>
                <Grid item xs={8}>
                    <Typography
                        sx={{
                            fontWeight: 'bold',
                            color: '#FFC107',
                            fontSize: '1.50rem',
                            display: 'flex',
                            justifyContent: 'end',
                            pr: '20px',
                        }}
                    >
                        UNPAID
                    </Typography>

                    <div
                        style={{
                            fontFamily: "Arial, sans-serif",
                            fontSize: "12px",
                            margin: "0",
                            padding: "20px",
                        }}
                    >
                        <div
                            style={{
                                width: "100%",
                                minHeight: "96vh",
                                display: 'flex',
                                flexDirection: 'column',
                                alignContent: 'space-around',
                                justifyContent: 'space-between'
                            }}
                        >
                            <div>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'end',
                                    width: '100%',
                                    padding: '10px',
                                    paddingBottom: '25px',
                                    gap: '15px'
                                }}>
                                    <div style={{ width: '50%', textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                                        {/* eslint-disable-next-line jsx-a11y/alt-text */}
                                        <img src="/images/SSI/ssi_invoice_logo.png" style={{ height: '75px', paddingBottom: '8px' }} />
                                        <p style={{ margin: '5px 0', fontSize: '12px', color: '#666', lineHeight: '4px' }}>
                                            1177, Avenue of the Americas, suite 5064, New York, NY-10023
                                        </p>
                                        <p style={{ margin: '5px 0', fontSize: '12px', color: '#666', lineHeight: '4px' }}>
                                            <strong>Office:</strong> +1(929)-465-5766  | <strong>Email:</strong> silverspecialistincusa@gmail.com
                                        </p>
                                        <p style={{ margin: '5px 0', fontSize: '12px', color: '#666', lineHeight: '4px' }}>
                                            <strong>Website:</strong> www.silverspecialistinc.com
                                        </p>
                                    </div>
                                    <div style={{ width: '50%', display: 'flex', justifyContent: 'end' }}>
                                        <div style={{ textAlign: 'left' }}>
                                            <h2 style={{ marginBottom: '10px', fontSize: '20px', fontWeight: 'bolder', color: '#333' }}>
                                                INVOICE
                                            </h2>
                                            <p style={{ margin: '5px 0', fontSize: '16px', color: '#666', lineHeight: '16px' }}>
                                                <strong style={{ fontSize: '16px', paddingRight: '4px' }}>Invoice Id:</strong> {invoiceDetailsData?.invoice_number}
                                            </p>
                                            <p style={{ margin: '5px 0', fontSize: '16px', color: '#666', lineHeight: '16px' }}>
                                                <strong style={{ fontSize: '16px', paddingRight: '4px' }}>Date:</strong>{handleDateAndTimeStamp(invoiceDetailsData?.created_at)}
                                            </p>
                                            <p style={{ margin: '5px 0', fontSize: '16px', color: '#666', lineHeight: '16px' }}>
                                                <strong style={{ fontSize: '16px', paddingRight: '4px' }}>Due Date:</strong>{invoiceDetailsData?.report_date ? new Date(invoiceDetailsData?.report_date).toLocaleDateString("en-GB").split('/').join('/') : '-'}
                                            </p>

                                        </div>
                                    </div>
                                </div>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-around',
                                    alignItems: 'start',
                                    width: '100%',
                                    paddingBottom: '20px',
                                    gap: '15px'
                                }}>
                                    <div style={{ width: '50%', textAlign: 'left', border: '1px solid lightgray', borderRadius: '10px', paddingTop: '5px', paddingBottom: '10px', paddingLeft: '15px', paddingRight: '15px' }}>
                                        <p style={{ fontWeight: 'bold', fontSize: '14px', lineHeight: '0px' }}>Consigned To:</p>
                                        <p style={{ margin: 0, fontSize: '10px' }}>{invoiceDetailsData?.customer_details?.customer_name}</p>
                                        <p style={{ margin: 0, fontSize: '10px', minHeight: '14px' }}>
                                            {invoiceDetailsData?.customer_details?.address || '\u00A0'}
                                            {invoiceDetailsData?.customer_details?.address && invoiceDetailsData?.customer_details?.city ? ', ' : ''}
                                            {invoiceDetailsData?.customer_details?.city}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '10px', minHeight: '14px' }}>
                                            {invoiceDetailsData?.customer_details?.state || '\u00A0'}
                                            {invoiceDetailsData?.customer_details?.country && invoiceDetailsData?.customer_details?.state ? ', ' : ''}
                                            {invoiceDetailsData?.customer_details?.country}
                                            {invoiceDetailsData?.customer_details?.postcode ? ` - ${invoiceDetailsData?.customer_details?.postcode}` : ''}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '10px' }}>Phone: {invoiceDetailsData?.customer_details?.contact_phone !== '-' && invoiceDetailsData?.customer_details?.contact_phone}</p>
                                    </div>
                                    <div style={{ width: '50%', textAlign: 'left', border: '1px solid lightgray', borderRadius: '10px', paddingTop: '5px', paddingBottom: '10px', paddingLeft: '15px', paddingRight: '15px' }}>
                                        <p style={{ fontWeight: 'bold', fontSize: '14px', lineHeight: '0px' }}>Ship To:</p>
                                        <p style={{ margin: 0, fontSize: '10px' }}>{invoiceDetailsData?.customer_details?.customer_name}</p>
                                        <p style={{ margin: 0, fontSize: '10px', minHeight: '14px' }}>
                                            {invoiceDetailsData?.customer_details?.address || '\u00A0'}
                                            {invoiceDetailsData?.customer_details?.address && invoiceDetailsData?.customer_details?.city ? ', ' : ''}
                                            {invoiceDetailsData?.customer_details?.city}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '10px', minHeight: '14px' }}>
                                            {invoiceDetailsData?.customer_details?.state || '\u00A0'}
                                            {invoiceDetailsData?.customer_details?.country && invoiceDetailsData?.customer_details?.state ? ', ' : ''}
                                            {invoiceDetailsData?.customer_details?.country}
                                            {invoiceDetailsData?.customer_details?.postcode ? ` - ${invoiceDetailsData?.customer_details?.postcode}` : ''}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '10px' }}>Phone: {invoiceDetailsData?.customer_details?.contact_phone !== '-' && invoiceDetailsData?.customer_details?.contact_phone}</p>
                                    </div>
                                </div>
                                <div style={{
                                    width: '100%',
                                    padding: '0',
                                    margin: '0',
                                    fontSize: '9px',
                                    lineHeight: '13px',
                                    textAlign: 'justify'
                                }}>
                                    <strong>Terms & Conditions:</strong> The below mentioned items are under SILVER SPECIALIST INC USA INC. The person who signs this memorandum is signing in representation and personal capacities and agrees to be personally liable for return of merchandise and/or payment. Memo will be considered as a sale if not returned within 7 days. The merchandise is the property of the seller until purchase and the customer agrees to return to the owner on demand. No right or power is given to sell, pledge, hypothecate or otherwise dispose of the merchandise regardless of prior transaction. A sale of this merchandise can only be effected and title will pass only if and as and when SILVER SPECIALIST INC USA INC shall agree to such sale and the actual payment of invoice.
                                </div>
                                <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px" }}>
                                    <thead>
                                        <tr>
                                            <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8' }}>CONTACT</th>
                                            <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8' }}>SALES PERSON</th>
                                            <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8' }}>CUST ORDER#</th>
                                            <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8' }}>SHIP VIA</th>
                                            <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8' }}>TRACKING#</th>
                                            <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8' }}>REPORT DATE</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{invoiceDetailsData?.contact ? invoiceDetailsData?.contact : '-'}</td>
                                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{invoiceDetailsData?.salesperson ? invoiceDetailsData?.salesperson : '-'}</td>
                                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{invoiceDetailsData?.cust_order ? invoiceDetailsData?.cust_order : '-'}</td>
                                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{invoiceDetailsData?.ship_via ? invoiceDetailsData?.ship_via : '-'}</td>
                                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>
                                                {invoiceDetailsData?.tracking ? invoiceDetailsData?.tracking : '-'}
                                            </td>                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{invoiceDetailsData?.report_date ? new Date(invoiceDetailsData?.report_date).toLocaleDateString("en-GB").split('/').join(' ') : '-'}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                                <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px" }}>
                                    <thead>
                                        <tr>
                                            <th style={{ width: "15%", border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>Stock #</th>
                                            <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>Description</th>
                                            <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>Qty</th>
                                            <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>Carat</th>
                                            <th style={{ width: "15%", border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>Price Per ct.</th>
                                            <th style={{ width: "12%", border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>TOTAL</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {invoiceDetailsData?.invoice_details?.map((item: any, index: number) => (
                                            <tr key={index}>
                                                <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{item?.stock_id}</td>
                                                <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px', textTransform: 'uppercase' }}>
                                                    {item?.shape} - {item?.color_intensity} - {item?.color} , {item?.lab} # {item.certificate?.split("=")[1]}
                                                </td>
                                                <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{item?.quantity}</td>
                                                <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{item?.weight}</td>                                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {item.stock_price}</td>
                                                <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {(Number(item.weight.toFixed(2)) * Number(item.stock_price.toFixed(2))).toFixed(2)}</td>
                                            </tr>
                                        ))}
                                        <tr>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{invoiceDetailsData?.total_diamond_count}</td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{invoiceDetailsData?.total_weight}</td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>Sub Total</td>
                                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {invoiceDetailsData?.total_item_price.toFixed(2)}</td>
                                        </tr>
                                        <tr>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>Charges</td>
                                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {invoiceDetailsData?.shipping_charge === null ||
                                                invoiceDetailsData?.shipping_charge === undefined ||
                                                invoiceDetailsData?.shipping_charge === 0
                                                ? 0
                                                : invoiceDetailsData?.shipping_charge}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>Discount</td>
                                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$
                                                {" "}{invoiceDetailsData?.discount === null ||
                                                    invoiceDetailsData?.discount === undefined ||
                                                    invoiceDetailsData?.discount === 0
                                                    ? 0
                                                    : invoiceDetailsData?.discount}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px', fontWeight: 'bold' }}>TOTAL</td>
                                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {invoiceDetailsData?.total_price ? invoiceDetailsData?.total_price.toFixed(2) : '0'}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <div>
                                <div style={{ marginTop: "20px" }}>
                                    <p style={{ fontSize: '20px' }} >
                                        <strong>Signature:</strong> __________________________
                                    </p>
                                </div>
                                <div style={{ width: '100%', textAlign: 'center', fontSize: '11px', lineHeight: '15px' }} >
                                    The diamonds herein invoiced have been purchased from legitimate sources not involved in funding conflict, in cssiiance with UN Resolutions. The Seller hereby guarantees that these diamonds are conflict-free and confirms adherence to the WDC SoW Guidelines. They have not been obtained in violation of application National laws/ or sanctions by the U.S Department of Treasury's office of Foreign Assets (OFAC). The invoice does not contain any diamond (or product containing diamonds) which originated from,manufactured in or transited through Russia. Therefore the shipment is also not subject to restrictions of Reg. EU 833/2014 (Article 3P). The acceptance of goods herein invoiced will be as per WFDB Guidelines.
                                </div>
                                <div style={{ width: '100%', textAlign: 'left', fontSize: '15px', paddingTop: '15px', lineHeight: '20px', display: 'flex', flexDirection: 'column' }} >
                                    <span>
                                        <strong>ACH/WIRE/CHECK:</strong> SILVER SPECIALIST INC USA INC
                                    </span>
                                    <span>
                                        <strong>BANK:</strong> J P MORGAN CHASE BANK
                                    </span>
                                    <span>
                                        <strong>Account:</strong> 653915556
                                    </span>
                                    <span>
                                        <strong>Routing code:</strong> 021000021
                                    </span>
                                    <span>
                                        <strong>Swift code –</strong> CHASUS33XXX
                                    </span>
                                    <span>
                                        <strong>Zelle Email:</strong> silverspecialistincusa@gmail.com
                                    </span>
                                </div>
                                {/* <div style={{ width: '100%', textAlign: 'left', fontSize: '9px', paddingTop: '6px' }} >
                            DIAMOND TRACK Online TM - Copyright ©2024 Blueground Technologies LLC
                        </div> */}
                            </div>
                        </div>
                    </div>
                </Grid>

                <Grid item xs={4}
                    sx={{
                        position: 'sticky',
                        top: 80,
                        alignSelf: 'flex-start',
                        height: 'fit-content',
                    }}>
                    <Box sx={{ width: 300 }}>
                        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                            <InputLabel>Status</InputLabel>
                            <Select value={status} label="Status" onChange={handleStatusChange}>
                                <MenuItem value="Paid">Paid</MenuItem>
                                <MenuItem value="Unpaid">Unpaid</MenuItem>
                                <MenuItem value="Partially Paid">Partially Paid</MenuItem>
                            </Select>
                        </FormControl>
                        {showPartialInput && (
                            <Box sx={{ display: 'flex', gap: 1, mt: 4, mb: 2 }}>
                                <TextField
                                    label="Partial Amount"
                                    size="small"
                                    type="number"
                                    value={partialAmount}
                                    onChange={(e) => setPartialAmount(e.target.value)}
                                    fullWidth
                                />
                                <Button
                                    variant="contained"
                                    onClick={handlePartialSubmit}
                                    disabled={!partialAmount}
                                >
                                    Submit
                                </Button>
                            </Box>
                        )}
                        {submittedPartial && (
                            <Box sx={{ fontSize: 14, color: 'green', py: 2 }}>
                                ✅ Partial payment recorded: <strong>{submittedPartial}</strong>
                            </Box>
                        )}
                    </Box>

                    <Box>
                        <Typography variant="h6" fontWeight="bold" gutterBottom>
                            Payment Details:
                        </Typography>
                        {/* <Typography variant="body2" sx={{ mb: 0.5 }}>
                            PayPal : <strong>examplepaypal.co</strong>
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 0.5 }}>
                            Account : <strong>examplepaypal.co</strong>
                        </Typography> */}
                        <Typography variant="body2" color="text.secondary">
                            Payment Term : {' '}
                            <Typography component="span" color="error" fontWeight="bold">
                                {getDueStatus(invoiceDetailsData?.report_date)}
                            </Typography>
                        </Typography>
                    </Box>

                    <Divider sx={{ my: 3, color: '#efefef' }} />

                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Timeline:
                    </Typography>

                    <Stack spacing={3} sx={{ position: 'relative', ml: 2 }}>
                        {timelineEvents.map((event, index) => (
                            <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', position: 'relative' }}>
                                {/* Timeline Dot and Line */}
                                <Box sx={{ position: 'relative', mr: 2 }}>
                                    <Box
                                        sx={{
                                            width: 12,
                                            height: 12,
                                            bgcolor: '#8e24aa',
                                            borderRadius: '50%',
                                            position: 'relative',
                                            top: 6,
                                        }}
                                    />
                                    {index !== timelineEvents.length - 1 && (
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                top: 18,
                                                left: '50%',
                                                transform: 'translateX(-50%)',
                                                width: '2px',
                                                height: '100%',
                                                bgcolor: '#e0e0e0',
                                            }}
                                        />
                                    )}
                                </Box>
                                <Box>
                                    <Typography variant="body2">
                                        <strong>{event.user}</strong> {event.action}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {event.date} &nbsp; {event.date}
                                    </Typography>
                                </Box>
                            </Box>
                        ))}
                    </Stack>
                </Grid>
            </Grid>
        </Card >
    )
}

export default InvoiceDetail
