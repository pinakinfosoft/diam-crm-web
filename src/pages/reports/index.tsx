import { Card, Tab, Tabs, Box } from '@mui/material'
import { SyntheticEvent, useState } from 'react'
import InvoiceReport from './InvoiceReport'
import MemoReport from './MemoReport'
import SalesReport from './SalesReport'
import PurchaseMemoReport from './PurchaseMemoReport'
import PurchaseInvoiceReport from './PurchaseInvoiceReport'
import ExpenseReport from './ExpenseReport'
import CreditReport from './CreditReport'
import InventoryByWeightRangeReport from './InventoryByWeightRangeReport'
import DuePaymentReport from './DuePaymentReport'

type ReportTab =
    | 'invoice'
    | 'memo'
    | 'sales'
    | 'purchase-memo'
    | 'purchase-invoice'
    | 'expense'
    | 'credit'
    | 'inventory-by-weight-range'
    | 'due-payment'

const ReportsPage = () => {
    const [activeTab, setActiveTab] = useState<ReportTab>('purchase-memo')
    const handleTabChange = (_event: SyntheticEvent, newValue: ReportTab) => {
        setActiveTab(newValue)
    }

    return (
        <Box>
            <Card sx={{ mb: 3 }}>
                <Tabs
                    value={activeTab}
                    onChange={handleTabChange}
                    variant='scrollable'
                    scrollButtons='auto'
                    aria-label='reports tabs'
                    sx={{ px: 2 }}
                >
                    <Tab label='Purchase Memo' value='purchase-memo' />
                    <Tab label='Purchase Invoice' value='purchase-invoice' />
                    <Tab label='Memo' value='memo' />
                    <Tab label='Invoice' value='invoice' />
                    <Tab label='Sales' value='sales' />
                    <Tab label='Expense' value='expense' />
                    <Tab label='Total Credit' value='credit' />
                    <Tab label='Inventory' value='inventory-by-weight-range' />
                    <Tab label='Due Payment' value='due-payment' />
                </Tabs>
            </Card>

            {activeTab === 'purchase-memo' && <PurchaseMemoReport />}
            {activeTab === 'purchase-invoice' && <PurchaseInvoiceReport />}
            {activeTab === 'memo' && <MemoReport />}
            {activeTab === 'invoice' && <InvoiceReport />}
            {activeTab === 'sales' && <SalesReport />}
            {activeTab === 'expense' && <ExpenseReport />}
            {activeTab === 'credit' && <CreditReport />}
            {activeTab === 'inventory-by-weight-range' && <InventoryByWeightRangeReport />}
            {activeTab === 'due-payment' && <DuePaymentReport />}

        </Box>
    )
}

export default ReportsPage
