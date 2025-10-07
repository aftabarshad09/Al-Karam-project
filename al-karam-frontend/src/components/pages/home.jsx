import React from 'react'
import Advertise from '../../components/advertise'
import ProductList from './ProductList'
import BackToTop from './top'
import FAQ from './FAQs'
import CategoryScroll from './scroll1'




const Home = () => {
  return (
    <div> 
        <Advertise/>
        <CategoryScroll />
        <ProductList />
        <BackToTop />
        <FAQ />
    </div>
  )
}

export default Home