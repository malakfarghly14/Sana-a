import { useState } from 'react';
import { TopBar } from './TopBar.jsx';
import { Header } from './Header.jsx';
import { NavBar } from './NavBar.jsx';
import { MobileMenu } from './MobileMenu.jsx';
import { Footer } from './Footer.jsx';
import { FloatingActionButton } from './FloatingActionButton.jsx';

export function Layout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-brand-surface text-brand-text">
      <TopBar />
      <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <NavBar />
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <main className="flex-1">{children}</main>

      <Footer />
      <FloatingActionButton />
    </div>
  );
}

export default Layout;
