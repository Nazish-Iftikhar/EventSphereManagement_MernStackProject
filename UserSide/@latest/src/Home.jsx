import React from 'react';
import HeroSection from './HeroSection';
import CounterSection from './CounterSection';
import AboutSection from './AboutSection';
import TeamSection from './TeamSection';
import ScheduleSection from './ScheduleSection';
import PricingSection from './PricingSection';
import BlogSection from './BlogSection';
import NewsletterSection from './NewsletterSection';
import ContactSection from './ContactSection';

const Home = () => {
  return (
    <>
      <HeroSection />
      <CounterSection />
      <AboutSection />
      <TeamSection />
      <ScheduleSection />
      <PricingSection />
      <BlogSection />
      <NewsletterSection />
      <ContactSection />
    </>
  );
};

export default Home;