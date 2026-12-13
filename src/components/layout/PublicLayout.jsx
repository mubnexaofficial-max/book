import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import TabBar from "./TabBar";
import SellModal from "@/components/sell/SellModal";

export default function PublicLayout() {
  return (
    <>
      <Header />
      <div className="page"><Outlet /></div>
      <Footer />
      <TabBar />
      <SellModal />
    </>
  );
}
