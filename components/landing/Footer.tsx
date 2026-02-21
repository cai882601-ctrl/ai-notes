'use client'

import Link from 'next/link'

interface FooterItem {
  label: string
  href?: string
}

interface FooterColumn {
  title: string
  items: FooterItem[]
}

const footerColumns: FooterColumn[] = [
  {
    title: 'Product',
    items: [
      { label: 'Features' },
      { label: 'Pricing' },
      { label: 'AI Chat' },
      { label: 'Knowledge Graph' },
      { label: 'Smart Recall' },
    ],
  },
  {
    title: 'Resources',
    items: [
      { label: 'Documentation' },
      { label: 'Guides' },
      { label: 'Blog' },
      { label: 'Changelog' },
    ],
  },
  {
    title: 'Company',
    items: [
      { label: 'About' },
      { label: 'Careers' },
      { label: 'Press' },
      { label: 'Contact' },
    ],
  },
  {
    title: 'Legal',
    items: [
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
      { label: 'Cookies' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="bg-section-dark text-white">
      <div className="container mx-auto px-4 py-16">
        {/* Main footer content */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12 mb-16">
          {/* Logo and tagline */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 mb-8 lg:mb-0">
            <Link href="/" className="inline-block mb-4">
              <span className="text-xl font-semibold">AI Notes</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              Your space for notes, ideas, and knowledge.
            </p>
          </div>

          {/* Link columns */}
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-4">
                {column.title}
              </h3>
              <ul className="space-y-3">
                {column.items.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <Link
                        href={item.href}
                        className="text-sm text-gray-300 hover:text-white transition-colors"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span className="text-sm text-gray-500 cursor-default">
                        {item.label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-gray-800 flex items-center justify-center">
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} AI Notes. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
