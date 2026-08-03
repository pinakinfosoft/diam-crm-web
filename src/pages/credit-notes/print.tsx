/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import moment from 'moment';
import { CURRENCY_VALUE } from 'src/AppConfig';
import { GET_USER_ALL_CREDIT_NOTES } from 'src/services/AdminServices';
import { useCreditNote } from 'src/hooks/useCreditNote';

const CreditNotePrint = () => {

    const [creditNoteData, setCreditNoteDataLocal] = useState<any>(null);

    const router = useRouter();
    const { id } = router.query;
    const { currentCreditNote, loading, storeCreditNote, setLoading, setError } = useCreditNote();

    const getCreditNoteData = async () => {
        try {
            setLoading(true);
            if (currentCreditNote) {
                setCreditNoteDataLocal(currentCreditNote);
                setLoading(false);

                return;
            }
            if (id) {
                const decodedId: any = Buffer.from(id as string, 'base64').toString('utf-8');
                const data = await GET_USER_ALL_CREDIT_NOTES(decodedId);
                if (data?.code === 200 || data?.code === '200') {
                    setCreditNoteDataLocal(data?.data);
                    storeCreditNote(data?.data);
                } else {
                    setError(data?.message || 'Failed to load credit note data');
                    toast.error(data?.message || 'Failed to load credit note data');
                }
            }
        } catch (error: any) {
            setError(error?.data?.message || 'Failed to load credit note data');
            toast.error(error?.data?.message || 'Failed to load credit note data');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        setTimeout(() => {
            window.print();
        }, 500);
    };

    useEffect(() => {
        getCreditNoteData();
    }, [id]);

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        border: '3px solid #f3f4f6',
                        borderTop: '3px solid #BC5181',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 16px'
                    }}></div>
                    <p style={{ color: '#6b7280', fontSize: '14px' }}>Loading credit note...</p>
                </div>
            </div>
        );
    }

    if (!creditNoteData) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '18px', color: '#ef4444', fontWeight: '600' }}>
                        Credit note not found
                    </p>
                    <p style={{ color: '#6b7280', fontSize: '14px' }}>
                        The requested credit note could not be loaded.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div
                className="no-print"
                style={{
                    position: "fixed",
                    top: "20px",
                    right: "20px",
                    display: "flex",
                    gap: "12px",
                    zIndex: 1000,
                }}
            >
                <button
                    onClick={handlePrint}
                    style={{
                        backgroundColor: "#BC5181",
                        color: "white",
                        border: "none",
                        padding: "10px 18px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: 500,
                    }}
                >
                    🖨 Print
                </button>
                <button
                    onClick={() => window.close()}
                    style={{
                        backgroundColor: "#6b7280",
                        color: "white",
                        border: "none",
                        padding: "10px 18px",
                        borderRadius: "6px",
                        cursor: "pointer",
                    }}
                >
                    ✖ Close
                </button>
            </div>
            <div style={{ paddingTop: '20px' }}>
                <div id="print-content">
                    <div
                        style={{
                            width: "794px",
                            margin: "0 auto",
                            background: "white",
                            borderRadius: "8px",
                            border: "1px solid #e5e7eb",
                            boxShadow: "0 0 6px rgba(0,0,0,0.1)",
                            fontFamily: "'Inter', 'Segoe UI', sans-serif",
                            color: "#111827",
                        }}
                    >
                        <div
                            style={{
                                padding: "28px 36px",
                                borderBottom: "1px solid #e5e7eb",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "flex-start",
                            }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                <img
                                    src="/images/SSI/ssi_invoice_logo.png"
                                    alt="Logo"
                                    style={{ height: "55px", objectFit: "contain" }}
                                />
                                <div>
                                    <h1 style={{ margin: 0, fontSize: "22px", fontWeight: "700" }}>SILVER SPECIALIST INC</h1>
                                    <p style={{ margin: 0, fontSize: "13px", color: "#6b7280" }}>
                                        Diamond Trading Excellence
                                    </p>
                                </div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                                <div
                                    style={{
                                        backgroundColor: "#BC5181",
                                        color: "white",
                                        padding: "4px 10px",
                                        borderRadius: "6px",
                                        fontSize: "12px",
                                        fontWeight: "600",
                                        textTransform: "uppercase",
                                        display: "inline-block",
                                    }}
                                >
                                    Credit Note
                                </div>
                                <h2 style={{ margin: "10px 0 0 0", fontSize: "18px", fontWeight: "700" }}>
                                    #{creditNoteData?.credit_note_number}
                                </h2>
                            </div>
                        </div>
                        <div
                            style={{
                                textAlign: "center",
                                padding: "12px 20px",
                                borderBottom: "1px solid #e5e7eb",
                                fontSize: "12px",
                                color: "#6b7280",
                            }}
                        >
                            <p style={{ margin: 0 }}>
                                {creditNoteData?.original_invoice?.company?.company_address || "N/A"}, {creditNoteData?.original_invoice?.company?.city || ""}, {creditNoteData?.original_invoice?.company?.state || ""} – {creditNoteData?.original_invoice?.company?.pincode || ""}
                            </p>
                            <p style={{ margin: 0 }}>
                                Email: {creditNoteData?.original_invoice?.company?.email || "N/A"} | Phone: {creditNoteData?.original_invoice?.company?.phone_number || "N/A"} | www.silverspecialistinc.com
                            </p>
                        </div>
                        <div style={{ padding: "10px 36px 36px 36px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
                                <div>
                                    <h3 style={{ marginBottom: "8px", fontSize: "15px", fontWeight: "600" }}>Credited To</h3>
                                    <p style={{ margin: "0", fontWeight: "500" }}>
                                        {creditNoteData?.customer?.company_name || "N/A"}
                                    </p>
                                    <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#6b7280" }}>
                                        {creditNoteData?.customer?.email || ""}
                                    </p>
                                    <div
                                        style={{
                                            width: "100%",
                                            display: "flex",
                                            justifyContent: "flex-end",
                                            marginTop: "10px",
                                            paddingRight: "40px",
                                        }}
                                    >
                                        <div
                                            style={{
                                                border: "1px solid #e5e7eb",
                                                borderRadius: "10px",
                                                boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                                                overflow: "hidden",
                                                fontSize: "13px",
                                                backgroundColor: "#fff",
                                            }}
                                        >
                                            <table
                                                style={{
                                                    width: "100%",
                                                    borderCollapse: "collapse",
                                                }}
                                            >
                                                <tbody>
                                                    <tr>
                                                        <td
                                                            style={{
                                                                padding: "10px 12px",
                                                                textAlign: "left",
                                                                color: "#BC5181",
                                                                fontWeight: "600",
                                                            }}
                                                        >
                                                            Credited Amount
                                                        </td>
                                                        <td
                                                            style={{
                                                                padding: "10px 12px",
                                                                textAlign: "right",
                                                                color: "#BC5181",
                                                                fontWeight: "700",
                                                                backgroundColor: "#fdf2f8",
                                                                borderTop: "1px solid #f1f1f1",
                                                            }}
                                                        >
                                                            {CURRENCY_VALUE} {parseFloat(creditNoteData?.credited_amount || "0").toFixed(2)}
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                                <table style={{ fontSize: "13px", color: "#374151", textAlign: "right" }}>
                                    <tbody>
                                        <tr>
                                            <td style={{ padding: "3px 6px", color: "#6b7280" }}>Issue Date:</td>
                                            <td style={{ padding: "3px 6px" }}>
                                                {moment(creditNoteData?.issue_date).format("DD-MM-YYYY")}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: "3px 6px", color: "#6b7280" }}>Invoice Ref:</td>
                                            <td style={{ padding: "3px 6px" }}>
                                                #{creditNoteData?.original_invoice?.invoice_number || "-"}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: "3px 6px", color: "#6b7280" }}>Status:</td>
                                            <td style={{ padding: "3px 6px" }}>
                                                <span
                                                    style={{
                                                        backgroundColor:
                                                            creditNoteData?.status === "issued" ? "#10b981" : "#9ca3af",
                                                        color: "white",
                                                        padding: "2px 8px",
                                                        borderRadius: "10px",
                                                        fontSize: "11px",
                                                        textTransform: "uppercase",
                                                        fontWeight: "600",
                                                    }}
                                                >
                                                    {creditNoteData?.status || "Unknown"}
                                                </span>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            {creditNoteData?.reason && (
                                <div
                                    style={{
                                        backgroundColor: "#fff7ed",
                                        border: "1px solid #fde68a",
                                        borderRadius: "6px",
                                        padding: "0px 16px 16px 16px",
                                        marginTop: "24px",
                                    }}
                                >
                                    <h4 style={{ marginBottom: "6px", fontSize: "13px", color: "#92400e" }}>
                                        Credit Reason
                                    </h4>
                                    <p style={{ margin: 0, color: "#451a03", fontSize: "13px" }}>
                                        {creditNoteData.reason}
                                    </p>
                                </div>
                            )}
                        </div>
                        <div
                            style={{
                                textAlign: "center",
                                padding: "16px",
                                borderTop: "1px solid #e5e7eb",
                                backgroundColor: "#f9fafb",
                                fontSize: "11px",
                                color: "#9ca3af",
                            }}
                        >
                            <p style={{ margin: 0 }}>This is a computer-generated credit note.</p>
                            <p style={{ margin: 0 }}>Generated on: {moment().format("DD-MM-YYYY HH:mm:ss")}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreditNotePrint;
