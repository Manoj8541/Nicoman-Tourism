import React from 'react';
import HeroSection from '../components/home/HeroSection';
import StatsBar from '../components/home/StatsBar';
import WhyChooseSection from '../components/home/WhyChooseSection';
import MustVisitSection from '../components/home/MustVisitSection';
import TestimonialsSection from '../components/home/TestimonialsSection';
import HomeCtaSection from '../components/home/HomeCtaSection';

const Home = () => (
  <div className="overflow-hidden">
    <HeroSection />
    <StatsBar />
    <WhyChooseSection />
    <MustVisitSection />
    <TestimonialsSection />
    <HomeCtaSection />
  </div>
);

export default Home;
