import {
    Box,
    Checkbox,
    Divider,
    Button,
    IconButton,
    Menu,
    MenuItem,
    Rating,
    Switch,
    Tooltip,
    Typography,
    CircularProgress,
    Grid,
} from '@mui/material'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3'
import {
    useMemo,
    useRef,
    useCallback,
} from 'react';
import {
    MaterialReactTable,
    useMaterialReactTable,
    type MRT_SortingState,
    type MRT_RowVirtualizer,
    MRT_ColumnFiltersState,
    MRT_ToggleFullScreenButton,
    MRT_ToggleGlobalFilterButton,
    MRT_GlobalFilterTextField,
} from 'material-react-table';
import { useInfiniteQuery } from '@tanstack/react-query';
import { localStorageUtils } from 'src/utils/localStorageUtils';
import { Icon } from '@iconify/react'
import React, { useEffect, useState } from 'react'
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomChip from 'src/@core/components/mui/chip'
import { isNullOrUndefined } from 'src/@core/utils/format'
import { CURRENCY_VALUE, IMG_ENDPOINT, API_ENDPOINT } from 'src/AppConfig'
import EditIcon from '@mui/icons-material/Edit';
import moment from 'moment';
import ListIcon from '@mui/icons-material/List';
import GridOnIcon from '@mui/icons-material/GridOn';
import DeleteIcon from '@mui/icons-material/Delete';
import MoveUpIcon from '@mui/icons-material/MoveUp';
import DiamondCard from 'src/customComponents/CardDesigns/StockCard';
import PacketDiamondCard from 'src/customComponents/CardDesigns/PacketCard';
import BasicTable from '../Accordion-Detail-Table';
import ShareIcon from '@mui/icons-material/Share';
import { TextField } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import OnHoldDialog from 'src/customComponents/OnHoldDialog';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline';
import { useRouter } from 'next/router';

const EditableRateCell = ({ row, rows, onUpdateRate }: any) => {
    const [isEditing, setIsEditing] = useState(false);
    const [totalPrice, setTotalPrice] = useState(row.original[rows.value]);
    const handleSave = () => {
        onUpdateRate(row.original.id, totalPrice);
        setIsEditing(false);
    };
    const handleCancel = () => {
        setIsEditing(false);
    };
    useEffect(() => {
        const totalPriceData =
            row.original?.[rows.value] != null != null
                ? (Number(row.original[rows.value])).toFixed(2)
                : '-';
        setTotalPrice(totalPriceData);
    }, [row.original, rows.value]);

    return (
        <Box display="flex" alignItems="center" gap={1}>
            {isEditing ? (
                <>
                    <TextField
                        value={totalPrice}
                        size="small"
                        onChange={(e) => setTotalPrice(e.target.value)}
                        sx={{ width: 100 }}
                    />
                    <IconButton size="small" onClick={handleSave}>
                        <CheckIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={handleCancel}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </>
            ) : (
                <>
                    <Typography noWrap>{totalPrice}</Typography>
                    <IconButton size="small" onClick={() => setIsEditing(true)}>
                        <EditIcon fontSize="small" />
                    </IconButton>
                </>
            )}
        </Box>
    );
};

const CopyableTextCell = ({ value, enabled = false }: { value: any, enabled?: boolean }) => {
    const [copied, setCopied] = useState(false)
    const hasValue = value !== null && value !== undefined && value !== ''
    const displayValue = hasValue ? String(value) : '-'

    useEffect(() => {
        if (!copied) return

        const timer = window.setTimeout(() => {
            setCopied(false)
        }, 1200)

        return () => window.clearTimeout(timer)
    }, [copied])

    const handleCopy = async (event: React.MouseEvent) => {
        event.stopPropagation()

        if (!enabled || !hasValue) return

        const valueToCopy = String(value)

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(valueToCopy)
            } else {
                const textArea = document.createElement('textarea')
                textArea.value = valueToCopy
                document.body.appendChild(textArea)
                textArea.select()
                document.execCommand('copy')
                document.body.removeChild(textArea)
            }

            setCopied(true)
        } catch {
            setCopied(false)
        }
    }

    if (!enabled) {
        return <Typography noWrap>{displayValue}</Typography>
    }

    return (
        <Tooltip
            title={hasValue ? (copied ? 'Copied!' : 'Click to copy') : ''}
            arrow
            disableHoverListener={!hasValue}
        >
            <Typography
                noWrap
                onClick={handleCopy}
                sx={{
                    cursor: hasValue ? 'pointer' : 'default',
                    color: copied ? 'success.main' : '',
                    transition: 'color 0.15s ease'
                }}
            >
                {displayValue}
            </Typography>
        </Tooltip>
    )
}

