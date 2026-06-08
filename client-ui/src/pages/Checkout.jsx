import { Box, Grid } from "@mui/material";
import CustomerStepperForm from "../features/checkout/CustomerStepperForm";
import OrderSummary from "../features/checkout/OrderSummary";
import PageTitle from "../components/section/PageTitle";
import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";

const Checkout = () => {
  useEffect(() => {
      AOS.init({
        duration: 1000, 
        once: true,   
      });
    }, []);
  return (
    <Box>
      <div className="px-2 md:px-10 xl:px-30 bg-(--main-color)/5">
        <PageTitle lable2="Thanh toán" />
      </div>
      <div className="px-2 md:px-10 xl:px-30 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 my-8 py-4">
        <div className="md:col-span-8" data-aos="fade-up">
            <CustomerStepperForm />
        </div>
        <div className="md:col-span-4" data-aos="fade-up-left">
            <OrderSummary />
        </div>
      </div>
    </Box>
  );
};

export default Checkout;
