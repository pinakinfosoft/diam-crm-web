import React, { useEffect, useState } from "react";
import BlankLayout from "src/@core/layouts/BlankLayout";
import { useRouter } from "next/router";
import { GET_DETAILS_INVOICE } from "src/services/AdminServices";
import { DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants";
import toast from "react-hot-toast";
import moment from "moment";
function JewelryMemoStaticUI() {

    const MemoData: any = localStorage?.getItem('ManualInvoiceData')
    const parsedMemoData = JSON.parse(MemoData); // Now it's a JS object
    const today = new Date();
    const formattedDate = `${today.getDate().toString().padStart(2, '0')}/${(
        today.getMonth() + 1
    )
        .toString()
        .padStart(2, '0')}/${today.getFullYear()}`;

    useEffect(() => {
        if (parsedMemoData) {
            setTimeout(() => {
                window.print();
            }, 1000);
        }
    }, [parsedMemoData]);


    return (

        <div style={{ background: 'white' }}>
            <div id="print-content">

                <div
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%) rotate(-30deg)',
                        fontSize: '175px',
                        color: 'lightgray',
                        opacity: 0.2,
                        zIndex: 0,
                        fontWeight: 1000,
                        whiteSpace: 'nowrap',
                        pointerEvents: 'none',
                        userSelect: 'none',
                    }}
                >
                    PREVIEW
                </div>

                <div
                    style={{
                        width: "100%",
                        height: '100%',
                        minHeight: "100vh",
                        display: 'flex',
                        flexDirection: 'column',
                        alignContent: 'space-around',
                        justifyContent: 'space-between'
                    }}
                >
                    <div style={{ padding: '15px' }}>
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
                                    color: '#301934'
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
                                    color: '#301934'
                                }}>
                                    <span style={{ marginRight: '20px' }}></span> CR No: 149499
                                </p>
                                <p style={{
                                    fontSize: '14px',
                                    lineHeight: '1.2',
                                    display: 'flex',
                                    alignItems: 'center',
                                    marginTop: '8px',
                                    color: '#301934'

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
                                            fontSize: '14px', marginRight: '8px', marginTop: '5px', color: '#301934'
                                        }}>📍</i>
                                        <div>
                                            <p style={{
                                                fontSize: '14px', lineHeight: '0.8', color: '#301934'
                                            }}>أويم بارتكل دايموند اند جولري</p>
                                            <p style={{
                                                fontSize: '14px', lineHeight: '0.8', color: '#301934'
                                            }}>مكتب 308، الطابق الثالث</p>
                                            <p style={{
                                                fontSize: '14px', lineHeight: '0.8', color: '#301934'
                                            }}>مركز أعمال ريجيس شارع بنك الدوحة</p>
                                            <p style={{
                                                fontSize: '14px', lineHeight: '0.8', color: '#301934'
                                            }}>ص.ب. ص.ب 50918، الدوحة - قطر </p>
                                            <p style={{
                                                fontSize: '14px', lineHeight: '0.8', color: '#301934'
                                            }}>س.ت: 194699 </p>
                                        </div>
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        fontSize: '14px',
                                        lineHeight: '1',
                                        color: '#301934'

                                    }}>
                                        <i style={{ fontSize: '14px', marginRight: '8px' }}>📞</i>س.ت: 194699
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        fontSize: '14px',
                                        lineHeight: '1',
                                        color: '#301934'

                                    }}>
                                        <i style={{ fontSize: '14px', marginRight: '8px' }}>📞</i>+ ٩٧٤٤٠٠٦٨٤١٣
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                backgroundColor: "#fff",
                                paddingLeft: "15px",
                                paddingRight: "15px",
                                width: "100%",
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                                <span style={{ color: "#666", fontWeight: "600", fontSize: "18px" }}>S.No:</span>
                                <span style={{ color: "red", fontWeight: "bold", fontSize: "18px" }}>
                                    -
                                </span>
                            </div>

                            {/* Invoice Title */}
                            <div
                                style={{
                                    display: "flex",
                                    marginLeft: "90px",
                                    alignItems: "center",
                                    backgroundColor: "#1d3557",
                                    color: "#fff",
                                    padding: "8px 15px",
                                    borderRadius: "10px",
                                    fontSize: "14px",
                                    fontWeight: "600",
                                }}
                            >
                                <span style={{ fontSize: '18px' }}>Sales Invoice</span>
                                <span style={{ margin: "0 8px" }}>|</span>
                                <span style={{ fontSize: '20px' }}>فاتورة مبيعات</span>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                                <span style={{ color: "#666", fontWeight: "600", fontSize: "18px", }}>Date:</span>
                                <span style={{ color: "#1d3557", fontWeight: "bold", fontSize: "18px", paddingLeft: '5px', paddingRight: '8px' }}>
                                    {formattedDate}
                                </span>
                                <span style={{ color: "#666", fontWeight: "600", fontSize: "20px", }}>تاريخ</span>
                            </div>
                        </div>

                        <div style={{ display: "flex", justifyContent: "center", alignItems: "stretch", marginTop: "20px", width: '100%' }}>
                            <div style={{ flexBasis: "20%", fontWeight: "bold", textAlign: "center", padding: "8px 12px", border: "1px solid #ccc", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                                اسم العميل<br /><span style={{ fontSize: "0.9em", color: "#666" }}>Customer Name</span>
                            </div>
                            <div style={{ flexBasis: "50%", padding: "18px 12px", border: "1px solid #ccc", display: "flex", alignItems: "center" }}>
                                {parsedMemoData?.userDetail?.first_name + parsedMemoData?.userDetail?.last_name}
                            </div>
                            <div style={{ flexBasis: "15%", fontWeight: "bold", textAlign: "center", padding: "8px 12px", border: "1px solid #ccc", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                                رقم الهاتف<br /><span style={{ fontSize: "0.9em", color: "#666" }}>Tel. No:</span>
                            </div>
                            <div style={{ flexBasis: "15%", padding: "18px 12px", border: "1px solid #ccc", display: "flex", alignItems: "center" }}>
                                {parsedMemoData?.userDetail?.phone_number !== '-' && parsedMemoData?.userDetail?.phone_number}
                            </div>
                        </div>


                        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginTop: "20px" }}>
                            <table style={{ borderCollapse: "collapse", width: "100%", border: "1px solid #ccc", fontFamily: "Arial, sans-serif" }}>
                                <thead>
                                    <tr style={{ backgroundColor: "#f8f8f8", fontWeight: "bold", textAlign: "center" }}>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }} rowSpan={2}>S.No</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }} rowSpan={2}>Description</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }} rowSpan={2}>Qty</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }} colSpan={2}>Gold Weight</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }} colSpan={2}>Diamond Weight</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }} rowSpan={2}>Gold Price</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }} rowSpan={2}>Diamond Price</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }} rowSpan={2}>M / Charges</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }} rowSpan={2}>Total</th>
                                    </tr>
                                    <tr style={{ backgroundColor: "#f8f8f8", fontWeight: "bold", textAlign: "center" }}>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }}>Gm</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }}>Mg</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }}>Carat</th>
                                        <th style={{ border: "1px solid #ccc", padding: "4px" }}>Cent</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {parsedMemoData?.stocks?.map((item: any, index: number) => (
                                        <tr key={index}>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>{item?.stock_id}</td>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>                                            {item?.shape_name} - {item?.color_intensity_name} - {item?.color_name} , {item?.lab_name} # {item.certificate?.split("=")[1] || item.report}
                                            </td>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>{item?.quantity}</td>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>-</td>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>-</td>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>{item?.weight}</td>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>-</td>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>-</td>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>$ {item.rate}</td>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>-</td>
                                            <td style={{ border: "1px solid #ccc", padding: "8px" }}>{(Number(item.weight.toFixed(2)) * Number(item.rate.toFixed(2))).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colSpan={10} style={{ border: "1px solid #ccc", padding: "8px", fontWeight: "bold" }}>Total Amount : </td>
                                        <td style={{ border: "1px solid #ccc", padding: "8px", fontWeight: "bold" }}>$ {parsedMemoData?.total}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>


                    <div>
                        <div
                            style={{
                                width: "100%",
                                fontFamily: "Arial, sans-serif",
                                padding: '15px'
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "end",
                                    justifyContent: 'space-between',
                                    gap: "10px",
                                    marginBottom: "10px",
                                    width: '100%'
                                }}
                            >
                                <div style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px",
                                }}>

                                    <span style={{ fontWeight: "bold", fontSize: "14px", marginRight: "10px" }}>طريقة الدفع</span>
                                    <span style={{ fontSize: "12px", marginRight: "10px", color: "#555" }}>Payment Method :</span>

                                    <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                                        <div
                                            style={{
                                                width: "16px",
                                                height: "16px",
                                                border: "1px solid black",
                                                display: "inline-block",
                                                marginRight: "5px",
                                            }}
                                        ></div>
                                        Cheque
                                    </label>

                                    <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                                        <div
                                            style={{
                                                width: "16px",
                                                height: "16px",
                                                border: "1px solid black",
                                                display: "inline-block",
                                                marginRight: "5px",
                                                textAlign: "center",
                                                fontSize: "14px",
                                                fontWeight: "bold",
                                            }}
                                        >

                                        </div>
                                        Cash
                                    </label>

                                    <label style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                                        <div
                                            style={{
                                                width: "16px",
                                                height: "16px",
                                                border: "1px solid black",
                                                display: "inline-block",
                                                marginRight: "5px",
                                            }}
                                        ></div>
                                        Bank
                                    </label>
                                </div>
                                <div style={{ marginTop: "75px" }}>
                                    <div
                                        style={{
                                            borderBottom: "1px solid black",
                                            width: "200px",
                                            marginTop: "5px",
                                        }}
                                    ></div>
                                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                                        <span style={{ fontWeight: "bold", fontSize: "14px", marginRight: "10px" }}>توقيع معتمد</span>
                                        <span style={{ fontSize: "12px", marginRight: "10px", color: "#555" }}>Authorized Signature</span>
                                    </div>
                                </div>
                            </div>


                        </div>

                        <div
                            style={{
                                marginTop: "20px",
                                display: "flex",
                                justifyContent: "space-around",
                                gap: "5px",
                                backgroundColor: "#1d3557",
                                paddingLeft: "10px",
                                paddingRight: "10px",
                                paddingTop: "15px",
                                paddingBottom: "15px",
                            }}
                        >
                            <a href="mailto:silverspecialistincdoha@gmail.com" style={{ textDecoration: "none", color: "#fff", fontSize: "14px" }}>
                                ✉ silverspecialistincdoha@gmail.com
                            </a>
                            <a href="https://www.silverspecialistinc.com" style={{ textDecoration: "none", color: "#fff", fontSize: "14px" }}>
                                🌐 www.silverspecialistinc.com
                            </a>
                            <a href="https://www.instagram.com/silverspecialistinc" style={{ textDecoration: "none", color: "#fff", fontSize: "14px" }}>
                                📷 @silverspecialistinc
                            </a>
                            <a href="https://www.twitter.com/SilverSpecialistInc1" style={{ textDecoration: "none", color: "#fff", fontSize: "14px" }}>
                                ✖ @SilverSpecialistInc1
                            </a>
                            <a href="https://www.facebook.com/SilverSpecialistInc" style={{ textDecoration: "none", color: "#fff", fontSize: "14px" }}>
                                📘 Silver Specialist Inc
                            </a>
                            <a href="https://www.linkedin.com/company/silver-specialist-inc" style={{ textDecoration: "none", color: "#fff", fontSize: "14px" }}>
                                🔗 Silver Specialist Inc
                            </a>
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