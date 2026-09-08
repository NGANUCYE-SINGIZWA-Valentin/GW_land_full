import React from 'react';
import { SEO } from '@/components/seo/SEO';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { BreadcrumbNav } from '@/components/navigation/BreadcrumbNav';
import { Container } from '@/components/ui/Container';
import { ContactSection } from '../../sections/ContactSection';

export const ContactPage: React.FC = () => {
  return (
    <>
      <SEO pageKey="contact" />
      <BreadcrumbJsonLd items={[
        { label: 'Home', url: '/' },
        { label: 'Contact Us', url: '/contact' },
      ]} />
      <div className="bg-slate-50 dark:bg-slate-950 pt-4 pb-1">
        <Container>
          <BreadcrumbNav
            items={[
              { label: 'Home', href: '/' },
              { label: 'Contact Us' },
            ]}
          />
        </Container>
      </div>
      <ContactSection />
    </>
  );
};