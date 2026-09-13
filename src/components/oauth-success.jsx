  export default function AppRoutes() {
    return (
      <Routes>

        {/* 🔥 GOOGLE OAUTH CALLBACK (PALING ATAS & PUBLIC) */}
        <Route path="/oauth-success"element={<OAuthSuccess />} />

        {/* AUTH ROUTES */}
        <Route path="/login"element={<Login />} />
        <Route path="/register"element={<Register />} />

        {/* ROUTES DENGAN LAYOUT */}
        <Route element={<Layout />}>
          <Route path="/"element={<Home />} />
          <Route path="/shop"element={<Shop />} />
          <Route path="/product/:id"element={<ProductDetail />} />

          {/* PROTECTED */}
          <Route path="/cart"element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/checkout"element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        </Route>

        <Route path="*"element={<Navigate to="/"replace />} />
      </Routes>
    );
  }