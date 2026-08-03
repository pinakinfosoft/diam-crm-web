import React, { useEffect, useState } from "react";
import BlankLayout from "src/@core/layouts/BlankLayout";

const InvoiceUSAPrintDemo = () => {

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
                    fontFamily: "Arial, sans-serif",
                    fontSize: "12px",
                    margin: "0",
                    padding: "20px",
                }}
            >
                <div
                    style={{
                        width: "100%",
                        border: "1px solid #000",
                        padding: "20px",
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
                                        <strong style={{ fontSize: '16px', paddingRight: '4px' }}>Invoice Id:</strong> ---Demo print
                                    </p>
                                    <p style={{ margin: '5px 0', fontSize: '16px', color: '#666', lineHeight: '16px' }}>
                                        <strong style={{ fontSize: '16px', paddingRight: '4px' }}>Date:</strong>{formattedDate}
                                    </p>
                                    <p style={{ margin: '5px 0', fontSize: '16px', color: '#666', lineHeight: '16px' }}>
                                        <strong style={{ fontSize: '16px', paddingRight: '4px' }}>Printed on:</strong>{formattedDate}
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
                                <p style={{ margin: 0, fontSize: '10px' }}>{parsedMemoData?.userDetail?.first_name + parsedMemoData?.userDetail?.last_name}</p>
                                <p style={{ margin: 0, fontSize: '10px', minHeight: '14px' }}>
                                    {parsedMemoData?.userDetail?.address || '\u00A0'}
                                    {parsedMemoData?.userDetail?.address && parsedMemoData?.userDetail?.city ? ', ' : ''}
                                    {parsedMemoData?.userDetail?.city}
                                </p>
                                <p style={{ margin: 0, fontSize: '10px', minHeight: '14px' }}>
                                    {parsedMemoData?.userDetail?.state || '\u00A0'}
                                    {parsedMemoData?.userDetail?.country && parsedMemoData?.userDetail?.state ? ', ' : ''}
                                    {parsedMemoData?.userDetail?.country}
                                    {parsedMemoData?.userDetail?.postcode ? ` - ${parsedMemoData?.userDetail?.postcode}` : ''}
                                </p>
                                <p style={{ margin: 0, fontSize: '10px' }}>Phone: {parsedMemoData?.userDetail?.phone_number !== '-' && parsedMemoData?.userDetail?.phone_number}</p>
                            </div>
                            <div style={{ width: '50%', textAlign: 'left', border: '1px solid lightgray', borderRadius: '10px', paddingTop: '5px', paddingBottom: '10px', paddingLeft: '15px', paddingRight: '15px' }}>
                                <p style={{ fontWeight: 'bold', fontSize: '14px', lineHeight: '0px' }}>Ship To:</p>
                                <p style={{ margin: 0, fontSize: '10px' }}>{parsedMemoData?.userDetail?.first_name + parsedMemoData?.userDetail?.last_name}</p>
                                <p style={{ margin: 0, fontSize: '10px', minHeight: '14px' }}>
                                    {parsedMemoData?.userDetail?.address || '\u00A0'}
                                    {parsedMemoData?.userDetail?.address && parsedMemoData?.userDetail?.city ? ', ' : ''}
                                    {parsedMemoData?.userDetail?.city}
                                </p>
                                <p style={{ margin: 0, fontSize: '10px', minHeight: '14px' }}>
                                    {parsedMemoData?.userDetail?.state || '\u00A0'}
                                    {parsedMemoData?.userDetail?.country && parsedMemoData?.userDetail?.state ? ', ' : ''}
                                    {parsedMemoData?.userDetail?.country}
                                    {parsedMemoData?.userDetail?.postcode ? ` - ${parsedMemoData?.userDetail?.postcode}` : ''}
                                </p>
                                <p style={{ margin: 0, fontSize: '10px' }}>Phone: {parsedMemoData?.userDetail?.phone_number !== '-' && parsedMemoData?.userDetail?.phone_number}</p>  </div>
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
                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{parsedMemoData?.fieldData?.contactData ? parsedMemoData?.fieldData?.contactData : '-'}</td>
                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{parsedMemoData?.fieldData?.salespersonData ? parsedMemoData?.fieldData?.salespersonData : '-'}</td>
                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{parsedMemoData?.fieldData?.custOrderData ? parsedMemoData?.fieldData?.custOrderData : '-'}</td>
                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{parsedMemoData?.fieldData?.shipViaData ? parsedMemoData?.fieldData?.shipViaData : '-'}</td>
                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>
                                        {parsedMemoData?.fieldData?.trackingData ? parsedMemoData?.fieldData?.trackingData : '-'}
                                    </td>
                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{parsedMemoData?.fieldData?.reportdateData ? new Date(parsedMemoData?.fieldData?.reportdateData).toLocaleDateString("en-GB").split('/').join(' ') : '-'}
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
                                {parsedMemoData?.stocks?.map((item: any, index: number) => (
                                    <tr key={index}>
                                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{item?.stock_id}</td>
                                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px', textTransform: 'uppercase' }}>
                                            {[
                                                item?.shape_name && `${item.shape_name},`,
                                                item?.color_intensity_name,
                                                item?.color_name && `${item.color_name},`,
                                                item?.certificate && item?.clarity_name && `${item.clarity_name}`
                                            ]
                                                .filter(Boolean)
                                                .join(' ')
                                            }
                                            {(item.certificate || item.report) ? ', ' : ''}
                                            {item?.lab_name}{' '}
                                            {item.certificate?.split('=')[1] && item?.lab_name
                                                ? `# ${item.certificate?.split('=')[1]}`
                                                : item.certificate?.split('=')[1]
                                                    ? `# ${item.certificate?.split('=')[1]}`
                                                    : item.report
                                                        ? `# ${item.report}`
                                                        : ''}
                                        </td>
                                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{item?.quantity}</td>
                                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{item?.weight}</td>                                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {item.rate}</td>
                                        <td style={{
                                            border: "0.1px solid lightgray",
                                            paddingLeft: '5px',
                                            paddingRight: '5px',
                                            fontSize: '12px'
                                        }}>
                                            ${(
                                                parseFloat(item.weight || 0) * parseFloat(item.rate || 0)
                                            ).toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                                <tr>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>Sub Total</td>
                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {parsedMemoData?.subtotal}</td>
                                </tr>
                                <tr>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>Shipping Charges</td>
                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {parsedMemoData?.shippingCharge}
                                    </td>
                                </tr>
                                <tr>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>Discount</td>
                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {parsedMemoData?.discount}
                                    </td>
                                </tr>
                                <tr>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                                    <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px', fontWeight: 'bold' }}>TOTAL</td>
                                    <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {parsedMemoData?.total}</td>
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
                                <strong>  ACH/WIRE: </strong>
                            </span>
                            <span>
                                <strong>Account : </strong> J P MORGAN CHASE BANK
                            </span>
                            <span>
                                <strong>INC/Account# : </strong>  653915556
                            </span>
                            <span>
                                <strong>  Routing code: </strong> 021000021
                            </span>
                            <span>
                                <strong> Swift code – </strong>  CHASUS33XXX
                            </span>
                            <span>
                                <strong> Zelle Email:  </strong>  silverspecialistincusa@gmail.com
                            </span>
                        </div>
                        {/* <div style={{ width: '100%', textAlign: 'left', fontSize: '9px', paddingTop: '6px' }} >
                            DIAMOND TRACK Online TM - Copyright ©2024 Blueground Technologies LLC
                        </div> */}
                    </div>
                </div>
            </div>
        </div>
    );
};

InvoiceUSAPrintDemo.getLayout = (page: any) => <BlankLayout>{page}</BlankLayout>

InvoiceUSAPrintDemo.guestGuard = true

export default InvoiceUSAPrintDemo;
