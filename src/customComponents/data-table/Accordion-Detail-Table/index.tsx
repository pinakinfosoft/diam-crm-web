import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import { Avatar, Box, Tooltip } from '@mui/material';
import { useRouter } from 'next/router';

export default function BasicTable({ stockDetails }: { stockDetails: any[] }) {

    const route = useRouter()
    const rows = Array.isArray(stockDetails)
        ? stockDetails.map((item: any) => ({
            id: item.stock ?? item.stock,
            image: item.image,
            stockId: item.stock_id,
            color: item.color_name,
            shape: item.shape_name,
            quantity: item.quanity ?? item.quantity ?? 1,
            carat: item.weight,
            clarity: item.clarity_name,
            pricePerCarat: item.rate,
            default_rate: item.default_rate,
        }))
        : [];

    return (
        <TableContainer
            component={Paper}
            sx={{
                border: '1px solid #efefef',
                borderRadius: 2,
                maxHeight: 200,
                overflow: 'auto'
            }}
        >
            <Table sx={{ minWidth: 650 }} aria-label="simple table">
                <TableHead sx={{
                    borderBottom: '1px solid #efefef'
                }}>
                    <TableRow
                        sx={{
                            px: 0,
                            py: 0
                        }}
                    >
                        <TableCell align='center' sx={{ px: 0, py: 1.5 }}>Image</TableCell>
                        <TableCell align="center" sx={{ px: 0, py: 1.5 }}>Stock Id</TableCell>
                        <TableCell align='center' sx={{ px: 0, py: 1.5 }}>Color</TableCell>
                        <TableCell align='center' sx={{ px: 0, py: 1.5 }}>Shape</TableCell>
                        <TableCell align='center' sx={{ px: 0, py: 1.5 }}>Quantity</TableCell>
                        <TableCell align='center' sx={{ px: 0, py: 1.5 }}>Carat</TableCell>
                        <TableCell align="center" sx={{ px: 0, py: 1.5 }}>Clarity</TableCell>
                        <TableCell align="center" sx={{ px: 0, py: 1.5 }}>Price Per Carat</TableCell>
                        <TableCell align="center" sx={{ px: 0, py: 1.5 }}>Default Price Per Carat</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map((row: any) => (
                        <TableRow
                            key={row.stockId}
                            onClick={() => {
                                const rowId = row?.id;
                                localStorage.setItem("visitedRow", rowId);

                                const encodedId = Buffer?.from(row?.id?.toString(), 'utf-8').toString(
                                    'base64',
                                )
                                route.push({
                                    pathname: '/stockDetail',
                                    query: { stockId: encodedId },
                                })
                            }}
                            sx={{
                                '&:last-child td, &:last-child th': { border: 0 },
                                px: 0,
                                py: 2
                            }}
                        >
                            <TableCell align="center" padding="none" sx={{ px: 0, py: 0.5 }}>
                                <Box display="flex" justifyContent="center">
                                    <Tooltip
                                        title={
                                            <img
                                                src={row?.image}
                                                alt="Preview"
                                                style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                                            />
                                        }
                                        placement="top"
                                        arrow
                                        componentsProps={{
                                            tooltip: {
                                                sx: {
                                                    backgroundColor: 'white',
                                                    boxShadow: '2',
                                                    px: 2,
                                                    pt: 2
                                                }
                                            }
                                        }}
                                    >
                                        <Avatar
                                            src={row?.image}
                                            alt="Avatar"
                                            sx={{ width: 30, height: 30 }}
                                        />
                                    </Tooltip>
                                </Box>
                            </TableCell>
                            <TableCell align='center' padding="none" sx={{ px: 0, py: 0.5 }}>
                                {row.stockId}
                            </TableCell>
                            <TableCell align="center" padding="none" sx={{ px: 0, py: 0.5 }}>
                                {row.color}
                            </TableCell>
                            <TableCell align="center" padding="none" sx={{ px: 0, py: 0.5 }}>
                                {row.shape}
                            </TableCell>
                            <TableCell align="center" padding="none" sx={{ px: 0, py: 0.5 }}>
                                {row.quantity}
                            </TableCell>
                            <TableCell align="center" padding="none" sx={{ px: 0, py: 0.5 }}>
                                {row.carat}
                            </TableCell>
                            <TableCell align="center" padding="none" sx={{ px: 0, py: 0.5 }}>
                                {row.clarity}
                            </TableCell>
                            <TableCell align="center" padding="none" sx={{ px: 0, py: 0.5 }}>
                                {row.pricePerCarat}
                            </TableCell>
                            <TableCell align="center" padding="none" sx={{ px: 0, py: 0.5 }}>
                                {row.default_rate}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}



