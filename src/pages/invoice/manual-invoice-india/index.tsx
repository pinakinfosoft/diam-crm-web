import React, { useEffect } from "react";
import BlankLayout from "src/@core/layouts/BlankLayout";

const InvoiceData = () => {

    const MemoData: any = localStorage?.getItem('ManualInvoiceData')
    const parsedMemoData = JSON.parse(MemoData);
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


            <div style={{ border: "1px solid black", margin: "20px" }}>

                <div style={{ borderBottom: "1px solid black", padding: "16px" }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                        <div style={{ flex: "0 0 16.66%" }}>
                            <img src="/images/SSI/ssi_invoice_logo.png" alt="Logo" height={90} width={200} />
                        </div>
                        <div style={{ flex: "1", textAlign: "center" }}>
                            <h5 style={{ fontWeight: "bold", color: "blue", margin: "0", fontSize: "20px", marginBottom: "5px" }}>
                                {/* {invoiceDetailsData?.company_name} */}
                                OM PARTICAL
                            </h5>
                            <p style={{ margin: "0", fontSize: "12px" }}>
                                {/* {invoiceDetailsData?.company_address}, {invoiceDetailsData?.company_city}, {invoiceDetailsData?.company_state} */}
                                M-24, Gujarat Hira Bourse, gems and jewellery park, ONGC Road, Icchapore, Surat – 394510, Gujarat
                            </p>
                            <p style={{ margin: "0", fontSize: "12px" }}><strong style={{ marginRight: "2px" }} >MOB: </strong> 1234567890</p>
                            <p style={{ margin: "0", fontSize: "12px" }}><strong style={{ marginRight: "2px" }} >Email: </strong>silverspecialistinc@gmail.com</p>
                            <p style={{ margin: "0", fontWeight: "bold", fontSize: "12px" }}>
                                MSME No.:
                                {/* {invoiceDetailsData?.registration_number} */}
                            </p>
                        </div>
                    </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid", padding: "0 4px" }}>
                    <strong style={{ fontSize: "15px" }}>Debit Memo</strong>
                    <strong style={{ fontSize: "15px" }}>TAX INVOICE</strong>
                    <strong style={{ fontSize: "15px" }}>Original</strong>
                </div>

                <div style={{ padding: "0 2px" }}>
                    <div style={{ display: "flex" }}>
                        <div style={{ flex: "2", borderRight: "1px solid", padding: "4px" }}>
                            <p style={{ fontSize: "13px", margin: "0" }}>
                                <strong>M/s:</strong> {parsedMemoData?.userDetail?.first_name + parsedMemoData?.userDetail?.last_name}
                            </p>
                            <p style={{ fontSize: "13px", margin: "0" }}>{parsedMemoData?.userDetail?.address}</p>
                            <p style={{ fontSize: "13px", margin: "0" }}>
                                {parsedMemoData?.userDetail?.city} - {parsedMemoData?.userDetail?.pincode}
                            </p>
                        </div>
                        <div style={{ flex: "1", padding: "4px" }}>
                            <p style={{ fontSize: "13px", margin: "0" }}>
                                <strong>Invoice No:</strong> Preview
                            </p>
                            <p style={{ fontSize: "13px", margin: "0" }}>
                                <strong>Date:</strong> {formattedDate}
                            </p>
                        </div>
                    </div>
                </div>

                <div style={{ overflowX: "auto", padding: "0 4px" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead style={{ backgroundColor: "#f5f5f5" }}>
                            <tr>
                                <th style={{ border: "1px solid black", fontWeight: "bold", fontSize: '13px' }}>Sr No</th>
                                <th style={{ border: "1px solid black", fontWeight: "bold", fontSize: '13px' }}>Product Name</th>
                                <th style={{ border: "1px solid black", fontWeight: "bold", fontSize: '13px' }}>HSN/SAC</th>
                                <th style={{ border: "1px solid black", fontWeight: "bold", fontSize: '13px' }}>Qty</th>
                                <th style={{ border: "1px solid black", fontWeight: "bold", fontSize: '13px' }}>Weight</th>
                                <th style={{ border: "1px solid black", fontWeight: "bold", fontSize: '13px' }}>Rate</th>
                                <th style={{ border: "1px solid black", fontWeight: "bold", fontSize: '13px' }}>GST %</th>
                                <th style={{ border: "1px solid black", fontWeight: "bold", fontSize: '13px' }}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {parsedMemoData?.stocks?.map((t: any, index: any) => (
                                <tr key={t?.id}>
                                    <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{index + 1}</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{t?.stock_id}</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}></td>
                                    <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{t?.quantity}</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{t?.weight}</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{t?.rate}</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>
                                    </td>
                                    <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{(t?.weight * t?.rate).toFixed(2)}</td>
                                </tr>
                            ))}

                            {[...Array(4)].map((_, index) => (
                                <tr key={index}>
                                    <td style={{ border: "1px solid black", fontSize: '13px' }}>&nbsp;</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px' }}>&nbsp;</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px' }}>&nbsp;</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px' }}>&nbsp;</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px' }}>&nbsp;</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px' }}>&nbsp;</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px' }}>&nbsp;</td>
                                    <td style={{ border: "1px solid black", fontSize: '13px' }}>&nbsp;</td>
                                </tr>
                            ))}

                            <tr>
                                <td colSpan={6} style={{ border: "1px solid black", fontWeight: "bold", fontSize: '12px', paddingLeft: '4px' }}>
                                    <strong>
                                        GSTIN NO. :
                                    </strong>  24AMKPP0659C1Z6
                                </td>
                                <td colSpan={2} style={{ border: "1px solid black", paddingLeft: "4px", paddingRight: "4px" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: '12px' }}>
                                        <span><strong>Sub Total :</strong></span>
                                        <span><strong>{parsedMemoData?.subtotal}</strong></span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', borderBottom: '1px solid black' }}>
                        <div style={{ flex: 8, padding: '8px' }}>
                            <p style={{ fontWeight: 'bold', margin: 0, fontSize: '13px' }}>Bank Details:</p>
                            <p style={{ margin: 0, fontSize: '13px' }}>Bank Name: -</p>
                            <p style={{ margin: 0, fontSize: '13px' }}>Branch: -</p>
                            <p style={{ margin: 0, fontSize: '13px' }}>A/C No.: -</p>
                            <p style={{ margin: 0, fontSize: '13px' }}>RTGS/IFSC Code: -</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', borderBottom: '1px solid black' }}>
                        <div style={{ flex: 8, borderRight: '1px solid black', padding: '4px' }}>
                            <p style={{ margin: 0, fontSize: '13px' }}><strong>Total GST :</strong> Eight Hundred Forty One And Thirty Paise Only</p>
                            <p style={{ margin: 0, fontSize: '13px' }}><strong>Bill Amount :</strong> Fifty Six Thousand Nine Hundred Twenty Eight Only</p>
                        </div>
                        <div style={{ flex: 4, padding: '4px' }}>
                            <p style={{ margin: 0, fontSize: '12px' }}><strong>Taxable Amount :</strong> -</p>
                            {/* {invoiceDetailsData?.tax_data?.map((t: any, index: any) => ( */}
                            {/* <p key={index} style={{ margin: 0, fontSize: '13px' }}><strong>{t?.name} : {t?.value}%</strong></p> */}
                            {/* ))} */}
                        </div>
                    </div>
                    <div style={{ display: 'flex', borderBottom: '1px solid black', height: '60px' }}>
                        <div style={{ flex: 8, borderRight: '1px solid black', padding: '4px', fontSize: '13px' }}>
                            <p style={{ margin: 0, fontSize: '13px' }}><strong>Note :</strong></p>
                        </div>
                        <div style={{ flex: 4, padding: '4px', fontSize: '12px' }}>
                            <p style={{ margin: 0 }}><strong>Grand Total:</strong> {parsedMemoData?.total}</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex' }}>
                        <div style={{ flex: 8, padding: '4px' }}>
                            <p style={{ fontWeight: 'bold', marginTop: '8px', fontSize: '13px' }}>Terms & Conditions:</p>
                            <p style={{ margin: 0, fontSize: '13px' }}>1. Goods once sold will not be taken back.</p>
                            <p style={{ margin: 0, fontSize: '13px' }}>2. Interest @18% p.a. will be charged if payment is late.</p>
                            <p style={{ margin: 0, fontSize: '13px' }}>3. Our risk and responsibility ceases as soon as the goods leave our premises.</p>
                            <p style={{ margin: 0, fontSize: '13px' }}>4. "Subject to 'SURAT' Jurisdiction only. E.&.O.E"</p>
                        </div>
                        <div style={{ flex: 4, padding: '4px' }}>
                            <p style={{ height: '70px', margin: 0, fontSize: '15px' }}><strong>For, Om Partical LLP</strong></p>
                            <p style={{ margin: 0, fontSize: '10px' }}><strong>(Authorised Signatory)</strong></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

InvoiceData.getLayout = (page: any) => <BlankLayout>{page}</BlankLayout>;

InvoiceData.guestGuard = true;

export default InvoiceData;
