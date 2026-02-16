import AppSidebarLayout from '@/layouts/app/app-sidebar-layout'
import type { BreadcrumbItem } from '@/types'

export default function AppBaseLayout({
    children,
    breadcrumbs = [],
}: {
    children: React.ReactNode
    breadcrumbs?: BreadcrumbItem[]
}) {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            {children}
        </AppSidebarLayout>
    )
}
