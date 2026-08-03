import React, { useEffect, useState } from "react";
import {
    Box,
    Typography,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Grid,
    Divider,
    TableContainer,
} from "@mui/material";
import { SIDEBAR_LOGO } from "src/AppConfig";
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import BlankLayout from "src/@core/layouts/BlankLayout";
import moment from "moment";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import { DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants";
import { GET_MEMO_DETAILS } from "src/services/AdminServices";

function JewelryMemoStaticUI() {

    const invoiceData = {
        company: {
            name: "SILVER SPECIALIST INC USA INC",
            address: "1177 Avenue of America, 5064",
            contact: "Phone: +1 (929)707 6400, (929)707 6404",
            email: "silverspecialistincusa@gmail.com",
        },
        invoiceDetails: {
            invoiceNumber: "021",
            date: "25 Oct 2024",
        },
        recipient: {
            name: "Mr. Patrick Fay",
            address: "Customer Address Here",
        },
        salesperson: "Mr. Yash",
        shipmentDetails: {
            shippedVia: "FedEx",
            terms: "COD",
        },
        items: [
            {
                srNo: 1,
                description: "OMNI-P392, RADIANT, F.V.P, VVS2, 647452657",
                caratPerPiece: 4.53,
                unitPricePerCt: 250,
                total: 1132.5,
            },
        ],
        totals: {
            subtotal: 1132.5,
            tax: 0.0,
            shipping: 0.0,
            totalDue: 1132.5,
        },
    };

    const [invoiceDetailsData, setInvoiceDetailsData] = useState<any>();
    const router = useRouter();
    const { memoNumber }: any = router.query;

    const getInvoiceDetailsApi = async () => {
        try {
            const data = await GET_MEMO_DETAILS(memoNumber);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setInvoiceDetailsData(data?.data);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        }
    };

    useEffect(() => {
        if (memoNumber) {
            getInvoiceDetailsApi();
        }
    }, [memoNumber]);

    useEffect(() => {
        if (memoNumber && invoiceDetailsData !== undefined) {
            window.print();
        }
    }, [memoNumber, invoiceDetailsData]);

    const handleDateAndTimeStamp = (timestamp: number) => {
        const date = moment(timestamp);
        const formattedDate = date.format("DD-MM-YYYY");
        const formattedTime = date?.format("LT");

        return `${formattedDate} at ${formattedTime}`;
    };

    const today = new Date();
    const formattedDate = `${today.getDate().toString().padStart(2, '0')}/${(
        today.getMonth() + 1
    )
        .toString()
        .padStart(2, '0')}/${today.getFullYear()}`;

    useEffect(() => {
        if (invoiceDetailsData) {
            setTimeout(() => {
                window.print()
            }, 1000)
        }
    }, [invoiceDetailsData])

    return (
        <div style={{ background: 'white', padding: 3 }}>
            <div id="print-content" style={{ padding: '15px' }}>
                <div
                    style={{
                        width: "100%",
                        minHeight: "94vh",
                        display: 'flex',
                        flexDirection: 'column',
                        alignContent: 'space-around',
                        justifyContent: 'space-between'
                    }}
                >
                    <div>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(12, 1fr)',
                            gap: '16px',
                            justifyContent: 'space-between'
                        }}>
                            <div style={{ gridColumn: 'span 4' }}>
                                <p style={{
                                    fontSize: '14px',
                                    lineHeight: '1.4',
                                    display: 'flex',
                                    alignItems: 'center',
                                    color: '#448EE2'
                                }}>
                                    <i style={{ fontSize: '14px', marginRight: '8px' }}>📍</i> SILVER SPECIALIST INC DIAMOND & JEWELLERY <br />
                                    Office 308, 3rd Floor, Regus Doha Bank Street Business Centre
                                    <br />
                                    Blue Tower, 2nd Signal, Bank Street, P.O Box 55918, Doha - Qatar
                                </p>
                                <p style={{
                                    fontSize: '14px',
                                    marginTop: '8px',
                                    lineHeight: '1.2',
                                    color: '#448EE2'
                                }}>
                                    <span style={{ marginRight: '20px' }}></span> CR No: 149499
                                </p>
                                <p style={{
                                    fontSize: '14px',
                                    lineHeight: '1.2',
                                    display: 'flex',
                                    alignItems: 'center',
                                    marginTop: '8px',
                                    color: '#448EE2'

                                }}>
                                    <i style={{ fontSize: '14px', marginRight: '8px' }}>📞</i> +974 55873535 | +974 55981082 | +974 55202521
                                </p>
                            </div>
                            <div style={{
                                gridColumn: 'span 4',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}>
                                <img src="/images/SSI/ssi_invoice_logo.png" alt="Logo" style={{ height: '100px', width: '220px' }} />
                            </div>
                            <div style={{ gridColumn: 'span 4' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', lineHeight: '0px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <i style={{
                                            fontSize: '14px', marginRight: '8px', marginTop: '5px', color: '#448EE2'
                                        }}>📍</i>
                                        <div>
                                            <p style={{
                                                fontSize: '14px', lineHeight: '0.8', color: '#448EE2'
                                            }}>أويم بارتكل دايموند اند جولري</p>
                                            <p style={{
                                                fontSize: '14px', lineHeight: '0.8', color: '#448EE2'
                                            }}>مكتب 308، الطابق الثالث</p>
                                            <p style={{
                                                fontSize: '14px', lineHeight: '0.8', color: '#448EE2'
                                            }}>مركز أعمال ريجيس شارع بنك الدوحة</p>
                                            <p style={{
                                                fontSize: '14px', lineHeight: '0.8', color: '#448EE2'
                                            }}>ص.ب. ص.ب 50918، الدوحة - قطر </p>
                                            <p style={{
                                                fontSize: '14px', lineHeight: '0.8', color: '#448EE2'
                                            }}>س.ت: 194699 </p>
                                        </div>
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        fontSize: '14px',
                                        lineHeight: '1',
                                        color: '#448EE2'

                                    }}>
                                        <i style={{ fontSize: '14px', marginRight: '8px' }}>📞</i>س.ت: 194699
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        fontSize: '14px',
                                        lineHeight: '1',
                                        color: '#448EE2'

                                    }}>
                                        <i style={{ fontSize: '14px', marginRight: '8px' }}>📞</i>+ ٩٧٤٤٠٠٦٨٤١٣
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '10px', marginLeft: '5px', marginRight: '5px' }}>
                            <div style={{ padding: '0px', gridColumn: 'span 8' }}>
                                <div style={{ border: '1px solid  #448EE2', marginTop: '0px' }}>
                                    <div style={{ fontSize: '20px', borderBottom: '1px solid #448EE2', padding: '0px', color: '#448EE2' }}>
                                        <span style={{ paddingLeft: '5px' }} >M/s:</span><span style={{ paddingLeft: '5px', fontSize: '18px' }} >{invoiceDetailsData?.customer_name}</span>
                                    </div>
                                    <div style={{ fontSize: '20px', padding: '0px' }}>
                                        <span style={{ paddingLeft: '5px', color: '#448EE2' }} >C.R.No:</span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ padding: '0px', gridColumn: 'span 4' }}>
                                <div style={{ border: '1px solid #448EE2', marginTop: '0px' }}>
                                    <div style={{ fontSize: '20px', borderBottom: '1px solid #448EE2', padding: '0px', color: '#448EE2' }}>
                                        <span style={{ paddingLeft: '5px' }} >No:</span><span style={{ paddingLeft: '5px', fontSize: '18px' }} >{invoiceDetailsData?.memo_number}</span>
                                    </div>
                                    <div style={{ fontSize: '20px', padding: '0px', color: '#448EE2' }}>
                                        <span style={{ paddingLeft: '5px' }} >Date:</span>
                                        <span style={{ paddingLeft: '5px', fontSize: '16px' }} >
                                            {handleDateAndTimeStamp(invoiceDetailsData?.created_at)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: '16px', marginLeft: '5px', marginRight: '5px' }}>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }} aria-label="invoice table">
                                    <thead>
                                        <tr>
                                            <th style={{ border: '1px solid lightgray', background: '#448EE2', color: 'white', paddingTop: '5px', paddingBottom: '5px', fontWeight: 'bold', fontSize: '16px', width: '55px' }}>Sr. No.</th>
                                            <th style={{ border: '1px solid lightgray', background: '#448EE2', color: 'white', paddingTop: '5px', paddingBottom: '5px', fontWeight: 'bold', fontSize: '16px' }}>Description</th>
                                            <th style={{ border: '1px solid lightgray', background: '#448EE2', color: 'white', paddingTop: '5px', paddingBottom: '5px', fontWeight: 'bold', fontSize: '16px' }}>Carat Per Piece</th>
                                            <th style={{ border: '1px solid lightgray', background: '#448EE2', color: 'white', paddingTop: '5px', paddingBottom: '5px', fontWeight: 'bold', fontSize: '16px' }}>Unit Price (USD)</th>
                                            <th style={{ border: '1px solid lightgray', background: '#448EE2', color: 'white', paddingTop: '5px', paddingBottom: '5px', fontWeight: 'bold', fontSize: '16px' }}>Total (USD)</th>
                                            <th style={{ border: '1px solid lightgray', background: '#448EE2', color: 'white', paddingTop: '5px', paddingBottom: '5px', fontWeight: 'bold', fontSize: '16px', width: '100px' }}>Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {invoiceDetailsData?.memo_details?.map((item: any, index: any) => (
                                            <tr key={index}>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}>{index + 1}</td>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}>
                                                    {item?.shape} - {item?.color_intensity}{item?.color_intensity}{item?.color}, {item?.lab} # {item.certificate?.split("=")[1]}
                                                </td>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}>{item.weight}</td>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}>$ {item.stock_price}</td>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}>$ {(Number(item.weight.toFixed(2)) * Number(item.stock_price.toFixed(2))).toFixed(2)}</td>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}></td>
                                            </tr>
                                        ))}
                                        {[...Array(2)].map((_, index) => (
                                            <tr key={index}>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}></td>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}>&nbsp;</td>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}>&nbsp;</td>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}>&nbsp;</td>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}>&nbsp;</td>
                                                <td style={{ border: '1px solid #448EE2', color: '#448EE2', paddingTop: '5px', paddingBottom: '5px', paddingLeft: '5px', fontSize: '15px' }}>&nbsp;</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                            </div>
                        </div>
                    </div>
                    <div>
                        <div style={{ paddingTop: '16px', paddingBottom: '16px', paddingLeft: '5px', paddingRight: '5px', display: 'flex' }}>
                            <div style={{ marginRight: '24px' }}>
                                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#448EE2' }}>Acknowledgement of Entrustment:</span>
                                <span style={{ fontSize: '14px', display: 'block', color: '#448EE2' }}>
                                    We hereby entrust to you the following goods for inspection on an approval basis with the following conditions:
                                </span>
                                <span style={{ fontSize: '14px', display: 'block', color: '#448EE2' }}>(1) The goods remain our property.</span>
                                <span style={{ fontSize: '14px', display: 'block', color: '#448EE2' }}>(2) You cannot sell or pledge or mortgage the said goods, or otherwise deal with them in any manner which is prejudicial to our right.</span>
                                <span style={{ fontSize: '14px', display: 'block', color: '#448EE2' }}>(3) The goods will be returned to us in the same condition in which it was given to you.</span>
                                <span style={{ fontSize: '14px', display: 'block', color: '#448EE2' }}>(4) The diamonds herein on memo are exclusively of written guarantee provided by the supplier of these diamonds.</span>
                            </div>
                            <div>
                                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#448EE2' }}>إقرار بالتحويل:</span>
                                <span style={{ fontSize: '14px', display: 'block', color: '#448EE2' }}>
                                    قرار بالتحويل: نحن بموجب هذا نُسلم لكم البضائع التالية لأغراض الفحص على أساس الموافقة مع الشروط التالية:
                                </span>
                                <span style={{ fontSize: '14px', display: 'block', color: '#448EE2' }}>(1) تبقى البضائع ملكًا لنا.</span>
                                <span style={{ fontSize: '14px', display: 'block', color: '#448EE2' }}>(2) لا يمكنكم بيع أو رهن أو رهن البضائع المذكورة أو التعامل معها بأي طريقة تضر بحقوقنا.</span>
                                <span style={{ fontSize: '14px', display: 'block', color: '#448EE2' }}>(3) سيتم إرجاع البضائع إلينا بنفس الحالة التي تم تسليمها بها.</span>
                                <span style={{ fontSize: '14px', display: 'block', color: '#448EE2' }}>(4) الألماس المذكور في المذكرة هو حصريًا بضمان كتابي مقدم من المورد لهذه الألماس.</span>
                            </div>
                        </div>
                        <div style={{ borderTop: '1px solid #448EE2', paddingLeft: '5px', paddingRight: '5px' }}></div>
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '5px' }}>
                            <div style={{ flex: 1, marginRight: '16px' }}>
                                <span style={{ fontSize: '14px', display: 'block', marginBottom: '10px', color: '#448EE2' }}>
                                    Acknowledgement of entrustment Received above merchandise with my/our risk and liability as per terms conditions mentioned reverse which we have read
                                </span>
                                <div>
                                    <span style={{ fontSize: '16px', lineHeight: '1', color: '#448EE2' }}>Receiver's Signature: _________</span>
                                </div>
                            </div>
                            <div style={{ flex: 1 }}>
                                <div>
                                    <span style={{ fontSize: '16px', lineHeight: '1', color: '#448EE2' }}>For, SILVER SPECIALIST INC DIAMOND & JEWELLERY : ______________________</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

JewelryMemoStaticUI.getLayout = (page: any) => <BlankLayout>{page}</BlankLayout>;

JewelryMemoStaticUI.guestGuard = true;

export default JewelryMemoStaticUI;