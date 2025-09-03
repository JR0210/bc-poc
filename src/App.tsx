import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import ListPage from "./pages/ListPage";
import DetailPage from "./pages/DetailPage";
import Card from "./components/Card";
import Shell from "./components/Shell";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RedirectToRows />} />
        <Route path="/rows" element={<ListPage />} />
        <Route path="/rows/:id" element={<DetailPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

function RedirectToRows() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate("/rows", { replace: true });
  }, [navigate]);
  return null;
}

function NotFound() {
  return (
    <Shell>
      <Card title="404">Unknown route</Card>
    </Shell>
  );
}
