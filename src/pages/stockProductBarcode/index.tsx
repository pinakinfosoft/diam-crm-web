
import { Icon } from "@iconify/react";
import { Box, Card, Typography, Divider, Button } from "@mui/material";
import { useRouter } from "next/router";
import React, { useEffect, useRef, useState } from "react";
import Barcode from 'react-barcode';
import toast from "react-hot-toast";
import { STOCK_DETAIL } from "src/services/AdminServices";

const ProductBarCodeStock: React.FC = () => {

    // Ref
    const barcodeRef = useRef<HTMLDivElement>(null);
    const stickerRef = useRef<HTMLDivElement>(null);

    const [decodedId, setDecodedId] = useState<any>()
    const [stockid, setStockid] = useState<any>()
    const [stockDetail, setStockDetail] = useState<any>()

    const route = useRouter()
    const { stockId }: any = route.query
    const { id }: any = route.query
    const CertificateId = stockDetail?.certificate?.split("=", 2)
    const paperRef = useRef<HTMLDivElement>(null);

    // ---- function ---- //
    const getStock = async (decodedId: any) => {
        try {
            const data = await STOCK_DETAIL(decodedId);
            if (data?.code === 200 || data?.code === '200') {
                setStockDetail(data?.data)
            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || 'ERROR');
        }

        return false;
    };

    // const handlePrint = () => {
    //     window.print();
    // };

    const handlePrint = () => {
        if (!barcodeRef.current) return;

        const printWindow = window.open("", "_blank");
        if (!printWindow) return;

        printWindow.document.write(`
            <html>
            <head>
                <style>
                    @media print {
                        @page {
                            size: 4.1cm 3.1cm;
                            margin: 0;
                        }
                        body, html {
                            margin: 0;
                            padding: 0;
                            width: 4cm;
                            height: 3.1cm;
                            overflow: hidden;
                            background-color: white;
                        }
                        #barcode-container {
                            width: 4cm;
                            height: 3.1cm;
                            display: flex;
                            margin: 4px;
                            flex-direction: column;
                            font-size: 6px;
                            justify-content: center;
                            align-items: center;
                            page-break-after: avoid;
                            page-break-inside: avoid;
                        }
                        svg {
                            width: 4cm;
                            height: 1cm;
                        }
                        p {
                            margin: 0;
                            font-size: 7px;
                            font-weight: 600;
                            font-family: 'Segoe UI' !important;
                            letter-spacing: 0.5px;
                            -webkit-font-smoothing: antialiased;
                        }
                    }
                </style>
            </head>
            <body>
                <div id="barcode-container">${barcodeRef.current.innerHTML}</div>
                <script>
                    window.onload = () => {
                        window.print();
                        setTimeout(() => window.close(), 1000);
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    const handlePrintSticker = () => {
        const printWindow = window.open("", "_blank");
        if (!printWindow) return;

        const stockValue = decodedId || "-";
        const shapeValue = stockDetail?.shape_name || "-";
        const caratValue = stockDetail?.weight || "-";
        const clarityValue = stockDetail?.clarity_name || "-";
        const labValue = stockDetail?.lab_name || "-";
        const certValue = CertificateId?.[1] || "-";
        
        // Color: Display all 3 values - color_intensity_name, color_over_tone, color_name
        const colorIntensity = stockDetail?.color_intensity_name || "";
        const colorOverTone = stockDetail?.color_over_tone || "";
        const colorName = stockDetail?.color_name || "";
        
        // Build comprehensive color string
        let colorValue = "-";
        const colorParts = [];
        if (colorIntensity) colorParts.push(colorIntensity);
        if (colorOverTone) colorParts.push(`{${colorOverTone}}`);
        if (colorName) colorParts.push(colorName);
        if (colorParts.length > 0) {
            colorValue = colorParts.join(" ");
        }

        printWindow.document.write(`
            <html>
            <head>
                <style>
                    @media print {
                        @page {
                            size: 3.5cm 1.5cm;
                            margin: 0;
                            padding: 0;
                        }
                        * {
                            margin: 0;
                            padding: 0;
                            box-sizing: border-box;
                        }
                        body, html {
                            margin: 0;
                            padding: 0;
                            width: 3.5cm;
                            height: 1.5cm;
                            overflow: hidden;
                            background-color: white;
                            font-family: Arial, sans-serif;
                        }
                        table {
                            width: 100%;
                            height: 100%;
                            border-collapse: collapse;
                            border: 1px solid #000;
                        }
                        td {
                            border: 1px solid #000;
                            padding: 0.3mm;
                            text-align: center;
                            vertical-align: middle;
                            font-weight: 600;
                            line-height: 1;
                        }
                    }
                </style>
            </head>
            <body>
                <table>
                    <!-- Row 1: Stock ID (Full width) -->
                    <tr>
                        <td colspan="3" style="font-size: 5pt; font-weight: 700;">
                            ${stockValue}
                        </td>
                    </tr>
                    
                    <!-- Row 2: Shape (left, 2-row span) | Carat (top right) | Clarity (right) -->
                    <tr>
                        <td rowspan="2" style="width: 35%; font-size: 6pt; font-weight: 700;">
                            ${shapeValue}
                        </td>
                        <td style="width: 32.5%; font-size: 5pt; font-weight: 600;">
                            ${caratValue}
                        </td>
                        <td style="width: 32.5%; font-size: 5pt; font-weight: 600;">
                            ${clarityValue}
                        </td>
                    </tr>
                    
                    <!-- Row 3: Color (bottom right, colspan=2) -->
                    <tr>
                        <td colspan="2" style="width: 65%; font-size: 5pt; font-weight: 600;">
                            ${colorValue}
                        </td>
                    </tr>
                    
                    <!-- Row 5: Lab | Certificate -->
                    <tr>
                        <td style="width: 35%; font-size: 5pt; font-weight: 600;">
                            ${labValue}
                        </td>
                        <td colspan="2" style="width: 65%; font-size: 5pt; font-weight: 600;">
                            ${certValue}
                        </td>
                    </tr>
                </table>
                <script>
                    window.onload = () => {
                        window.print();
                        setTimeout(() => window.close(), 1000);
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };

    // ---- useEffect ---- //
    useEffect(() => {
        if (stockid) {
            getStock(stockid);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stockid])

    useEffect(() => {
        if (stockId) {
            const decoded = Buffer.from(stockId as string, 'base64').toString(
                'utf-8',
            )
            setDecodedId(decoded)
        }
    }, [stockId])

    useEffect(() => {
        if (id) {
            const decoded = Buffer.from(id as string, 'base64').toString(
                'utf-8',
            )
            setStockid(decoded)
        }
    }, [id])

    return (
        <>
            <Box sx={{
                width: 375,
                height: 300,
            }}>
                <div>
                    <div ref={barcodeRef} style={{ width: "4cm", height: "3.4cm" }}>
                        <Card sx={{ width: "4.1cm", height: "3.4cm", display: "flex", flexDirection: "column", padding: "0.2cm" }}>
                            <Box sx={{ display: "flex", justifyContent: "center" }}>
                                <Barcode value={`${decodedId}-${stockid}`} format="CODE128" width={1} height={30} displayValue={false} />
                            </Box>
                            <Divider sx={{ width: "100%", backgroundColor: "lightgray", margin: "1px 0" }} />
                            <Typography sx={{ fontSize: "8px", fontWeight: "bold" }}>{decodedId}</Typography>
                            <Typography sx={{ fontSize: "8px" }}>{stockDetail?.shape_name ? stockDetail?.shape_name : "-"}</Typography>
                            <Typography sx={{ fontSize: "8px" }}>{stockDetail?.weight ? stockDetail?.weight : "-"}</Typography>
                            <Typography sx={{ fontSize: "8px" }}>{stockDetail?.clarity_name ? stockDetail?.clarity_name : "-"}</Typography>
                            <Typography sx={{ fontSize: "8px" }}>{stockDetail?.color_intensity_name} {stockDetail?.color_over_tone ? `{${stockDetail?.color_over_tone}}` : ''} {stockDetail?.color_name}</Typography>
                            <Typography sx={{ fontSize: "8px" }}>{stockDetail?.lab_name} - {CertificateId?.[1]}</Typography>
                        </Card>
                    </div>
                    <Box sx={{ my: 5, display: 'flex' }}>
                        <Button
                            sx={{
                                fontSize: '12px',
                                fontWeight: 'medium',
                                padding: '6px 12px',
                                borderRadius: '20px',
                                color: 'white',
                                backgroundColor: 'primary.main',
                                '&:hover': {
                                    backgroundColor: 'primary.dark',
                                },
                            }}
                            onClick={handlePrint}
                        >
                            <Icon icon="tabler:printer" style={{ fontSize: '20px', marginRight: 8 }} />
                            Print Barcode
                        </Button>
                    </Box>

                    {/* Sticker Card - Table Layout */}
                    <div ref={stickerRef} style={{ width: "3.5cm", height: "1.5cm" }}>
                        <Box sx={{ 
                            width: "3.5cm", 
                            height: "1.5cm",
                            display: "table",
                            borderCollapse: "collapse",
                            border: "1px solid #000",
                            fontSize: "0px"
                        }}>
                            {/* Row 1: Stock ID - Full Width */}
                            <Box sx={{ 
                                display: "table-row",
                                width: "100%",
                                borderBottom: "1px solid #000"
                            }}>
                                <Box sx={{ 
                                    display: "table-cell",
                                    width: "100%",
                                    textAlign: "center",
                                    verticalAlign: "middle",
                                    padding: "0.3mm",
                                    fontSize: "5pt",
                                    fontWeight: "700",
                                    lineHeight: "1"
                                }}>
                                    <Typography sx={{ fontSize: "5pt", fontWeight: "700" }}>{decodedId}</Typography>
                                </Box>
                            </Box>

                            {/* Row 2: Shape (left, 2-row span) | Carat (top right) | Clarity (right) */}
                            <Box sx={{ 
                                display: "table-row",
                                width: "100%",
                                borderBottom: "1px solid #000"
                            }}>
                                <Box sx={{ 
                                    display: "table-cell",
                                    width: "35%",
                                    textAlign: "center",
                                    verticalAlign: "middle",
                                    borderRight: "1px solid #000",
                                    padding: "0.3mm",
                                    fontSize: "6pt",
                                    fontWeight: "700",
                                    rowSpan: 2,
                                    lineHeight: "1"
                                }}>
                                    <Typography sx={{ fontSize: "6pt", fontWeight: "700" }}>{stockDetail?.shape_name ? stockDetail?.shape_name : "-"}</Typography>
                                </Box>
                                <Box sx={{ 
                                    display: "table-cell",
                                    width: "32.5%",
                                    textAlign: "center",
                                    verticalAlign: "middle",
                                    borderRight: "1px solid #000",
                                    borderBottom: "1px solid #000",
                                    padding: "0.3mm",
                                    fontSize: "5pt",
                                    fontWeight: "600",
                                    lineHeight: "1"
                                }}>
                                    <Typography sx={{ fontSize: "5pt", fontWeight: "600" }}>{stockDetail?.weight ? stockDetail?.weight : "-"}</Typography>
                                </Box>
                                <Box sx={{ 
                                    display: "table-cell",
                                    width: "32.5%",
                                    textAlign: "center",
                                    verticalAlign: "middle",
                                    borderBottom: "1px solid #000",
                                    padding: "0.3mm",
                                    fontSize: "5pt",
                                    fontWeight: "600",
                                    lineHeight: "1"
                                }}>
                                    <Typography sx={{ fontSize: "5pt", fontWeight: "600" }}>{stockDetail?.clarity_name ? stockDetail?.clarity_name : "-"}</Typography>
                                </Box>
                            </Box>

                            {/* Row 3: Color (bottom right, colspan=2) */}
                            <Box sx={{ 
                                display: "table-row",
                                width: "100%",
                                borderBottom: "1px solid #000"
                            }}>
                                <Box sx={{ 
                                    display: "table-cell",
                                    width: "65%",
                                    textAlign: "center",
                                    verticalAlign: "middle",
                                    padding: "0.3mm",
                                    fontSize: "5pt",
                                    fontWeight: "600",
                                    lineHeight: "1"
                                }}>
                                    <Typography sx={{ fontSize: "5pt", fontWeight: "600" }}>
                                        {(() => {
                                            const colorIntensity = stockDetail?.color_intensity_name || "";
                                            const colorOverTone = stockDetail?.color_over_tone || "";
                                            const colorName = stockDetail?.color_name || "";
                                            
                                            const colorParts = [];
                                            if (colorIntensity) colorParts.push(colorIntensity);
                                            if (colorOverTone) colorParts.push(`{${colorOverTone}}`);
                                            if (colorName) colorParts.push(colorName);
                                            
                                            return colorParts.length > 0 ? colorParts.join(" ") : "-";
                                        })()}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Row 5: Lab (left) | Certificate (right) */}
                            <Box sx={{ 
                                display: "table-row",
                                width: "100%"
                            }}>
                                <Box sx={{ 
                                    display: "table-cell",
                                    width: "35%",
                                    textAlign: "center",
                                    verticalAlign: "middle",
                                    borderRight: "1px solid #000",
                                    padding: "0.3mm",
                                    fontSize: "5pt",
                                    fontWeight: "600",
                                    lineHeight: "1"
                                }}>
                                    <Typography sx={{ fontSize: "5pt", fontWeight: "600" }}>{stockDetail?.lab_name ? stockDetail?.lab_name : "-"}</Typography>
                                </Box>

                                <Box sx={{ 
                                    display: "table-cell",
                                    width: "65%",
                                    colSpan: 2,
                                    textAlign: "center",
                                    verticalAlign: "middle",
                                    padding: "0.3mm",
                                    fontSize: "5pt",
                                    fontWeight: "600",
                                    lineHeight: "1"
                                }}>
                                    <Typography sx={{ fontSize: "5pt", fontWeight: "600" }}>{CertificateId?.[1] ? CertificateId?.[1] : "-"}</Typography>
                                </Box>
                            </Box>
                        </Box>
                    </div>

                    <Box sx={{ my: 5, display: 'flex' }}>
                        <Button
                            sx={{
                                fontSize: '12px',
                                fontWeight: 'medium',
                                padding: '6px 12px',
                                borderRadius: '20px',
                                color: 'white',
                                backgroundColor: 'primary.main',
                                '&:hover': {
                                    backgroundColor: 'primary.dark',
                                },
                            }}
                            onClick={handlePrintSticker}
                        >
                            <Icon icon="tabler:printer" style={{ fontSize: '20px', marginRight: 8 }} />
                            Print Sticker
                        </Button>
                    </Box>
                </div>


            </Box>
        </>
    );
};

export default ProductBarCodeStock;
