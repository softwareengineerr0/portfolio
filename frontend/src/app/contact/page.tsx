import type { Metadata } from 'next';
import { ContactForm } from '@/components/sections/contact-form';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Send me a message about a project, or just say hello.',
};

export default function ContactPage() {
  return <ContactForm />;
}