const CommonTable = ({ optionsButton, sheetData, updateData, availableData, newpage, api, memo, onSelectedAddChange, connectButton, onStockTransferClick, onSelectedRemoveChange, deleteMultipleStockOnClick, onUpdateRateData, redirectionkey, packetDiamondCard, onMemoClick, onShareClick, cards, header, height, minheight, columns, query, statusSuccess, isSuccess, deleteSuccess, endpoint, onDataFetched, onLoadingChange, keyEncode, rowRedirection, rowRedirectionKey, rowRedirectionPath, onSelectedRowsChange, onSelectedGridChange, rowExpand, noRecordsMessage, onSheetDataProcessed, responseDataPath }: any) => {

    // ---- useState ---- //
    const [globalFilter, setGlobalFilter] = useState<string>();
    const [isEdited, setIsEdited] = useState<boolean>(false);
    const [sorting, setSorting] = useState<MRT_SortingState>([]);
    const [selectedRows, setSelectedRows] = useState<any>([]);
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)
    const [moreId, setMoreId] = useState()
    const [columnFilters, setColumnFilters] = useState<MRT_ColumnFiltersState>(
        [],
    );
    const [anchorE2, setAnchorE2] = useState<null | HTMLElement>(null);
    const [selected, setSelected] = useState<string>("");
    const [visitedRow, setVisitedRow] = useState<string | null>(null);
    const [filteredRow, setFilteredRow] = useState<any>(null);

    const [pendingRateUpdates, setPendingRateUpdates] = useState<any[]>([]);
    const [selectedIcon, setSelectedIcon] = useState<"list" | "grid" | null>("list");
    const [isSticky, setIsSticky] = React.useState(false);
    const [visibleData, setVisibleData] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [selectedDiamonds, setSelectedDiamonds] = useState<any[]>([]);
    const [tableData, setTableData] = useState<any[]>([])
    const [isVisible, setIsVisible] = useState(false);
    const [showCopied, setShowCopied] = useState(false);
    const [onHoldDialogOpen, setOnHoldDialogOpen] = useState(false);
    const [flatDataTable, setFlatDataTable] = useState<any[]>([]);
    const [manuallyUnselected, setManuallyUnselected] = useState<any>(new Set());
    const [newlySelected, setNewlySelected] = useState<Map<string, any>>(new Map());
    const [apiCall, setApiCall] = useState(false);

    // ---- Const ---- //
    const PAGE_SIZE = 20;
    const tableContainerRef = useRef<HTMLDivElement>(null);
    const rowVirtualizerInstanceRef = useRef<MRT_RowVirtualizer>(null);
    const token = localStorageUtils.getAccessToken();
    const route = useRouter()
    const userDetail: any = localStorage.getItem('userDetails')
    const userData = JSON.parse(userDetail)
    const CompanyID = userData?.company_id
    const adminID: any = localStorage.getItem('userRole');
    const parsedAdminID = JSON.parse(adminID);
    const roleId = parsedAdminID?.roleId;
    const options = ["With Price", "Without Price"];
    const orderStatus: any = {
        pending: { title: 'Pending', color: 'primary' },
        confirmed: { title: 'Confirmed', color: 'success' },
        processing: { title: 'Processing', color: 'warning' },
        out_of_deliver: { title: 'OutOfDeliver', color: 'info' },
        delivered: { title: 'Delivered', color: 'success' },
        returned: { title: 'Returned', color: 'warning' },
        failed: { title: 'Failed', color: 'error' },
        canceled: { title: 'Canceled', color: 'error' }
    }
    const userStatus: any = {
        user_verified: { title: 'Pending', color: 'primary' },
        admin_verified: { title: 'Verified', color: 'success' },
        not_verified: { title: 'Not Verified', color: 'error' }
    }
    const paymentStatus: any = {
        not_paid: { title: 'Not Paid', color: 'primary' },
        paid: { title: 'Paid', color: 'success' },
        failed: { title: 'Failed', color: 'error' }
    }
    const stockStatus: any = {
        available: { title: 'Available', color: 'success' },
        sold: { title: 'Sold', color: 'error' },
        memo: { title: 'Memo', color: 'warning' },
        on_hold: { title: 'On Hold', color: 'error' }
    }
    const deliveryStatus: any = {
        pending: { title: 'Pending', color: 'primary' },
        deliver: { title: 'Deliver', color: 'success' }
    }
    const ProductType: any = {
        diamond: { title: 'Diamond', color: 'primary' },
        jewelry: { title: 'Jewelry', color: 'info' },
        loose_diamond: { title: 'Loose Diamond', color: 'success' }
    }
    const MemoStatus: any = {
        active: { title: 'Active', color: 'success' },
        close: { title: 'Close', color: 'error' }
    }
    const ITEM_HEIGHT = 48
    const open = Boolean(anchorEl)
    const getResponseArrayByPath = (source: any, path: string) => {
        if (!source || !path) return []

        const value = path.split('.').reduce((acc: any, key: string) => acc?.[key], source)

        return Array.isArray(value) ? value : []
    }

    const getRowsFromPage = useCallback((page: any) => {
        if (api === true) {
            return Array.isArray(page?.data?.stock_details) ? page.data.stock_details : [];
        }

        if (Array.isArray(page?.data)) {
            return page.data;
        }

        // Support APIs that wrap rows in a result key (e.g. { data: { result: [] } }).
        if (Array.isArray(page?.data?.result)) {
            return page.data.result;
        }

        return [];
    }, [api]);
    const { data, isError, isLoading, refetch } =
        useInfiniteQuery({
            queryKey: ['tableData', endpoint, { globalFilter, sorting, columnFilters, query }],
            queryFn: async () => {
                const url = new URL(API_ENDPOINT + endpoint);
                url.searchParams.set('no_pagination', `1`);
                if (globalFilter) {
                    url.searchParams.set('search_text', globalFilter);
                }
                if (query) {
                    const params = new URLSearchParams(query);
                    params.forEach((value, key) => {
                        url.searchParams.set(key, value);
                    });
                }
                const response = await fetch(url.href, {
                    headers: { "Authorization": token ?? "", "ngrok-skip-browser-warning": "true" }
                });
                const json = await response.json();

                return json;
            },
            initialPageParam: 0,
            getNextPageParam: (_lastGroup, groups) => groups.length,
            refetchOnWindowFocus: false,
        });
    const flatData = useMemo(() => {
        if (responseDataPath) {
            return data?.pages.flatMap((page: any) => getResponseArrayByPath(page?.data, responseDataPath)) ?? [];
        }

        return data?.pages.flatMap((page: any) => getRowsFromPage(page)) ?? [];
    }, [data, responseDataPath, getRowsFromPage]);
    const observerRef = useInfiniteScroll(() => {
        if (visibleData?.length < tableData?.length) {
            setPage((prev) => prev + 1);
        }
    });
    const columnsData = columns.map((rows: any) => ({
        header: rows.headerName,
        ...(rows.dateAndTime
            ? {
                id: rows.field,
                accessorFn: (row: any) => row?.[rows.value] ? new Date(row[rows.value]) : null,
                filterVariant: 'date' as const,
                filterFn: (row: any, columnId: string, filterValue: Date) => {
                    if (!filterValue) return true;
                    const cellValue = row.getValue(columnId);
                    if (!cellValue) return false;
                    const cellDate = new Date(cellValue);

                    return (
                        cellDate.getFullYear() === filterValue.getFullYear() &&
                        cellDate.getMonth() === filterValue.getMonth() &&
                        cellDate.getDate() === filterValue.getDate()
                    );
                },
                muiFilterDatePickerProps: {
                    format: 'dd/MM/yyyy',
                },
            }
            : rows.objectDate
                ? {
                    id: rows.field,
                    accessorFn: (row: any) => {
                        const dateValue = row?.[rows.value]?.[rows.value1] || row?.[rows.value]?.[rows.value2]

                        return dateValue ? new Date(dateValue) : null
                    },
                    filterVariant: 'date' as const,
                    filterFn: (row: any, columnId: string, filterValue: Date) => {
                        if (!filterValue) return true;
                        const cellValue = row.getValue(columnId);
                        if (!cellValue) return false;
                        const cellDate = new Date(cellValue);

                        return (
                            cellDate.getFullYear() === filterValue.getFullYear() &&
                            cellDate.getMonth() === filterValue.getMonth() &&
                            cellDate.getDate() === filterValue.getDate()
                        );
                    },
                    muiFilterDatePickerProps: {
                        format: 'dd/MM/yyyy',
                    },
                }
                : rows.sr_no
                    ? { id: rows.field, accessorFn: (_row: any, index: number) => flatData.length - index }
                    : rows.objectText
                        ? { id: rows.field, accessorFn: (row: any) => row?.[rows.value]?.[rows.value1] ?? '' }
                        : { accessorKey: rows.field }
        ),
        enableSorting: rows.enableSorting !== undefined ? rows.enableSorting : true,
        enableColumnActions: rows.enableColumnActions !== undefined ? rows.enableColumnActions : true,
        enableColumnFilter: rows.enableColumnFilter !== undefined ? rows.enableColumnFilter : true,
        size: rows.width,
        Cell: ({ row }: any) => {

            const handleDateAndTimeStamp = (timestamp: number) => {
                const date = moment(timestamp)
                const formattedDate = date.format('DD-MM-YYYY')
                const formattedTime = date?.format('LT')

                return `${formattedDate} at ${formattedTime}`
            }

            const handleDateFormat = (utcDate: number) => {
                const date = moment(utcDate)
                const formattedDate = date?.format('DD-MM-YYYY')

                return formattedDate
            }

            const lastSrNo = flatData?.length || 0;

            return (
                <div itemID={row.id} style={{ cursor: rowRedirection === true ? 'pointer' : 'default' }}
                    onClick={(e) => {
                        if (row?.status === 'memo') {
                            e.stopPropagation();

                            return;
                        }
                        handleRedirection(row);
                    }}
                >

                    {
                        rows?.totalRate && (
                            <EditableRateCell
                                row={row}
                                rows={rows}
                                onUpdateRate={(id: any, newRate: any) => {
                                    const Data = {
                                        id,
                                        newRate
                                    }
                                    setIsEdited(true);
                                    onUpdateRateData(Data)
                                }}
                            />
                        )
                    }


                    {rows?.lab && (
                        <Typography noWrap>
                            {(() => {
                                const leftValue = row?.original?.[rows?.value];
                                const rightRaw = row?.original?.[rows?.value2];
                                const rightValue = rightRaw ? rightRaw.split('=')[1] : null;

                                if (leftValue || rightValue) {
                                    return `${leftValue ?? ''}${leftValue && rightValue ? ' - ' : ''}${rightValue ?? ''}`;
                                } else {
                                    return '-';
                                }
                            })()}
                        </Typography>
                    )}

                    {rows.text && (
                        <CopyableTextCell
                            value={row?.original?.[rows.value]}
                            enabled={Boolean(rows.copyOnClick)}
                        />
                    )}

                    {rows.arrayLength && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {Array.isArray(row?.original?.[rows.value]) ? row?.original?.[rows.value].filter((item: any) => item.api_stock_status === 'selected').length : '-'}
                        </Typography>
                    )}

                    {rows.measurement && (
                        <Typography noWrap >
                            {(() => {
                                const length = row?.original?.measurement_length;
                                const width = row?.original?.measurement_width;
                                const depth = row?.original?.measurement_depth;

                                const parts = [length, width, depth].filter(val => val !== null && val !== undefined && val !== '');

                                return parts.length > 0 ? parts.join(' x ') : '-';
                            })()}
                        </Typography>
                    )}

                    {rows.sr_no && (
                        <Typography noWrap>
                            <span style={{ marginRight: 6 }}>
                                {lastSrNo - row.index}
                            </span>
                        </Typography>
                    )}
                    {rows.toFixed && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {row?.original?.[rows.value]?.toFixed ? row?.original?.[rows.value].toFixed(2) : row?.original?.[rows.value]}
                        </Typography>
                    )}

                    {rows.toFixedFour && (
                        <Typography noWrap sx={{ fontWeight: 500, color: '#33303cde' }}>
                            {row?.original?.[rows.value]
                                ? Number(row?.original?.[rows.value]).toFixed(2)
                                : row?.original?.[rows.value]}
                        </Typography>
                    )}

                    {rows.creationType && (
                        <Typography noWrap sx={{ textTransform: 'capitalize' }}>
                            {row?.original?.[rows.value] ? row?.original?.[rows.value] : '-'}
                        </Typography>
                    )}

                    {rows.checkBoxApi && (
                        <Checkbox
                            checked={
                                (
                                    row?.original?.api_stock_status === "selected" &&
                                    !manuallyUnselected.has(row?.original?.stock)
                                ) || newlySelected.has(row?.original?.stock)
                            }

                            disabled={row?.original?.status === "memo" || row?.original?.status === "sold"}
                            onChange={(e) => {
                                e.stopPropagation();
                                handleCheckboxChangeApi(row?.original);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            icon={
                                <Box
                                    sx={{
                                        width: 20,
                                        height: 20,
                                        backgroundColor: "white",
                                        display: "flex",
                                        border: "1px solid rgba(204, 204, 204, 0.5)",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        borderRadius: "4px",
                                        fontSize: "14px",
                                        boxSizing: "border-box",
                                    }}
                                />
                            }
                            checkedIcon={
                                <Box
                                    sx={{
                                        width: 20,
                                        height: 20,
                                        backgroundColor: "primary.main",
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        borderRadius: "4px",
                                        fontWeight: "bold",
                                        color: "white",
                                        fontSize: "14px",
                                        boxSizing: "border-box",
                                    }}
                                >
                                    ✓
                                </Box>
                            }
                            sx={{
                                color: "text.secondary",
                                padding: 0,
                                minWidth: "20px",
                                minHeight: "20px",
                                "&.Mui-disabled": {
                                    color: "transparent",
                                },
                                marginLeft: 5,
                            }}
                        />

                    )}

                    {rows.checkBox && (
                        row?.original.status === "memo" ? (
                            <Box
                                sx={{
                                    marginLeft: 5,
                                    width: 20,
                                    height: 20,
                                    backgroundColor: "white",
                                    display: "flex",
                                    border: "1px solid rgba(204, 204, 204, 0.5)",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    color: "orange",
                                    fontSize: "14px",
                                    cursor: "pointer",
                                    boxSizing: "border-box"
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    window.open(`/memo/details/?id=${row?.original?.memo_id}`, '_blank')
                                }}
                            >
                                M
                            </Box>
                        ) : row?.original.status === "sold" ? (
                            <Box
                                sx={{
                                    marginLeft: 5,
                                    width: 20,
                                    height: 20,
                                    backgroundColor: "white",
                                    display: "flex",
                                    border: "1px solid rgba(204, 204, 204, 0.5)",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    color: "red",
                                    fontSize: "14px",
                                    boxSizing: "border-box"
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    window.open(`/invoice/details/?id=${row?.original?.invoice_id}`, '_blank')
                                }}
                            >
                                S
                            </Box>
                        ) : row?.original.status === "on_hold" ? (
                            <Box
                                sx={{
                                    marginLeft: 5,
                                    width: 20,
                                    height: 20,
                                    backgroundColor: "white",
                                    display: "flex",
                                    border: "1px solid rgba(204, 204, 204, 0.5)",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    color: "red",
                                    fontSize: "14px",
                                    boxSizing: "border-box"
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                }}
                            >
                                H
                            </Box>
                        ) : row?.original.status === "RV" ? (
                            <Box
                                sx={{
                                    marginLeft: 5,
                                    width: 20,
                                    height: 20,
                                    backgroundColor: "white",
                                    display: "flex",
                                    border: "1px solid rgba(204, 204, 204, 0.5)",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    color: "GrayText",
                                    fontSize: "14px",
                                    boxSizing: "border-box",
                                    cursor: "pointer",
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (row?.original?.purchase_memo_id) {
                                        window.open(`/purchase-memo-detail?id=${row?.original?.purchase_memo_id}`, '_blank')
                                    } else if (row?.original?.purchase_invoice_id) {
                                        window.open(`/purchase-invoice-detail?id=${row?.original?.purchase_invoice_id}`, '_blank')
                                    }
                                }}
                            >
                                RV
                            </Box>
                        ) : (
                            <Checkbox
                                checked={selectedRows.some((selected: any) => selected.id === row?.original?.id)}
                                disabled={row?.original?.status === "memo" || row?.original?.status === "sold"}
                                onChange={(e) => {
                                    e.stopPropagation();
                                    handleCheckboxChange(row?.original);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                icon={
                                    <Box
                                        sx={{
                                            width: 20,
                                            height: 20,
                                            backgroundColor: "white",
                                            display: "flex",
                                            border: "1px solid rgba(204, 204, 204, 0.5)",
                                            justifyContent: "center",
                                            alignItems: "center",
                                            borderRadius: "4px",
                                            fontSize: "14px",
                                            boxSizing: "border-box"
                                        }}
                                    />
                                }
                                checkedIcon={
                                    <Box
                                        sx={{
                                            width: 20,
                                            height: 20,
                                            backgroundColor: "primary.main",
                                            display: "flex",
                                            justifyContent: "center",
                                            alignItems: "center",
                                            borderRadius: "4px",
                                            fontWeight: "bold",
                                            color: "white",
                                            fontSize: "14px",
                                            boxSizing: "border-box"
                                        }}
                                    >
                                        ✓
                                    </Box>
                                }
                                sx={{
                                    color: "text.secondary",
                                    padding: 0,
                                    minWidth: "20px",
                                    minHeight: "20px",
                                    "&.Mui-disabled": {
                                        color: "transparent",
                                    },
                                    marginLeft: 5,
                                }}
                            />
                        )
                    )}

                    {
                        rows.twoName && (
                            <Typography
                                noWrap
                                sx={{
                                    fontWeight: 500,
                                    textTransform: 'capitalize',
                                }}
                            >
                                {row?.original?.[rows.value]} {row?.original?.[rows.value2]}
                            </Typography>
                        )
                    }

                    {
                        rows.threeName && (
                            <Typography
                                noWrap
                                sx={{
                                    fontWeight: 500,
                                    textTransform: 'capitalize',
                                }}
                            >
                                {row?.original?.[rows.value]} {row?.original?.[rows.value2]} {row?.original?.[rows.value3]}
                            </Typography>
                        )
                    }

                    {rows.checkBoxPacket && (
                        Number(row?.original?.sold_out_status_per ?? 0) === 100 ? (
                            <Box
                                sx={{
                                    marginLeft: 5,
                                    width: 20,
                                    height: 20,
                                    backgroundColor: "white",
                                    display: "flex",
                                    border: "1px solid rgba(204, 204, 204, 0.5)",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    color: "red",
                                    fontSize: "14px",
                                    cursor: "not-allowed",
                                    boxSizing: "border-box"
                                }}
                            >
                                S
                            </Box>
                        ) : Number(row?.original?.memo_status_per ?? 0) === 100 ? (
                            <Box
                                sx={{
                                    marginLeft: 5,
                                    width: 20,
                                    height: 20,
                                    backgroundColor: "white",
                                    display: "flex",
                                    border: "1px solid rgba(204, 204, 204, 0.5)",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    color: "orange",
                                    fontSize: "14px",
                                    cursor: "not-allowed",
                                    boxSizing: "border-box"
                                }}
                            >
                                M
                            </Box>
                        ) : row?.original.status === "on_hold" ? (
                            <Box
                                sx={{
                                    marginLeft: 5,
                                    width: 20,
                                    height: 20,
                                    backgroundColor: "white",
                                    display: "flex",
                                    border: "1px solid rgba(204, 204, 204, 0.5)",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    color: "red",
                                    fontSize: "14px",
                                    boxSizing: "border-box",
                                    cursor: "not-allowed"
                                }}
                            >
                                H
                            </Box>
                        ) : row?.original.status === "RV" ? (
                            <Box
                                sx={{
                                    marginLeft: 5,
                                    width: 20,
                                    height: 20,
                                    backgroundColor: "white",
                                    display: "flex",
                                    border: "1px solid rgba(204, 204, 204, 0.5)",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    color: "GrayText",
                                    fontSize: "14px",
                                    boxSizing: "border-box",
                                    cursor: "not-allowed",
                                }}
                            >
                                RV
                            </Box>
                        ) : Number(row?.original?.available_status_per ?? 0) > 0 ? (
                            <Checkbox
                                checked={selectedRows.some((selected: any) => selected.id === row?.original?.id)}
                                onChange={(e) => {
                                    e.stopPropagation();
                                    handleCheckboxChange(row?.original);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                icon={
                                    <Box
                                        sx={{
                                            width: 20,
                                            height: 20,
                                            backgroundColor: "white",
                                            display: "flex",
                                            border: "1px solid rgba(204, 204, 204, 0.5)",
                                            justifyContent: "center",
                                            alignItems: "center",
                                            borderRadius: "4px",
                                            fontSize: "14px",
                                            boxSizing: "border-box"
                                        }}
                                    />
                                }
                                checkedIcon={
                                    <Box
                                        sx={{
                                            width: 20,
                                            height: 20,
                                            backgroundColor: "primary.main",
                                            display: "flex",
                                            justifyContent: "center",
                                            alignItems: "center",
                                            borderRadius: "4px",
                                            fontWeight: "bold",
                                            color: "white",
                                            fontSize: "14px",
                                            boxSizing: "border-box"
                                        }}
                                    >
                                        ✓
                                    </Box>
                                }
                                sx={{
                                    color: "text.secondary",
                                    padding: 0,
                                    minWidth: "20px",
                                    minHeight: "20px",
                                    "&.Mui-disabled": {
                                        color: "transparent",
                                    },
                                    marginLeft: 5,
                                }}
                            />
                        ) : Number(row?.original?.memo_status_per ?? 0) > 0 && Number(row?.original?.sold_out_status_per ?? 0) > 0 ? (
                            <Box
                                sx={{
                                    marginLeft: 5,
                                    width: 20,
                                    height: 20,
                                    backgroundColor: "lightgray",
                                    display: "flex",
                                    border: "1px solid rgba(204, 204, 204, 0.5)",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    color: "text.disabled",
                                    fontSize: "14px",
                                    boxSizing: "border-box",
                                    cursor: "not-allowed"
                                }}
                            >
                                -
                            </Box>
                        ) : null
                    )}

                    {rows.editStock && (
                        <IconButton disabled={row?.original?.status === 'memo'} size='small' sx={{
                            color: row?.original?.status === 'memo' ? '#e0e0e0' : 'text.secondary',
                            py: 0,
                            pl: 0,
                            my: 0,
                            lineHeight: 1,
                        }}
                            onClick={(e) => {
                                e.stopPropagation();
                                rows.editOnStockClick(row?.original);
                            }} >
                            <Icon icon='tabler:edit' />
                        </IconButton>
                    )}

                    {rows.deletedStock && (
                        <IconButton disabled={row?.original?.status === 'memo'} size='small' sx={{
                            color: row?.original?.status === 'memo' ? '#e0e0e0' : 'text.secondary',
                            py: 0,
                            my: 0,
                            lineHeight: 1,
                        }}
                            onClick={(e) => {
                                e.stopPropagation();
                                rows.deletedStockOnClick(row?.original);
                            }}>

                            <Icon icon='tabler:trash' />
                        </IconButton>
                    )}

                    {rows.view && (
                        <IconButton size='small' sx={{
                            color: 'text.secondary',
                            py: 0,
                            my: 0,
                            lineHeight: 1,
                        }}
                            onClick={(e) => {
                                e.stopPropagation();
                                rows.viewOnClick(row?.original);
                                setVisitedRow(row?.original?.id);
                                localStorage.setItem("visitedRow", row?.original?.id);
                            }} >
                            <Icon icon='tabler:eye' />
                        </IconButton>
                    )}

                    {rows.history && (
                        <IconButton size='small' sx={{
                            color: 'text.secondary',
                            py: 0,
                            my: 0,
                            lineHeight: 1,
                        }}
                            onClick={(e) => {
                                e.stopPropagation();
                                rows.historyOnClick(row?.original);
                                setVisitedRow(row?.original?.id);
                                localStorage.setItem("visitedRow", row?.original?.id);
                            }} >
                            <Icon icon='tabler:history' />
                        </IconButton>
                    )}

                    {rows.print && (
                        <Tooltip title="Print">
                            <IconButton size='small' sx={{
                                color: 'text.secondary',
                                py: 0,
                                my: 0,
                                lineHeight: 1,
                            }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    rows.printOnClick(row?.original);
                                }} >
                                <Icon icon='tabler:printer' />
                            </IconButton>
                        </Tooltip>
                    )}

                    {rows.detail && (
                        <Tooltip title="View Details">
                            <IconButton
                                size="small"
                                sx={{
                                    color: 'text.secondary',
                                    py: 0,
                                    my: 0,
                                    lineHeight: 1,
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    rows.detailOnClick(row?.original);
                                    setVisitedRow(row?.original?.id);
                                    localStorage.setItem("visitedRow", row?.original?.id);
                                }}
                            >
                                <Icon icon="tabler:list-details" />
                            </IconButton>
                        </Tooltip>
                    )}


                    {rows.showBarCode && (
                        <IconButton size='small' sx={{
                            color: row?.original?.status === 'memo' ? '#e0e0e0' : 'text.secondary',
                            py: 0,
                            my: 0,
                            lineHeight: 1,
                        }}
                            onClick={(e) => {
                                e.stopPropagation();
                                rows.onClickOfBarCode(row?.original);
                            }} >
                            <Icon icon="material-symbols-light:barcode" width="20" height="20" />
                        </IconButton>
                    )}

                    {rows.array2 && (
                        <Typography
                            noWrap
                            sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}
                        >
                            {row?.original?.[rows.value]?.[rows.value2]}
                        </Typography>
                    )}


                    {rows.venderText && (
                        <Typography noWrap sx={{ fontWeight: 500, color: '#33303cde' }}
                            onClick={(e) => {
                                e.stopPropagation();
                                window.open(`/userDetails/?id=${row?.original?.user_id}`, '_blank')
                            }}
                        >
                            {row?.original?.[rows.value] ? row?.original?.[rows.value] : '-'}
                        </Typography>
                    )}

                    {rows.dateAndTime && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {row?.original?.[rows.value] ? isNullOrUndefined(handleDateAndTimeStamp(row?.original?.[rows.value])) : '-'}
                        </Typography>
                    )}

                    {rows.totalDays && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {row?.original?.status === 'active' && row?.original?.created_at
                                ? (() => {
                                    const dateValue = row.original.created_at;
                                    const now: any = new Date();
                                    const targetDate: any = new Date(dateValue);
                                    if (isNaN(targetDate.getTime())) return '-';

                                    const diffMs = now - targetDate;
                                    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

                                    return diffDays > 0 ? `${diffDays} day${diffDays > 1 ? 's' : ''}` : '0 day';
                                })()
                                : row?.original?.status === 'close' && row?.original?.close_at && row?.original?.created_at
                                    ? (() => {
                                        const closeDate = new Date(row.original.close_at);
                                        const createdDate = new Date(row.original.created_at);
                                        if (isNaN(closeDate.getTime()) || isNaN(createdDate.getTime())) return '-';

                                        const diffMs = closeDate.getTime() - createdDate.getTime();
                                        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

                                        return diffDays > 0 ? `${diffDays} day${diffDays > 1 ? 's' : ''}` : '0 day';
                                    })() : '-'}
                        </Typography>
                    )}

                    {rows.PurchaseMemototalDays && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {(() => {
                                const { status, purchase_date, report_date, close_at } = row?.original || {};
                                if (['completed', 'cancelled'].includes(status)) return '-';
                                if (!purchase_date || !report_date) return '-';
                                const purchaseDate = new Date(purchase_date);
                                const reportDate = new Date(report_date);
                                if (isNaN(purchaseDate.getTime()) || isNaN(reportDate.getTime())) return '-';
                                let endDate = new Date();
                                if (status === 'close' || status === 'closed') {
                                    if (!close_at) return '-';
                                    endDate = new Date(close_at);
                                }
                                if (isNaN(endDate.getTime())) return '-';
                                const diffMs = endDate.getTime() - purchaseDate.getTime();
                                const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                                const reportOffsetMs = reportDate.getTime() - purchaseDate.getTime();
                                const reportOffsetDays = Math.floor(reportOffsetMs / (1000 * 60 * 60 * 24));
                                const resultDays = totalDays - reportOffsetDays;

                                return `${resultDays} day${Math.abs(resultDays) !== 1 ? 's' : ''}`;
                            })()}
                        </Typography>
                    )}

                    {rows.MemototalDays && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {(() => {
                                const { status, created_at, report_date, close_at } = row?.original || {};
                                if (['completed', 'cancelled'].includes(status)) return '-';
                                if (!created_at || !report_date) return '-';
                                const purchaseDate = new Date(created_at);
                                const reportDate = new Date(report_date);
                                if (isNaN(purchaseDate.getTime()) || isNaN(reportDate.getTime())) return '-';
                                let endDate = new Date();
                                if (status === 'close' || status === 'closed') {
                                    if (!close_at) return '-';
                                    endDate = new Date(close_at);
                                }
                                if (isNaN(endDate.getTime())) return '-';
                                const diffMs = endDate.getTime() - purchaseDate.getTime();
                                const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                                const reportOffsetMs = reportDate.getTime() - purchaseDate.getTime();
                                const reportOffsetDays = Math.floor(reportOffsetMs / (1000 * 60 * 60 * 24));
                                const resultDays = totalDays - reportOffsetDays;

                                return `${resultDays} day${Math.abs(resultDays) !== 1 ? 's' : ''}`;
                            })()}
                        </Typography>
                    )}

                    {rows.PurchaseInvoicetotalDays && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {(() => {
                                const { status, purchase_date, due_date, close_at } = row?.original || {};
                                if (['completed', 'cancelled'].includes(status)) return '-';
                                if (!purchase_date || !due_date) return '-';
                                const purchaseDate = new Date(purchase_date);
                                const reportDate = new Date(due_date);
                                if (isNaN(purchaseDate.getTime()) || isNaN(reportDate.getTime())) return '-';
                                let endDate = new Date();
                                if (status === 'close' || status === 'closed') {
                                    if (!close_at) return '-';
                                    endDate = new Date(close_at);
                                }
                                if (isNaN(endDate.getTime())) return '-';
                                const diffMs = endDate.getTime() - purchaseDate.getTime();
                                const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                                const reportOffsetMs = reportDate.getTime() - purchaseDate.getTime();
                                const reportOffsetDays = Math.floor(reportOffsetMs / (1000 * 60 * 60 * 24));
                                const resultDays = totalDays - reportOffsetDays;

                                return `${resultDays} day${Math.abs(resultDays) !== 1 ? 's' : ''}`;
                            })()}
                        </Typography>
                    )}


                    {rows.invoicetotalDays && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {(() => {
                                const { status, invoice_created_at, report_date, close_at } = row?.original || {};
                                if (['completed', 'cancelled'].includes(status)) return '-';
                                if (!invoice_created_at || !report_date) return '-';
                                const purchaseDate = new Date(invoice_created_at);
                                const reportDate = new Date(report_date);
                                if (isNaN(purchaseDate.getTime()) || isNaN(reportDate.getTime())) return '-';
                                let endDate = new Date();
                                if (status === 'close' || status === 'closed') {
                                    if (!close_at) return '-';
                                    endDate = new Date(close_at);
                                }
                                if (isNaN(endDate.getTime())) return '-';
                                const diffMs = endDate.getTime() - purchaseDate.getTime();
                                const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                                const reportOffsetMs = reportDate.getTime() - purchaseDate.getTime();
                                const reportOffsetDays = Math.floor(reportOffsetMs / (1000 * 60 * 60 * 24));
                                const resultDays = totalDays - reportOffsetDays;

                                return `${resultDays} day${Math.abs(resultDays) !== 1 ? 's' : ''}`;
                            })()}
                        </Typography>
                    )}



                    {rows.switch && (
                        <Tooltip title="Enable/Disable">
                            <Switch
                                checked={row?.original?.[rows.value] === '1'}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    rows.SwitchonChange(row?.original);
                                }}
                                disabled={rows.disabled === true}
                                sx={{
                                    marginLeft: 2,
                                    padding: '0px',
                                    height: 'auto',
                                    '& .MuiSwitch-switchBase': {
                                        padding: 0,
                                        margin: 0,
                                        '&.Mui-checked': {
                                            transform: 'translateY(-12px) translateX(1px)',
                                            margin: 0,
                                        },
                                        '&:not(.Mui-checked)': {
                                            transform: 'translateY(-12px) translateX(-12px)',
                                        },
                                    },
                                    '& .MuiSwitch-track': {
                                        height: '16px',
                                    },
                                    '& .MuiSwitch-thumb': {
                                        height: '12px',
                                        width: '12px',
                                    },
                                }}

                            />
                        </Tooltip>
                    )}

                    {rows.number && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {parseInt(row?.original?.[rows.value])}
                        </Typography>
                    )}


                    {rows.price && (
                        <Typography
                            noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}
                        >
                            {`${CURRENCY_VALUE} ${row?.original?.[rows.value] ? parseFloat(row?.original?.[rows.value]).toFixed(2) : "0"}`}
                        </Typography>
                    )}

                    {rows.memoStatus && (
                        <CustomChip
                            rounded
                            skin='light'
                            size='small'
                            label={MemoStatus[row?.original?.status]?.title}
                            color={MemoStatus[row?.original?.status]?.color}
                        />
                    )}

                    {rows.weight && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {row?.original?.[rows.value] ? row?.original?.[rows.value].toFixed(2) : '-'}
                        </Typography>
                    )}


                    {rows.objectText && (
                        <Typography noWrap sx={{ fontWeight: 500 }}>
                            {row?.original?.[rows?.value]?.[rows?.value1] ? row?.original?.[rows?.value][rows?.value1] : '-'}
                        </Typography>
                    )}

                    {rows.objectDate && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {(() => {
                                const dateValue = row?.original?.[rows?.value]?.[rows?.value1] || row?.original?.[rows?.value]?.[rows?.value2]

                                return dateValue ? isNullOrUndefined(handleDateFormat(dateValue)) : '-'
                            })()}
                        </Typography>
                    )}

                    {rows.twoValueData && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {row?.original?.[rows?.value]?.[rows?.value1]}
                        </Typography>
                    )}

                    {rows.admin_comments && (
                        <Typography
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                            }}
                        >
                            <IconButton
                                onClick={(e) => {
                                    e.stopPropagation();
                                    rows.adminCommentsOnClick(row);
                                }}
                                color="primary"
                                sx={{
                                    width: '15px', '&:hover': {
                                        backgroundColor: 'transparent',
                                    },
                                    padding: '0px !important'
                                }}
                            >
                                <EditIcon sx={{ width: '15px' }} />
                            </IconButton>
                            {row?.original?.[rows.value] ? row?.original?.[rows.value] : '-'}
                        </Typography>
                    )}

                    {rows.phoneNumber && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {row?.original?.[rows.value]?.includes('+') ? (row?.original?.[rows.value]) : row?.original?.[rows.value]}
                        </Typography>
                    )}

                    {rows.userName && (
                        <CustomAvatar skin='light' color='primary' sx={{ width: '23px', height: '23px', padding: '0px', textTransform: 'capitalize', fontSize: '12px', paddingBottom: '2px', marginLeft: '15px' }}>
                            <span style={{ textTransform: 'uppercase' }}>{row?.original?.[rows.value]?.[0]}{row?.original?.[rows.value2]?.[0]}</span>
                        </CustomAvatar>
                    )}

                    {rows.location && (
                        <Typography
                            noWrap
                            sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}
                        >
                            {row?.original?.[rows.value]}, {row?.original?.[rows.value2]}
                        </Typography>
                    )}

                    {rows.more && row.is_verified !== 'not_verified' && (
                        <>
                            <Tooltip title='More Details'>
                                <IconButton
                                    size='small'
                                    id={`${rows.id}`}
                                    sx={{ color: 'text.secondary' }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        rows.moreHandler(handleClick(e, row));
                                    }}                >
                                    <Icon icon='fluent:more-vertical-16-filled' />
                                </IconButton>
                            </Tooltip>
                            <Menu
                                sx={{ left: '-100px' }}
                                id='long-menu'
                                MenuListProps={{
                                    'aria-labelledby': 'long-button'
                                }}
                                anchorEl={anchorEl}
                                open={open}
                                onClose={handleClose}
                                PaperProps={{
                                    style: {
                                        maxHeight: ITEM_HEIGHT * 4.5,
                                        width: '20ch',
                                        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.03)'
                                    },
                                    elevation: 0
                                }}
                            >
                                <label style={{ marginLeft: '16px', fontSize: '16px', fontWeight: 'bold' }}>User Status</label>
                                <Divider sx={{ margin: '5px' }} />
                                <MenuItem
                                    id='admin_verified'
                                    value={'admin_verified'}
                                    onClick={(e: any) => {
                                        e.stopPropagation();
                                        rows.statusApi({ id: moreId, status: e.target.id });
                                        handleClose();
                                    }}
                                >
                                    Verify
                                </MenuItem>
                                <MenuItem
                                    id='user_verified'
                                    value={'user_verified'}
                                    onClick={(e: any) => {
                                        e.stopPropagation();
                                        rows.statusApi({ id: moreId, status: e.target.id });
                                        handleClose();
                                    }}
                                >
                                    Pending
                                </MenuItem>
                            </Menu>
                        </>
                    )}

                    {rows.imagewithpath && (
                        <CustomAvatar
                            skin='light'
                            sx={{ mr: 4, width: 25, height: 25 }}
                            src={`${IMG_ENDPOINT} ${row?.original?.[rows.value]}`}
                        />
                    )}

                    {rows.productName && (
                        <Typography
                            noWrap
                            sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}
                        >
                            {typeof row?.original?.[rows.value] === 'object' && row?.original?.[rows.value]?.stock_id
                                ? row?.original?.[rows.value]?.stock_id
                                : '-'}
                        </Typography>
                    )}

                    {rows.switchCurrency && (
                        <Tooltip title="Enable/Disable">
                            <Switch
                                checked={row?.original?.[rows.value] === '1'}
                                disabled={row?.original?.[rows.value1] === '1'}
                                onChange={(e) => {
                                    e.stopPropagation();
                                    rows.SwitchonChangeCurrency(row);
                                }}
                                sx={{
                                    marginLeft: 5,
                                    padding: '0px',
                                    height: 'auto',
                                    '& .MuiSwitch-switchBase': {
                                        padding: 0,
                                        margin: 0,
                                        '&.Mui-checked': {
                                            transform: 'translateY(-12px) translateX(1px)',
                                            margin: 0,
                                        },
                                        '&:not(.Mui-checked)': {
                                            transform: 'translateY(-12px) translateX(-12px)',
                                        },
                                    },
                                    '& .MuiSwitch-track': {
                                        height: '16px',
                                    },
                                    '& .MuiSwitch-thumb': {
                                        height: '12px',
                                        width: '12px',
                                    },
                                }}
                            />
                        </Tooltip>
                    )}

                    {rows.avatars && (
                        <CustomAvatar
                            skin='light'
                            sx={{ mr: 4, width: 30, height: 30 }}
                            src={`${row?.original?.[rows.value]}`}
                        />
                    )}

                    {rows.avatarsService && (
                        <IconButton
                            size="small"
                            sx={{ color: 'text.secondary' }}
                        >
                            <CustomAvatar
                                skin="light"
                                sx={{ width: 30, height: 30, cursor: 'default' }}
                                src={`${row?.original?.[rows?.value]}`}
                            />
                        </IconButton>
                    )}

                    {rows.percentage && (() => {
                        const remainPercent = Number(row?.original?.[rows?.remainQuantity] || 0);
                        const memoPercent = Number(row?.original?.[rows?.memoQuantity] || 0);
                        const soldPercent = Number(row?.original?.[rows?.soldQuantity] || 0);
                        const isRvStatus = String(row?.original?.status ?? '').trim().toUpperCase() === 'RV';

                        return (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: 200, p: 0 }}>
                                <Box
                                    sx={{
                                        width: '50%',
                                        height: 8,
                                        borderRadius: 1,
                                        display: 'flex',
                                        overflow: 'hidden',
                                    }}
                                >
                                    {isRvStatus ? (
                                        <Tooltip title="100% RV" arrow>
                                            <Box sx={{ width: '100%', backgroundColor: '#000000', cursor: 'pointer' }} />
                                        </Tooltip>
                                    ) : (
                                        <>
                                            <Tooltip title={`${soldPercent}% Sold`} arrow>
                                                <Box sx={{ width: `${soldPercent}%`, backgroundColor: '#ff4d4f', cursor: 'pointer' }} />
                                            </Tooltip>
                                            <Tooltip title={`${memoPercent}% Memo`} arrow>
                                                <Box sx={{ width: `${memoPercent}%`, backgroundColor: '#faad14', cursor: 'pointer' }} />
                                            </Tooltip>
                                            <Tooltip title={`${remainPercent}% Available`} arrow>
                                                <Box sx={{ width: `${remainPercent}%`, backgroundColor: '#52c41a', cursor: 'pointer' }} />
                                            </Tooltip>
                                        </>
                                    )}
                                </Box>
                            </Box>
                        );
                    })()}

                    {rows.acceptButton && (
                        <> {CompanyID === row?.original?.receiver && row?.original?.status === "created" ?
                            <Button size='small' sx={{
                                color: '#28C76F',
                                background: '#E6F8EE',
                                py: 1.4,
                                mr: 2,
                                lineHeight: 1,
                                border: '1px solid #28C76F',
                            }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const data = {
                                        data: row?.original,
                                        text: 'accept'
                                    }
                                    rows.onAcceptButtonClick(data);
                                }} >
                                Accept
                            </Button>
                            : CompanyID === row?.original?.sender && row?.original?.status === "created" ?
                                <Button size='small' sx={{
                                    color: '#28C76F',
                                    background: '#E6F8EE',
                                    py: 1.4,
                                    mr: 2,
                                    lineHeight: 1,
                                    border: '1px solid #28C76F',
                                }}
                                    disabled
                                >
                                    Created
                                </Button>
                                : roleId === '0' && row?.original?.status === "created" ?
                                    <Button size='small' sx={{
                                        color: '#28C76F',
                                        background: '#E6F8EE',
                                        py: 1.4,
                                        mr: 2,
                                        lineHeight: 1,
                                        border: '1px solid #28C76F',
                                    }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            const data = {
                                                data: row?.original,
                                                text: 'accept'
                                            }
                                            rows.onAcceptButtonClick(data);
                                        }} >
                                        Accept
                                    </Button> : ''
                        }
                        </>
                    )}

                    {rows.declineButton && (
                        CompanyID === row?.original?.receiver && row?.original?.status === "created" ?
                            <Button size='small' sx={{
                                color: '#EA5455',
                                background: '#FCEAEA',
                                py: 1.4,
                                my: 0,
                                lineHeight: 1,
                                border: '1px solid #EA5455',
                            }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const data = {
                                        data: row?.original,
                                        text: 'decline'
                                    }
                                    rows.onDeclineButtonClick(data);
                                }} >
                                Decline
                            </Button> :
                            roleId === '0' && row?.original?.status === "created" ?
                                <Button size='small' sx={{
                                    color: '#EA5455',
                                    background: '#FCEAEA',
                                    py: 1.4,
                                    my: 0,
                                    lineHeight: 1,
                                    border: '1px solid #EA5455',
                                }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        const data = {
                                            data: row?.original,
                                            text: 'decline'
                                        }
                                        rows.onDeclineButtonClick(data);
                                    }} >
                                    Decline
                                </Button> : ''
                    )}

                    {rows.returnButton && (
                        <>
                            {CompanyID === row?.original?.receiver && row?.original?.status === "accepted" ? (
                                <Button size='small' sx={{
                                    color: '#EA5455',
                                    background: '#FCEAEA',
                                    py: 1.4,
                                    my: 0,
                                    lineHeight: 1,
                                    border: '1px solid #EA5455',
                                }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        const data = {
                                            data: row?.original,
                                            text: 'return'
                                        }
                                        rows.onReturnButtonClick(data);
                                    }} >
                                    Return
                                </Button>
                            )
                                : CompanyID === row?.original?.sender && row?.original?.status === "accepted" ? (
                                    <Button size='small' sx={{
                                        color: '#28C76F',
                                        background: '#E6F8EE',
                                        py: 1.4,
                                        mr: 2,
                                        lineHeight: 1,
                                    }}
                                        disabled
                                    >
                                        Accepted
                                    </Button>
                                ) :
                                    roleId === '0' && row?.original?.status === "accepted" ? (
                                        <Button size='small' sx={{
                                            color: '#EA5455',
                                            background: '#FCEAEA',
                                            py: 1.4,
                                            my: 0,
                                            lineHeight: 1,
                                            border: '1px solid #EA5455',
                                        }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const data = {
                                                    data: row?.original,
                                                    text: 'return'
                                                }
                                                rows.onReturnButtonClick(data);
                                            }} >
                                            Return
                                        </Button>
                                    ) : ''
                            }
                        </>
                    )}

                    {rows.acceptButtonReturn && (
                        CompanyID === row?.original?.sender && row?.original?.status === "return" ?
                            <Button size='small' sx={{
                                color: '#28C76F',
                                background: '#E6F8EE',
                                py: 1.4,
                                mr: 2,
                                lineHeight: 1,
                                border: '1px solid #28C76F',
                            }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const data = {
                                        data: row?.original,
                                        text: 'acceptReturn'
                                    }
                                    rows.onAcceptButtonReturnClick(data);
                                }} >
                                Accept
                            </Button> : CompanyID === row?.original?.receiver && row?.original?.status === "return" ?
                                <Button size='small' sx={{
                                    color: '#28C76F',
                                    background: '#E6F8EE',
                                    py: 1.4,
                                    mr: 2,
                                    lineHeight: 1,
                                }}
                                    disabled
                                >
                                    Returned
                                </Button>
                                :
                                roleId === '0' && row?.original?.status === "return" ?
                                    <Button size='small' sx={{
                                        color: '#28C76F',
                                        background: '#E6F8EE',
                                        py: 1.4,
                                        mr: 2,
                                        lineHeight: 1,
                                        border: '1px solid #28C76F',
                                    }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            const data = {
                                                data: row?.original,
                                                text: 'acceptReturn'
                                            }
                                            rows.onAcceptButtonReturnClick(data);
                                        }} >
                                        Accept
                                    </Button> : ''
                    )}

                    {rows.closeButton && (
                        row?.original?.status === "close" && (
                            <Button
                                size="small"
                                sx={{
                                    color: '#FFA500',
                                    background: '#FFF3E0',
                                    py: 1.4,
                                    mr: 2,
                                    lineHeight: 1,
                                }}
                                disabled
                            >
                                Closed
                            </Button>
                        )
                    )}

                    {rows.rejectedButton && (
                        row?.original?.status === "rejected" &&
                        <Button size='small' sx={{
                            color: '#EA5455',
                            background: '#FCEAEA',
                            py: 1.4,
                            mr: 2,
                            lineHeight: 1,
                        }}
                            disabled
                        >
                            Rejected
                        </Button>
                    )}

                    {rows.imageUserProfile && (
                        <CustomAvatar
                            skin='light'
                            sx={{ ml: 5, width: 25, height: 25 }}
                            src={`${row?.original?.[rows.value]}`}
                        />
                    )}




                    {/* {rows.productName && (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography
            noWrap
            sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}
        >
            {typeof row?.original?.[rows.value] === 'object' && row?.original?.[rows.value]?.stock_id
                ? row?.original?.[rows.value]?.stock_id
                : '-'}
        </Typography>
        <Box
            sx={{
                width: 100,
                height: 8,
                borderRadius: 2,
                backgroundColor:
                    row?.original?.[rows.value]?.percentage <= 60
                        ? '#ff4d4f' // Red for 1-60
                        : row?.original?.[rows.value]?.percentage <= 90
                        ? '#faad14' // Yellow for 60-90
                        : '#52c41a', // Green for 90-100
            }}
        />
    </Box>
)} */}














































                    {rows.joinDate && (
                        <Typography
                            noWrap
                            sx={{ marginTop: '20px', fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}
                        >
                            {handleDateAndTimeStamp(row?.original?.[rows.value].map((obj: any) => obj[rows.nameValue]).join(', '))}
                        </Typography>
                    )}

                    {rows.date && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {isNullOrUndefined(handleDateFormat(row?.original?.[rows.value]))}
                        </Typography>
                    )}

                    {rows.customer && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
                            {row?.original?.[rows.value]?.company_name ? row?.original?.[rows.value]?.company_name : '-'}
                        </Typography>
                    )}

                    {rows.customerRegistrationNo && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
                            {row?.original?.[rows.value]?.registration_number ? row?.original?.[rows.value]?.registration_number : '-'}
                        </Typography>
                    )}

                    {rows.customerCountry && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
                            {row?.original?.[rows.value]?.country ? row?.original?.[rows.value]?.country : '-'}
                        </Typography>
                    )}

                    {rows.link && (
                        <a target='_blank' href={row?.original?.[rows.value]} rel='noreferrer' style={{ marginTop: '20px' }}>
                            {row?.original?.[rows.value]}
                        </a>
                    )}

                    {/* userDetails/?id=76 */}

                    {rows.orderprice && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', marginTop: '20px' }}>
                            {`${CURRENCY_VALUE} ${row?.original?.[rows.value] ? row?.original?.[rows.value] : '-'} `}
                        </Typography>
                    )}


                    {rows.rupees && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary' }}>
                            {row?.original?.[rows.value2]}
                            {parseFloat(row?.original?.[rows.value]) / 100}
                        </Typography>
                    )}

                    {rows.arrayJoin && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}>
                            {row?.original?.[rows.value].map((obj: any) => obj[rows.nameValue]).join(', ')}
                        </Typography>
                    )}

                    {rows.arrayJoin2 && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}>
                            {row?.original?.[rows.value].map((obj: any) => obj[rows.nameValue]).join(', ')}
                        </Typography>
                    )}



                    {rows.twoDate && (
                        <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}>
                            {row?.original?.[rows.value]} to {row?.original?.[rows.value2]}
                        </Typography>
                    )}



                    {rows.chips && (
                        <CustomChip
                            rounded
                            skin='light'
                            size='small'
                            label={row?.original?.[rows.value] === '1' ? 'Active' : 'Inactive'}
                            color={row?.original?.[rows.value] === '1' ? 'success' : 'error'}
                            sx={{ textTransform: 'capitalize' }}
                        />
                    )}

                    {rows.order_status_chip && (
                        <CustomChip
                            rounded
                            skin='light'
                            size='small'
                            label={orderStatus[row.order_status]?.title}
                            color={orderStatus[row.order_status]?.color}
                            sx={{ textTransform: 'capitalize' }}
                        />
                    )}

                    {rows.user_status_chip && (
                        <CustomChip
                            rounded
                            skin='light'
                            size='small'
                            label={userStatus[row.is_verified]?.title}
                            color={userStatus[row.is_verified]?.color}
                            sx={{ textTransform: 'capitalize' }}
                        />
                    )}

                    {rows.payment_status_chip && (
                        <CustomChip
                            rounded
                            skin='light'
                            size='small'
                            label={paymentStatus[row.payment_status]?.title}
                            color={paymentStatus[row.payment_status]?.color}
                            sx={{ textTransform: 'capitalize' }}
                        />
                    )}

                    {rows.stock_Status && (
                        <CustomChip
                            rounded
                            skin='light'
                            size='small'
                            label={stockStatus[row?.original?.status]?.title}
                            color={stockStatus[row?.original?.status]?.color}
                            sx={{
                                textTransform: 'capitalize',
                                padding: '0px',
                                height: '20px',
                                '& .MuiChip-label': {
                                    padding: '0px 8px',
                                    lineHeight: '22px'
                                }
                            }}
                        />
                    )}

                    {rows.imageWithUrl && (
                        <CustomAvatar
                            skin='light'
                            sx={{ mr: 4, marginTop: '20px', width: 30, height: 30 }}
                            src={row?.original?.[rows.value][rows.value1] ? row?.original?.[rows.value][rows.value1] : '-'}
                        />
                    )}

                    {rows.delivery_status_chip && (
                        <CustomChip
                            rounded
                            skin='light'
                            size='small'
                            label={deliveryStatus[row.delivery_status]?.title}
                            color={deliveryStatus[row.delivery_status]?.color}
                            sx={{ textTransform: 'capitalize' }}
                        />
                    )}

                    {rows.product_type && (
                        <CustomChip
                            rounded
                            skin='light'
                            size='small'
                            label={ProductType[row.product_type]?.title}
                            color={ProductType[row.product_type]?.color}
                        />
                    )}

                    {rows.student_status_chip && (
                        <CustomChip
                            skin='light'
                            size='small'
                            label={[row.type]}
                            sx={{ textTransform: 'capitalize', padding: '3px' }}
                        />
                    )}

                    {rows.customChip && (
                        <CustomChip
                            rounded
                            skin='light'
                            size='small'
                            label={rows.formatLabel ? rows.formatLabel(row?.original?.[rows.value]) : (row?.original?.[rows.value] || 'N/A')}
                            color={(() => {
                                const statusValue = row?.original?.[rows.value];

                                if (!statusValue) return 'primary';
                                if (!rows.getChipColor) return 'primary';

                                const chipColor = rows.getChipColor(statusValue);

                                const validColors = ['primary', 'secondary', 'success', 'error', 'warning', 'info'];

                                return validColors.includes(chipColor) ? chipColor : 'primary';
                            })()}
                            sx={{ textTransform: 'capitalize' }}
                        />
                    )}

                    {rows.api && (
                        <Tooltip title={`Copy Path`}>
                            <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={(e) => {
                                e.stopPropagation();
                                rows.apiOnClick(row);
                            }} >
                                <Icon icon='tabler:api' />
                            </IconButton>
                        </Tooltip>
                    )}

                    {rows.edit && (
                        <Tooltip title={`Edit`}>
                            <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={(e) => {
                                e.stopPropagation();
                                rows.editOnClick(row);
                            }} >
                                <Icon icon='tabler:edit' />
                            </IconButton>
                        </Tooltip>
                    )}

                    {rows.deleted && (
                        <Tooltip title={`Delete`}>
                            <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={(e) => {
                                e.stopPropagation();
                                rows.deletedOnClick(row);
                            }} >
                                <Icon icon='tabler:trash' />
                            </IconButton>
                        </Tooltip>
                    )}

                    {rows.deletedCurrency && (
                        <Tooltip title={`Delete`}>
                            <IconButton size='small'
                                disabled={row?.is_default === '1'}
                                sx={{
                                    color: row?.is_default === '1' ? '#e0e0e0' : 'text.secondary',
                                    border: row?.is_default === '1' ? '1px solid #e0e0e0' : 'none',
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    rows.deletedOnClickCurrency(row);
                                }}
                            >
                                <Icon icon='tabler:trash' />
                            </IconButton>
                        </Tooltip>
                    )
                    }


                    {
                        rows.list && (
                            <IconButton size='small' sx={{ color: 'text.secondary' }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    rows.listOnClick(row);
                                }}>
                                <Icon icon='mdi:bank-transfer-in' />
                            </IconButton>
                        )
                    }

                    {
                        rows.image && (
                            <Tooltip title='View Details'>
                                <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={(e) => {
                                    e.stopPropagation();
                                    rows.imageShowOnclick(row);
                                }}>
                                    <Icon icon='gala:image' />
                                </IconButton>
                            </Tooltip>
                        )
                    }

                    {
                        rows.imageUpload && (
                            <Tooltip title={`Images`}>
                                <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={(e) => {
                                    e.stopPropagation();
                                    rows.imageUploadOnClick(row);
                                }}>
                                    <Icon icon='uil:image-upload' />
                                </IconButton>
                            </Tooltip>
                        )
                    }

                    {rows.rating && <Rating readOnly defaultValue={row?.original?.[rows.value]} precision={0.5} name='read-only' />}

                </div >
            )
        }
    }))

    const table = useMaterialReactTable({
        columns: columnsData,
        data: flatDataTable,
        
        // Global search is handled by API via search_text; avoid filtering the server response again on client.
        globalFilterFn: () => true,
        enableHiding: false,
        enablePagination: false,
        enableRowNumbers: false,
        enableRowVirtualization: true,
        enableColumnPinning: true,
        enableColumnResizing: false,
        enableColumnVirtualization: true,

        // enableEditing: true,
        // editingMode: 'cell',

        // onEditingCellSave: async ({ cell, row, value, table }: any) => {
        //     const updatedData = [...flatData];
        //     updatedData[row.index] = {
        //         ...updatedData[row.index],
        //         [cell.column.id]: value,
        //     };
        //     setFlatDataTable(updatedData);
        //     table.setEditingCell(null);
        // },

        displayColumnDefOptions: {
            'mrt-row-actions': {
                visibleInShowHideMenu: false,
            },
        },
        muiTableBodyProps: {
            sx: {
                '& .Mui-TableBodyCell-DetailPanel:has(td:empty)': {
                    display: 'none',
                },
            },
        },
        enableDensityToggle: false,
        enableColumnFilters: true,
        muiTableContainerProps: {
            ref: tableContainerRef,
            sx: {
                maxHeight: height ? height : '608px',
                backgroundColor: "white",
                minHeight: minheight ? minheight : '570px',
                border: "1px solid #D9D9D9",
            },
        },
        muiTopToolbarProps: {
            sx: {
                backgroundColor: "white",
                "& .MuiBox-root": {
                    "& .MuiBox-root": {
                        width: "100%",
                        "&.css-horin1": {
                            width: "600px",
                        },
                    },
                },
            },
        },
        onColumnFiltersChange: setColumnFilters,
        muiToolbarAlertBannerProps: isError ? { color: 'error', children: 'Error loading data' } : undefined,
        onGlobalFilterChange: setGlobalFilter,
        onSortingChange: setSorting,
        renderToolbarInternalActions: ({ table }) => {
            return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: "space-between", width: '100%' }
                }>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {isVisible && selectedRows?.length !== 0 && (
                            <>
                                <>
                                    {optionsButton === false ? '' :
                                        <Button
                                            variant="contained"
                                            sx={{
                                                backgroundColor: "#E70202",
                                                color: "white",
                                                textTransform: "none",
                                                borderRadius: '6px',
                                                boxShadow: "none",
                                                "&:hover": { backgroundColor: "lightcoral" },
                                            }}
                                            startIcon={<DeleteIcon />}
                                            onClick={deleteMultipleStockOnClick}
                                        >
                                            Delete Selected Stock
                                        </Button>
                                    }
                                </>
                                {/* {optionsButton === false ? '' :
                                    <>
                                        {route?.pathname !== '/packetDiamond' && (
                                            <Button
                                                variant="contained"
                                                sx={{
                                                    ml: 1,

                                                    backgroundColor: "primary",
                                                    color: "white",
                                                    textTransform: "none",
                                                    borderRadius: '6px',
                                                    boxShadow: "none",
                                                    "&:hover": { backgroundColor: "lighprimary" },
                                                }}
                                                startIcon={<DescriptionIcon />}
                                                onClick={onMemoClick}
                                            >
                                                On Memo
                                            </Button>
                                        )}
                                    </>

                                } */}

                                {(route?.pathname === '/stock' || route?.pathname === '/stock-search') && (
                                    <Button
                                        data-share-selection-btn
                                        variant="contained"
                                        onClick={(e: any) => {
                                            onShareClick(e)
                                            if (
                                                e.target.closest &&
                                                e.target.closest('[data-share-selection-btn]')
                                            ) {
                                                setShowCopied(true);
                                                setTimeout(() => setShowCopied(false), 1500);
                                                setSelectedDiamonds([]);
                                                setSelectedRows([]);
                                            }
                                        }}
                                        sx={{
                                            ml: 1,
                                            backgroundColor: "#1976d2",
                                            color: "white",
                                            textTransform: "none",
                                            borderRadius: '6px',
                                            boxShadow: "none",
                                            "&:hover": { backgroundColor: "#1565c0" },
                                        }}
                                        startIcon={<ShareIcon />}
                                    >
                                        {showCopied ? "Data Copied!" : "Share Selection"}
                                    </Button>
                                )}

                                {selectedRows?.length === 1 && (route?.pathname === '/stock' || route?.pathname === '/stock-search' || route?.pathname === '/packetDiamond') && (
                                    <Button
                                        variant="contained"
                                        onClick={() => setOnHoldDialogOpen(true)}
                                        sx={{
                                            ml: 1,
                                            backgroundColor: "#ed6c02",
                                            color: "white",
                                            textTransform: "none",
                                            borderRadius: '6px',
                                            boxShadow: "none",
                                            "&:hover": { backgroundColor: "#c55a00" },
                                        }}
                                        startIcon={<PauseCircleOutlineIcon />}
                                    >
                                        On Hold
                                    </Button>
                                )}

                                {/* {connectButton ?
                                    <Button
                                        variant="contained"
                                        sx={{
                                            ml: 1,
                                            backgroundColor: "primary",
                                            color: "white",
                                            textTransform: "none",
                                            borderRadius: '6px',
                                            boxShadow: "none",
                                            "&:hover": { backgroundColor: "lighprimary" },
                                        }}
                                        startIcon={<MoveUpIcon />}
                                        onClick={onStockTransferClick}
                                    >
                                        Internal Stock Transfer
                                    </Button>
                                    : ''} */}
                            </>
                        )}
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "end", gap: 1 }}>
                        <MRT_GlobalFilterTextField table={table} />
                        <MRT_ToggleGlobalFilterButton table={table} />
                        <MRT_ToggleFullScreenButton table={table} />
                        {header === true && selectedIcon === "list" &&
                            <>
                                <Grid container sx={{ width: "auto" }}>
                                    <Tooltip title="List View" arrow>
                                        <IconButton
                                            onClick={() => setSelectedIcon("list")}
                                            sx={{
                                                color: selectedIcon === "list" ? "white" : "black",
                                                backgroundColor: selectedIcon === "list" ? "#BC5181" : "transparent",
                                                "&:hover": {
                                                    backgroundColor: "#FBB2D2",
                                                    color: "white",
                                                },
                                                borderRadius: "6px",
                                            }}
                                        >
                                            <ListIcon />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Grid View" arrow>
                                        <IconButton
                                            onClick={() => setSelectedIcon("grid")}
                                            sx={{
                                                "&:hover": {
                                                    backgroundColor: "#FBB2D2",
                                                    color: "white",
                                                },
                                                borderRadius: "6px",
                                                ml: 1
                                            }}
                                        >
                                            <GridOnIcon />
                                        </IconButton>
                                    </Tooltip>
                                </Grid>
                            </>
                        }
                    </Box>
                </div >
            )
        },
        enableBottomToolbar: true,
        renderBottomToolbarCustomActions: (row) => {
            return (
                <Typography sx={{
                    paddingTop: '8px',
                    paddingLeft: '8px',
                }} >Fetched {row.table.getRowCount()} total row Data</Typography>
            )
        },
        muiTableHeadCellProps: {
            sx: {
                backgroundColor: "#F8F8F8",
                color: "black",
                borderBottom: "1px solid rgba(0, 0, 0, 0.1)",
            },
        },
        muiTableBodyRowProps: ({ row }) => {
            return {
                sx: {
                    borderBottom: "1px solid rgba(0, 0, 0, 0.1)",
                    backgroundColor: visitedRow === row.original.id ? "rgba(0, 0, 0, 0.05)" : "white",
                    cursor: "pointer",
                },
            };
        },
        state: {
            globalFilter,
            columnFilters,
            isLoading,
            showAlertBanner: isError,
            sorting,
        },
        rowVirtualizerInstanceRef,
        rowVirtualizerOptions: { overscan: 4 },
        getRowCanExpand: () => rowExpand,
        muiExpandButtonProps: () => ({
            sx: {
                height: 'full',
                minHeight: 'full',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
            },
        }),
        ...(rowExpand && {
            renderDetailPanel: ({ row }) => {
                const fullRowData = flatData.find(item => item.id === row.original.id);

                return <BasicTable stockDetails={fullRowData?.stock_details} />;
            }
        }),
        renderEmptyRowsFallback: () => (
            <Box sx={{
                position: 'sticky',
                left: 0,
                width: '75vw',
                height: '300px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 10
            }}>
                <Box sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: 'text.secondary',
                    fontSize: '18px',
                    fontWeight: 600,
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    padding: '20px 32px',
                    borderRadius: '12px',
                    backdropFilter: 'blur(8px)'
                }}>
                    {noRecordsMessage || 'No records to display'}
                </Box>
            </Box>
        )
    });

    // ---- function ---- //
    const handleSelectDiamond = (diamond: any) => {
        setSelectedDiamonds((prevSelected) => {
            const isAlreadySelected = prevSelected.some((d) => d.id === diamond.id);
            const updatedSelection = isAlreadySelected
                ? prevSelected.filter((d) => d.id !== diamond.id)
                : [...prevSelected, diamond];

            return updatedSelection;
        });
        setSelectedDiamonds((updatedSelection) => {
            if (onSelectedGridChange && typeof onSelectedGridChange === 'function') {
                onSelectedGridChange(updatedSelection);
            }

            return updatedSelection;
        });
    };

    const handleClick = (event: any, row: any) => {
        setAnchorEl(event.currentTarget)
        setMoreId(row.original.id)
    }

    const handleCheckboxChange = (selectedRow: any) => {
        setSelectedRows((prevSelected: any) => {
            const isAlreadySelected = prevSelected.some(
                (row: any) => row.id === selectedRow.id
            );
            const updatedSelection = isAlreadySelected
                ? prevSelected.filter((row: any) => row.id !== selectedRow.id)
                : [...prevSelected, selectedRow];
            if (onSelectedRowsChange) {
                onSelectedRowsChange(updatedSelection);
            }

            return updatedSelection;
        });
    };

    const handleCheckboxChangeApi = (rowData: any) => {
        const stockId = rowData?.stock;
        setManuallyUnselected((prevUnselected: any) => {
            const updatedUnselected = new Map(prevUnselected);
            const updatedNewlySelected = new Map(newlySelected);
            const isOriginallySelected = rowData.api_stock_status === "selected";
            const isCurrentlyUnselected = updatedUnselected.has(stockId);
            const isNewlySelected = updatedNewlySelected.has(stockId);
            if (isOriginallySelected) {
                if (!isCurrentlyUnselected) {
                    updatedUnselected.set(stockId, rowData);
                } else {
                    updatedUnselected.delete(stockId);
                }
                updatedNewlySelected.delete(stockId);
            } else {
                if (!isNewlySelected) {
                    updatedNewlySelected.set(stockId, rowData);
                } else {
                    updatedNewlySelected.delete(stockId);
                }
                updatedUnselected.delete(stockId);
            }
            setNewlySelected(updatedNewlySelected);
            onSelectedRemoveChange(Array.from(updatedUnselected.values()));
            onSelectedAddChange(Array.from(updatedNewlySelected.values()));

            return updatedUnselected;
        });
    };

    const handleClickButton = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorE2(event.currentTarget);
    };

    const handleCloseSelect = (option?: string) => {
        if (option) setSelected(option);
        setAnchorE2(null);
    };

    function useInfiniteScroll(callback: any) {
        const observerRef = useRef(null);
        useEffect(() => {
            if (!observerRef.current) return;
            const observer = new IntersectionObserver(
                (entries) => {
                    if (entries[0].isIntersecting) {
                        callback();
                    }
                },
                { threshold: 1.0 }
            );
            observer.observe(observerRef.current);

            return () => observer.disconnect();
        }, [callback]);

        return observerRef;
    }

    const handleRedirection = (row: any) => {
        const rowId = String(row?.original?.id);
        setVisitedRow(rowId);
        localStorage.setItem("visitedRow", rowId);
        if (rowRedirection === true) {
            const encodedId = Buffer?.from(rowRedirectionKey === 'id' ? row?.original?.id?.toString() : '', 'utf-8').toString(
                'base64',
            )
            if (newpage === true) {
                window.open(
                    rowRedirectionPath +
                    (keyEncode === true
                        ? `?${redirectionkey}=${encodedId}`
                        : `?id=${row?.original?.id}${row?.original?.creation_type === 'packet' ? '&creation_type=packet' : ''}`),
                    '_blank'
                );

                return;
            } else {
                const redirectUrl =
                    rowRedirectionPath +
                    (keyEncode === true
                        ? `?${redirectionkey}=${encodedId}`
                        : `?id=${row?.original?.id}${row?.original?.creation_type === 'packet' ? '&creation_type=packet' : ''}`)

                window.open(redirectUrl, '_blank')
            }
        }
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    // ---- useEffect ---- //
    React.useEffect(() => {
        const handleScroll = () => {
            setIsSticky(window.scrollY > 64);
        };
        window.addEventListener("scroll", handleScroll);

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        if (selectedIcon === 'list') return;
        if (page === 1) return;
        setVisibleData((prev) => [
            ...prev,
            ...filteredRow?.slice(prev.length, prev.length + PAGE_SIZE),
        ]);
    }, [page, filteredRow, isSuccess, deleteSuccess]);

    useEffect(() => {
        if (selectedRows?.length !== 0) {
            setIsVisible(true);
        } else {
            const timeout = setTimeout(() => setIsVisible(false), 500);

            return () => clearTimeout(timeout);
        }
    }, [selectedRows]);

    useEffect(() => {
        if (selectedDiamonds?.length !== 0) {
            setSelectedRows(selectedDiamonds)
        }
    }, [selectedDiamonds])

    useEffect(() => {
        setVisibleData(filteredRow?.slice(0, PAGE_SIZE));
    }, [filteredRow, isSuccess, deleteSuccess]);

    useEffect(() => {
        if (query !== undefined && query !== "") {
            refetch();
        }
    }, [query]);

    useEffect(() => {
        refetch()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [deleteSuccess])

    useEffect(() => {
        refetch()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [statusSuccess])

    useEffect(() => {
        if (isSuccess) {
            refetch()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isSuccess])

    useEffect(() => {
        if (deleteSuccess === true) {
            setSelectedDiamonds([])
            setSelectedRows([])
        }
    }, [deleteSuccess])

    useEffect(() => {
        if (isSuccess === true) {
            setSelectedRows([])
        }
    }, [isSuccess])

    useEffect(() => {
        if (!sheetData || typeof sheetData !== 'object' || Object.keys(sheetData).length === 0) return;

        let shouldRefetch = false;

        if (updateData === true && sheetData.rates && Array.isArray(sheetData.rates) && sheetData.rates.length > 0) {

            setPendingRateUpdates(sheetData.rates);

            if (flatData && Array.isArray(flatData)) {
                let hasUpdates = false;
                const updatedFlatData = [...flatData];

                sheetData.rates.forEach((rateData: any) => {
                    const matchingRowIndex = updatedFlatData.findIndex((row: any) => row.stock_id === rateData.stock_id);
                    if (matchingRowIndex !== -1) {
                        updatedFlatData[matchingRowIndex] = {
                            ...updatedFlatData[matchingRowIndex],
                            rate: Number(rateData.newRate)
                        };
                        hasUpdates = true;

                        if (onUpdateRateData) {
                            onUpdateRateData({
                                id: updatedFlatData[matchingRowIndex].id,
                                newRate: Number(rateData.newRate)
                            });
                        }
                    }
                });

                if (hasUpdates) {
                    setFlatDataTable(updatedFlatData);
                    if (api === true) {
                        setFilteredRow(updatedFlatData);
                    } else {
                        setTableData(updatedFlatData);
                    }
                    shouldRefetch = true;
                }
            }
        }

        if (sheetData.select && Array.isArray(sheetData.select) && sheetData.select.length > 0) {
            const selectIds = sheetData.select.map((item: any) => item.id);

            setSelectedRows((prevSelected: any) => {
                const currentIds = prevSelected.map((row: any) => row.id);
                const newItems = sheetData.select.filter((item: any) => !currentIds.includes(item.id));

                return [...prevSelected, ...newItems];
            });

            const apiItems = sheetData.select.filter((item: any) => item.stock);
            if (apiItems.length > 0) {
                setNewlySelected((prevNewlySelected: Map<string, any>) => {
                    const updatedNewlySelected = new Map<string, any>(prevNewlySelected);
                    apiItems.forEach((item: any) => {
                        updatedNewlySelected.set(item.stock, item);
                    });
                    if (onSelectedAddChange) {
                        onSelectedAddChange(Array.from(updatedNewlySelected.values()));
                    }

                    return updatedNewlySelected;
                });

                setManuallyUnselected((prevUnselected: any) => {
                    const updatedUnselected = new Map(prevUnselected);
                    apiItems.forEach((item: any) => {
                        updatedUnselected.delete(item.stock);
                    });
                    if (onSelectedRemoveChange) {
                        onSelectedRemoveChange(Array.from(updatedUnselected.values()));
                    }

                    return updatedUnselected;
                });
            }
            shouldRefetch = true;
        }

        if (sheetData.unselect && Array.isArray(sheetData.unselect) && sheetData.unselect.length > 0) {
            const unselectIds = sheetData.unselect.map((item: any) => item.id);
            setSelectedRows((prevSelected: any) =>
                prevSelected.filter((row: any) => !unselectIds.includes(row.id))
            );
            setSelectedDiamonds((prevSelected: any) =>
                prevSelected.filter((diamond: any) => !unselectIds.includes(diamond.id))
            );
            const apiItems = sheetData.unselect.filter((item: any) => item.stock);
            if (apiItems.length > 0) {
                setManuallyUnselected((prevUnselected: any) => {
                    const updatedUnselected = new Map(prevUnselected);
                    apiItems.forEach((item: any) => {
                        updatedUnselected.set(item.stock, item);
                    });
                    if (onSelectedRemoveChange) {
                        onSelectedRemoveChange(Array.from(updatedUnselected.values()));
                    }

                    return updatedUnselected;
                });
                setNewlySelected((prevNewlySelected: Map<string, any>) => {
                    const updatedNewlySelected = new Map<string, any>(prevNewlySelected);
                    apiItems.forEach((item: any) => {
                        updatedNewlySelected.delete(item.stock);
                    });
                    if (onSelectedAddChange) {
                        onSelectedAddChange(Array.from(updatedNewlySelected.values()));
                    }

                    return updatedNewlySelected;
                });
            }
            shouldRefetch = true;
        }

        if (shouldRefetch) {
            setApiCall(true);
        }

        if (onSheetDataProcessed && typeof onSheetDataProcessed === 'function') {
            setTimeout(() => {
                onSheetDataProcessed();
            }, 500);
        }

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        sheetData,
        updateData,
        flatData,
    ]);

    useEffect(() => {
        if (apiCall === true) {
            refetch();
        }
    }, [apiCall]);

    useEffect(() => {
        if (apiCall === true) {
            setTimeout(() => {
                setApiCall(false);
            }, 500);
        }
    }, [apiCall]);

    useEffect(() => {
        if (data?.pages) {
            const newFlat = responseDataPath
                ? data.pages.flatMap((page: any) => getResponseArrayByPath(page?.data, responseDataPath))
                : data.pages.flatMap((page: any) => getRowsFromPage(page));

            if (pendingRateUpdates.length > 0) {
                const updatedFlat = [...newFlat];
                pendingRateUpdates.forEach((rateData: any) => {
                    const matchingRowIndex = updatedFlat.findIndex((row: any) => row.stock_id === rateData.stock_id);
                    if (matchingRowIndex !== -1) {
                        updatedFlat[matchingRowIndex] = {
                            ...updatedFlat[matchingRowIndex],
                            rate: Number(rateData.newRate)
                        };
                    }
                });
                setFlatDataTable(updatedFlat);

                setPendingRateUpdates([]);
            } else {
                setFlatDataTable(newFlat);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, getRowsFromPage, responseDataPath]);

    useEffect(() => {
        const storedVisited = localStorage.getItem("visitedRow");
        if (storedVisited) {
            setVisitedRow(storedVisited);
        }
    }, []);

    useEffect(() => {
        if (typeof onLoadingChange === 'function') {
            onLoadingChange(isLoading);
        }
    }, [isLoading, onLoadingChange]);

    useEffect(() => {
        if (onDataFetched) {
            onDataFetched(filteredRow);

            // setTableData(filteredRow)
        }
    }, [filteredRow, onDataFetched]);

    useEffect(() => {
        if (filteredRow && typeof availableData === 'function') {
            availableData(filteredRow);
        }
    }, [filteredRow, availableData]);

    useEffect(() => {
        if (api === true) {
            setFilteredRow(flatData);
        } else {
            setTableData(flatData)
            setFilteredRow(flatData);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [table.getState().columnFilters, flatData]);

    useEffect(() => {
        const filteredData = table.getFilteredRowModel().rows.map(row => row.original);
        setFilteredRow(filteredData);
    }, [table, globalFilter, columnFilters, flatDataTable]);

    return <LocalizationProvider dateAdapter={AdapterDateFns}>
        {header === true && selectedIcon === "grid" &&
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderRadius: selectedIcon === "grid" ? 3 : "16px 16px 0 0",
                    marginTop: 0,
                    position: "sticky",
                    top: 64,
                    background: "rgba(255, 255, 255, 0.7)",
                    backdropFilter: "blur(10px)",
                    WebkitBackdropFilter: "blur(10px)",
                    zIndex: 100,
                    py: isSticky ? 4 : 0,
                    px: isSticky ? 4 : 6,
                    transition: "padding 0.3s ease-in-out",
                }}
            >
                <Box>
                    {/* <Button
                        variant="contained"
                        sx={{
                            backgroundColor: "primary",
                            color: "white",
                            textTransform: "none",
                            borderRadius: 2,
                            boxShadow: "none",
                            mr: 1,
                            "&:hover": { backgroundColor: "lighprimary" },
                        }}
                        startIcon={<WhatsAppIcon />}
                        endIcon={<ArrowDropDownIcon />}
                        onClick={handleClickButton}
                    >
                        {selected || "WhatsApp"}
                    </Button>

                    <Menu anchorEl={anchorE2} open={Boolean(anchorE2)} onClose={() => handleCloseSelect()}>
                        {options.map((option) => (
                            <MenuItem key={option} onClick={() => handleCloseSelect(option)}>
                                {option}
                            </MenuItem>
                        ))}
                    </Menu>

                    <Button
                        variant="contained"
                        sx={{
                            backgroundColor: "primary",
                            color: "white",
                            textTransform: "none",
                            borderRadius: 2,
                            boxShadow: "none",
                            mr: 1,

                            "&:hover": { backgroundColor: "lighprimary" },
                        }}
                        startIcon={<EmailIcon />}
                    >
                        Mail
                    </Button> */}

                    {isVisible && selectedRows?.length !== 0 && (
                        <>
                            <Button
                                variant="contained"
                                sx={{
                                    backgroundColor: "#E70202",
                                    color: "white",
                                    textTransform: "none",
                                    borderRadius: '6px',
                                    boxShadow: "none",
                                    "&:hover": { backgroundColor: "lightcoral" },
                                }}
                                startIcon={<DeleteIcon />}
                                onClick={deleteMultipleStockOnClick}
                            >
                                Delete Selected Stock
                            </Button>

                            {(route?.pathname === '/stock' || route?.pathname === '/stock-search') && (
                                <Button
                                    data-share-selection-btn
                                    variant="contained"
                                    onClick={(e: any) => {
                                        onShareClick(e)
                                        if (
                                            e.target.closest &&
                                            e.target.closest('[data-share-selection-btn]')
                                        ) {
                                            setShowCopied(true);
                                            setTimeout(() => setShowCopied(false), 1500);
                                            setSelectedDiamonds([]);
                                            setSelectedRows([]);
                                        }
                                    }}
                                    sx={{
                                        ml: 1,
                                        backgroundColor: "#1976d2",
                                        color: "white",
                                        textTransform: "none",
                                        borderRadius: '6px',
                                        boxShadow: "none",
                                        "&:hover": { backgroundColor: "#1565c0" },
                                    }}
                                    startIcon={<ShareIcon />}
                                >
                                    {showCopied ? "Data Copied!" : "Share Selection"}
                                </Button>
                            )}

                            {selectedRows?.length === 1 && (route?.pathname === '/stock' || route?.pathname === '/stock-search' || route?.pathname === '/packetDiamond') && (
                                <Button
                                    variant="contained"
                                    onClick={() => setOnHoldDialogOpen(true)}
                                    sx={{
                                        ml: 1,
                                        backgroundColor: "#ed6c02",
                                        color: "white",
                                        textTransform: "none",
                                        borderRadius: '6px',
                                        boxShadow: "none",
                                        "&:hover": { backgroundColor: "#c55a00" },
                                    }}
                                    startIcon={<PauseCircleOutlineIcon />}
                                >
                                    On Hold
                                </Button>
                            )}
                        </>
                    )}

                    {/* <Button sx={{ pr: '10px' }}>
                        <Tooltip title="Export to Excel" arrow>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                minWidth: 'auto',
                                gap: 1,
                                height: '100%',
                                width: '100%'
                            }}>
                                <img
                                    onClick={excelDonwload}
                                    src="/excel.png"
                                    alt=""
                                    style={{
                                        width: '30px',
                                        height: '28px',
                                        marginRight: '5px',
                                        cursor: 'pointer',
                                        borderRadius: '5px'
                                    }}
                                />
                            </Box>
                        </Tooltip>
                    </Button> */}

                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <TextField
                        size="small"
                        variant="outlined"
                        placeholder="Search..."
                        value={globalFilter ?? ''}
                        onChange={(e) => setGlobalFilter(e.target.value)}
                        sx={{
                            width: 200,
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '6px',
                            }
                        }}
                        InputProps={{
                            startAdornment: (
                                <Icon
                                    icon="material-symbols:search"
                                    style={{
                                        marginRight: 8,
                                        color: '#666',
                                        fontSize: '20px'
                                    }}
                                />
                            ),
                            endAdornment: globalFilter && (
                                <IconButton
                                    size="small"
                                    onClick={() => setGlobalFilter('')}
                                    sx={{ p: 0.5 }}
                                >
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            )
                        }}
                    />

                    <Grid container sx={{ width: "auto" }}>
                        <IconButton
                            onClick={() => setSelectedIcon("list")}
                            sx={{
                                color: "black",
                                backgroundColor: "transparent",
                                "&:hover": {
                                    backgroundColor: "#FBB2D2",
                                    color: "white",
                                },
                                borderRadius: "6px",
                                mr: 1
                            }}
                        >
                            <ListIcon />
                        </IconButton>
                        <IconButton
                            onClick={() => setSelectedIcon("grid")}
                            sx={{
                                color: selectedIcon === "grid" ? "white" : "black",
                                backgroundColor: selectedIcon === "grid" ? "#BC5181" : "transparent",
                                "&:hover": {
                                    backgroundColor: "#FBB2D2",
                                    color: "white",
                                },
                                borderRadius: "6px",
                            }}
                        >
                            <GridOnIcon />
                        </IconButton>
                    </Grid>
                </Box>
            </Box>
        }

        {selectedIcon === "grid" ?
            <>
                {cards === true &&
                    <>
                        {Array.isArray(visibleData) && visibleData.length === 0 ? (
                            <Box sx={{
                                width: '100%',
                                height: '300px',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                pt: 10,
                                px: 6
                            }}>
                                <Box sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    color: 'text.secondary',
                                    fontSize: '18px',
                                    fontWeight: 600,
                                    textAlign: 'center',
                                    whiteSpace: 'nowrap',
                                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                    padding: '20px 32px',
                                    borderRadius: '12px',
                                    backdropFilter: 'blur(8px)'
                                }}>
                                    {noRecordsMessage || 'No records to display'}
                                </Box>
                            </Box>
                        ) : (
                            <Grid container spacing={5} sx={{ pt: 10, px: 6 }}>
                                {Array.isArray(visibleData) && visibleData?.map((diamond) => (
                                    <Grid item xs={12} sm={6} md={4} lg={4} xl={3} key={diamond.id}>
                                        {packetDiamondCard === true ?
                                            <PacketDiamondCard
                                                key={diamond.id}
                                                diamond={diamond}
                                                selected={selectedDiamonds.some((d) => d.id === diamond.id)}
                                                onSelect={handleSelectDiamond}
                                            />
                                            :
                                            <DiamondCard key={diamond.id}
                                                diamond={diamond}
                                                selected={selectedDiamonds.some((d) => d.id === diamond.id)}
                                                onSelect={handleSelectDiamond}
                                            />
                                        }
                                    </Grid>
                                ))}
                                {Array.isArray(visibleData) && visibleData?.length < tableData?.length && (
                                    <div ref={observerRef} style={{ height: 50, textAlign: "center" }}>
                                        <CircularProgress />
                                    </div>
                                )}
                            </Grid>
                        )}
                    </>
                }
            </>
            :
            <MaterialReactTable table={table} />
        }

        <OnHoldDialog
            open={onHoldDialogOpen}
            selectedDiamond={selectedRows?.[0] ?? null}
            onClose={() => setOnHoldDialogOpen(false)}
            onSuccess={() => {
                setSelectedRows([]);
                setSelectedDiamonds([]);
                refetch();
            }}
        />
    </LocalizationProvider>
};

export default CommonTable