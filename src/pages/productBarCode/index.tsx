import { Icon } from "@iconify/react";
import { Box, Card, Typography, Divider, Button } from "@mui/material";
import { useRouter } from "next/router";
import React, { useEffect, useRef, useState } from "react";
import Barcode from 'react-barcode';
import toast from "react-hot-toast";
import { PACKET_DETAIL } from "src/services/AdminServices";

const ProductBarCode: React.FC = () => {

    // Ref
    const barcodeRef = useRef<HTMLDivElement>(null);

    const [decodedId, setDecodedId] = useState<any>()
    const [packetDiamond, setPacketDiamond] = useState<any>()
    const [packetDetail, setPacketDetail] = useState<any>()

    const route = useRouter()
    const { packetId }: any = route.query
    const { id }: any = route.query

    // ---- function ---- //
    const getPacket = async (decodedId: any) => {
        try {
            const data = await PACKET_DETAIL(decodedId);
            if (data?.code === 200 || data?.code === '200') {
                setPacketDetail(data?.data)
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

    // ---- useEffect ---- //
    useEffect(() => {
        if (packetDiamond) {
            getPacket(packetDiamond);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [packetDiamond])

    useEffect(() => {
        if (packetId) {
            const decoded = Buffer.from(packetId as string, 'base64').toString(
                'utf-8',
            )
            setDecodedId(decoded)
        }
    }, [packetId])

    useEffect(() => {
        if (id) {
            const decoded = Buffer.from(id as string, 'base64').toString(
                'utf-8',
            )
            setPacketDiamond(decoded)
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
                                <Barcode value={`${decodedId}-${packetDiamond}`} format="CODE128" width={1} height={30} displayValue={false} />
                            </Box>
                            <Divider sx={{ width: "100%", backgroundColor: "lightgray", margin: "1px 0" }} />
                            <Typography sx={{ fontSize: "8px", fontWeight: "bold" }}>Packet Id: {decodedId}</Typography>
                            <Typography sx={{ fontSize: "8px" }}>Shape: {packetDetail?.shape_name ? packetDetail?.shape_name : "-"}</Typography>
                            <Typography sx={{ fontSize: "8px" }}>Fancy Color: {packetDetail?.color_intensity_name} {packetDetail?.color_name}</Typography>
                            <Typography sx={{ fontSize: "8px" }}>Total Weight: {packetDetail?.weight ? packetDetail?.weight?.toFixed(2) : "-"}</Typography>
                            <Typography sx={{ fontSize: "8px" }}>Total Quantity: {packetDetail?.quantity ? packetDetail?.quantity : "-"}</Typography>
                            <Typography sx={{ fontSize: "8px" }}>Total Price: {packetDetail?.rate}</Typography>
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
                </div>


            </Box>
        </>
    );
};

export default ProductBarCode;
