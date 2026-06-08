import React from "react";
import Header from "../layouts/Header";
import CategoryCard from "../features/home/CategoryCard";
import SectionHome from "../components/section/SectionHome";
import BestSeller from "../features/home/BestSeller";
import ProductList from "../features/home/ProductList";

const Home = () => {
  return (
    <div className="w-full">
      <div className="px-2 md:px-10 xl:px-30">
        <SectionHome />
      </div>
      <div className="bg-(--main-color)/5 px-2 md:px-10 xl:px-30">
        <CategoryCard />
      </div>
      <div className="px-2 md:px-10 xl:px-30">
        <BestSeller />
        <ProductList />
      </div>
    </div>
  );
};

export default Home;
