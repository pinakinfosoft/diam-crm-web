import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/router";
import { GET_MEMO_DETAILS } from "src/services/AdminServices";
import { DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants";
import toast from "react-hot-toast";
import moment from "moment";
import BlankLayout from "src/@core/layouts/BlankLayout";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const MemoUSA = () => {
    const [invoiceDetailsData, setInvoiceDetailsData] = useState<any>();
    const [isGenerating, setIsGenerating] = useState(false);
    const [currentAction, setCurrentAction] = useState<'pdf' | 'print' | null>(null);
    const router = useRouter();
    const { memoNumber }: any = router.query;
    const contentRef = useRef<HTMLDivElement>(null);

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
    const splitIntoPages = (items: any[]) => {
        if (!items || items.length === 0) return [[]];
        const FIRST_PAGE_ITEMS = 27;
        const OTHER_PAGE_ITEMS = 40;
        const pages = [];
        let currentIndex = 0;
        if (items.length > 0) {
            const firstPageCount = Math.min(FIRST_PAGE_ITEMS, items.length);
            pages.push(items.slice(0, firstPageCount));
            currentIndex = firstPageCount;
        }
        while (currentIndex < items.length) {
            const remainingItems = items.length - currentIndex;
            const itemsForThisPage = Math.min(OTHER_PAGE_ITEMS, remainingItems);
            pages.push(items.slice(currentIndex, currentIndex + itemsForThisPage));
            currentIndex += itemsForThisPage;
        }

        return pages;
    };

    useEffect(() => {
        if (memoNumber) {
            getInvoiceDetailsApi();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [memoNumber]);

    // useEffect(() => {
    //     if (memoNumber && invoiceDetailsData !== undefined && !isGenerating) {
    //         setTimeout(() => {
    //             generatePDF();
    //         }, 1000);
    //     }
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [memoNumber, invoiceDetailsData]);

    const buildPdfDocument = async () => {
        if (!contentRef.current) return null;
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
            compress: true,
        });
        const pages = contentRef.current.querySelectorAll('.pdf-page');
        for (let i = 0; i < pages.length; i++) {
            const page = pages[i] as HTMLElement;
            const canvas = await html2canvas(page, {
                scale: 3,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
                imageTimeout: 0,
                onclone: (clonedDocument) => {
                    const style = clonedDocument.createElement('style');
                    style.textContent = `
                        * {
                            -webkit-font-smoothing: antialiased !important;
                            -moz-osx-font-smoothing: grayscale !important;
                        }
                    `;
                    clonedDocument.head.appendChild(style);
                },
            });
            const imgData = canvas.toDataURL('image/png');
            const pdfWidth = 210;
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            if (i > 0) pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        }

        return pdf;
    };

    const generatePDF = async () => {
        if (isGenerating) {
            return;
        }
        setCurrentAction('pdf');
        setIsGenerating(true);
        try {
            const pdf = await buildPdfDocument();
            if (!pdf) {
                toast.error('Document content is not ready yet.');

                return;
            }
            const fileName = `Memo_${invoiceDetailsData?.memo_number || 'document'}.pdf`;
            pdf.save(fileName);
            toast.success('PDF generated successfully!');
        } catch (error) {
            console.error('Error generating PDF:', error);
            toast.error('Error generating PDF');
        } finally {
            setIsGenerating(false);
            setCurrentAction(null);
        }
    };

    const handlePrint = async () => {
        if (isGenerating) {
            return;
        }
        setCurrentAction('print');
        setIsGenerating(true);
        try {
            const pdf = await buildPdfDocument();
            if (!pdf) {
                toast.error('Document content is not ready yet.');

                return;
            }
            pdf.autoPrint();
            const pdfBlob = pdf.output('blob') as Blob;
            const blobUrl = URL.createObjectURL(pdfBlob);
            const printWindow = window.open(blobUrl, '_blank');
            if (!printWindow) {
                URL.revokeObjectURL(blobUrl);
                toast.error('Please allow pop-ups to print this document.');

                return;
            }
            printWindow.focus();
            toast.success('Print preview opened.');
            setTimeout(() => {
                URL.revokeObjectURL(blobUrl);
            }, 60000);
        } catch (error) {
            console.error('Error preparing print:', error);
            toast.error('Error preparing print');
        } finally {
            setIsGenerating(false);
            setCurrentAction(null);
        }
    };
    const pages = splitIntoPages(invoiceDetailsData?.memo_details || []);
    const isMultiPage = (invoiceDetailsData?.memo_details?.length || 0) > 1;

    const getTotalRows = () => invoiceDetailsData?.memo_details?.length || 0;

    const shouldFooterBeOnPage = (totalRows: number) => {
        if (totalRows <= 11) return 0; // Page 1
        if (totalRows <= 58) return 1; // Page 2

        return 2; // Page 3
    };
    const renderHeader = () => (
        <>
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
                    <img src="/images/SSI/ssi_invoice_logo.png" alt="Silver Specialist Inc Logo" style={{ height: '75px', paddingBottom: '8px' }} />
                    <p style={{ margin: '3px 0', fontSize: '10px', color: '#666', lineHeight: '1.3', textAlign: 'center' }}>
                        {invoiceDetailsData?.company_details?.company_address + ', ' + invoiceDetailsData?.company_details?.company_state + ', ' + invoiceDetailsData?.company_details?.pincode}
                    </p>
                    <p style={{ margin: '3px 0', fontSize: '10px', color: '#666', lineHeight: '1.3' }}>
                        <strong>Office:</strong> {invoiceDetailsData?.company_details?.company_phone} |  <strong>Email:</strong> {invoiceDetailsData?.company_details?.company_email}
                    </p>
                    <p style={{ margin: '3px 0', fontSize: '10px', color: '#666', lineHeight: '1.3' }}>
                        <strong>Website:</strong> www.silverspecialistinc.com
                    </p>
                </div>
                <div style={{ width: '50%', display: 'flex', justifyContent: 'end' }}>
                    <div style={{ textAlign: 'left' }}>
                        <h2 style={{ marginBottom: '10px', fontSize: '20px', fontWeight: 'bolder', color: '#333' }}>
                            MEMORANDUM
                        </h2>
                        <p style={{ margin: '5px 0', fontSize: '16px', color: '#666', lineHeight: '16px' }}>
                            <strong style={{ fontSize: '16px', paddingRight: '4px' }}>Memo Id:</strong> {invoiceDetailsData?.memo_number}
                        </p>
                        <p style={{ margin: '5px 0', fontSize: '16px', color: '#666', lineHeight: '16px' }}>
                            <strong style={{ fontSize: '16px', paddingRight: '4px' }}>Date:</strong>{handleDateAndTimeStamp(invoiceDetailsData?.created_at)}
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
                    <p style={{ fontWeight: 'bold', fontSize: '14px', lineHeight: '1.2', marginBottom: '5px' }}>Consigned To :</p>
                    <p style={{ margin: '2px 0', fontSize: '10px', lineHeight: '1.4' }}>{invoiceDetailsData?.customer_details?.customer_name}</p>
                    <p style={{ margin: '2px 0', fontSize: '10px', minHeight: '14px', lineHeight: '1.4' }}>
                        {invoiceDetailsData?.customer_details?.address || '\u00A0'}
                        {invoiceDetailsData?.customer_details?.address && invoiceDetailsData?.customer_details?.city ? ', ' : ''}
                        {invoiceDetailsData?.customer_details?.city}
                    </p>
                    <p style={{ margin: '2px 0', fontSize: '10px', minHeight: '14px', lineHeight: '1.4' }}>
                        {invoiceDetailsData?.customer_details?.state || '\u00A0'}
                        {invoiceDetailsData?.customer_details?.country && invoiceDetailsData?.customer_details?.state ? ', ' : ''}
                        {invoiceDetailsData?.customer_details?.country}
                        {invoiceDetailsData?.customer_details?.postcode ? ` - ${invoiceDetailsData?.customer_details?.postcode}` : ''}
                    </p>
                    <p style={{ margin: '2px 0', fontSize: '10px', lineHeight: '1.4' }}>Phone: {invoiceDetailsData?.customer_details?.contact_phone !== '-' && invoiceDetailsData?.customer_details?.contact_phone}</p>
                </div>
                <div style={{ width: '50%', textAlign: 'left', border: '1px solid lightgray', borderRadius: '10px', paddingTop: '5px', paddingBottom: '10px', paddingLeft: '15px', paddingRight: '15px' }}>
                    <p style={{ fontWeight: 'bold', fontSize: '14px', lineHeight: '1.2', marginBottom: '5px' }}>Ship To :</p>
                    <p style={{ margin: '2px 0', fontSize: '10px', lineHeight: '1.4' }}>{invoiceDetailsData?.customer_details?.customer_name}</p>
                    <p style={{ margin: '2px 0', fontSize: '10px', minHeight: '14px', lineHeight: '1.4' }}>
                        {invoiceDetailsData?.customer_details?.address || '\u00A0'}
                        {invoiceDetailsData?.customer_details?.address && invoiceDetailsData?.customer_details?.city ? ', ' : ''}
                        {invoiceDetailsData?.customer_details?.city}
                    </p>
                    <p style={{ margin: '2px 0', fontSize: '10px', minHeight: '14px', lineHeight: '1.4' }}>
                        {invoiceDetailsData?.customer_details?.state || '\u00A0'}
                        {invoiceDetailsData?.customer_details?.country && invoiceDetailsData?.customer_details?.state ? ', ' : ''}
                        {invoiceDetailsData?.customer_details?.country}
                        {invoiceDetailsData?.customer_details?.postcode ? ` - ${invoiceDetailsData?.customer_details?.postcode}` : ''}
                    </p>
                    <p style={{ margin: '2px 0', fontSize: '10px', lineHeight: '1.4' }}>Phone: {invoiceDetailsData?.customer_details?.contact_phone !== '-' && invoiceDetailsData?.customer_details?.contact_phone}</p>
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
                        <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8' }}>TRACKING #</th>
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
                        </td>
                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{invoiceDetailsData?.report_date ? new Date(invoiceDetailsData?.report_date).toLocaleDateString("en-GB").split('/').join(' ') : '-'}
                        </td>
                    </tr>
                </tbody>
            </table>
        </>
    );

    const renderFooter = (isLastPage: boolean) => (
        <>
            {isLastPage && (
                <div style={{ paddingTop: '10px' }}>
                    <div style={{ marginTop: "10px", marginBottom: '15px' }}>
                        <p style={{ fontSize: '16px', margin: 0 }}>
                            <strong>Signature:</strong> __________________________
                        </p>
                    </div>
                    <div style={{ width: '100%', textAlign: 'center', fontSize: '9px', lineHeight: '12px', marginBottom: '15px' }}>
                        The diamonds herein invoiced have been purchased from legitimate sources not involved in funding conflict, in cssiiance with UN Resolutions. The Seller hereby guarantees that these diamonds are conflict-free and confirms adherence to the WDC SoW Guidelines. They have not been obtained in violation of application National laws/ or sanctions by the U.S Department of Treasury's office of Foreign Assets (OFAC). The invoice does not contain any diamond (or product containing diamonds) which originated from,manufactured in or transited through Russia. Therefore the shipment is also not subject to restrictions of Reg. EU 833/2014 (Article 3P). The acceptance of goods herein invoiced will be as per WFDB Guidelines.
                    </div>
                    <div style={{ width: '100%', textAlign: 'left', fontSize: '12px', lineHeight: '16px', display: 'flex', flexDirection: 'column' }}>
                        <span><strong>ACH/WIRE/CHECK:</strong> SILVER SPECIALIST INC USA INC</span>
                        <span><strong>BANK:</strong> J P MORGAN CHASE BANK</span>
                        <span><strong>Account:</strong> 653915556</span>
                        <span><strong>Routing code:</strong> 021000021</span>
                        <span><strong>Swift code:</strong> CHASUS33XXX</span>
                        <span><strong>Zelle Email:</strong> silverspecialistincusa@gmail.com</span>
                    </div>
                </div>
            )}
        </>
    );

    const renderStockTable = (items: any[], isLastPage: boolean = false) => (
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px" }}>
            <thead>
                <tr>
                    <th style={{ width: "13%", border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>Stock #</th>
                    <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>Description</th>
                    <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>Qty</th>
                    <th style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>Carat</th>
                    <th style={{ width: "15%", border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>Price Per ct.</th>
                    <th style={{ width: "10%", border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', textAlign: "left", fontSize: '12px', background: '#E8E8E8', textTransform: 'uppercase' }}>TOTAL</th>
                </tr>
            </thead>
            <tbody>
                {items?.map((item: any, index: number) => (
                    <tr key={index}>
                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{item?.stock_id}</td>
                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px', textTransform: 'uppercase' }}>
                            {item.description ? item?.description : [
                                item?.shape && `${item.shape},`,
                                item?.color_intensity,
                                item?.color && `${item.color},`,
                                item?.clarity && `${item.clarity}`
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
                                        : ''}
                        </td>
                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{item?.quantity}</td>
                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{item?.weight}</td>
                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {item.stock_price}</td>
                        <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {(Number(item?.weight?.toFixed(2)) * Number(item.stock_price.toFixed(2))).toFixed(2)}</td>
                    </tr>
                ))}
                {isLastPage && (
                    <>
                        <tr>
                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{invoiceDetailsData?.total_diamond_count}</td>
                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>{invoiceDetailsData?.total_weight !== undefined && invoiceDetailsData?.total_weight !== null ? Number(invoiceDetailsData.total_weight).toFixed(2) : '0.00'}</td>
                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>Sub Total</td>
                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {invoiceDetailsData?.total_item_price.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}></td>
                            <td style={{ border: "0px", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>Shipping Charges</td>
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
                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {invoiceDetailsData?.discount === null ||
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
                            <td style={{ border: "0.1px solid lightgray", paddingLeft: '5px', paddingRight: '5px', fontSize: '12px' }}>$ {invoiceDetailsData?.total_price ? invoiceDetailsData?.total_price?.toFixed(2) : '0'}</td>
                        </tr>
                    </>
                )}
            </tbody>
        </table>
    );

    return (
        <>
            <style dangerouslySetInnerHTML={{
                __html: `
                * {
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                    -webkit-font-smoothing: antialiased !important;
                    -moz-osx-font-smoothing: grayscale !important;
                }
                .pdf-page {
                    width: 210mm;
                    max-width: 210mm;
                    padding: 5mm;
                    margin: 0 auto;
                    background: white;
                    box-sizing: border-box;
                    position: relative;
                    overflow: visible;
                }
                .pdf-page:not(:last-child) {
                    margin-bottom: 10px;
                }
                .page-content {
                    display: block;
                    padding: 5mm;
                    border: 1px solid #efefef;
                    -webkit-font-smoothing: antialiased !important;
                    text-rendering: optimizeLegibility !important;
                }
                @media print {
                    body {
                        margin: 0;
                        padding: 0;
                    }
                    .pdf-page {
                        margin: 0;
                        padding: 15mm;
                        page-break-after: always;
                        page-break-inside: avoid;
                        border: 1px solid #000;
                    }
                    .pdf-page:last-child {
                        page-break-after: auto;
                    }
                    .no-print {
                        display: none !important;
                    }
                    @page {
                        size: A4;
                        margin: 0;
                    }
                }
            `}} />
            <div className="no-print" style={{
                position: 'fixed',
                top: '20px',
                right: '20px',
                zIndex: 1000,
                display: 'flex',
                gap: '10px'
            }}>
                <button
                    onClick={handlePrint}
                    disabled={isGenerating}
                    style={{
                        padding: '12px 24px',
                        background: isGenerating ? '#ccc' : '#4F8D69',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: isGenerating ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                >
                    {isGenerating && currentAction === 'print' ? 'Preparing...' : 'Print'}
                </button>
                <button
                    onClick={generatePDF}
                    disabled={isGenerating}
                    style={{
                        padding: '12px 24px',
                        background: isGenerating ? '#ccc' : '#BC5181',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: isGenerating ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                >
                    {isGenerating && currentAction === 'pdf' ? 'Generating...' : 'Download PDF'}
                </button>
            </div>

            <div id="print-content">
                <div style={{
                    fontFamily: "Arial, sans-serif",
                    fontSize: "12px",
                    margin: "0",
                    padding: "20px",
                    background: '#f5f5f5',
                }}>
                    <div ref={contentRef} style={{ fontFamily: "Arial, sans-serif" }}>

                        {isGenerating && (
                            <div style={{
                                position: 'fixed',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                background: 'white',
                                padding: '20px',
                                borderRadius: '8px',
                                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                                zIndex: 9999
                            }}>
                                <p style={{ margin: 0, fontSize: '16px' }}>
                                    {currentAction === 'print' ? 'Preparing Print...' : 'Generating PDF...'}
                                </p>
                            </div>
                        )}

                        {/* ==================== PAGE 1: Header + Table ==================== */}
                        {pages.map((pageItems, pageIndex) => {
                            const totalRows = getTotalRows();
                            const footerPageIndex = shouldFooterBeOnPage(totalRows);
                            const showFooterOnThisPage = pageIndex === footerPageIndex;

                            return (
                                <div key={pageIndex} className="pdf-page">
                                    <div className="page-content">
                                        {pageIndex === 0 && renderHeader()}
                                        {renderStockTable(pageItems, pageIndex === pages.length - 1)}
                                        {showFooterOnThisPage && (
                                            <>
                                                {/* Signature */}
                                                <div style={{ marginTop: "20px" }}>
                                                    <p style={{ fontSize: '20px' }}>
                                                        <strong>Signature:</strong> __________________________
                                                    </p>
                                                </div>

                                                {/* Diamond Disclaimer */}
                                                <div style={{ width: '100%', textAlign: 'center', fontSize: '11px', lineHeight: '15px' }}>
                                                    The diamonds herein invoiced have been purchased from legitimate sources not involved in funding conflict, in cssiiance with UN Resolutions. The Seller hereby guarantees that these diamonds are conflict-free and confirms adherence to the WDC SoW Guidelines. They have not been obtained in violation of application National laws/ or sanctions by the U.S Department of Treasury's office of Foreign Assets (OFAC). The invoice does not contain any diamond (or product containing diamonds) which originated from,manufactured in or transited through Russia. Therefore the shipment is also not subject to restrictions of Reg. EU 833/2014 (Article 3P). The acceptance of goods herein invoiced will be as per WFDB Guidelines.
                                                </div>

                                                {/* ACH/WIRE Details */}
                                                <div style={{ width: '100%', textAlign: 'left', fontSize: '15px', paddingTop: '15px', lineHeight: '20px', display: 'flex', flexDirection: 'column' }}>
                                                    <span><strong>ACH/WIRE/CHECK:</strong> SILVER SPECIALIST INC USA INC</span>
                                                    <span><strong>BANK:</strong> J P MORGAN CHASE BANK</span>
                                                    <span><strong>Account:</strong> 653915556</span>
                                                    <span><strong>Routing code:</strong> 021000021</span>
                                                    <span><strong>Swift code –</strong> CHASUS33XXX</span>
                                                    <span><strong>Zelle Email:</strong> silverspecialistincusa@gmail.com</span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        {/* ==================== FOOTER PAGE (if needed) ==================== */}
                        {(() => {
                            const totalRows = getTotalRows();
                            const footerPageIndex = shouldFooterBeOnPage(totalRows);

                            // If footer should be on a page beyond the data pages
                            if (footerPageIndex >= pages.length) {
                                return (
                                    <div className="pdf-page">
                                        <div className="page-content">
                                            {/* Signature */}
                                            <div style={{ marginTop: "20px" }}>
                                                <p style={{ fontSize: '20px' }}>
                                                    <strong>Signature:</strong> __________________________
                                                </p>
                                            </div>

                                            {/* Diamond Disclaimer */}
                                            <div style={{ width: '100%', textAlign: 'center', fontSize: '11px', lineHeight: '15px' }}>
                                                The diamonds herein invoiced have been purchased from legitimate sources not involved in funding conflict, in cssiiance with UN Resolutions. The Seller hereby guarantees that these diamonds are conflict-free and confirms adherence to the WDC SoW Guidelines. They have not been obtained in violation of application National laws/ or sanctions by the U.S Department of Treasury's office of Foreign Assets (OFAC). The invoice does not contain any diamond (or product containing diamonds) which originated from,manufactured in or transited through Russia. Therefore the shipment is also not subject to restrictions of Reg. EU 833/2014 (Article 3P). The acceptance of goods herein invoiced will be as per WFDB Guidelines.
                                            </div>

                                            {/* ACH/WIRE Details */}
                                            <div style={{ width: '100%', textAlign: 'left', fontSize: '15px', paddingTop: '15px', lineHeight: '20px', display: 'flex', flexDirection: 'column' }}>
                                                <span><strong>ACH/WIRE/CHECK:</strong> SILVER SPECIALIST INC USA INC</span>
                                                <span><strong>BANK:</strong> J P MORGAN CHASE BANK</span>
                                                <span><strong>Account:</strong> 653915556</span>
                                                <span><strong>Routing code:</strong> 021000021</span>
                                                <span><strong>Swift code –</strong> CHASUS33XXX</span>
                                                <span><strong>Zelle Email:</strong> silverspecialistincusa@gmail.com</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }

                            return null;
                        })()}

                    </div>
                </div>
            </div>
        </>
    );
};

MemoUSA.getLayout = (page: any) => <BlankLayout>{page}</BlankLayout>

MemoUSA.guestGuard = true

export default MemoUSA;
