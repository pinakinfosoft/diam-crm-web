import { useRouter } from 'next/router';
import { ReactNode, useEffect } from 'react'
import BlankLayout from 'src/@core/layouts/BlankLayout'

import CreditNotePrint from './print'

const CreditNotePrintLayout = () => {
    const router = useRouter();
    const { id } = router.query;

    useEffect(() => {
        if (id) {
            setTimeout(() => {
                window.print();
            }, 2000);
        }
    }, [id]);

    return <CreditNotePrint />
}

CreditNotePrintLayout.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>
CreditNotePrintLayout.guestGuard = true
CreditNotePrintLayout.setConfig = () => {
    return {
        mode: 'light'
    }
}

export default CreditNotePrintLayout
