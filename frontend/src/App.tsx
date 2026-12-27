import { useState } from 'react'
import { Route, Routes } from 'react-router'
import { PortalBar } from './components/PortalBar'
import { TraceDrawer } from './components/TraceDrawer'
import { Empty, ErrorPanel, Loading } from './components/ui'
import { usePersona } from './context/PersonaContext'
import { AccountPage } from './portals/buyer/AccountPage'
import { BuyerLayout } from './portals/buyer/BuyerLayout'
import { CartPage } from './portals/buyer/CartPage'
import { CatalogPage } from './portals/buyer/CatalogPage'
import { CheckoutPage } from './portals/buyer/CheckoutPage'
import { OrdersPage } from './portals/buyer/OrdersPage'
import { ProductPage } from './portals/buyer/ProductPage'
import { ReturnsPage } from './portals/buyer/ReturnsPage'
import { VouchersPage } from './portals/buyer/VouchersPage'
import { PortalPending } from './portals/PortalPending'
import { OrdersPage as SellerOrdersPage } from './portals/seller/OrdersPage'
import { OverviewPage } from './portals/seller/OverviewPage'
import { ProductEditorPage } from './portals/seller/ProductEditorPage'
import { ProductsPage } from './portals/seller/ProductsPage'
import { PromotionsPage } from './portals/seller/PromotionsPage'
import { ReturnsPage as SellerReturnsPage } from './portals/seller/ReturnsPage'
import { ReviewsPage } from './portals/seller/ReviewsPage'
import { SellerLayout } from './portals/seller/SellerLayout'
import { ShopPage } from './portals/seller/ShopPage'
import { WalletPage } from './portals/seller/WalletPage'

export function App() {
  const { portal, list, error, reload, selection } = usePersona()
  const [schemaOn, setSchemaOn] = useState(false)
  const [traceOpen, setTraceOpen] = useState(false)

  return (
    <div data-portal={portal} data-schema={schemaOn ? 'on' : 'off'} className={`min-h-screen ${traceOpen ? 'lg:pr-112' : ''}`}>
      <PortalBar
        schemaOn={schemaOn}
        onSchemaChange={setSchemaOn}
        traceOpen={traceOpen}
        onTraceToggle={() => setTraceOpen((open) => !open)}
      />
      {traceOpen && <TraceDrawer onClose={() => setTraceOpen(false)} />}

      {!list ? (
        <main className="mx-auto max-w-xl px-4 py-16">
          {error ? <ErrorPanel error={error} onRetry={reload} /> : <Loading label="Connecting to the marketplace API…" />}
        </main>
      ) : (
        // Remount on persona change so drafts and dialogs never carry over to someone else.
        <Routes key={`${portal} ${selection[portal]}`}>
          <Route element={<BuyerLayout />}>
            <Route index element={<CatalogPage />} />
            <Route path="products/:productId" element={<ProductPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="returns" element={<ReturnsPage />} />
            <Route path="vouchers" element={<VouchersPage />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="*" element={<Empty title="Page not found" />} />
          </Route>
          <Route path="seller" element={<SellerLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="orders" element={<SellerOrdersPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/new" element={<ProductEditorPage />} />
            <Route path="products/:productId" element={<ProductEditorPage />} />
            <Route path="promotions" element={<PromotionsPage />} />
            <Route path="returns" element={<SellerReturnsPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="wallet" element={<WalletPage />} />
            <Route path="shop" element={<ShopPage />} />
            <Route path="*" element={<Empty title="Page not found" />} />
          </Route>
          <Route path="admin/*" element={<PortalPending name="Admin Console" />} />
        </Routes>
      )}
    </div>
  )
}
