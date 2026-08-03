import React, { useEffect, useState } from "react";
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableRow, Paper, TableHead, Card } from "@mui/material";
import { SIDEBAR_LOGO, SYSTEM_LOGO_MAIN } from "src/AppConfig";
import BlankLayout from "src/@core/layouts/BlankLayout";
import { useRouter } from "next/router";
import { GET_MEMO_DETAILS } from "src/services/AdminServices";
import { DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants";
import toast from "react-hot-toast";
import moment from "moment";

const InvoiceUI = () => {
    const [invoiceDetailsData, setInvoiceDetailsData] = useState<any>()

    const router = useRouter();
    const { memoNumber }: any = router.query;

    const getInvoiceDetailsApi = async () => {
        try {
            const data = await GET_MEMO_DETAILS(memoNumber)
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setInvoiceDetailsData(data?.data)
            } else {
                toast.error(data?.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message)
        }
    }

    useEffect(() => {
        if (memoNumber) {
            getInvoiceDetailsApi()
        }
    }, [memoNumber])

    useEffect(() => {
        if (memoNumber) {
            if (invoiceDetailsData !== undefined) {
                window.print()
            }
        }
    }, [memoNumber, invoiceDetailsData])

    const handleDateAndTimeStamp = (timestamp: number) => {
        const date = moment(timestamp)
        const formattedDate = date.format('DD-MM-YYYY')
        const formattedTime = date?.format('LT')

        return `${formattedDate} at ${formattedTime}`
    }

    return (
        <div id="print-content">
            <div style={{ margin: '10px', border: '1px solid black', borderRadius: '5px', fontFamily: 'Arial, sans-serif' }}>
                <div style={{ display: 'flex', marginBottom: '10px', padding: '10px', border: '1px solid #000', marginLeft: '5px', marginRight: '5px', marginTop: '5px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <img src="/images/SSI/ssi_invoice_logo.png" style={{ width: '250px', height: '115px' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', textAlign: 'end' }}>
                        <div style={{ marginLeft: '5px', marginRight: '5px' }}>
                            {invoiceDetailsData?.company_details?.company_phone && invoiceDetailsData?.company_details.company_phone !== '-' && (
                                <p style={{ fontWeight: 'bold', marginBottom: '5px', fontSize: '16px' }}>
                                    M. : {invoiceDetailsData?.company_details.company_phone}
                                </p>
                            )}
                            {invoiceDetailsData?.company_details?.company_address && (
                                <p style={{ fontWeight: 'bold', marginBottom: '5px', fontSize: '16px' }}>
                                    {invoiceDetailsData?.company_details.company_address}
                                    {invoiceDetailsData?.company_details.company_city ? `, ${invoiceDetailsData?.company_details.company_city}` : ""}
                                    {invoiceDetailsData?.company_details.company_state ? `, ${invoiceDetailsData?.company_details.company_state}` : ""}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', marginBottom: '10px', paddingLeft: '5px', paddingRight: '5px' }}>
                    <div style={{ width: '70%', height: '10%', border: '1px solid #000', paddingLeft: '8px', paddingRight: '5px' }}>
                        <p style={{ borderBottom: '1px solid', fontSize: '15px' }}>{invoiceDetailsData?.company_name}</p>
                        <p style={{ fontSize: '15px' }}>Mobile no: {invoiceDetailsData?.phone_number}</p>
                    </div>
                    <div style={{ width: '30%', height: '10%', border: '1px solid #000', marginLeft: '15px' }}>
                        <p style={{ borderBottom: '1px solid', fontSize: '15px', paddingLeft: '8px' }}>No: {invoiceDetailsData?.memo_number}</p>
                        <p style={{ fontSize: '15px', paddingLeft: '8px' }}>Date: {handleDateAndTimeStamp(invoiceDetailsData?.created_at)}</p>
                    </div>
                </div>

                <table style={{ width: '98%', height: '100%', borderCollapse: 'collapse', border: '1px solid #000', marginLeft: '5px', marginRight: '5px' }}>
                    <thead style={{ backgroundColor: '#f5f5f5' }}>
                        <tr>
                            <th style={{ padding: '5px', border: '1px solid #000', textAlign: 'center', fontSize: '15px', fontWeight: 'bold' }}>Sr No</th>
                            <th style={{ padding: '5px', border: '1px solid #000', textAlign: 'center', fontSize: '15px', fontWeight: 'bold' }}>Description</th>
                            <th style={{ padding: '5px', border: '1px solid #000', textAlign: 'center', fontSize: '15px', fontWeight: 'bold' }}>Pcs.</th>
                            <th style={{ padding: '5px', border: '1px solid #000', textAlign: 'center', fontSize: '15px', fontWeight: 'bold' }}>Weight Cts.</th>
                            <th style={{ padding: '5px', border: '1px solid #000', textAlign: 'center', fontSize: '15px', fontWeight: 'bold' }}>Rate Us. $/Rs.</th>
                            <th style={{ padding: '5px', border: '1px solid #000', textAlign: 'center', fontSize: '15px', fontWeight: 'bold' }}>Rem./Kapan</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoiceDetailsData?.memo_details?.map((item: any, index: number) => (
                            <tr key={index} >
                                <td style={{ border: '1px solid #000', fontSize: '14px', textAlign: 'center' }}>{index + 1}</td>
                                <td style={{ border: '1px solid #000', fontSize: '14px', textAlign: 'center', paddingLeft: '4px' }}> {item.description ? item?.description : [
                                item?.shape && `${item.shape},`,
                                item?.color_intensity,
                                item?.color && `${item.color},`,
                                item?.certificate && item?.clarity && `${item.clarity}`
                            ]
                                .filter(Boolean)
                                .join(' ')
                            }
                            {(item.certificate || item.report) ? ', ' : ''}
                            {item?.lab}{' '}
                            {item.certificate?.split('=')[1] && item?.lab
                                ? `# ${item.certificate?.split('=')[1]}`
                                : item.certificate?.split('=')[1]
                                    ? `# ${item.certificate?.split('=')[1]}`
                                    : item.report
                                        ? `# ${item.report}`
                                        : ''}</td>
                                <td style={{ border: '1px solid #000', fontSize: '14px', textAlign: 'center' }}>{item.quantity}</td>
                                <td style={{ border: '1px solid #000', fontSize: '14px', textAlign: 'center' }}>{item.weight}</td>
                                <td style={{ border: '1px solid #000', fontSize: '14px', textAlign: 'center', paddingRight: '4px' }}>{item.stock_price}</td>
                                <td style={{ border: '1px solid #000', fontSize: '14px', textAlign: 'center' }}>{item.amount}</td>
                            </tr>
                        ))}

                        {invoiceDetailsData?.taxData?.map((tax: any, index: number) => (
                            <tr key={index}>
                                <td colSpan={2} style={{ border: '1px solid #000', textAlign: 'center', fontSize: '14px' }}>
                                    {tax?.name} ({tax?.value}%)
                                </td>
                                <td style={{ border: '1px solid #000', textAlign: 'center', fontSize: '14px' }}></td>
                                <td colSpan={3} style={{ border: '1px solid #000', textAlign: 'center', fontSize: '14px' }}>
                                    {tax?.tax}
                                </td>
                            </tr>
                        ))}

                        <tr >
                            <td colSpan={2} style={{ border: '1px solid #000', textAlign: 'center', fontWeight: 'bold', fontSize: '18px' }}>Total</td>
                            <td style={{ border: '1px solid #000', textAlign: 'center', fontSize: '18px' }}>{invoiceDetailsData?.totalDiamond}</td>
                            <td colSpan={3} style={{ border: '1px solid #000', textAlign: 'center', fontSize: '18px' }}>
                                {invoiceDetailsData?.total_item_price.toFixed(2)}
                            </td>
                        </tr>
                    </tbody>
                </table>

                <div style={{ borderBottom: '1px solid #000', marginTop: '10px' }}>
                    <div style={{ marginTop: '10px' }}>
                        <p style={{ fontWeight: 'bold', borderBottom: '1px solid', width: '330px', marginLeft: '5px', fontSize: '16px' }}>ACKNOWLEDGEMENT OF ENTRUSTMENT</p>
                    </div>
                    <p style={{ fontSize: '14px', marginLeft: '5px', }}>We hereby entrust to you the following goods for Manufacturing/Inspection on approval basis with the following condition:</p>

                    <ol style={{ fontFamily: "Arial, sans-serif", paddingLeft: "25px", lineHeight: "18px", fontSize: '14px' }}>
                        <li style={{ marginBottom: "2px" }}>The goods remain our property.</li>
                        <li style={{ marginBottom: "2px" }}>
                            You will not sell or pledge or mortgage the said goods otherwise deal with them in any manner which is prejudicial to our rights.
                        </li>
                        <li style={{ marginBottom: "2px" }}>The goods will be returned to us forthwith.</li>
                        <li style={{ marginBottom: "2px" }}>
                            You will be responsible for the said goods in the same condition in which it was given to you or polished goods if it was given for manufacturing.
                        </li>
                        <li style={{ marginBottom: "2px" }}>
                            The diamonds herein on memo are exclusively of natural/or written guarantee provided by the supplier of these diamonds.
                        </li>
                        <li style={{ marginBottom: "2px" }}>
                            The acceptance of goods herein on memo will be as per the WFDIS guidelines.
                        </li>
                        <li style={{ marginBottom: "2px" }}>Subject to Surat Jurisdiction.</li>
                    </ol>

                </div>

                <div style={{ display: 'flex' }}>
                    <div style={{ width: '50%', padding: '10px' }}>
                        <p style={{ fontWeight: 'bold', fontSize: '14px' }}>
                            Acknowledgment of entrustment Received above merchandise with my/our risk and liability as per terms conditions mentioned reverse which we have read.
                        </p>
                        <p style={{ fontWeight: 'bold', fontSize: '14px' }}>Receiver's Signature</p>
                    </div>
                    <div style={{ fontSize: '18px', width: '50%', borderLeft: '1px solid #000', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <p style={{ fontWeight: 'bold', textAlign: 'center' }}>for Silver Specialist Inc</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

InvoiceUI.getLayout = (page: any) => <BlankLayout>{page}</BlankLayout>

InvoiceUI.guestGuard = true

export default InvoiceUI;