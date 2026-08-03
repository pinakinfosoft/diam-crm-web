import React, { useEffect, useState } from "react";
import {
  Grid,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Divider,
} from "@mui/material";
import { SIDEBAR_LOGO } from "src/AppConfig";
import BlankLayout from "src/@core/layouts/BlankLayout";
import { GET_DETAILS_INVOICE } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { useRouter } from "next/router";
import { DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants";
import moment from "moment";

const Invoice = () => {

  const [invoiceDetailsData, setInvoiceDetailsData] = useState<any>();
  const router = useRouter();
  const { invoiceNumber }: any = router.query;

  const getInvoiceDetailsApi = async () => {
    try {
      const data = await GET_DETAILS_INVOICE(invoiceNumber);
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
    if (invoiceNumber) {
      getInvoiceDetailsApi();
    }
  }, [invoiceNumber]);

  useEffect(() => {
    if (invoiceNumber && invoiceDetailsData !== undefined) {
      window.print();
    }
  }, [invoiceNumber, invoiceDetailsData]);

  const handleDateAndTimeStamp = (timestamp: number) => {
    const date = moment(timestamp);
    const formattedDate = date.format("DD-MM-YYYY");
    const formattedTime = date?.format("LT");

    return `${formattedDate} at ${formattedTime}`;
  };

  return (
    <div id="print-content">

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
                {invoiceDetailsData?.company_details?.company_address + ', ' + invoiceDetailsData?.company_details?.company_state + ', ' + invoiceDetailsData?.company_details?.pincode}
              </p>
              <p style={{ margin: "0", fontSize: "12px" }}><strong style={{ marginRight: "2px" }} >MOB: </strong> {invoiceDetailsData?.company_details?.company_phone}</p>
              <p style={{ margin: "0", fontSize: "12px" }}><strong style={{ marginRight: "2px" }} >Email: </strong>{invoiceDetailsData?.company_details?.company_email}</p>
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
                <strong>M/s:</strong> {invoiceDetailsData?.customer_name}
              </p>
              <p style={{ fontSize: "13px", margin: "0" }}>{invoiceDetailsData?.address}</p>
              <p style={{ fontSize: "13px", margin: "0" }}>
                {invoiceDetailsData?.city} - {invoiceDetailsData?.pincode}
              </p>
            </div>
            <div style={{ flex: "1", padding: "4px" }}>
              <p style={{ fontSize: "13px", margin: "0" }}>
                <strong>Invoice No:</strong> {invoiceDetailsData?.invoice_number}
              </p>
              <p style={{ fontSize: "13px", margin: "0" }}>
                <strong>Date:</strong> {handleDateAndTimeStamp(invoiceDetailsData?.created_at)}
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
              {invoiceDetailsData?.invoice_details?.map((t: any, index: any) => (
                <tr key={t?.id}>
                  <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{index + 1}</td>
                  <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{t?.description ? t?.description : t.stock_id ? t.stock_id : [
                                t?.shape && `${t?.shape},`,
                                t?.color_intensity,
                                t?.color && `${t?.color},`,
                                t?.certificate && t?.clarity && `${t?.clarity}`
                            ]
                                .filter(Boolean)
                                .join(' ')
                            }</td>
                  <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}></td>
                  <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{t?.quantity}</td>
                  <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{t?.weight}</td>
                  <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{t?.stock_price}</td>
                  <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>
                    {invoiceDetailsData?.tax_data?.map((tax: any) => tax?.value).join(", ")}%
                  </td>
                  <td style={{ border: "1px solid black", fontSize: '13px', paddingLeft: "3px" }}>{(t?.weight * t?.stock_price).toFixed(2)}</td>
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
                    <span><strong>{invoiceDetailsData?.total_item_price.toFixed(2)}</strong></span>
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
              <p style={{ margin: 0, fontSize: '13px' }}>Bank Name: {invoiceDetailsData?.bank_name}</p>
              <p style={{ margin: 0, fontSize: '13px' }}>Branch: {invoiceDetailsData?.bank_branch}</p>
              <p style={{ margin: 0, fontSize: '13px' }}>A/C No.: {invoiceDetailsData?.ac_number}</p>
              <p style={{ margin: 0, fontSize: '13px' }}>RTGS/IFSC Code: {invoiceDetailsData?.bank_branch_code}</p>
            </div>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid black' }}>
            <div style={{ flex: 8, borderRight: '1px solid black', padding: '4px' }}>
              <p style={{ margin: 0, fontSize: '13px' }}><strong>Total GST :</strong> Eight Hundred Forty One And Thirty Paise Only</p>
              <p style={{ margin: 0, fontSize: '13px' }}><strong>Bill Amount :</strong> Fifty Six Thousand Nine Hundred Twenty Eight Only</p>
            </div>
            <div style={{ flex: 4, padding: '4px' }}>
              <p style={{ margin: 0, fontSize: '12px' }}><strong>Taxable Amount :</strong> {invoiceDetailsData?.total_tax_price.toFixed(2)}</p>
              {invoiceDetailsData?.tax_data?.map((t: any, index: any) => (
                <p key={index} style={{ margin: 0, fontSize: '13px' }}><strong>{t?.name} : {t?.value}%</strong></p>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid black', height: '60px' }}>
            <div style={{ flex: 8, borderRight: '1px solid black', padding: '4px', fontSize: '13px' }}>
              <p style={{ margin: 0, fontSize: '13px' }}><strong>Note :</strong></p>
            </div>
            <div style={{ flex: 4, padding: '4px', fontSize: '12px' }}>
              <p style={{ margin: 0 }}><strong>Grand Total:</strong> {invoiceDetailsData?.total_price.toFixed(2)}</p>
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

Invoice.getLayout = (page: any) => <BlankLayout>{page}</BlankLayout>;

Invoice.guestGuard = true;

export default Invoice;
